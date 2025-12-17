import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const Reports = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('occupancy');
    const [occupancyData, setOccupancyData] = useState([]);
    const [revenueData, setRevenueData] = useState([]);
    const [analyticsData, setAnalyticsData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [dateRange, setDateRange] = useState({
        start_date: '',
        end_date: ''
    });

    useEffect(() => {
        fetchReports();
    }, [activeTab]);

    const fetchReports = async () => {
        setLoading(true);
        try {
            if (activeTab === 'occupancy') {
                const response = await api.get('/reports/occupancy');
                setOccupancyData(response.data.report);
            } else if (activeTab === 'revenue') {
                const params = new URLSearchParams();
                if (dateRange.start_date) params.append('start_date', dateRange.start_date);
                if (dateRange.end_date) params.append('end_date', dateRange.end_date);
                const response = await api.get(`/reports/revenue?${params}`);
                setRevenueData(response.data.report);
            } else if (activeTab === 'analytics') {
                const response = await api.get('/reports/analytics?days=30');
                setAnalyticsData(response.data);
            }
        } catch (error) {
            toast.error('Failed to load report');
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const tabs = [
        { id: 'occupancy', label: '📊 Occupancy', icon: '📊' },
        { id: 'revenue', label: '💰 Revenue', icon: '💰' },
        { id: 'analytics', label: '📈 Analytics', icon: '📈' }
    ];

    return (
        <div style={{ minHeight: '100vh', padding: 'var(--spacing-lg)' }}>
            <h1 style={{ marginBottom: '2rem' }}>Reports & Analytics</h1>

            {/* Tabs */}
            <div className="flex gap-sm mb-lg" style={{ borderBottom: '2px solid var(--border-color)' }}>
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className="btn btn-ghost"
                        style={{
                            borderRadius: '0',
                            borderBottom: activeTab === tab.id ? '3px solid var(--primary)' : 'none',
                            color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-secondary)',
                            fontWeight: activeTab === tab.id ? '700' : '600'
                        }}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="flex-center" style={{ minHeight: '400px' }}>
                    <div className="spinner"></div>
                </div>
            ) : (
                <>
                    {/* Occupancy Report */}
                    {activeTab === 'occupancy' && (
                        <div className="card">
                            <h3 className="mb-md">Parking Lot Occupancy</h3>
                            <div className="grid grid-2">
                                {occupancyData.map((lot, index) => (
                                    <div key={index} className="card" style={{ background: 'var(--bg-secondary)' }}>
                                        <h4 style={{ marginBottom: '1rem' }}>{lot.lot_name}</h4>

                                        <div className="flex-between mb-sm">
                                            <span>Total Slots:</span>
                                            <strong>{lot.total_slots}</strong>
                                        </div>

                                        <div className="flex-between mb-sm">
                                            <span>Available:</span>
                                            <strong style={{ color: 'var(--success)' }}>{lot.available_slots}</strong>
                                        </div>

                                        <div className="flex-between mb-sm">
                                            <span>Occupied:</span>
                                            <strong style={{ color: 'var(--error)' }}>{lot.occupied_slots}</strong>
                                        </div>

                                        <div className="flex-between mb-md">
                                            <span>Reserved:</span>
                                            <strong style={{ color: 'var(--warning)' }}>{lot.reserved_slots}</strong>
                                        </div>

                                        {/* Progress Bar */}
                                        <div style={{
                                            background: 'var(--bg-tertiary)',
                                            borderRadius: 'var(--radius-full)',
                                            height: '24px',
                                            overflow: 'hidden',
                                            position: 'relative'
                                        }}>
                                            <div style={{
                                                background: 'var(--primary-gradient)',
                                                height: '100%',
                                                width: `${lot.occupancy_percentage}%`,
                                                transition: 'width 0.3s ease',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                color: 'white',
                                                fontSize: 'var(--font-size-xs)',
                                                fontWeight: '700'
                                            }}>
                                                {lot.occupancy_percentage}%
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Revenue Report */}
                    {activeTab === 'revenue' && (
                        <div className="card">
                            <div className="flex-between mb-md">
                                <h3>Revenue Report</h3>
                                <button onClick={fetchReports} className="btn btn-primary btn-sm">
                                    Refresh
                                </button>
                            </div>

                            {revenueData.length === 0 ? (
                                <div className="text-center p-xl">
                                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>💰</div>
                                    <p style={{ color: 'var(--text-secondary)' }}>No revenue data available</p>
                                </div>
                            ) : (
                                <div style={{ overflowX: 'auto' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <thead>
                                            <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                                                <th style={{ padding: '1rem', textAlign: 'left' }}>Period</th>
                                                <th style={{ padding: '1rem', textAlign: 'right' }}>Transactions</th>
                                                <th style={{ padding: '1rem', textAlign: 'right' }}>Total Revenue</th>
                                                <th style={{ padding: '1rem', textAlign: 'right' }}>MTN MoMo</th>
                                                <th style={{ padding: '1rem', textAlign: 'right' }}>PayPal</th>
                                                <th style={{ padding: '1rem', textAlign: 'right' }}>Cash</th>
                                                <th style={{ padding: '1rem', textAlign: 'right' }}>Avg</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {revenueData.map((row, index) => (
                                                <tr key={index} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                                    <td style={{ padding: '1rem' }}>{row.period}</td>
                                                    <td style={{ padding: '1rem', textAlign: 'right' }}>{row.total_transactions}</td>
                                                    <td style={{ padding: '1rem', textAlign: 'right', fontWeight: '700', color: 'var(--success)' }}>
                                                        ${parseFloat(row.total_revenue || 0).toFixed(2)}
                                                    </td>
                                                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                                                        ${parseFloat(row.mtn_revenue || 0).toFixed(2)}
                                                    </td>
                                                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                                                        ${parseFloat(row.paypal_revenue || 0).toFixed(2)}
                                                    </td>
                                                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                                                        ${parseFloat(row.cash_revenue || 0).toFixed(2)}
                                                    </td>
                                                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                                                        ${parseFloat(row.avg_transaction || 0).toFixed(2)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Analytics Dashboard */}
                    {activeTab === 'analytics' && analyticsData && (
                        <div>
                            {/* Summary Cards */}
                            <div className="grid grid-4 mb-lg">
                                <div className="card text-center">
                                    <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>👥</div>
                                    <h3>{analyticsData.summary.total_drivers || 0}</h3>
                                    <p style={{ color: 'var(--text-secondary)' }}>Total Drivers</p>
                                </div>
                                <div className="card text-center">
                                    <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🚗</div>
                                    <h3>{analyticsData.summary.total_vehicles || 0}</h3>
                                    <p style={{ color: 'var(--text-secondary)' }}>Vehicles</p>
                                </div>
                                <div className="card text-center">
                                    <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📅</div>
                                    <h3>{analyticsData.summary.recent_reservations || 0}</h3>
                                    <p style={{ color: 'var(--text-secondary)' }}>Recent Bookings</p>
                                </div>
                                <div className="card text-center">
                                    <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>💰</div>
                                    <h3>${parseFloat(analyticsData.summary.recent_revenue || 0).toFixed(2)}</h3>
                                    <p style={{ color: 'var(--text-secondary)' }}>Recent Revenue</p>
                                </div>
                            </div>

                            {/* Peak Hours & Popular Lots */}
                            <div className="grid grid-2">
                                <div className="card">
                                    <h4 className="mb-md">Peak Hours</h4>
                                    {analyticsData.peak_hours.map((hour, index) => (
                                        <div key={index} className="flex-between mb-sm">
                                            <span>{hour.hour}:00</span>
                                            <span className="badge badge-primary">{hour.reservation_count} bookings</span>
                                        </div>
                                    ))}
                                </div>

                                <div className="card">
                                    <h4 className="mb-md">Popular Parking Lots</h4>
                                    {analyticsData.popular_lots.map((lot, index) => (
                                        <div key={index} className="mb-md">
                                            <div className="flex-between mb-xs">
                                                <strong>{lot.name}</strong>
                                                <span>{lot.reservation_count} bookings</span>
                                            </div>
                                            <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                                                Revenue: ${parseFloat(lot.total_revenue || 0).toFixed(2)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default Reports;
