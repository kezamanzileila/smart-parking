import { Link } from 'react-router-dom';

const Services = () => {
    const services = [
        {
            icon: '🔍',
            title: 'Real-Time Parking Search',
            description: 'Find available parking spots instantly with our live availability system. No more circling the block!',
            features: ['Live availability updates', 'Multiple location support', 'Filter by price and distance']
        },
        {
            icon: '📅',
            title: 'Advanced Reservations',
            description: 'Book your parking spot in advance and guarantee your space when you arrive.',
            features: ['Reserve up to 7 days ahead', 'Flexible time slots', 'Easy cancellation']
        },
        {
            icon: '💳',
            title: 'Multiple Payment Options',
            description: 'Pay securely using your preferred method with instant confirmation.',
            features: ['MTN MoMo', 'PayPal', 'Cash payments', 'QR code receipts']
        },
        {
            icon: '🔔',
            title: 'Smart Notifications',
            description: 'Stay informed with real-time alerts about your parking sessions.',
            features: ['Booking confirmations', 'Session expiry warnings', 'Payment receipts']
        },
        {
            icon: '📊',
            title: 'Parking History',
            description: 'Access your complete parking history and download receipts anytime.',
            features: ['Detailed session logs', 'Downloadable receipts', 'Expense tracking']
        },
        {
            icon: '🎯',
            title: 'Dynamic Pricing',
            description: 'Transparent pricing with special rates for off-peak hours and long-term parking.',
            features: ['Hourly & daily rates', 'Peak hour pricing', 'Loyalty discounts']
        },
    ];

    return (
        <div>
            {/* Hero */}
            <section style={{
                background: 'linear-gradient(135deg, rgba(255, 107, 53, 0.1) 0%, rgba(78, 205, 196, 0.1) 100%)',
                padding: '3rem 0',
                textAlign: 'center'
            }}>
                <div className="container">
                    <h1 style={{ marginBottom: '1rem' }}>Our Services</h1>
                    <p style={{ fontSize: 'var(--font-size-lg)', color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
                        Everything you need for a seamless parking experience
                    </p>
                </div>
            </section>

            {/* Services Grid */}
            <section style={{ padding: '4rem 0' }}>
                <div className="container">
                    <div className="grid grid-2" style={{ gap: '2rem' }}>
                        {services.map((service, index) => (
                            <div key={index} className="card fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{service.icon}</div>
                                <h3 style={{ marginBottom: '1rem' }}>{service.title}</h3>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                                    {service.description}
                                </p>
                                <div style={{
                                    padding: '1rem',
                                    background: 'var(--bg-secondary)',
                                    borderRadius: 'var(--radius-md)'
                                }}>
                                    <h6 style={{ marginBottom: '0.75rem', color: 'var(--primary)' }}>Features:</h6>
                                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                        {service.features.map((feature, idx) => (
                                            <li key={idx} style={{
                                                padding: '0.5rem 0',
                                                borderBottom: idx < service.features.length - 1 ? '1px solid var(--border-color)' : 'none',
                                                color: 'var(--text-secondary)',
                                                fontSize: 'var(--font-size-sm)'
                                            }}>
                                                ✓ {feature}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section style={{ padding: '4rem 0', background: 'var(--bg-secondary)' }}>
                <div className="container">
                    <h2 style={{ textAlign: 'center', marginBottom: '3rem' }}>Transparent Pricing</h2>
                    <div className="grid grid-3">
                        <div className="card text-center">
                            <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>⏱️</div>
                            <h4 style={{ marginBottom: '0.5rem' }}>Hourly Parking</h4>
                            <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--primary)', margin: '1rem 0' }}>
                                $4-8/hr
                            </div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                Perfect for short stops and quick errands
                            </p>
                        </div>
                        <div className="card text-center" style={{ border: '2px solid var(--primary)' }}>
                            <div style={{
                                background: 'var(--primary)',
                                color: 'white',
                                padding: '0.25rem 0.75rem',
                                borderRadius: 'var(--radius-full)',
                                fontSize: 'var(--font-size-xs)',
                                fontWeight: '700',
                                marginBottom: '1rem',
                                display: 'inline-block'
                            }}>
                                POPULAR
                            </div>
                            <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>📅</div>
                            <h4 style={{ marginBottom: '0.5rem' }}>Daily Parking</h4>
                            <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--primary)', margin: '1rem 0' }}>
                                $30-40/day
                            </div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                Best value for all-day parking needs
                            </p>
                        </div>
                        <div className="card text-center">
                            <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🌙</div>
                            <h4 style={{ marginBottom: '0.5rem' }}>Off-Peak</h4>
                            <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--success)', margin: '1rem 0' }}>
                                30% OFF
                            </div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                Special rates for late night parking (10PM-6AM)
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Support Section */}
            <section style={{ padding: '4rem 0' }}>
                <div className="container">
                    <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
                        <h2 style={{ marginBottom: '1rem' }}>24/7 Customer Support</h2>
                        <p style={{ fontSize: 'var(--font-size-lg)', color: 'var(--text-secondary)', marginBottom: '2rem', maxWidth: '600px', margin: '0 auto 2rem' }}>
                            Our dedicated support team is always here to help you with any questions or issues.
                        </p>
                        <div className="flex-center gap-md" style={{ flexWrap: 'wrap' }}>
                            <div className="card" style={{ padding: '1.5rem', minWidth: '200px' }}>
                                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📧</div>
                                <h6>Email Support</h6>
                                <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                    support@smartparking.com
                                </p>
                            </div>
                            <div className="card" style={{ padding: '1.5rem', minWidth: '200px' }}>
                                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📞</div>
                                <h6>Phone Support</h6>
                                <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                    +250 788 123 456
                                </p>
                            </div>
                            <div className="card" style={{ padding: '1.5rem', minWidth: '200px' }}>
                                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>💬</div>
                                <h6>Live Chat</h6>
                                <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                    Available 24/7
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section style={{
                padding: '4rem 0',
                background: 'var(--primary-gradient)',
                color: 'white',
                textAlign: 'center'
            }}>
                <div className="container">
                    <h2 style={{ color: 'white', marginBottom: '1rem' }}>Ready to Get Started?</h2>
                    <p style={{ fontSize: 'var(--font-size-lg)', marginBottom: '2rem', color: 'rgba(255,255,255,0.9)' }}>
                        Join thousands of satisfied drivers today
                    </p>
                    <Link to="/register" className="btn btn-lg" style={{
                        background: 'white',
                        color: 'var(--primary)',
                        fontWeight: '700'
                    }}>
                        Sign Up Free
                    </Link>
                </div>
            </section>
        </div>
    );
};

export default Services;
