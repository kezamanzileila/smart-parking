import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

const NotificationBell = () => {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [showDropdown, setShowDropdown] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            fetchNotifications();
            fetchUnreadCount();

            // Poll for new notifications every 30 seconds
            const interval = setInterval(() => {
                fetchUnreadCount();
            }, 30000);

            return () => clearInterval(interval);
        }
    }, [user]);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const response = await api.get('/notifications?limit=10');
            setNotifications(response.data.notifications);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchUnreadCount = async () => {
        try {
            const response = await api.get('/notifications/unread/count');
            setUnreadCount(response.data.unread_count);
        } catch (error) {
            console.error('Error fetching unread count:', error);
        }
    };

    const markAsRead = async (notificationId) => {
        try {
            await api.put(`/notifications/${notificationId}/read`);
            fetchNotifications();
            fetchUnreadCount();
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    const markAllAsRead = async () => {
        try {
            await api.put('/notifications/read-all');
            fetchNotifications();
            fetchUnreadCount();
            toast.success('All notifications marked as read');
        } catch (error) {
            toast.error('Failed to mark all as read');
        }
    };

    const getNotificationIcon = (type) => {
        switch (type) {
            case 'booking': return '🅿️';
            case 'payment': return '💳';
            case 'system': return '⚙️';
            case 'alert': return '⚠️';
            default: return '🔔';
        }
    };

    if (!user || user.role === 'driver') return null; // Only show for managers and admins

    return (
        <div style={{ position: 'relative' }}>
            <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="btn btn-ghost"
                style={{ position: 'relative', padding: '0.75rem' }}
            >
                <span style={{ fontSize: '1.5rem' }}>🔔</span>
                {unreadCount > 0 && (
                    <span style={{
                        position: 'absolute',
                        top: '0.25rem',
                        right: '0.25rem',
                        background: 'var(--error)',
                        color: 'white',
                        borderRadius: '50%',
                        width: '20px',
                        height: '20px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.75rem',
                        fontWeight: '700'
                    }}>
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {showDropdown && (
                <>
                    <div
                        onClick={() => setShowDropdown(false)}
                        style={{
                            position: 'fixed',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            zIndex: 999
                        }}
                    />
                    <div style={{
                        position: 'absolute',
                        top: '100%',
                        right: 0,
                        marginTop: '0.5rem',
                        width: '400px',
                        maxWidth: '90vw',
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-lg)',
                        boxShadow: 'var(--shadow-lg)',
                        zIndex: 1000,
                        maxHeight: '500px',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column'
                    }}>
                        <div style={{
                            padding: '1rem',
                            borderBottom: '1px solid var(--border-color)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <h4 style={{ margin: 0 }}>Notifications</h4>
                            {unreadCount > 0 && (
                                <button
                                    onClick={markAllAsRead}
                                    className="btn btn-sm"
                                    style={{ fontSize: 'var(--font-size-xs)' }}
                                >
                                    Mark all read
                                </button>
                            )}
                        </div>

                        <div style={{ overflowY: 'auto', maxHeight: '400px' }}>
                            {loading ? (
                                <div className="flex-center" style={{ padding: '2rem' }}>
                                    <div className="spinner"></div>
                                </div>
                            ) : notifications.length === 0 ? (
                                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                    <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🔕</div>
                                    <p>No notifications</p>
                                </div>
                            ) : (
                                notifications.map((notification) => (
                                    <div
                                        key={notification.notification_id}
                                        onClick={() => !notification.is_read && markAsRead(notification.notification_id)}
                                        style={{
                                            padding: '1rem',
                                            borderBottom: '1px solid var(--border-color)',
                                            cursor: notification.is_read ? 'default' : 'pointer',
                                            background: notification.is_read ? 'transparent' : 'rgba(255, 107, 53, 0.05)',
                                            transition: 'background var(--transition-fast)'
                                        }}
                                        onMouseEnter={(e) => {
                                            if (!notification.is_read) {
                                                e.currentTarget.style.background = 'rgba(255, 107, 53, 0.1)';
                                            }
                                        }}
                                        onMouseLeave={(e) => {
                                            if (!notification.is_read) {
                                                e.currentTarget.style.background = 'rgba(255, 107, 53, 0.05)';
                                            }
                                        }}
                                    >
                                        <div className="flex gap-sm">
                                            <div style={{ fontSize: '1.5rem' }}>
                                                {getNotificationIcon(notification.type)}
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <div className="flex-between">
                                                    <h6 style={{ margin: 0, marginBottom: '0.25rem' }}>
                                                        {notification.title}
                                                    </h6>
                                                    {!notification.is_read && (
                                                        <div style={{
                                                            width: '8px',
                                                            height: '8px',
                                                            borderRadius: '50%',
                                                            background: 'var(--primary)',
                                                            flexShrink: 0
                                                        }} />
                                                    )}
                                                </div>
                                                <p style={{
                                                    margin: 0,
                                                    fontSize: 'var(--font-size-sm)',
                                                    color: 'var(--text-secondary)'
                                                }}>
                                                    {notification.message}
                                                </p>
                                                <p style={{
                                                    margin: 0,
                                                    marginTop: '0.25rem',
                                                    fontSize: 'var(--font-size-xs)',
                                                    color: 'var(--text-muted)'
                                                }}>
                                                    {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default NotificationBell;
