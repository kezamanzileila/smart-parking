import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import api from '../services/api';
import NotificationBell from '../components/NotificationBell';
import toast from 'react-hot-toast';

const ManagerDashboard = () => {
    const { user, logout } = useAuth();
    const { connected } = useSocket();
    const [lots, setLots] = useState([]);
    const [selectedLot, setSelectedLot] = useState(null);
    const [slots, setSlots] = useState([]);
    const [activeReservations, setActiveReservations] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        if (selectedLot) {
            fetchSlots(selectedLot);
        }
    }, [selectedLot]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [lotsRes, reservationsRes] = await Promise.all([
                api.get('/parking/lots'),
                api.get('/reservations/active'),
            ]);

            setLots(lotsRes.data.lots);
            setActiveReservations(reservationsRes.data.reservations);

            if (lotsRes.data.lots.length > 0) {
                setSelectedLot(lotsRes.data.lots[0].lot_id);
            }
        } catch (error) {
            toast.error('Failed to load dashboard data');
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchSlots = async (lotId) => {
        try {
            const response = await api.get(`/parking/lots/${lotId}/slots`);
            setSlots(response.data.slots);
        } catch (error) {
            toast.error('Failed to load parking slots');
        }
    };

    const handleSlotStatusChange = async (slotId, newStatus) => {
        try {
            await api.put(`/parking/slots/${slotId}/status`, { status: newStatus });
            toast.success('Slot status updated');
            fetchSlots(selectedLot);
        } catch (error) {
            toast.error('Failed to update slot status');
            console.error('Error:', error);
        }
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
                    <h1 style={{ marginBottom: '0.5rem' }}>Manager Dashboard</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        Welcome, {user.full_name}
                    </p>
                </div>
                <div className="flex gap-sm">
                    <NotificationBell />
                    <button onClick={logout} className="btn btn-outline">
                        Logout
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            {lots.length > 0 && (
                <div className="grid grid-4 mb-lg">
                    <div className="card text-center">
                        <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🅿️</div>
                        <h2>{lots.reduce((sum, lot) => sum + lot.total_slots, 0)}</h2>
                        <p style={{ color: 'var(--text-secondary)' }}>Total Slots</p>
                    </div>
                    <div className="card text-center">
                        <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>✅</div>
                        <h2 style={{ color: 'var(--success)' }}>{lots.reduce((sum, lot) => sum + (lot.available_slots || 0), 0)}</h2>
                        <p style={{ color: 'var(--text-secondary)' }}>Available</p>
                    </div>
                    <div className="card text-center">
                        <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🚗</div>
                        <h2 style={{ color: 'var(--error)' }}>{lots.reduce((sum, lot) => sum + (lot.occupied_slots || 0), 0)}</h2>
                        <p style={{ color: 'var(--text-secondary)' }}>Occupied</p>
                    </div>
                    <div className="card text-center">
                        <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📊</div>
                        <h2 style={{ color: 'var(--primary)' }}>
                            {Math.round((lots.reduce((sum, lot) => sum + (lot.occupied_slots || 0), 0) / lots.reduce((sum, lot) => sum + lot.total_slots, 0)) * 100)}%
                        </h2>
                        <p style={{ color: 'var(--text-secondary)' }}>Occupancy</p>
                    </div>
                </div>
            )}

            {/* Lot Selection */}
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
                            }}
                        >
                            <h4>{lot.name}</h4>
                            <p style={{ fontSize: 'var(--font-size-sm)' }}>{lot.address}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Slot Management */}
            <div className="card mb-lg">
                <h3 className="mb-md">Slot Management (Manual Check-In/Out)</h3>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                    gap: 'var(--spacing-sm)',
                }}>
                    {slots.map((slot) => (
                        <div
                            key={slot.slot_id}
                            className="card"
                            style={{ background: 'var(--bg-tertiary)', padding: 'var(--spacing-sm)' }}
                        >
                            <div className="text-center mb-sm">
                                <h4>{slot.slot_number}</h4>
                                <span className={`badge badge-${slot.status === 'available' ? 'success' :
                                    slot.status === 'occupied' ? 'error' :
                                        slot.status === 'reserved' ? 'warning' : 'primary'
                                    }`}>
                                    {slot.status}
                                </span>
                            </div>
                            <div className="flex-column gap-sm">
                                <button
                                    onClick={() => handleSlotStatusChange(slot.slot_id, 'available')}
                                    className="btn btn-success"
                                    style={{ fontSize: 'var(--font-size-xs)', padding: '0.5rem' }}
                                    disabled={slot.status === 'available'}
                                >
                                    Set Available
                                </button>
                                <button
                                    onClick={() => handleSlotStatusChange(slot.slot_id, 'occupied')}
                                    className="btn btn-secondary"
                                    style={{ fontSize: 'var(--font-size-xs)', padding: '0.5rem' }}
                                    disabled={slot.status === 'occupied'}
                                >
                                    Set Occupied
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Active Reservations */}
            <div className="card">
                <h3 className="mb-md">Active Reservations ({activeReservations.length})</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--glass-border)' }}>
                                <th style={{ padding: 'var(--spacing-sm)', textAlign: 'left' }}>Driver</th>
                                <th style={{ padding: 'var(--spacing-sm)', textAlign: 'left' }}>Lot</th>
                                <th style={{ padding: 'var(--spacing-sm)', textAlign: 'left' }}>Slot</th>
                                <th style={{ padding: 'var(--spacing-sm)', textAlign: 'left' }}>Vehicle</th>
                                <th style={{ padding: 'var(--spacing-sm)', textAlign: 'left' }}>Status</th>
                                <th style={{ padding: 'var(--spacing-sm)', textAlign: 'left' }}>Cost</th>
                            </tr>
                        </thead>
                        <tbody>
                            {activeReservations.map((reservation) => (
                                <tr key={reservation.reservation_id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                                    <td style={{ padding: 'var(--spacing-sm)' }}>{reservation.driver_name}</td>
                                    <td style={{ padding: 'var(--spacing-sm)' }}>{reservation.lot_name}</td>
                                    <td style={{ padding: 'var(--spacing-sm)' }}>{reservation.slot_number}</td>
                                    <td style={{ padding: 'var(--spacing-sm)' }}>{reservation.license_plate}</td>
                                    <td style={{ padding: 'var(--spacing-sm)' }}>
                                        <span className={`badge badge-${reservation.is_paid ? 'success' : 'warning'}`}>
                                            {reservation.is_paid ? 'Paid' : 'Pending'}
                                        </span>
                                    </td>
                                    <td style={{ padding: 'var(--spacing-sm)', fontWeight: '700' }}>
                                        ${reservation.estimated_cost}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {activeReservations.length === 0 && (
                        <div className="text-center p-lg">
                            <p style={{ color: 'var(--text-muted)' }}>No active reservations</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ManagerDashboard;
