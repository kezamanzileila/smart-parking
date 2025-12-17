import { useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { QRCodeSVG } from 'qrcode.react';

const PaymentModal = ({ reservation, onClose, onSuccess }) => {
    const [paymentMethod, setPaymentMethod] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [loading, setLoading] = useState(false);
    const [paymentComplete, setPaymentComplete] = useState(false);
    const [qrCodeData, setQrCodeData] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (paymentMethod === 'mtn_momo' && !phoneNumber) {
            toast.error('Please enter your MTN MoMo phone number');
            return;
        }

        setLoading(true);
        try {
            const response = await api.post('/payments/initiate', {
                reservation_id: reservation.reservation_id,
                payment_method: paymentMethod,
                phone_number: phoneNumber || null
            });

            // Generate QR code data
            const qrData = {
                payment_id: response.data.payment.payment_id,
                reservation_id: reservation.reservation_id,
                amount: reservation.estimated_cost,
                payment_method: paymentMethod,
                slot: reservation.slot_number || 'N/A',
                timestamp: new Date().toISOString(),
                status: 'paid'
            };

            setQrCodeData(qrData);
            setPaymentComplete(true);

            if (paymentMethod === 'cash') {
                toast.success('Please pay at the parking lot');
            } else {
                toast.success('Payment processed successfully!');
            }
        } catch (error) {
            toast.error('Payment failed. Please try again.');
            console.error('Payment error:', error);
        } finally {
            setLoading(false);
        }
    };

    const downloadQRCode = () => {
        const svg = document.getElementById('payment-qr-code');
        const svgData = new XMLSerializer().serializeToString(svg);
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();

        canvas.width = 200;
        canvas.height = 200;

        img.onload = () => {
            ctx.drawImage(img, 0, 0);
            const pngUrl = canvas.toDataURL('image/png');
            const downloadLink = document.createElement('a');
            downloadLink.href = pngUrl;
            downloadLink.download = `parking-payment-${reservation.reservation_id}.png`;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
        };

        img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
    };

    const handleDone = () => {
        onSuccess();
        onClose();
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1001,
            padding: '1rem'
        }}>
            <div className="card" style={{ maxWidth: '500px', width: '100%' }}>
                <div className="flex-between mb-md">
                    <h3>{paymentComplete ? 'Payment Successful' : 'Payment'}</h3>
                    <button onClick={onClose} className="btn btn-ghost" style={{ padding: '0.5rem' }}>
                        ✕
                    </button>
                </div>

                {!paymentComplete ? (
                    <>
                        {/* Payment Summary */}
                        <div style={{
                            padding: '1rem',
                            background: 'var(--bg-secondary)',
                            borderRadius: 'var(--radius-md)',
                            marginBottom: '1.5rem'
                        }}>
                            <div className="flex-between mb-sm">
                                <span>Slot:</span>
                                <strong>{reservation.slot_number || 'N/A'}</strong>
                            </div>
                            <div className="flex-between mb-sm">
                                <span>Duration:</span>
                                <strong>{reservation.duration_hours || 1} hour(s)</strong>
                            </div>
                            <div className="flex-between" style={{
                                paddingTop: '0.5rem',
                                borderTop: '1px solid var(--border-color)',
                                fontSize: 'var(--font-size-lg)',
                                fontWeight: '700'
                            }}>
                                <span>Total Amount:</span>
                                <span style={{ color: 'var(--primary)' }}>${reservation.estimated_cost}</span>
                            </div>
                        </div>

                        {/* Payment Method Selection */}
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">Select Payment Method</label>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                    <label style={{
                                        padding: '1rem',
                                        border: `2px solid ${paymentMethod === 'mtn_momo' ? 'var(--primary)' : 'var(--border-color)'}`,
                                        borderRadius: 'var(--radius-md)',
                                        cursor: 'pointer',
                                        background: paymentMethod === 'mtn_momo' ? 'rgba(255, 107, 53, 0.1)' : 'transparent',
                                        transition: 'all 0.2s'
                                    }}>
                                        <input
                                            type="radio"
                                            name="payment_method"
                                            value="mtn_momo"
                                            checked={paymentMethod === 'mtn_momo'}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                            style={{ marginRight: '0.75rem' }}
                                        />
                                        <span style={{ fontSize: '1.2rem', marginRight: '0.5rem' }}>📱</span>
                                        <strong>MTN MoMo</strong>
                                    </label>

                                    <label style={{
                                        padding: '1rem',
                                        border: `2px solid ${paymentMethod === 'paypal' ? 'var(--primary)' : 'var(--border-color)'}`,
                                        borderRadius: 'var(--radius-md)',
                                        cursor: 'pointer',
                                        background: paymentMethod === 'paypal' ? 'rgba(255, 107, 53, 0.1)' : 'transparent',
                                        transition: 'all 0.2s'
                                    }}>
                                        <input
                                            type="radio"
                                            name="payment_method"
                                            value="paypal"
                                            checked={paymentMethod === 'paypal'}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                            style={{ marginRight: '0.75rem' }}
                                        />
                                        <span style={{ fontSize: '1.2rem', marginRight: '0.5rem' }}>💳</span>
                                        <strong>PayPal</strong>
                                    </label>

                                    <label style={{
                                        padding: '1rem',
                                        border: `2px solid ${paymentMethod === 'cash' ? 'var(--primary)' : 'var(--border-color)'}`,
                                        borderRadius: 'var(--radius-md)',
                                        cursor: 'pointer',
                                        background: paymentMethod === 'cash' ? 'rgba(255, 107, 53, 0.1)' : 'transparent',
                                        transition: 'all 0.2s'
                                    }}>
                                        <input
                                            type="radio"
                                            name="payment_method"
                                            value="cash"
                                            checked={paymentMethod === 'cash'}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                            style={{ marginRight: '0.75rem' }}
                                        />
                                        <span style={{ fontSize: '1.2rem', marginRight: '0.5rem' }}>💵</span>
                                        <strong>Cash (Pay at parking lot)</strong>
                                    </label>
                                </div>
                            </div>

                            {/* MTN MoMo Phone Number */}
                            {paymentMethod === 'mtn_momo' && (
                                <div className="form-group" style={{
                                    animation: 'fadeIn 0.3s ease-in'
                                }}>
                                    <label className="form-label">MTN MoMo Phone Number</label>
                                    <input
                                        type="tel"
                                        className="form-input"
                                        placeholder="e.g., 0780000000"
                                        value={phoneNumber}
                                        onChange={(e) => setPhoneNumber(e.target.value)}
                                        pattern="[0-9]{10}"
                                        required
                                    />
                                    <p style={{
                                        fontSize: 'var(--font-size-xs)',
                                        color: 'var(--text-secondary)',
                                        marginTop: '0.25rem'
                                    }}>
                                        Enter your 10-digit MTN MoMo number
                                    </p>
                                </div>
                            )}

                            <div className="flex gap-sm" style={{ marginTop: '1.5rem' }}>
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="btn btn-outline w-full"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-primary w-full"
                                    disabled={loading || !paymentMethod}
                                >
                                    {loading ? (
                                        <>
                                            <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div>
                                            Processing...
                                        </>
                                    ) : (
                                        `Pay $${reservation.estimated_cost}`
                                    )}
                                </button>
                            </div>
                        </form>
                    </>
                ) : (
                    /* Payment Success with QR Code */
                    <div style={{ textAlign: 'center' }}>
                        <div style={{
                            fontSize: '4rem',
                            marginBottom: '1rem',
                            animation: 'bounce 0.5s ease-in-out'
                        }}>
                            ✅
                        </div>

                        <h4 style={{ marginBottom: '0.5rem', color: 'var(--success)' }}>
                            Payment Successful!
                        </h4>

                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                            Your parking reservation is confirmed
                        </p>

                        {/* QR Code */}
                        <div style={{
                            padding: '1.5rem',
                            background: 'white',
                            borderRadius: 'var(--radius-md)',
                            display: 'inline-block',
                            marginBottom: '1rem'
                        }}>
                            <QRCodeSVG
                                id="payment-qr-code"
                                value={JSON.stringify(qrCodeData)}
                                size={200}
                                level="H"
                                includeMargin={true}
                            />
                        </div>

                        <p style={{
                            fontSize: 'var(--font-size-sm)',
                            color: 'var(--text-secondary)',
                            marginBottom: '1rem'
                        }}>
                            Scan this QR code at the parking entrance
                        </p>

                        <div style={{
                            padding: '1rem',
                            background: 'var(--bg-secondary)',
                            borderRadius: 'var(--radius-md)',
                            marginBottom: '1.5rem',
                            textAlign: 'left'
                        }}>
                            <div className="flex-between mb-xs">
                                <span style={{ fontSize: 'var(--font-size-sm)' }}>Payment ID:</span>
                                <strong style={{ fontSize: 'var(--font-size-sm)' }}>
                                    {qrCodeData?.payment_id?.substring(0, 8)}...
                                </strong>
                            </div>
                            <div className="flex-between mb-xs">
                                <span style={{ fontSize: 'var(--font-size-sm)' }}>Amount Paid:</span>
                                <strong style={{ fontSize: 'var(--font-size-sm)', color: 'var(--success)' }}>
                                    ${qrCodeData?.amount}
                                </strong>
                            </div>
                            <div className="flex-between">
                                <span style={{ fontSize: 'var(--font-size-sm)' }}>Method:</span>
                                <strong style={{ fontSize: 'var(--font-size-sm)' }}>
                                    {qrCodeData?.payment_method?.toUpperCase().replace('_', ' ')}
                                </strong>
                            </div>
                        </div>

                        <div className="flex gap-sm">
                            <button
                                onClick={downloadQRCode}
                                className="btn btn-outline w-full"
                            >
                                📥 Download QR Code
                            </button>
                            <button
                                onClick={handleDone}
                                className="btn btn-primary w-full"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes bounce {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
      `}</style>
        </div>
    );
};

export default PaymentModal;
