import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import PaymentModal from './PaymentModal';

const BookingModal = ({ slot, lotId, vehicles: initialVehicles, onClose, onSuccess }) => {
    const [vehicles, setVehicles] = useState(initialVehicles);
    const [formData, setFormData] = useState({
        vehicle_id: initialVehicles.length > 0 ? initialVehicles[0].vehicle_id : '',
        duration_hours: 1,
    });
    const [loading, setLoading] = useState(false);
    const [estimatedCost, setEstimatedCost] = useState(null);
    const [showAddVehicle, setShowAddVehicle] = useState(false);
    const [showPayment, setShowPayment] = useState(false);
    const [currentReservation, setCurrentReservation] = useState(null);
    const [newVehicle, setNewVehicle] = useState({
        license_plate: '',
        make: '',
        model: '',
        color: '',
        vehicle_type: 'sedan'
    });

    useEffect(() => {
        if (slot) {
            calculateCost();
        }
    }, [formData.duration_hours, slot]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const calculateCost = async () => {
        try {
            const response = await api.post('/reservations/estimate', {
                slot_id: slot.slot_id,
                duration_hours: parseInt(formData.duration_hours),
            });
            setEstimatedCost(response.data.estimated_cost);
        } catch (error) {
            console.error('Error calculating cost:', error);
        }
    };

    const handleAddVehicle = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await api.post('/vehicles', newVehicle);
            const addedVehicle = response.data.vehicle;

            setVehicles([...vehicles, addedVehicle]);
            setFormData({ ...formData, vehicle_id: addedVehicle.vehicle_id });
            setShowAddVehicle(false);
            toast.success('Vehicle added successfully!');

            // Reset form
            setNewVehicle({
                license_plate: '',
                make: '',
                model: '',
                color: '',
                vehicle_type: 'sedan'
            });
        } catch (error) {
            toast.error('Failed to add vehicle');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.vehicle_id) {
            toast.error('Please select or add a vehicle');
            return;
        }

        setLoading(true);
        try {
            const response = await api.post('/reservations', {
                slot_id: slot.slot_id,
                vehicle_id: formData.vehicle_id,
                duration_hours: parseInt(formData.duration_hours),
            });

            toast.success('Parking spot reserved successfully!');

            // Store reservation and show payment modal
            const reservation = {
                ...response.data.reservation,
                estimated_cost: estimatedCost,
                duration_hours: formData.duration_hours,
                slot_number: slot.slot_number
            };

            setCurrentReservation(reservation);
            setShowPayment(true);
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to create reservation');
            console.error('Booking error:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!slot) return null;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem',
        }}>
            <div className="card" style={{ maxWidth: '500px', width: '100%', maxHeight: '90vh', overflow: 'auto' }}>
                <div className="flex-between mb-md">
                    <h3>{showAddVehicle ? 'Add Vehicle' : 'Book Parking Slot'}</h3>
                    <button onClick={onClose} className="btn btn-ghost" style={{ padding: '0.5rem' }}>
                        ✕
                    </button>
                </div>

                {!showAddVehicle ? (
                    <>
                        <div style={{
                            padding: '1rem',
                            background: 'var(--bg-secondary)',
                            borderRadius: 'var(--radius-md)',
                            marginBottom: '1.5rem'
                        }}>
                            <h4 style={{ marginBottom: '0.5rem' }}>Slot {slot.slot_number}</h4>
                            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                Zone: {slot.zone || 'Standard'}
                            </p>
                            {slot.slot_type === 'premium' && (
                                <span className="badge badge-warning" style={{ marginTop: '0.5rem' }}>Premium Slot</span>
                            )}
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <div className="flex-between" style={{ marginBottom: '0.5rem' }}>
                                    <label className="form-label">Select Vehicle</label>
                                    <button
                                        type="button"
                                        onClick={() => setShowAddVehicle(true)}
                                        className="btn btn-sm btn-primary"
                                        style={{ fontSize: 'var(--font-size-xs)', padding: '0.25rem 0.75rem' }}
                                    >
                                        + Add Vehicle
                                    </button>
                                </div>
                                {vehicles.length > 0 ? (
                                    <select
                                        name="vehicle_id"
                                        className="form-select"
                                        value={formData.vehicle_id}
                                        onChange={handleChange}
                                        required
                                    >
                                        {vehicles.map(vehicle => (
                                            <option key={vehicle.vehicle_id} value={vehicle.vehicle_id}>
                                                {vehicle.license_plate} - {vehicle.make} {vehicle.model}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <div style={{
                                        padding: '1rem',
                                        background: 'rgba(243, 156, 18, 0.1)',
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px solid var(--warning)',
                                        textAlign: 'center'
                                    }}>
                                        <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                                            You need to add a vehicle first
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setShowAddVehicle(true)}
                                            className="btn btn-warning btn-sm"
                                        >
                                            Add Your First Vehicle
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Duration (hours)</label>
                                <input
                                    type="number"
                                    name="duration_hours"
                                    className="form-input"
                                    min="1"
                                    max="24"
                                    value={formData.duration_hours}
                                    onChange={handleChange}
                                    onBlur={calculateCost}
                                    required
                                />
                            </div>

                            {estimatedCost !== null && (
                                <div style={{
                                    padding: '1rem',
                                    background: 'var(--success-gradient)',
                                    borderRadius: 'var(--radius-md)',
                                    marginBottom: '1rem',
                                    color: 'white',
                                    textAlign: 'center'
                                }}>
                                    <p style={{ fontSize: 'var(--font-size-sm)', marginBottom: '0.25rem', opacity: 0.9 }}>
                                        Estimated Cost
                                    </p>
                                    <h2 style={{ color: 'white', margin: 0 }}>${estimatedCost.toFixed(2)}</h2>
                                </div>
                            )}

                            <div className="flex gap-sm">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="btn btn-outline w-full"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-primary w-full"
                                    disabled={loading || vehicles.length === 0}
                                >
                                    {loading ? (
                                        <>
                                            <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div>
                                            Booking...
                                        </>
                                    ) : (
                                        'Confirm Booking'
                                    )}
                                </button>
                            </div>
                        </form>
                    </>
                ) : (
                    <form onSubmit={handleAddVehicle}>
                        <div className="form-group">
                            <label className="form-label">License Plate *</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="e.g., ABC-1234"
                                value={newVehicle.license_plate}
                                onChange={(e) => setNewVehicle({ ...newVehicle, license_plate: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Make *</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="e.g., Toyota"
                                value={newVehicle.make}
                                onChange={(e) => setNewVehicle({ ...newVehicle, make: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Model *</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="e.g., Camry"
                                value={newVehicle.model}
                                onChange={(e) => setNewVehicle({ ...newVehicle, model: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Color</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="e.g., Black"
                                value={newVehicle.color}
                                onChange={(e) => setNewVehicle({ ...newVehicle, color: e.target.value })}
                            />
                        </div>
                        <div className="flex gap-sm">
                            <button
                                type="button"
                                onClick={() => setShowAddVehicle(false)}
                                className="btn btn-outline w-full"
                            >
                                Back
                            </button>
                            <button
                                type="submit"
                                className="btn btn-primary w-full"
                                disabled={loading}
                            >
                                {loading ? 'Adding...' : 'Add Vehicle'}
                            </button>
                        </div>
                    </form>
                )}
            </div>

            {/* Payment Modal */}
            {showPayment && currentReservation && (
                <PaymentModal
                    reservation={currentReservation}
                    onClose={() => {
                        setShowPayment(false);
                        onClose();
                    }}
                    onSuccess={() => {
                        setShowPayment(false);
                        onSuccess(currentReservation);
                        onClose();
                    }}
                />
            )}
        </div>
    );
};

export default BookingModal;
