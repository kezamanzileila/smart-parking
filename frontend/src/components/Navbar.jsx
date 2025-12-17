import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const location = useLocation();
    const { user, isAuthenticated } = useAuth();

    const isActive = (path) => location.pathname === path;

    const navLinks = [
        { path: '/', label: 'Home' },
        { path: '/find-parking', label: 'Find Parking' },
        { path: '/about', label: 'About' },
        { path: '/services', label: 'Services' },
    ];

    const getDashboardPath = () => {
        if (!user) return '/login';
        if (user.role === 'admin') return '/admin';
        if (user.role === 'manager') return '/manager';
        return '/driver';
    };

    return (
        <nav style={{
            background: 'var(--bg-card)',
            borderBottom: '1px solid var(--border-color)',
            position: 'sticky',
            top: 0,
            zIndex: 100,
            boxShadow: 'var(--shadow-sm)',
        }}>
            <div className="container">
                <div className="flex-between" style={{ padding: '1rem 0' }}>
                    {/* Logo */}
                    <Link to="/" style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        textDecoration: 'none'
                    }}>
                        <div style={{
                            fontSize: '2rem',
                            background: 'var(--primary-gradient)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            backgroundClip: 'text',
                            fontWeight: '800'
                        }}>
                            🅿️
                        </div>
                        <span style={{
                            fontSize: 'var(--font-size-xl)',
                            fontWeight: '700',
                            background: 'var(--primary-gradient)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            backgroundClip: 'text',
                        }}>
                            Smart Parking
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="flex gap-md" style={{
                        display: 'none',
                        '@media (min-width: 768px)': { display: 'flex' }
                    }}>
                        {navLinks.map(link => (
                            <Link
                                key={link.path}
                                to={link.path}
                                style={{
                                    padding: '0.5rem 1rem',
                                    borderRadius: 'var(--radius-md)',
                                    fontWeight: '600',
                                    color: isActive(link.path) ? 'var(--primary)' : 'var(--text-primary)',
                                    background: isActive(link.path) ? 'rgba(255, 107, 53, 0.1)' : 'transparent',
                                    transition: 'all var(--transition-fast)',
                                }}
                                onMouseEnter={(e) => {
                                    if (!isActive(link.path)) {
                                        e.target.style.background = 'var(--bg-tertiary)';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (!isActive(link.path)) {
                                        e.target.style.background = 'transparent';
                                    }
                                }}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    {/* Auth Buttons */}
                    <div className="flex gap-sm" style={{
                        display: 'none',
                        '@media (min-width: 768px)': { display: 'flex' }
                    }}>
                        {isAuthenticated ? (
                            <Link to={getDashboardPath()} className="btn btn-primary">
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link to="/login" className="btn btn-ghost">
                                    Login
                                </Link>
                                <Link to="/register" className="btn btn-primary">
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="btn btn-ghost"
                        style={{ display: 'flex', '@media (min-width: 768px)': { display: 'none' } }}
                    >
                        {isMenuOpen ? '✕' : '☰'}
                    </button>
                </div>

                {/* Mobile Menu */}
                {isMenuOpen && (
                    <div className="slide-in" style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 'var(--spacing-sm)',
                        paddingBottom: '1rem',
                        '@media (min-width: 768px)': { display: 'none' }
                    }}>
                        {navLinks.map(link => (
                            <Link
                                key={link.path}
                                to={link.path}
                                onClick={() => setIsMenuOpen(false)}
                                style={{
                                    padding: '0.75rem 1rem',
                                    borderRadius: 'var(--radius-md)',
                                    fontWeight: '600',
                                    color: isActive(link.path) ? 'var(--primary)' : 'var(--text-primary)',
                                    background: isActive(link.path) ? 'rgba(255, 107, 53, 0.1)' : 'transparent',
                                }}
                            >
                                {link.label}
                            </Link>
                        ))}
                        <div style={{
                            borderTop: '1px solid var(--border-color)',
                            paddingTop: 'var(--spacing-sm)',
                            marginTop: 'var(--spacing-sm)'
                        }}>
                            {isAuthenticated ? (
                                <Link
                                    to={getDashboardPath()}
                                    className="btn btn-primary w-full"
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        to="/login"
                                        className="btn btn-ghost w-full mb-sm"
                                        onClick={() => setIsMenuOpen(false)}
                                    >
                                        Login
                                    </Link>
                                    <Link
                                        to="/register"
                                        className="btn btn-primary w-full"
                                        onClick={() => setIsMenuOpen(false)}
                                    >
                                        Sign Up
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
