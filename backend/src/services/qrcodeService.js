import QRCode from 'qrcode';

/**
 * Generate QR code for payment confirmation
 * @param {Object} paymentData - Payment information
 * @returns {Promise<string>} Base64 encoded QR code image
 */
export async function generatePaymentQR(paymentData) {
    try {
        const qrData = JSON.stringify({
            payment_id: paymentData.payment_id,
            reservation_id: paymentData.reservation_id,
            amount: paymentData.amount,
            payment_method: paymentData.payment_method,
            timestamp: paymentData.created_at,
            status: 'paid'
        });

        // Generate QR code as base64 data URL
        const qrCodeDataURL = await QRCode.toDataURL(qrData, {
            errorCorrectionLevel: 'H',
            type: 'image/png',
            quality: 0.95,
            margin: 1,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            },
            width: 300
        });

        return qrCodeDataURL;
    } catch (error) {
        console.error('Error generating QR code:', error);
        throw new Error('Failed to generate QR code');
    }
}

/**
 * Generate QR code for reservation confirmation
 * @param {Object} reservationData - Reservation information
 * @returns {Promise<string>} Base64 encoded QR code image
 */
export async function generateReservationQR(reservationData) {
    try {
        const qrData = JSON.stringify({
            reservation_id: reservationData.reservation_id,
            slot_number: reservationData.slot_number,
            lot_name: reservationData.lot_name,
            start_time: reservationData.start_time,
            end_time: reservationData.end_time,
            license_plate: reservationData.license_plate
        });

        const qrCodeDataURL = await QRCode.toDataURL(qrData, {
            errorCorrectionLevel: 'H',
            type: 'image/png',
            quality: 0.95,
            margin: 1,
            width: 300
        });

        return qrCodeDataURL;
    } catch (error) {
        console.error('Error generating QR code:', error);
        throw new Error('Failed to generate QR code');
    }
}
