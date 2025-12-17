import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import { ThemeProvider } from './contexts/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import ThemeToggle from './components/ThemeToggle';
import Home from './pages/Home';
import FindParking from './pages/FindParking';
import About from './pages/About';
import Services from './pages/Services';
import Login from './pages/Login';
import Register from './pages/Register';
import DriverDashboard from './pages/DriverDashboard';
import ManagerDashboard from './pages/ManagerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Reports from './pages/Reports';
import './styles/index.css';

function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <SocketProvider>
                    <Router>
                        <Toaster
                            position="top-right"
                            toastOptions={{
                                duration: 4000,
                                style: {
                                    background: 'var(--bg-card)',
                                    color: 'var(--text-primary)',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: 'var(--radius-md)',
                                },
                                success: {
                                    iconTheme: {
                                        primary: 'var(--success)',
                                        secondary: 'var(--bg-card)',
                                    },
                                },
                                error: {
                                    iconTheme: {
                                        primary: 'var(--error)',
                                        secondary: 'var(--bg-card)',
                                    },
                                },
                            }}
                        />

                        <Navbar />
                        <ThemeToggle />

                        <Routes>
                            {/* Public Routes */}
                            <Route path="/" element={<Home />} />
                            <Route path="/find-parking" element={<FindParking />} />
                            <Route path="/about" element={<About />} />
                            <Route path="/services" element={<Services />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />

                            {/* Protected Routes */}
                            <Route
                                path="/driver"
                                element={
                                    <ProtectedRoute allowedRoles={['driver']}>
                                        <DriverDashboard />
                                    </ProtectedRoute>
                                }
                            />

                            <Route
                                path="/manager"
                                element={
                                    <ProtectedRoute allowedRoles={['manager']}>
                                        <ManagerDashboard />
                                    </ProtectedRoute>
                                }
                            />

                            <Route
                                path="/admin"
                                element={
                                    <ProtectedRoute allowedRoles={['admin']}>
                                        <AdminDashboard />
                                    </ProtectedRoute>
                                }
                            />

                            <Route
                                path="/reports"
                                element={
                                    <ProtectedRoute allowedRoles={['manager', 'admin']}>
                                        <Reports />
                                    </ProtectedRoute>
                                }
                            />

                            {/* 404 */}
                            <Route path="*" element={
                                <div className="flex-center" style={{ minHeight: '80vh', flexDirection: 'column' }}>
                                    <h1 style={{ fontSize: '6rem', marginBottom: '1rem' }}>404</h1>
                                    <p style={{ fontSize: 'var(--font-size-xl)', color: 'var(--text-secondary)' }}>
                                        Page not found
                                    </p>
                                </div>
                            } />
                        </Routes>
                    </Router>
                </SocketProvider>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;
