const midtransClient = require('midtrans-client');

export default async function handler(req, res) {
    // Hanya izinkan metode POST
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    try {
        const snap = new midtransClient.Snap({
            isProduction: false, // Ubah ke true jika sudah rilis resmi
            serverKey: process.env.MIDTRANS_SERVER_KEY,
            clientKey: process.env.MIDTRANS_CLIENT_KEY
        });

        const { amount, customerName, orderId } = req.body;

        const parameter = {
            "transaction_details": {
                "order_id": orderId,
                "gross_amount": parseInt(amount)
            },
            "customer_details": {
                "first_name": customerName
            },
            "enabled_payments": ["gopay", "shopeepay", "other_qris", "bank_transfer"],
            "usage_limit": 1
        };

        const transaction = await snap.createTransaction(parameter);
        
        return res.status(200).json({ 
            token: transaction.token 
        });

    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}
