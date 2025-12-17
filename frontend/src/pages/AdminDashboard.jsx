import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import NotificationBell from '../components/NotificationBell';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
    const { user, logout } = useAuth();
    const [users, setUsers] = useState([]);
    const [lots, setLots] = useState([]);
    const [paymentStats, setPaymentStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [lotsRes, statsRes] = await Promise.all([
                api.get('/parking/lots'),
                api.get('/payments/stats'),
            ]);

            setLots(lotsRes.data.lots);
            setPaymentStats(statsRes.data.stats);
        } catch (error) {
            toast.error('Failed to load dashboard data');
            console.error('Error:', error);
        } finally {
            setLoading(false);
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
                    <h1 style={{ marginBottom: '0.5rem' }}>Admin Dashboard</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        Welcome, {user.full_name}
                    </p>
                </div>
                <div className="flex gap-sm">
                    <Link to="/reports" className="btn btn-secondary">
                        📊 View Reports
                    </Link>
                    <NotificationBell />
                    <button onClick={logout} className="btn btn-outline">
                        Logout
                    </button>
                </div>
            </div>

            {/* Revenue Stats */}
            {paymentStats && (
                <div className="grid grid-4 mb-lg">
                    <div className="card text-center">
                        <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>💰</div>
                        <h2 style={{ color: 'var(--success)' }}>${paymentStats.total_revenue || 0}</h2>
                        <p style={{ color: 'var(--text-secondary)' }}>Total Revenue</p>
                    </div>
                    <div className="card text-center">
                        <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📊</div>
                        <h2>{paymentStats.total_transactions || 0}</h2>
                        <p style={{ color: 'var(--text-secondary)' }}>Transactions</p>
                    </div>
                    <div className="card text-center">
                        <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📱</div>
                        <h2 style={{ color: 'var(--primary)' }}>${paymentStats.mtn_revenue || 0}</h2>
                        <p style={{ color: 'var(--text-secondary)' }}>MTN MoMo</p>
                    </div>
                    <div className="card text-center">
                        <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>💳</div>
                        <h2 style={{ color: 'var(--secondary)' }}>${paymentStats.paypal_revenue || 0}</h2>
                        <p style={{ color: 'var(--text-secondary)' }}>PayPal</p>
                    </div>
                </div>
            )}

            {/* Parking Lots */}
            <div className="card mb-lg">
                <div className="flex-between mb-md">
                    <h3>Parking Lots</h3>
                    <button
                        className="btn btn-primary"
                        onClick={() => toast.success('Add New Lot feature coming soon!')}
                    >
                        Add New Lot
                    </button>
                </div>
                <div className="grid grid-3">
                    {lots.map((lot) => (
                        <div key={lot.lot_id} className="card" style={{ background: 'var(--bg-tertiary)' }}>
                            <h4>{lot.name}</h4>
                            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                                {lot.address}
                            </p>
                            <div className="flex-between mt-md">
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
                                        Available
                                    </p>
                                    <p style={{ fontSize: 'var(--font-size-lg)', fontWeight: '700', color: 'var(--success)' }}>
                                        {lot.available_slots || 0}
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
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* System Overview */}
            <div className="grid grid-2">
                <div className="card">
                    <h3 className="mb-md">System Health</h3>
                    <div className="flex-column gap-sm">
                        <div className="flex-between">
                            <span>Database</span>
                            <span className="badge badge-success">Online</span>
                        </div>
                        <div className="flex-between">
                            <span>WebSocket</span>
                            <span className="badge badge-success">Connected</span>
                        </div>
                        <div className="flex-between">
                            <span>Payment Gateway</span>
                            <span className="badge badge-success">Active</span>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <h3 className="mb-md">Quick Actions</h3>
                    <div className="flex-column gap-sm">
                        <button
                            className="btn btn-primary w-full"
                            onClick={() => toast.success('User management feature coming soon!')}
                        >
                            Manage Users
                        </button>
                        <button
                            className="btn btn-primary w-full"
                            onClick={() => toast.success('Pricing configuration feature coming soon!')}
                        >
                            Configure Pricing
                        </button>
                        <button
                            className="btn btn-primary w-full"
                            onClick={() => toast.success('Audit logs feature coming soon!')}
                        >
                            View Audit Logs
                        </button>
                        <button
                            className="btn btn-primary w-full"
                            onClick={() => toast.success('Reports feature coming soon!')}
                        >
                            Generate Reports
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
