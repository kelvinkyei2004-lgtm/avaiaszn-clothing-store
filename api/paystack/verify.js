export default async function handler(req, res) {
    if (req.method !== "GET") {
        return res.status(405).json({ status: false, message: "Method not allowed" });
    }

    try {
        const { reference } = req.query;

        if (!reference) {
            return res.status(400).json({
                status: false,
                message: "Missing transaction reference",
            });
        }

        const response = await fetch(
            `https://api.paystack.co/transaction/verify/${reference}`,
            {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
                },
            }
        );

        const data = await response.json();
        return res.status(response.ok ? 200 : 400).json(data);
    } catch (error) {
        console.error("Verify error:", error);
        return res.status(500).json({
            status: false,
            message: "Payment verification failed",
        });
    }
}