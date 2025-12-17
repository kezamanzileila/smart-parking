import { useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const AddVehicleModal = ({ onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        license_plate: '',
        make: '',
        model: '',
        color: '',
        vehicle_type: 'sedan'
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await api.post('/vehicles', formData);
            toast.success('Vehicle added successfully!');
            onSuccess(response.data.vehicle);
            onClose();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add vehicle');
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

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
            padding: '1rem'
        }}>
            <div className="card" style={{ maxWidth: '500px', width: '100%' }}>
                <div className="flex-between mb-md">
                    <h3>Add Vehicle</h3>
                    <button onClick={onClose} className="btn btn-ghost" style={{ padding: '0.5rem' }}>
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">License Plate *</label>
                        <input
                            type="text"
                            name="license_plate"
                            className="form-input"
                            placeholder="e.g., ABC-1234"
                            value={formData.license_plate}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Make *</label>
                        <input
                            type="text"
                            name="make"
                            className="form-input"
                            placeholder="e.g., Toyota"
                            value={formData.make}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Model *</label>
                        <input
                            type="text"
                            name="model"
                            className="form-input"
                            placeholder="e.g., Camry"
                            value={formData.model}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Color</label>
                        <input
                            type="text"
                            name="color"
                            className="form-input"
                            placeholder="e.g., Black"
                            value={formData.color}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Vehicle Type</label>
                        <select
                            name="vehicle_type"
                            className="form-select"
                            value={formData.vehicle_type}
                            onChange={handleChange}
                        >
                            <option value="sedan">Sedan</option>
                            <option value="suv">SUV</option>
                            <option value="truck">Truck</option>
                            <option value="motorcycle">Motorcycle</option>
                            <option value="van">Van</option>
                        </select>
                    </div>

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
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div>
                                    Adding...
                                </>
                            ) : (
                                'Add Vehicle'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddVehicleModal;
