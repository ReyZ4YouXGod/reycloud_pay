const midtransClient = require('midtrans-client');

export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ message: 'Method Not Allowed' });

    try {
        // Cek apakah key ada
        if (!process.env.MIDTRANS_SERVER_KEY) {
            throw new Error("Server Key missing in Environment Variables");
        }

        const snap = new midtransClient.Snap({
            isProduction: false,
            serverKey: process.env.MIDTRANS_SERVER_KEY,
            clientKey: process.env.MIDTRANS_CLIENT_KEY
        });

        const { amount, customerName, orderId } = req.body;

        const parameter = {
            "transaction_details": {
                "order_id": orderId,
                "gross_amount": parseInt(amount)
            },
            "customer_details": { "first_name": customerName },
            "enabled_payments": ["gopay", "shopeepay", "other_qris"]
        };

        const transaction = await snap.createTransaction(parameter);
        
        // Pastikan token terkirim
        console.log("Token Generated:", transaction.token);
        return res.status(200).json({ token: transaction.token });

    } catch (error) {
        console.error("Midtrans Error:", error.message);
        return res.status(500).json({ error: error.message });
    }
}
