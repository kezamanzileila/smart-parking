import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const FindParking = () => {
    const [lots, setLots] = useState([]);
    const [loading, setLoading] = useState(true);
    const { isAuthenticated } = useAuth();

    useEffect(() => {
        fetchLots();
    }, []);

    const fetchLots = async () => {
        try {
            setLoading(true);
            const response = await api.get('/parking/lots');
            setLots(response.data.lots);
        } catch (error) {
            toast.error('Failed to load parking lots');
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex-center" style={{ minHeight: '60vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div style={{ minHeight: '80vh' }}>
            {/* Header */}
            <section style={{
                background: 'linear-gradient(135deg, rgba(255, 107, 53, 0.1) 0%, rgba(78, 205, 196, 0.1) 100%)',
                padding: '3rem 0',
                textAlign: 'center'
            }}>
                <div className="container">
                    <h1 style={{ marginBottom: '1rem' }}>Find Your Perfect Parking Spot</h1>
                    <p style={{ fontSize: 'var(--font-size-lg)', color: 'var(--text-secondary)' }}>
                        Real-time availability across all our locations
                    </p>
                </div>
            </section>

            {/* Parking Lots */}
            <section style={{ padding: '3rem 0' }}>
                <div className="container">
                    <div className="grid grid-3">
                        {lots.map((lot) => (
                            <div key={lot.lot_id} className="card">
                                <div className="flex-between mb-md">
                                    <h3>{lot.name}</h3>
                                    <span className={`badge ${(lot.available_slots || 0) > 10 ? 'badge-success' :
                                            (lot.available_slots || 0) > 5 ? 'badge-warning' : 'badge-error'
                                        }`}>
                                        {lot.available_slots || 0} Available
                                    </span>
                                </div>

                                <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                                    📍 {lot.address}
                                </p>

                                <div className="flex-between mb-md" style={{
                                    padding: '1rem',
                                    background: 'var(--bg-secondary)',
                                    borderRadius: 'var(--radius-md)'
                                }}>
                                    <div>
                                        <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
                                            Total Slots
                                        </p>
                                        <p style={{ fontSize: 'var(--font-size-lg)', fontWeight: '700' }}>
                                            {lot.total_slots}
                                        </p>
                                    </div>
                                    <div>
                                        <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
                                            Occupied
                                        </p>
                                        <p style={{ fontSize: 'var(--font-size-lg)', fontWeight: '700', color: 'var(--error)' }}>
                                            {lot.occupied_slots || 0}
                                        </p>
                                    </div>
                                    <div>
                                        <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
                                            Reserved
                                        </p>
                                        <p style={{ fontSize: 'var(--font-size-lg)', fontWeight: '700', color: 'var(--warning)' }}>
                                            {lot.reserved_slots || 0}
                                        </p>
                                    </div>
                                </div>

                                {isAuthenticated ? (
                                    <Link to="/driver" className="btn btn-primary w-full">
                                        View & Book
                                    </Link>
                                ) : (
                                    <Link to="/login" className="btn btn-primary w-full">
                                        Login to Book
                                    </Link>
                                )}
                            </div>
                        ))}
                    </div>

                    {lots.length === 0 && (
                        <div className="text-center p-xl">
                            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🅿️</div>
                            <h3>No parking lots available</h3>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                Check back soon for new locations!
                            </p>
                        </div>
                    )}
                </div>
            </section>

            {/* CTA */}
            {!isAuthenticated && (
                <section style={{
                    padding: '3rem 0',
                    background: 'var(--bg-secondary)',
                    textAlign: 'center'
                }}>
                    <div className="container">
                        <h2 style={{ marginBottom: '1rem' }}>Ready to Reserve Your Spot?</h2>
                        <p style={{ fontSize: 'var(--font-size-lg)', color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                            Sign up now to start booking parking spots instantly
                        </p>
                        <Link to="/register" className="btn btn-primary btn-lg">
                            Create Free Account
                        </Link>
                    </div>
                </section>
            )}
        </div>
    );
};

export default FindParking;
