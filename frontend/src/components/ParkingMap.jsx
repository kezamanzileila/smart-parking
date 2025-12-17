import { useState, useEffect } from 'react';
import { useSocket } from '../contexts/SocketContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const ParkingMap = ({ lotId, onSlotSelect }) => {
    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const { socket, connected } = useSocket();

    useEffect(() => {
        fetchSlots();
    }, [lotId]);

    useEffect(() => {
        if (!socket || !connected) return;

        // Listen for real-time slot updates
        socket.on('slot_update', (data) => {
            setSlots(prevSlots =>
                prevSlots.map(slot =>
                    slot.slot_id === data.slot_id
                        ? { ...slot, status: data.status, updated_at: data.updated_at }
                        : slot
                )
            );
            toast.success(`Slot ${data.slot_number} is now ${data.status}`);
        });

        return () => {
            socket.off('slot_update');
        };
    }, [socket, connected]);

    const fetchSlots = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/parking/lots/${lotId}/slots`);
            setSlots(response.data.slots);
        } catch (error) {
            toast.error('Failed to load parking slots');
            console.error('Error fetching slots:', error);
        } finally {
            setLoading(false);
        }
    };

    const getSlotColor = (status) => {
        switch (status) {
            case 'available':
                return 'var(--success-gradient)';
            case 'occupied':
                return 'var(--error)';
            case 'reserved':
                return 'var(--warning)';
            case 'maintenance':
                return 'var(--text-muted)';
            default:
                return 'var(--glass-bg)';
        }
    };

    const getSlotIcon = (status) => {
        switch (status) {
            case 'available':
                return '✓';
            case 'occupied':
                return '🚗';
            case 'reserved':
                return '🔒';
            case 'maintenance':
                return '🔧';
            default:
                return '?';
        }
    };

    const handleSlotClick = (slot) => {
        if (slot.status === 'available' && onSlotSelect) {
            onSlotSelect(slot);
        }
    };

    if (loading) {
        return (
            <div className="flex-center" style={{ padding: '3rem' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    // Group slots by zone/section for organized display
    const groupSlotsBySection = () => {
        const sections = {};
        slots.forEach(slot => {
            const section = slot.zone || 'General';
            if (!sections[section]) {
                sections[section] = [];
            }
            sections[section].push(slot);
        });
        return sections;
    };

    const sections = groupSlotsBySection();
    const slotsPerRow = 6; // Professional parking lot typically has 6-8 slots per row

    return (
        <div className="parking-lot-container">
            {/* Header and Legend */}
            <div className="flex-between mb-md">
                <h3 style={{ margin: 0 }}>Parking Map</h3>
            </div>

            <div className="parking-legend">
                <span className="badge badge-success">✓ Available</span>
                <span className="badge badge-error">🚗 Occupied</span>
                <span className="badge badge-warning">🔒 Reserved</span>
                <span className="badge" style={{
                    background: 'rgba(158, 158, 158, 0.15)',
                    color: '#616161',
                    border: '1px solid #9E9E9E'
                }}>🔧 Maintenance</span>
            </div>

            {/* Parking Sections */}
            {Object.entries(sections).map(([sectionName, sectionSlots]) => {
                // Split slots into rows
                const rows = [];
                for (let i = 0; i < sectionSlots.length; i += slotsPerRow) {
                    rows.push(sectionSlots.slice(i, i + slotsPerRow));
                }

                return (
                    <div key={sectionName} className="parking-section">
                        <div className="parking-section-header">
                            <span>📍</span>
                            <span>Section {sectionName}</span>
                            <span style={{
                                marginLeft: 'auto',
                                fontSize: 'var(--font-size-sm)',
                                opacity: 0.9
                            }}>
                                {sectionSlots.filter(s => s.status === 'available').length} / {sectionSlots.length} Available
                            </span>
                        </div>

                        <div className="parking-rows-container">
                            {rows.map((row, rowIndex) => (
                                <div key={rowIndex}>
                                    <div className="parking-row">
                                        {row.map((slot) => (
                                            <div
                                                key={slot.slot_id}
                                                onClick={() => handleSlotClick(slot)}
                                                className={`parking-slot slot-${slot.status}`}
                                            >
                                                <div className="slot-icon">
                                                    {getSlotIcon(slot.status)}
                                                </div>
                                                <div className="slot-number">
                                                    {slot.slot_number}
                                                </div>
                                                {slot.zone && (
                                                    <div className="slot-zone">
                                                        {slot.zone}
                                                    </div>
                                                )}
                                                {slot.reserved_by && (
                                                    <div className="slot-reserved-by">
                                                        {slot.reserved_by}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                    {/* Add driving lane between rows (except after last row) */}
                                    {rowIndex < rows.length - 1 && (
                                        <div className="driving-lane"></div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                );
            })}

            {slots.length === 0 && (
                <div className="text-center p-lg">
                    <p style={{ color: 'var(--text-muted)' }}>
                        No parking slots available in this lot
                    </p>
                </div>
            )}
        </div>
    );
};

export default ParkingMap;
