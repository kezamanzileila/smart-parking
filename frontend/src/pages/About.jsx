import { Link } from 'react-router-dom';

const About = () => {
    return (
        <div>
            {/* Hero */}
            <section style={{
                background: 'linear-gradient(135deg, rgba(255, 107, 53, 0.1) 0%, rgba(78, 205, 196, 0.1) 100%)',
                padding: '3rem 0',
                textAlign: 'center'
            }}>
                <div className="container">
                    <h1 style={{ marginBottom: '1rem' }}>About Smart Parking</h1>
                    <p style={{ fontSize: 'var(--font-size-lg)', color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
                        Revolutionizing urban parking with smart technology
                    </p>
                </div>
            </section>

            {/* Mission */}
            <section style={{ padding: '4rem 0' }}>
                <div className="container">
                    <div className="grid grid-2" style={{ alignItems: 'center', gap: '3rem' }}>
                        <div>
                            <h2 style={{ marginBottom: '1rem' }}>Our Mission</h2>
                            <p style={{ fontSize: 'var(--font-size-lg)', marginBottom: '1rem' }}>
                                To eliminate the stress of finding parking by providing a seamless, technology-driven solution that saves time, reduces traffic congestion, and improves urban mobility.
                            </p>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                We believe that parking should be simple, accessible, and stress-free for everyone. Our platform connects drivers with available parking spots in real-time, making urban parking efficient and convenient.
                            </p>
                        </div>
                        <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
                            <div style={{ fontSize: '5rem', marginBottom: '1rem' }}>🎯</div>
                            <h3 style={{ marginBottom: '1rem' }}>Our Vision</h3>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                To become the leading smart parking solution in Rwanda and beyond, transforming how people park in cities.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Values */}
            <section style={{ padding: '4rem 0', background: 'var(--bg-secondary)' }}>
                <div className="container">
                    <h2 style={{ textAlign: 'center', marginBottom: '3rem' }}>Our Values</h2>
                    <div className="grid grid-3">
                        <div className="card text-center">
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💡</div>
                            <h4 style={{ marginBottom: '0.5rem' }}>Innovation</h4>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                Leveraging cutting-edge technology to solve real-world problems
                            </p>
                        </div>
                        <div className="card text-center">
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🤝</div>
                            <h4 style={{ marginBottom: '0.5rem' }}>Reliability</h4>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                Providing dependable service you can count on every day
                            </p>
                        </div>
                        <div className="card text-center">
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🌟</div>
                            <h4 style={{ marginBottom: '0.5rem' }}>Excellence</h4>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                Committed to delivering the best parking experience possible
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Technology */}
            <section style={{ padding: '4rem 0' }}>
                <div className="container">
                    <h2 style={{ textAlign: 'center', marginBottom: '3rem' }}>Powered by Technology</h2>
                    <div className="grid grid-2" style={{ gap: '2rem' }}>
                        <div className="card">
                            <h4 style={{ marginBottom: '1rem' }}>🔌 Real-Time Updates</h4>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                Our WebSocket technology ensures you always see the latest parking availability, updated in real-time as spots become available or occupied.
                            </p>
                        </div>
                        <div className="card">
                            <h4 style={{ marginBottom: '1rem' }}>🔐 Secure Payments</h4>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                Industry-standard encryption and secure payment gateways protect your financial information at every transaction.
                            </p>
                        </div>
                        <div className="card">
                            <h4 style={{ marginBottom: '1rem' }}>📱 Mobile-First Design</h4>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                Responsive design ensures a seamless experience whether you're on your phone, tablet, or desktop.
                            </p>
                        </div>
                        <div className="card">
                            <h4 style={{ marginBottom: '1rem' }}>🎯 Smart Algorithms</h4>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                Dynamic pricing and intelligent slot allocation optimize parking efficiency and availability.
                            </p>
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
                    <h2 style={{ color: 'white', marginBottom: '1rem' }}>Join Us Today</h2>
                    <p style={{ fontSize: 'var(--font-size-lg)', marginBottom: '2rem', color: 'rgba(255,255,255,0.9)' }}>
                        Experience the future of parking
                    </p>
                    <Link to="/register" className="btn btn-lg" style={{
                        background: 'white',
                        color: 'var(--primary)',
                        fontWeight: '700'
                    }}>
                        Get Started Now
                    </Link>
                </div>
            </section>
        </div>
    );
};

export default About;
