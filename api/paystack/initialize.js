export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({ status: false, message: "Method not allowed" });
    }

    try {
        const { email, amount, metadata } = req.body;

        const response = await fetch("https://api.paystack.co/transaction/initialize", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                email,
                amount,
                currency: "GHS",
                metadata,
            }),
        });

        const data = await response.json();
        return res.status(response.ok ? 200 : 400).json(data);
    } catch (error) {
        console.error("Initialize error:", error);
        return res.status(500).json({
            status: false,
            message: "Payment initialization failed",
        });
    }
}