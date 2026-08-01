import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.post("/api/paystack/initialize", async (req, res) => {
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
        res.status(response.ok ? 200 : 400).json(data);
    } catch (error) {
        console.error("Initialize error:", error);
        res.status(500).json({ status: false, message: "Payment initialization failed" });
    }
});

app.get("/api/paystack/verify/:reference", async (req, res) => {
    try {
        const { reference } = req.params;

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
        res.status(response.ok ? 200 : 400).json(data);
    } catch (error) {
        console.error("Verify error:", error);
        res.status(500).json({ status: false, message: "Payment verification failed" });
    }
});

app.listen(3001, () => {
    console.log("Paystack server running on http://localhost:3001");
});