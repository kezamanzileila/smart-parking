import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import api from '../services/api';
import ParkingMap from '../components/ParkingMap';
import BookingModal from '../components/BookingModal';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

const DriverDashboard = () => {
    const { user, logout } = useAuth();
    const { connected } = useSocket();
    const [lots, setLots] = useState([]);
    const [selectedLot, setSelectedLot] = useState(null);
    const [activeReservations, setActiveReservations] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [showBookingModal, setShowBookingModal] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [lotsRes, reservationsRes, vehiclesRes] = await Promise.all([
                api.get('/parking/lots'),
                api.get('/reservations/active'),
                api.get('/vehicles'),
            ]);

            setLots(lotsRes.data.lots);
            setActiveReservations(reservationsRes.data.reservations);
            setVehicles(vehiclesRes.data.vehicles);

            if (lotsRes.data.lots.length > 0) {
                setSelectedLot(lotsRes.data.lots[0].lot_id);
            }
        } catch (error) {
            toast.error('Failed to load dashboard data');
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSlotSelect = (slot) => {
        setSelectedSlot(slot);
        setShowBookingModal(true);
    };

    const handleBookingSuccess = (reservation) => {
        // Refresh data after successful booking
        fetchData();
    };

    if (loading) {
        return (
            <div className="flex-center" style={{ minHeight: '100vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div style={{ minHeight: '100vh', padding: 'var(--spacing-lg)' }}>
            {/* Header */}
            <div className="flex-between mb-lg">
                <div>
                    <h1 style={{ marginBottom: '0.5rem' }}>
                        Welcome, {user.full_name}!
                    </h1>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        Driver Dashboard
                    </p>
                </div>
                <div className="flex gap-sm">
                    <div className="badge" style={{
                        background: connected ? 'rgba(0, 242, 254, 0.2)' : 'rgba(255, 107, 107, 0.2)',
                        color: connected ? 'var(--success)' : 'var(--error)',
                        border: `1px solid ${connected ? 'var(--success)' : 'var(--error)'}`
                    }}>
                        {connected ? '🟢 Connected' : '🔴 Disconnected'}
                    </div>
                    <button onClick={logout} className="btn btn-outline">
                        Logout
                    </button>
                </div>
            </div>

            {/* Active Reservations */}
            {activeReservations.length > 0 && (
                <div className="card mb-lg">
                    <h3 className="mb-md">Active Reservations</h3>
                    <div className="grid grid-2">
                        {activeReservations.map((reservation) => (
                            <div
                                key={reservation.reservation_id}
                                className="card"
                                style={{ background: 'var(--bg-tertiary)' }}
                            >
                                <div className="flex-between mb-sm">
                                    <h4>{reservation.lot_name}</h4>
                                    <span className={`badge ${reservation.is_paid ? 'badge-success' : 'badge-warning'}`}>
                                        {reservation.is_paid ? 'Paid' : 'Pending Payment'}
                                    </span>
                                </div>
                                <p style={{ fontSize: 'var(--font-size-lg)', fontWeight: '700', color: 'var(--primary)' }}>
                                    Slot: {reservation.slot_number}
                                </p>
                                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                                    Vehicle: {reservation.license_plate}
                                </p>
                                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                                    Ends: {formatDistanceToNow(new Date(reservation.end_time), { addSuffix: true })}
                                </p>
                                <p style={{ fontSize: 'var(--font-size-lg)', fontWeight: '700', marginTop: '0.5rem' }}>
                                    ${reservation.estimated_cost}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Parking Lots Selection */}
            <div className="card mb-lg">
                <h3 className="mb-md">Select Parking Lot</h3>
                <div className="grid grid-3">
                    {lots.map((lot) => (
                        <div
                            key={lot.lot_id}
                            onClick={() => setSelectedLot(lot.lot_id)}
                            className="card"
                            style={{
                                cursor: 'pointer',
                                background: selectedLot === lot.lot_id ? 'var(--primary-gradient)' : 'var(--bg-tertiary)',
                                border: selectedLot === lot.lot_id ? '2px solid var(--primary)' : '1px solid var(--glass-border)',
                            }}
                        >
                            <h4>{lot.name}</h4>
                            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                                {lot.address}
                            </p>
                            <div className="flex-between mt-sm">
                                <span className="badge badge-success">
                                    {lot.available_slots || 0} Available
                                </span>
                                <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                                    / {lot.total_slots} Total
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Parking Map */}
            {selectedLot && (
                <div className="card">
                    <ParkingMap lotId={selectedLot} onSlotSelect={handleSlotSelect} />
                </div>
            )}

            {/* Quick Stats */}
            <div className="grid grid-3 mt-lg">
                <div className="card text-center">
                    <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🚗</div>
                    <h3>{vehicles.length}</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>Vehicles</p>
                </div>
                <div className="card text-center">
                    <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📅</div>
                    <h3>{activeReservations.length}</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>Active Reservations</p>
                </div>
                <div className="card text-center">
                    <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🅿️</div>
                    <h3>{lots.reduce((sum, lot) => sum + (lot.available_slots || 0), 0)}</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>Available Spots</p>
                </div>
            </div>

            {/* Booking Modal */}
            {showBookingModal && (
                <BookingModal
                    slot={selectedSlot}
                    lotId={selectedLot}
                    vehicles={vehicles}
                    onClose={() => setShowBookingModal(false)}
                    onSuccess={handleBookingSuccess}
                />
            )}
        </div>
    );
};

export default DriverDashboard;
