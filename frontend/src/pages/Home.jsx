import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
    const { isAuthenticated } = useAuth();

    const features = [
        {
            icon: '🎯',
            title: 'Real-Time Availability',
            description: 'See available parking spots in real-time and never waste time searching for parking.'
        },
        {
            icon: '📱',
            title: 'Easy Booking',
            description: 'Reserve your parking spot in advance with just a few taps on your phone.'
        },
        {
            icon: '💳',
            title: 'Secure Payments',
            description: 'Multiple payment options including MTN MoMo, PayPal, and cash payments.'
        },
        {
            icon: '🔔',
            title: 'Smart Notifications',
            description: 'Get notified about your reservation status, payment confirmations, and more.'
        },
        {
            icon: '📊',
            title: 'Parking History',
            description: 'Track all your parking sessions and access receipts anytime, anywhere.'
        },
        {
            icon: '🌍',
            title: 'Multiple Locations',
            description: 'Find parking across multiple locations in the city with one account.'
        },
    ];

    const steps = [
        {
            number: '1',
            title: 'Find Parking',
            description: 'Browse available parking lots and see real-time availability'
        },
        {
            number: '2',
            title: 'Reserve Spot',
            description: 'Select your preferred spot and time duration'
        },
        {
            number: '3',
            title: 'Pay Securely',
            description: 'Complete payment using your preferred method'
        },
        {
            number: '4',
            title: 'Park & Go',
            description: 'Show your QR code and park with confidence'
        },
    ];

    return (
        <div>
            {/* Hero Section */}
            <section style={{
                background: 'linear-gradient(135deg, rgba(255, 107, 53, 0.1) 0%, rgba(78, 205, 196, 0.1) 100%)',
                padding: '4rem 0',
                textAlign: 'center'
            }}>
                <div className="container">
                    <div className="fade-in">
                        <h1 style={{
                            fontSize: 'var(--font-size-5xl)',
                            marginBottom: '1rem',
                            background: 'var(--primary-gradient)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            backgroundClip: 'text',
                        }}>
                            Smart Parking Made Simple
                        </h1>
                        <p style={{
                            fontSize: 'var(--font-size-xl)',
                            color: 'var(--text-secondary)',
                            maxWidth: '600px',
                            margin: '0 auto 2rem'
                        }}>
                            Find, reserve, and pay for parking in seconds. Never circle the block again.
                        </p>
                        <div className="flex-center gap-md" style={{ flexWrap: 'wrap' }}>
                            {isAuthenticated ? (
                                <Link to="/find-parking" className="btn btn-primary btn-lg">
                                    Find Parking Now
                                </Link>
                            ) : (
                                <>
                                    <Link to="/register" className="btn btn-primary btn-lg">
                                        Get Started Free
                                    </Link>
                                    <Link to="/find-parking" className="btn btn-outline btn-lg">
                                        Browse Locations
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-3 mt-xl" style={{ maxWidth: '800px', margin: '3rem auto 0' }}>
                        <div className="card text-center">
                            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🅿️</div>
                            <h3 style={{ color: 'var(--primary)' }}>500+</h3>
                            <p>Parking Spots</p>
                        </div>
                        <div className="card text-center">
                            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>👥</div>
                            <h3 style={{ color: 'var(--success)' }}>10K+</h3>
                            <p>Happy Drivers</p>
                        </div>
                        <div className="card text-center">
                            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>⭐</div>
                            <h3 style={{ color: 'var(--warning)' }}>4.9/5</h3>
                            <p>User Rating</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section style={{ padding: '4rem 0', background: 'var(--bg-secondary)' }}>
                <div className="container">
                    <div className="text-center mb-xl">
                        <h2 style={{ marginBottom: '1rem' }}>Why Choose Smart Parking?</h2>
                        <p style={{ fontSize: 'var(--font-size-lg)', color: 'var(--text-secondary)' }}>
                            Everything you need for a seamless parking experience
                        </p>
                    </div>

                    <div className="grid grid-3">
                        {features.map((feature, index) => (
                            <div key={index} className="card fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{feature.icon}</div>
                                <h4 style={{ marginBottom: '0.5rem' }}>{feature.title}</h4>
                                <p style={{ color: 'var(--text-secondary)' }}>{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section style={{ padding: '4rem 0' }}>
                <div className="container">
                    <div className="text-center mb-xl">
                        <h2 style={{ marginBottom: '1rem' }}>How It Works</h2>
                        <p style={{ fontSize: 'var(--font-size-lg)', color: 'var(--text-secondary)' }}>
                            Get started in 4 simple steps
                        </p>
                    </div>

                    <div className="grid grid-4">
                        {steps.map((step, index) => (
                            <div key={index} className="text-center fade-in" style={{ animationDelay: `${index * 0.15}s` }}>
                                <div style={{
                                    width: '80px',
                                    height: '80px',
                                    borderRadius: '50%',
                                    background: 'var(--primary-gradient)',
                                    color: 'white',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '2rem',
                                    fontWeight: '700',
                                    margin: '0 auto 1rem',
                                    boxShadow: 'var(--shadow-md)'
                                }}>
                                    {step.number}
                                </div>
                                <h4 style={{ marginBottom: '0.5rem' }}>{step.title}</h4>
                                <p style={{ color: 'var(--text-secondary)' }}>{step.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section style={{
                padding: '4rem 0',
                background: 'var(--primary-gradient)',
                color: 'white',
                textAlign: 'center'
            }}>
                <div className="container">
                    <h2 style={{ color: 'white', marginBottom: '1rem' }}>
                        Ready to Park Smarter?
                    </h2>
                    <p style={{ fontSize: 'var(--font-size-lg)', marginBottom: '2rem', color: 'rgba(255,255,255,0.9)' }}>
                        Join thousands of drivers who've simplified their parking experience
                    </p>
                    {!isAuthenticated && (
                        <Link to="/register" className="btn btn-lg" style={{
                            background: 'white',
                            color: 'var(--primary)',
                            fontWeight: '700'
                        }}>
                            Sign Up Now - It's Free!
                        </Link>
                    )}
                </div>
            </section>

            {/* Footer */}
            <footer style={{
                background: 'var(--bg-card)',
                borderTop: '1px solid var(--border-color)',
                padding: '3rem 0 1rem'
            }}>
                <div className="container">
                    <div className="grid grid-4 mb-lg">
                        <div>
                            <h5 style={{ marginBottom: '1rem' }}>Smart Parking</h5>
                            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                Making parking simple, smart, and stress-free.
                            </p>
                        </div>
                        <div>
                            <h6 style={{ marginBottom: '1rem' }}>Quick Links</h6>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <Link to="/find-parking" style={{ fontSize: 'var(--font-size-sm)' }}>Find Parking</Link>
                                <Link to="/about" style={{ fontSize: 'var(--font-size-sm)' }}>About Us</Link>
                                <Link to="/services" style={{ fontSize: 'var(--font-size-sm)' }}>Services</Link>
                            </div>
                        </div>
                        <div>
                            <h6 style={{ marginBottom: '1rem' }}>Support</h6>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <a href="#" style={{ fontSize: 'var(--font-size-sm)' }}>Help Center</a>
                                <a href="#" style={{ fontSize: 'var(--font-size-sm)' }}>Contact Us</a>
                                <a href="#" style={{ fontSize: 'var(--font-size-sm)' }}>FAQ</a>
                            </div>
                        </div>
                        <div>
                            <h6 style={{ marginBottom: '1rem' }}>Contact</h6>
                            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                📧 support@smartparking.com<br />
                                📞 +250 788 123 456<br />
                                📍 Kigali, Rwanda
                            </p>
                        </div>
                    </div>
                    <div style={{
                        borderTop: '1px solid var(--border-color)',
                        paddingTop: '1rem',
                        textAlign: 'center',
                        color: 'var(--text-secondary)',
                        fontSize: 'var(--font-size-sm)'
                    }}>
                        <p>&copy; 2024 Smart Parking System. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Home;
