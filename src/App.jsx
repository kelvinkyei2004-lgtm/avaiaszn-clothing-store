import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import emailjs from "@emailjs/browser";
import PaystackPop from "@paystack/inline-js";
import { auth, db } from "./firebase";
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    sendPasswordResetEmail
} from "firebase/auth";
import {
    collection,
    addDoc,
    getDocs,
    serverTimestamp,
    query,
    where,
    setDoc,
    doc
} from "firebase/firestore";
export default function App() {
    const sizes = ["S", "M", "L", "XL", "XXL"];
    const outOfStockSizes = ["S"];
    const tees = [
        {
            name: "WDDN TEE",
            color: "White",
            front: "/images/products/white-front.png",
            back: "/images/products/white-back.png",
            price: "GHS 200",
        },
        {
            name: "WDDN TEE",
            color: "White",
            front: "/images/products/white-red-logo.png",
            back: "/images/products/white-back-red-design.png",
            price: "GHS 200",
        },
        {
            name: "NYT TEE",
            color: "White",
            front: "/images/products/white-avaia-chest.png",
            back: "/images/products/white-avaia-chest-back.png",
            price: "GHS 200",
        },
        {
            name: "CANATEE",
            color: "White",
            front: "/images/products/white-avaia-circle.png",
            back: "/images/products/white-avaia-circle-back.png",
            price: "GHS 200",
        },
        {
            name: "NGYN TEE",
            color: "White",
            front: "/images/products/white-avaia-design.png",
            back: "/images/products/white-avaia-back.png",
            price: "GHS 200",
        },
        {
            name: "FBN TEE",
            color: "White",
            front: "/images/products/fbn-white-front.png",
            back: "/images/products/fbn-white-back.png",
            price: "GHS 250",
        },
        {
            name: "WDDN TEE",
            color: "Black",
            front: "/images/products/black-front.png",
            back: "/images/products/black-back.png",
            price: "GHS 200",
        },
        {
            name: "WDDN TEE",
            color: "Black",
            front: "/images/products/black-red-logo.png",
            back: "/images/products/black-back-red-design.png",
            price: "GHS 200",
        },
        {
            name: "NYT TEE",
            color: "Black",
            front: "/images/products/black-avaia-chest.png",
            back: "/images/products/black-avaia-chest-back.png",
            price: "GHS 200",
        },
        {
            name: "CANATEE",
            color: "Black",
            front: "/images/products/black-avaia-circle.png",
            back: "/images/products/black-avaia-circle-back.png",
            price: "GHS 200",
        },
        {
            name: "NGYN TEE",
            color: "Black",
            front: "/images/products/black-avaia-design.png",
            back: "/images/products/black-avaia-back.png",
            price: "GHS 200",
        },
        {
            name: "FBN TEE",
            color: "Black",
            front: "/images/products/fbn-black-front.png",
            back: "/images/products/fbn-black-back.png",
            price: "GHS 250",
        },
    ];
    const [searchTerm, setSearchTerm] = useState("");
    const [isStoreLive, setIsStoreLive] = useState(true);



    const handleSearchSubmit = (e) => {
        e.preventDefault();
        const shopSection = document.getElementById("shop");
        if (shopSection) {
            shopSection.scrollIntoView({ behavior: "smooth" });
        }
    };
    const [selectedColor, setSelectedColor] = useState("All");
    const [selectedTee, setSelectedTee] = useState(null);
    const [cartItems, setCartItems] = useState(() => {
        const savedCart = localStorage.getItem("avaia_cart");
        return savedCart ? JSON.parse(savedCart) : [];
    });
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [orderReference, setOrderReference] = useState("");
    const [selectedSize, setSelectedSize] = useState("");
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
    const [lastPaidTotal, setLastPaidTotal] = useState(0);
    const [isOrderSuccessOpen, setIsOrderSuccessOpen] = useState(false);
    const [isPaymentCancelledOpen, setIsPaymentCancelledOpen] = useState(false);
    const [isPaymentFailedOpen, setIsPaymentFailedOpen] = useState(false);
    const [isSignOutSuccessOpen, setIsSignOutSuccessOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [user, setUser] = useState(null);
    const [isAuthOpen, setIsAuthOpen] = useState(false);
    const [authMode, setAuthMode] = useState("signin");
    const [authPromptMessage, setAuthPromptMessage] = useState("");
    const [authErrorMessage, setAuthErrorMessage] = useState("");
    const [pendingCheckout, setPendingCheckout] = useState(false);
    const [authForm, setAuthForm] = useState({
        email: "",
        password: "",
    });
    const [isForgotPasswordSuccessOpen, setIsForgotPasswordSuccessOpen] = useState(false);
    const [isForgotPasswordLoading, setIsForgotPasswordLoading] = useState(false);

    const [orders, setOrders] = useState([]);
    const [isOrdersOpen, setIsOrdersOpen] = useState(false);
    const [isTrackOrderOpen, setIsTrackOrderOpen] = useState(false);
    const [trackOrderForm, setTrackOrderForm] = useState({
        reference: "",
        email: "",
    });
    const [trackedOrder, setTrackedOrder] = useState(null);
    const [trackOrderMessage, setTrackOrderMessage] = useState("");
    const [waitlistEmail, setWaitlistEmail] = useState("");
const [waitlistSuccess, setWaitlistSuccess] = useState("");
    const [waitlistError, setWaitlistError] = useState("");

    const SALE_PERCENT = 0;
    const isWebsiteDiscountActive = false;

    const getNumericPrice = (price) => Number(String(price).replace(/[^0-9.]/g, ""));

    const getDiscountedPrice = (price) => {
        const numericPrice = getNumericPrice(price);
        return isWebsiteDiscountActive
            ? numericPrice * (1 - SALE_PERCENT / 100)
            : numericPrice;
    };
    const [checkoutForm, setCheckoutForm] = useState({
        fullName: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        state: "",
        country: "Ghana",
        postalCode: "",
        zip: "",
    });
    const filteredTees = tees.filter((tee) => {
        const query = searchTerm.trim().toLowerCase();

        const matchesSearch =
            !query ||
            tee.name.toLowerCase().includes(query) ||
            tee.color.toLowerCase().includes(query);

        const matchesColor =
            selectedColor === "All" || tee.color === selectedColor;

        return matchesSearch && matchesColor;
    });
    const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

    const cartSubtotal = cartItems.reduce(
        (total, item) => total + getDiscountedPrice(item.price) * item.quantity,
        0
    );

    useEffect(() => {
        localStorage.setItem("avaia_cart", JSON.stringify(cartItems));
    }, [cartItems]);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            setUser(currentUser);

            if (currentUser) {
                await ensureUserProfile(currentUser);
                await loadUserOrders(currentUser);
            } else {
                setOrders([]);
            }
        });

        return () => unsubscribe();
    }, []);

 

    const ensureUserProfile = async (currentUser) => {
        if (!currentUser) return;

        try {
            await setDoc(
                doc(db, "users", currentUser.uid),
                {
                    email: currentUser.email || "",
                    createdAt: serverTimestamp(),
                },
                { merge: true }
            );
        } catch (error) {
            console.error("Ensure user profile error:", error);
        }
    };

    const handleAuthSubmit = async (e) => {
        e.preventDefault();
        setAuthErrorMessage("");

        if (!authForm.email || !authForm.password) {
            setAuthErrorMessage("Please enter your email and password.");
            return;
        }

        try {
            if (authMode === "signup") {
                const userCredential = await createUserWithEmailAndPassword(
                    auth,
                    authForm.email,
                    authForm.password
                );
                await ensureUserProfile(userCredential.user);
            } else {
                await signInWithEmailAndPassword(auth, authForm.email, authForm.password);
            }

            setAuthForm({
                email: "",
                password: "",
            });
            setAuthErrorMessage("");
            setIsAuthOpen(false);

            if (pendingCheckout) {
                setPendingCheckout(false);
                setAuthPromptMessage("");
                setIsCheckoutOpen(true);
            } else {
                setAuthPromptMessage("");
            }
        } catch (error) {
            console.error("Auth error:", error);

            let message = "Something went wrong. Please try again.";

            if (error.code === "auth/email-already-in-use") {
                message = "This email is already in use. Sign in instead or use another email.";
            } else if (error.code === "auth/invalid-credential") {
                message = "Invalid email or password.";
            } else if (error.code === "auth/weak-password") {
                message = "Password should be at least 6 characters.";
            } else if (error.code === "auth/invalid-email") {
                message = "Please enter a valid email address.";
            }

            setAuthErrorMessage(message);
        }
    };

    const handleForgotPassword = async () => {
        if (!authForm.email) {
            alert("Please enter your email first.");
            return;
        }

        try {
            setIsForgotPasswordLoading(true);
            await sendPasswordResetEmail(auth, authForm.email);
            setIsAuthOpen(false);
            setIsForgotPasswordSuccessOpen(true);
        } catch (error) {
            console.error("Forgot password error:", error);
            alert(error.message);
        } finally {
            setIsForgotPasswordLoading(false);
        }
    };

    const handleSignOut = async () => {
        try {
            await signOut(auth);
            setIsSignOutSuccessOpen(true);
        } catch (error) {
            console.error("Sign out error:", error);
            alert("Could not sign out.");
        }
    };

    const loadUserOrders = async (currentUser = user) => {
        if (!currentUser) {
            setOrders([]);
            return;
        }

        try {
            const ordersRef = collection(db, "users", currentUser.uid, "orders");
            const snapshot = await getDocs(ordersRef);

            const orderList = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            }));

            orderList.sort((a, b) => {
                const aTime = a.createdAt?.seconds || 0;
                const bTime = b.createdAt?.seconds || 0;
                return bTime - aTime;
            });

            setOrders(orderList);
        } catch (error) {
            console.error("Load orders error:", error);
        }
    };

    const saveOrderToFirestore = async (reference) => {
        const orderPayload = {
            reference,
            customerName: checkoutForm.fullName,
            customerEmail: checkoutForm.email,
            customerPhone: checkoutForm.phone,
            customerAddress: checkoutForm.address,
            customerCity: checkoutForm.city,
            customerState: checkoutForm.state,
            customerCountry: checkoutForm.country,
            customerPostalCode: checkoutForm.postalCode,
            customerZip: checkoutForm.zip,
            items: cartItems,
            itemCount: cartCount,
            total: cartSubtotal,
            userId: user ? user.uid : null,
            orderStatus: "Order Received",
            createdAt: serverTimestamp(),
        };

        try {
            if (user) {
                await addDoc(collection(db, "users", user.uid, "orders"), orderPayload);
            }

            await addDoc(collection(db, "orders"), orderPayload);

            if (user) {
                await loadUserOrders(user);
            }
        } catch (error) {
            console.error("Save order error:", error);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case "Order Received":
                return {
                    label: "Order Received",
                    className: "bg-neutral-200 text-neutral-700",
                    icon: "🧾",
                };
            case "Processing":
                return {
                    label: "Processing",
                    className: "bg-yellow-100 text-yellow-700",
                    icon: "⚙️",
                };
            case "Shipped":
                return {
                    label: "Shipped",
                    className: "bg-blue-100 text-blue-700",
                    icon: "📦",
                };
            case "Out for Delivery":
                return {
                    label: "Out for Delivery",
                    className: "bg-purple-100 text-purple-700",
                    icon: "🚚",
                };
            case "Delivered":
                return {
                    label: "Delivered",
                    className: "bg-green-100 text-green-700",
                    icon: "✅",
                };
            case "Cancelled":
                return {
                    label: "Cancelled",
                    className: "bg-red-100 text-red-700",
                    icon: "❌",
                };
            default:
                return {
                    label: "Order Received",
                    className: "bg-neutral-200 text-neutral-700",
                    icon: "🧾",
                };
        }
    };

    const handleTrackOrderSearch = async (e) => {
        e.preventDefault();

        if (!trackOrderForm.reference || !trackOrderForm.email) {
            setTrackOrderMessage("Please enter your order reference and email.");
            setTrackedOrder(null);
            return;
        }

        try {
            const ordersRef = collection(db, "orders");
            const q = query(
                ordersRef,
                where("reference", "==", trackOrderForm.reference.trim()),
                where("customerEmail", "==", trackOrderForm.email.trim())
            );

            const snapshot = await getDocs(q);

            if (snapshot.empty) {
                setTrackedOrder(null);
                setTrackOrderMessage("No order was found with that reference and email.");
                return;
            }

            const doc = snapshot.docs[0];
            setTrackedOrder({
                id: doc.id,
                ...doc.data(),
            });
            setTrackOrderMessage("");
        } catch (error) {
            console.error("Track order error:", error);
            setTrackedOrder(null);
            setTrackOrderMessage("Something went wrong while tracking your order.");
        }
    };

    const sendWaitlistConfirmationEmail = async (email) => {
        const templateParams = {
            to_email: email,
            name: "there",
            message: "You’ve successfully joined the AVAIA waitlist. We’ll notify you as soon as new goods arrive and the store reopens.",
        };

        await emailjs.send(
            import.meta.env.VITE_EMAILJS_WAITLIST_SERVICE_ID,
            import.meta.env.VITE_EMAILJS_WAITLIST_TEMPLATE_ID,
            templateParams,
            {
                publicKey: import.meta.env.VITE_EMAILJS_WAITLIST_PUBLIC_KEY,
            }
        );
    };

    const handleWaitlistSubmit = async (e) => {
        e.preventDefault();
        setWaitlistSuccess("");
        setWaitlistError("");

        if (!waitlistEmail.trim()) {
            setWaitlistError("Please enter your email address.");
            return;
        }

        try {
            await addDoc(collection(db, "waitlist"), {
                email: waitlistEmail.trim(),
                createdAt: serverTimestamp(),
            });

            try {
                await sendWaitlistConfirmationEmail(waitlistEmail.trim());
            } catch (emailError) {
                console.error("Waitlist confirmation email error:", emailError);
            }

            setWaitlistSuccess("You’re on the list. We’ll email you when the new drop is live.");
            setWaitlistEmail("");
        } catch (error) {
            console.error("Waitlist error:", error);
            setWaitlistError("We couldn’t save your email right now. Please try again.");
        }
    };

    const sendOrderEmail = async () => {
        const orderItems = cartItems
            .map(
                (item) =>
                    `${item.name} | ${item.color} | Size: ${item.size} | Qty: ${item.quantity} | Total: GHS ${(getDiscountedPrice(item.price) * item.quantity).toFixed(2)}`
            )
            .join("\n");

        const templateParams = {
            customer_name: checkoutForm.fullName,
            customer_email: checkoutForm.email,
            customer_phone: checkoutForm.phone,
            customer_address: checkoutForm.address,
            customer_city: checkoutForm.city,
            customer_state: checkoutForm.state,
            customer_country: checkoutForm.country,
            customer_postal_code: checkoutForm.postalCode,
            customer_zip: checkoutForm.zip,
            order_items: orderItems,
            order_count: cartCount,
            order_total: cartSubtotal.toFixed(2),
        };

        await emailjs.send(
            import.meta.env.VITE_EMAILJS_ORDER_SERVICE_ID,
            import.meta.env.VITE_EMAILJS_ORDER_TEMPLATE_ID,
            templateParams,
            {
                publicKey: import.meta.env.VITE_EMAILJS_ORDER_PUBLIC_KEY,
            }
        );
    };

    const initializePaystackPayment = async () => {
        if (
            !checkoutForm.fullName ||
            !checkoutForm.email ||
            !checkoutForm.phone ||
            !checkoutForm.address ||
            !checkoutForm.city ||
            !checkoutForm.state ||
            !checkoutForm.country
         ) {
            alert("Please fill in all required checkout fields.");
            return;
        }

        if (cartItems.length === 0) {
            alert("Your cart is empty.");
            return;
        }

        try {
            const response = await fetch("/api/paystack/initialize", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: checkoutForm.email,
                    amount: Math.round(cartSubtotal * 100),
                    metadata: {
                        customer_name: checkoutForm.fullName,
                        customer_phone: checkoutForm.phone,
                        customer_address: checkoutForm.address,
                        customer_city: checkoutForm.city,
                        customer_state: checkoutForm.state,
                        customer_country: checkoutForm.country,
                        customer_postal_code: checkoutForm.postalCode,
                        customer_zip: checkoutForm.zip,
                        cart_items: cartItems,
                    },
                }),
            });

            const result = await response.json();
            console.log("INIT RESPONSE:", result);

            if (!result.status || !result.data) {
                alert(result.message || "Could not initialize payment.");
                return;
            }

            const popup = new PaystackPop();

            popup.resumeTransaction(result.data.access_code, {
                onSuccess: async (transaction) => {
                    try {
                        const verifyResponse = await fetch(
                            `/api/paystack/verify?reference=${transaction.reference}`
                        );

                        const verifyResult = await verifyResponse.json();

                        if (verifyResult.status && verifyResult.data?.status === "success") {
                            const paidReference = verifyResult.data.reference || "";

                            let saveWorked = false;

                            try {
                                await saveOrderToFirestore(paidReference);
                                saveWorked = true;
                            } catch (error) {
                                console.error("Firestore save failed:", error);
                            }

                            try {
                                await sendOrderEmail();
                            } catch (error) {
                                console.error("Order email failed:", error);
                            }

                            if (!saveWorked) {
                                alert("Payment was received, but the order could not be saved. Please contact support with your payment reference: " + paidReference);
                                return;
                            }

                            setOrderReference(paidReference);
                            setLastPaidTotal(cartSubtotal);
                            setCartItems([]);
                            localStorage.removeItem("avaia_cart");
                            setIsCheckoutOpen(false);
                            setIsCartOpen(false);
                            setCheckoutForm({
                                fullName: "",
                                email: "",
                                phone: "",
                                address: "",
                                city: "",
                                state: "",
                                country: "Ghana",
                                postalCode: "",
                                zip: "",
                            });
                            setIsOrderSuccessOpen(true);
                        } else {
                            setIsPaymentFailedOpen(true);
                        }
                    } catch (error) {
                        console.error("Verify error:", error);
                        setIsPaymentFailedOpen(true);
                    }
                },
                onCancel: () => {
                    setIsPaymentCancelledOpen(true);
                },
            });
        } catch (error) {
            console.error("Initialize error:", error);
            setIsPaymentFailedOpen(true);
        }
    };
    const countries = [
        "Ghana",
        "Nigeria",
        "United States",
        "United Kingdom",
        "Canada",
        "South Africa",
        "Kenya",
        "Germany",
        "France",
        "Italy",
        "Netherlands",
        "Belgium",
        "Spain",
        "United Arab Emirates",
        "Saudi Arabia",
        "Qatar",
        "China",
        "India",
        "Australia"
    ];

    return (
        <div className="min-h-screen bg-white text-black">

            <div className="bg-black px-4 py-3 text-center text-xs font-semibold uppercase tracking-[0.3em] text-white">
                AVAIA.WE DONT DO NORMAL. F*CK NORMAL.
            </div>

            <header className="sticky top-0 z-20 border-b border-black/10 bg-white">
                <div className="mx-auto max-w-7xl px-4 py-4">
                    <div className="flex items-center justify-between gap-3">
                        <img
                            src="/images/logos/main-logo-small.jpg"
                            alt="Avaia logo"
                            className="h-9 w-auto"
                            loading="eager"
                            decoding= "async"
                        />

                        <button
                            type="button"
                            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                            className="md:hidden rounded-full border border-black px-4 py-2 text-sm font-semibold"
                        >
                            Menu
                        </button>

                        <div className="hidden md:flex md:flex-1 items-center justify-center gap-10 text-sm font-medium">
                            <a href="#home" className="whitespace-nowrap hover:opacity-60">Home</a>
                            <a href="#shop" className="whitespace-nowrap hover:opacity-60">Shop</a>
                            <a href="#sizes" className="whitespace-nowrap hover:opacity-60">Sizes</a>
                            <Link to="/terms-and-conditions" className="whitespace-nowrap hover:opacity-60">Policies</Link>
                            <a href="#contact" className="whitespace-nowrap hover:opacity-60">Contact</a>
                        </div>

                        <div className="hidden md:flex items-center gap-3">
                            <form
                                onSubmit={handleSearchSubmit}
                                className="flex items-center rounded-full border border-black/15 bg-white px-3 py-2"
                            >
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search products..."
                                    className="w-40 bg-transparent text-sm outline-none placeholder:text-neutral-400"
                                />
                                <button
                                    type="submit"
                                    className="ml-2 text-xs font-semibold uppercase text-neutral-600"
                                >
                                    Search
                                </button>
                            </form>

                            {user ? (
                                <button
                                    type="button"
                                    onClick={handleSignOut}
                                    className="rounded-full border border-black px-4 py-2 text-sm font-semibold hover:bg-black hover:text-white"
                                >
                                    Sign Out
                                </button>
                            ) : (
                                <>
                                    <button
                                        type="button"
                                            onClick={() => {
                                                setAuthPromptMessage("");
                                                setAuthErrorMessage("");
                                                setAuthMode("signin");
                                                setIsAuthOpen(true);
                                            }}
                                        className="rounded-full border border-black px-4 py-2 text-sm font-semibold hover:bg-black hover:text-white"
                                    >
                                        Sign In
                                    </button>

                                    <button
                                        type="button"
                                            onClick={() => {
                                                setAuthPromptMessage("");
                                                setAuthErrorMessage("");
                                                setAuthMode("signup");
                                                setIsAuthOpen(true);
                                            }}
                                        className="rounded-full bg-black px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
                                    >
                                        Create Account
                                    </button>
                                </>
                            )}

                            {isStoreLive && (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (!user) {
                                                setAuthPromptMessage("Sign in or create an account to view your orders.");
                                                setAuthMode("signin");
                                                setIsAuthOpen(true);
                                                return;
                                            }

                                            setAuthPromptMessage("");
                                            setIsOrdersOpen(true);
                                        }}
                                        className="rounded-full border border-black px-4 py-2 text-sm font-semibold hover:bg-black hover:text-white"
                                    >
                                        My Orders
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setTrackedOrder(null);
                                            setTrackOrderMessage("");
                                            setTrackOrderForm({
                                                reference: "",
                                                email: "",
                                            });
                                            setIsTrackOrderOpen(true);
                                        }}
                                        className="rounded-full border border-black px-4 py-2 text-sm font-semibold hover:bg-black hover:text-white"
                                    >
                                        Track Order
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setIsCartOpen(true)}
                                        className="rounded-full border border-black px-4 py-2 text-sm font-semibold hover:bg-black hover:text-white"
                                    >
                                        Cart ({cartCount})
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    {isMobileMenuOpen && (
                        <div className="mt-4 flex flex-col gap-3 border-t border-black/10 pt-4 md:hidden">
                            <a href="#home" onClick={() => setIsMobileMenuOpen(false)}>Home</a>
                            <a href="#shop" onClick={() => setIsMobileMenuOpen(false)}>Shop</a>
                            <a href="#sizes" onClick={() => setIsMobileMenuOpen(false)}>Sizes</a>
                            <Link to="/terms-and-conditions" onClick={() => setIsMobileMenuOpen(false)}>
                                Policies
                            </Link>
                            <a href="#contact" onClick={() => setIsMobileMenuOpen(false)}>Contact</a>

                            <form
                                onSubmit={handleSearchSubmit}
                                className="mt-2 flex items-center rounded-full border border-black/15 bg-white px-3 py-2"
                            >
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search products..."
                                    className="flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400"
                                />
                                <button
                                    type="submit"
                                    className="ml-2 text-xs font-semibold uppercase text-neutral-600"
                                >
                                    Search
                                </button>
                            </form>

                            {user ? (
                                <button
                                    type="button"
                                    onClick={handleSignOut}
                                    className="mt-2 rounded-full border border-black px-4 py-2 text-sm font-semibold"
                                >
                                    Sign Out
                                </button>
                            ) : (
                                <>
                                    <button
                                        type="button"
                                            onClick={() => {
                                                setAuthPromptMessage("");
                                                setAuthErrorMessage("");
                                                setAuthMode("signin");
                                                setIsAuthOpen(true);
                                                setIsMobileMenuOpen(false);
                                            }}
                                        className="mt-2 rounded-full border border-black px-4 py-2 text-sm font-semibold"
                                    >
                                        Sign In
                                    </button>

                                    <button
                                        type="button"
                                            onClick={() => {
                                                setAuthPromptMessage("");
                                                setAuthErrorMessage("");
                                                setAuthMode("signup");
                                                setIsAuthOpen(true);
                                                setIsMobileMenuOpen(false);
                                            }}
                                        className="mt-2 rounded-full bg-black px-4 py-2 text-sm font-semibold text-white"
                                    >
                                        Create Account
                                    </button>
                                </>
                            )}



                            {isStoreLive && (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (!user) {
                                                setAuthPromptMessage("Sign in or create an account to view your orders.");
                                                setAuthMode("signin");
                                                setIsAuthOpen(true);
                                                setIsMobileMenuOpen(false);
                                                return;
                                            }

                                            setAuthPromptMessage("");
                                            setIsOrdersOpen(true);
                                            setIsMobileMenuOpen(false);
                                        }}
                                        className="mt-2 rounded-full border border-black px-4 py-2 text-sm font-semibold"
                                    >
                                        My Orders
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setTrackedOrder(null);
                                            setTrackOrderMessage("");
                                            setTrackOrderForm({
                                                reference: "",
                                                email: "",
                                            });
                                            setIsTrackOrderOpen(true);
                                            setIsMobileMenuOpen(false);
                                        }}
                                        className="mt-2 rounded-full border border-black px-4 py-2 text-sm font-semibold"
                                    >
                                        Track Order
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setIsCartOpen(true)}
                                        className="mt-2 rounded-full border border-black px-4 py-2 text-sm font-semibold"
                                    >
                                        Cart ({cartCount})
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                 
                </div>
            </header>

            <section id="home" className="mx-auto max-w-7xl px-4 py-8 md:px-6">
                {!isStoreLive ? (
                    <div className="grid gap-6 md:grid-cols-2 md:items-center">
                        <div>
                            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.35em] text-neutral-500">
                               AVAIA
                            </p>

                            <h1 className="mt-2 max-w-xl text-2xl font-bold leading-tight md:text-5xl">
                                NEW DROP COMING SOON !!
                            </h1>

                            <p className="mt-4 max-w-xl text-sm leading-6 text-neutral-600 md:text-base">
                                We’re preparing the next AVAIA drop. Sign up now and be the first to know when new tees arrive.
                            </p>

                            <form onSubmit={handleWaitlistSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
                                <input
                                    type="email"
                                    value={waitlistEmail}
                                    onChange={(e) => setWaitlistEmail(e.target.value)}
                                    placeholder="Enter your email"
                                    className="w-full rounded-full border border-black/15 px-5 py-3 text-sm outline-none focus:border-black"
                                />

                                <button
                                    type="submit"
                                    className="rounded-full bg-black px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
                                >
                                    Notify Me
                                </button>
                            </form>

                            {waitlistSuccess && (
                                <div className="mt-4 rounded-[1rem] border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                                    {waitlistSuccess}
                                </div>
                            )}

                            {waitlistError && (
                                <div className="mt-4 rounded-[1rem] border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                                    {waitlistError}
                                </div>
                            )}
                        </div>

                        <div className="overflow-hidden rounded-[2rem] bg-neutral-100">
                            <img
                                src="/images/lifestyle/hero-model.png"
                                alt="Avaia lifestyle"
                                className="h-[300px] w-full object-cover object-top sm:h-[420px] md:h-[620px]"
                                loading="eager"
                                decoding="async"
                            />
                        </div>
                    </div>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 md:items-start">
                        <div>
                            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.35em] text-neutral-500">
                                AVAIA.
                            </p>
                            <h1 className="mt-2 max-w-xl text-xl font-bold leading-7 md:text-3xl md:leading-tight">
                                The We Don’t Do Normal tee isn’t just apparel, it’s a reminder that AVAIA stands for authenticity, boldness, and the courage to be different.
                            </h1>
                            <p className="mt-4 max-w-xl text-sm leading-6 text-neutral-600 md:text-base">
                                It’s more than fashion, it’s a lifestyle, a movement, and a promise that we’ll never settle for ordinary.
                            </p>

                            <div className="mt-6 flex flex-wrap gap-3">
                                <a
                                    href="#shop"
                                    className="rounded-full bg-black px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
                                >
                                    Shop Now
                                </a>
                            </div>
                        </div>

                        <div className="overflow-hidden rounded-[2rem] bg-neutral-100">
                            <img
                                src="/images/lifestyle/hero-model.png"
                                alt="Avaia lifestyle"
                                className="h-[300px] w-full object-cover object-top sm:h-[420px] md:h-[620px]"
                                loading="eager"
                                decoding="async"
                            />
                        </div>
                    </div>
                )}
            </section>

            {isStoreLive && (
            <section id="shop" className="mx-auto max-w-7xl px-4 py-6 md:px-6">
                <div className="border-b border-black/10 pb-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-neutral-500">
                        Signature Product
                    </p>
                    <h2 className="mt-2 text-3xl font-black uppercase">Round Neck T-Shirt</h2>
             
                    <p className="mt-3 max-w-2xl text-sm leading-7 text-neutral-600">
                        Same fit. Same quality. Available in black and white with front logo
                        and back design options.
                    </p>
                    <div className="mt-5 flex flex-wrap items-center gap-2">
                        <button
                            onClick={() => setSelectedColor("All")}
                            className={`rounded-full border px-4 py-2 text-sm font-semibold ${selectedColor === "All"
                                ? "border-black bg-black text-white"
                                : "border-black/15 bg-white text-black"
                                }`}
                        >
                            All
                        </button>

                        <button
                            onClick={() => setSelectedColor("White")}
                            className={`rounded-full border px-4 py-2 text-sm font-semibold ${selectedColor === "White"
                                ? "border-black bg-black text-white"
                                : "border-black/15 bg-white text-black"
                                }`}
                        >
                            White
                        </button>

                        <button
                            onClick={() => setSelectedColor("Black")}
                            className={`rounded-full border px-4 py-2 text-sm font-semibold ${selectedColor === "Black"
                                ? "border-black bg-black text-white"
                                : "border-black/15 bg-white text-black"
                                }`}
                        >
                            Black
                        </button>

                        <p className="ml-1 text-xs text-neutral-500">
                            Showing {filteredTees.length} item{filteredTees.length !== 1 ? "s" : ""}
                        </p>
                    </div>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                    {filteredTees.map((tee) => (
                        <article
                            key={`${tee.name}-${tee.color}-${tee.front}`}
                            onClick={() => {
                                setSelectedTee(tee);
                                setSelectedSize("");
                            }}
                            className="group cursor-pointer overflow-hidden rounded-[1rem] border border-black/10 bg-white transition hover:shadow-lg"
                        >
                            <div className="relative bg-neutral-50 p-3">
                                <img
                                    src={tee.front}
                                    alt={`${tee.name} front`}
                                    className="h-[120px] w-full object-contain md:h-[220px] md:transition md:duration-300 md:group-hover:opacity-0"
                                    loading="lazy"
                                />
                                <img
                                    src={tee.back}
                                    alt={`${tee.name} back`}
                                    className="absolute inset-0 h-full w-full object-contain p-3 opacity-0 md:transition md:duration-300 md:group-hover:opacity-100"
                                    loading="lazy"
                                />
                            </div>

                            <div className="p-2 md:p-3">
                                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
                                    {tee.color}
                                </p>
                                <h3 className="mt-1 text-xs font-black uppercase leading-tight md:text-sm">
                                    {tee.name}
                                </h3>
                                <div className="mt-1">
                                    {isWebsiteDiscountActive ? (
                                        <div className="flex flex-col gap-1">
                                            <p className="text-xs text-neutral-400 line-through">{tee.price}</p>
                                           <p className="text-xs font-semibold md:text-sm">
                                                GHS {getDiscountedPrice(tee.price).toFixed(2)}
                                            </p>
                                            <p className="text-[10px] font-semibold uppercase text-red-600 md:text-[11px]">
                                                15% Website Discount
                                            </p>
                                        </div>
                                    ) : (
                                        <p className="text-sm font-semibold">{tee.price}</p>
                                    )}
                                </div>
                                <p className="mt-1 text-[11px] text-neutral-500">
                                    Hover to view back
                                </p>
                            </div>
                        </article>
                    ))}
                </div>
            </section>
            )}

            {isStoreLive && (
                <section className="mx-auto max-w-3xl px-4 py-6 md:px-6">
                    <div className="rounded-[1rem] border border-black/10 bg-white p-5">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
                            Size Guide
                        </p>
                        <h2 className="mt-1 text-lg font-black uppercase">Oversized T Shirt Measurements</h2>
                        <p className="mt-2 text-sm text-neutral-600">
                            Please check the size chart before placing your order. All measurements are in inches.
                        </p>

                        <div className="mt-3 overflow-hidden rounded-[0.75rem] border border-black/10 bg-neutral-50 p-2">
                            <img
                                src="/images/size-chart.jpeg"
                                alt="Avaia size chart"
                                className="mx-auto w-full max-w-2xl object-contain"
                                loading="lazy"
                                decoding="async"
                            />
                        </div>
                    </div>
                </section>
            )}

           

            <section id="gallery" className="mx-auto max-w-7xl px-4 py-12 md:px-6">
                <div className="rounded-[2rem] bg-black px-8 py-10 text-white">
                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/60">
                        AVAIA
                    </p>
                    <h2 className="mt-2 text-xl font-black uppercase">
                        Built on the idea that greatness comes from embracing discomfort and evolving beyond limitations, AVAIA encourages people to stand out and tell their stories through style.
                    </h2>
                    <p className="mt-4 max-w-3xl text-sm leading-7 text-white/80">
                        AVAIA is more than clothing. It is a movement that inspires self-belief, personal growth, and authenticity.
                        By wearing AVAIA, individuals become part of a community that values ambition, expression, and the journey toward becoming their best selves.
                    </p>
                </div>
            </section>
            <div>
              
            </div>
            <footer id="contact" className="border-t border-black/10">
                <div className="mx-auto max-w-7xl px-6 py-10">
                    <div className="flex flex-col gap-8 text-center md:text-left">

                        <div>
                            <p className="text-sm font-bold uppercase tracking-[0.18em] text-black">
                                Follow AVAIA
                            </p>

                            <div className="mt-4 flex flex-wrap items-center justify-center gap-5 md:justify-start">
                                <a href="https://www.pinterest.com/avaiaszn" target="_blank" rel="noreferrer" className="transition hover:scale-110 hover:opacity-70" aria-label="Pinterest" title="Pinterest">
                                    <img src="/images/socials/pinterest.png" alt="Pinterest" className="h-10 w-10 object-contain" loading="lazy" />
                                </a>

                                <a href="https://x.com/avaiaszn" target="_blank" rel="noreferrer" className="transition hover:scale-110 hover:opacity-70" aria-label="X" title="X">
                                    <img src="/images/socials/x.png" alt="X" className="h-10 w-10 object-contain" loading="lazy" />
                                </a>

                                <a href="https://instagram.com/avaiaszn" target="_blank" rel="noreferrer" className="transition hover:scale-110 hover:opacity-70" aria-label="Instagram" title="Instagram">
                                    <img src="/images/socials/instagram.png" alt="Instagram" className="h-10 w-10 object-contain" loading="lazy" />
                                </a>

                                <a href="https://tiktok.com/@avaiaszn" target="_blank" rel="noreferrer" className="transition hover:scale-110 hover:opacity-70" aria-label="TikTok" title="TikTok">
                                    <img src="/images/socials/tiktok.png" alt="TikTok" className="h-10 w-10 object-contain" loading="lazy" />
                                </a>

                                <a href="https://www.youtube.com/@avaiaszn" target="_blank" rel="noreferrer" className="transition hover:scale-110 hover:opacity-70" aria-label="YouTube" title="YouTube">
                                    <img src="/images/socials/youtube.png" alt="YouTube" className="h-10 w-10 object-contain" loading="lazy" />
                                </a>

                                <a href="https://www.snapchat.com/add/avaiaszn" target="_blank" rel="noreferrer" className="transition hover:scale-110 hover:opacity-70" aria-label="Snapchat" title="Snapchat">
                                    <img src="/images/socials/snapchat.png" alt="Snapchat" className="h-10 w-10 object-contain" loading="lazy" />
                                </a>
                            </div>
                        </div>

                        <div>
                            <p className="text-sm font-bold uppercase tracking-[0.18em] text-black">
                                Policies
                            </p>
                            <div className="mt-3 flex flex-col gap-2 text-sm text-neutral-600">
                                <Link to="/shipping-policy" className="hover:text-black">Shipping Policy</Link>
                                <Link to="/refund-policy" className="hover:text-black">Refund & Exchange</Link>
                                <Link to="/privacy-policy" className="hover:text-black">Privacy Policy</Link>
                                <Link to="/terms-and-conditions" className="hover:text-black">Terms & Conditions</Link>
                            </div>
                        </div>

                        <div>
                            <p className="text-sm text-neutral-600">
                                Premium round neck T-shirts in black and white.
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-neutral-600">
                                AVAIA. All rights reserved.
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-neutral-500">
                                Published by Kelvin Kyei Baffour
                            </p>
                        </div>

                    </div>
                </div>
            </footer>

            {isAuthOpen && (
                <>
                    <div
                        className="fixed inset-0 z-50 bg-black/50"
                        onClick={() => {
                            setIsAuthOpen(false);
                            setPendingCheckout(false);
                            setAuthPromptMessage("");
                            setAuthErrorMessage("");
                        }}
                    />

                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-md rounded-[1.25rem] bg-white p-6 shadow-2xl"
                        >
                            <div className="flex items-start justify-between gap-4 border-b border-black/10 pb-4">
                                <div>
                                    <div className="mb-3 inline-flex rounded-[0.9rem] bg-neutral-100 px-3 py-2">
                                        <img
                                            src="/images/logos/main-logo-small.jpg"
                                            alt="AVAIA logo"
                                            className="h-8 w-auto"
                                            loading="eager"
                                            decoding="async"
                                        />
                                    </div>

                                    <h2 className="text-xl font-black uppercase">
                                        {authMode === "signup" ? "Create Your AVAIA Account" : "Welcome Back"}
                                    </h2>

                                    <p className="mt-2 text-sm text-neutral-600">
                                        {authMode === "signup"
                                            ? "Join AVAIA and keep every order within reach."
                                            : "Sign in to continue shopping and manage your orders."}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsAuthOpen(false);
                                        setPendingCheckout(false);
                                        setAuthPromptMessage("");
                                        setAuthErrorMessage("");
                                    }}
                                    className="rounded-full border border-black px-3 py-1 text-sm font-semibold hover:bg-black hover:text-white"
                                >
                                    Close
                                </button>
                            </div>

                            {authPromptMessage && (
                                <div className="mt-4 rounded-[0.9rem] border border-black/10 bg-neutral-50 p-3 text-sm text-neutral-700">
                                    {authPromptMessage}
                                </div>
                            )}

                            {authErrorMessage && (
                                <div className="mt-4 rounded-[0.9rem] border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                                    {authErrorMessage}
                                </div>
                            )}

                            <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
                                <div>
                                    <label className="mb-1 block text-sm font-semibold">Email</label>
                                    <input
                                        type="email"
                                        value={authForm.email}
                                        onChange={(e) =>
                                            setAuthForm({ ...authForm, email: e.target.value })
                                        }
                                        className="w-full rounded-lg border border-black/15 px-4 py-3 text-sm outline-none focus:border-black"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-semibold">Password</label>
                                    <input
                                        type="password"
                                        value={authForm.password}
                                        onChange={(e) =>
                                            setAuthForm({ ...authForm, password: e.target.value })
                                        }
                                        className="w-full rounded-lg border border-black/15 px-4 py-3 text-sm outline-none focus:border-black"
                                    />
                                </div>

                                {authMode === "signin" && (
                                    <div className="text-right">
                                        <button
                                            type="button"
                                            onClick={handleForgotPassword}
                                            disabled={isForgotPasswordLoading}
                                            className={`text-sm font-semibold underline ${isForgotPasswordLoading ? "cursor-not-allowed opacity-60" : "text-black"
                                                }`}
                                        >
                                            {isForgotPasswordLoading ? "Sending Reset Link..." : "Forgot Password?"}
                                        </button>
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    className="w-full rounded-full bg-black px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
                                >
                                    {authMode === "signup" ? "Create My Account" : "Sign In to AVAIA"}
                                </button>
                            </form>

                            <div className="mt-4 text-center text-sm text-neutral-600">
                                {authMode === "signup" ? (
                                    <p>
                                        Already part of AVAIA?{" "}
                                        <button
                                            type="button"
                                            onClick={() => setAuthMode("signin")}
                                            className="font-semibold text-black underline"
                                        >
                                            Sign In
                                        </button>
                                    </p>
                                ) : (
                                    <p>
                                        New here?{" "}
                                        <button
                                            type="button"
                                            onClick={() => setAuthMode("signup")}
                                            className="font-semibold text-black underline"
                                        >
                                            Create an account
                                        </button>
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </>
            )}

            {isStoreLive && isTrackOrderOpen && (
                <>
                    <div
                        className="fixed inset-0 z-50 bg-black/50"
                        onClick={() => setIsTrackOrderOpen(false)}
                    />

                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[1.25rem] bg-white p-4 shadow-2xl md:p-6"
                        >
                            <div className="flex items-start justify-between gap-4 border-b border-black/10 pb-4">
                                <div>
                                    <h2 className="text-xl font-black uppercase">Track Order</h2>
                                    <p className="mt-2 text-sm text-neutral-600">
                                        Enter your order reference and email to find your order.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setIsTrackOrderOpen(false)}
                                    className="rounded-full border border-black px-3 py-1 text-sm font-semibold hover:bg-black hover:text-white"
                                >
                                    Close
                                </button>
                            </div>

                            <form onSubmit={handleTrackOrderSearch} className="mt-5 grid gap-4 md:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-sm font-semibold">Order Reference</label>
                                    <input
                                        type="text"
                                        value={trackOrderForm.reference}
                                        onChange={(e) =>
                                            setTrackOrderForm({ ...trackOrderForm, reference: e.target.value })
                                        }
                                        className="w-full rounded-lg border border-black/15 px-4 py-3 text-sm outline-none focus:border-black"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-semibold">Email</label>
                                    <input
                                        type="email"
                                        value={trackOrderForm.email}
                                        onChange={(e) =>
                                            setTrackOrderForm({ ...trackOrderForm, email: e.target.value })
                                        }
                                        className="w-full rounded-lg border border-black/15 px-4 py-3 text-sm outline-none focus:border-black"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <button
                                        type="submit"
                                        className="w-full rounded-full bg-black px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
                                    >
                                        Track My Order
                                    </button>
                                </div>
                            </form>

                            {trackOrderMessage && (
                                <div className="mt-4 rounded-[1rem] border border-black/10 bg-neutral-50 p-4 text-sm text-neutral-700">
                                    {trackOrderMessage}
                                </div>
                            )}

                            {trackedOrder && (
                                <div className="mt-5 overflow-hidden rounded-[1.25rem] border border-black/10 bg-white shadow-sm">
                                    <div className="border-b border-black/10 bg-neutral-50 px-4 py-4">
                                        <div className="flex flex-col gap-4">
                                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                                <div>
                                                    <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-500">
                                                        Order Reference
                                                    </p>
                                                    <p className="mt-1 text-sm font-black text-black">
                                                        {trackedOrder.reference || "N/A"}
                                                    </p>
                                                </div>

                                                <div className="flex flex-wrap gap-2">
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.15em] text-green-700">
                                                        <span className="text-xs">✓</span>
                                                        <span>Paid</span>
                                                    </span>

                                                    <span
                                                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.15em] ${getStatusBadge(trackedOrder?.orderStatus).className
                                                            }`}
                                                    >
                                                        <span className="text-xs">{getStatusBadge(trackedOrder?.orderStatus).icon}</span>
                                                        <span>{getStatusBadge(trackedOrder?.orderStatus).label}</span>
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                                <div>
                                                    <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-500">
                                                        Order Date
                                                    </p>
                                                    <p className="mt-1 text-sm font-semibold text-black">
                                                        {trackedOrder.createdAt?.seconds
                                                            ? new Date(trackedOrder.createdAt.seconds * 1000).toLocaleDateString()
                                                            : "N/A"}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-500">
                                                        Total
                                                    </p>
                                                    <p className="mt-1 text-sm font-black text-black">
                                                        GHS {Number(trackedOrder.total || 0).toFixed(2)}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-500">
                                                        Items
                                                    </p>
                                                    <p className="mt-1 text-sm font-semibold text-black">
                                                        {trackedOrder.itemCount || trackedOrder.items?.length || 0}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-4">
                                        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-500">
                                            Products
                                        </p>

                                        <div className="mt-3 space-y-3">
                                            {(trackedOrder.items || []).map((item, index) => (
                                                <div
                                                    key={`${item.name}-${item.size}-${index}`}
                                                    className="flex gap-3 rounded-[1rem] border border-black/10 bg-neutral-50 p-3"
                                                >
                                                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-[0.75rem] bg-white p-2">
                                                        <img
                                                            src={item.front}
                                                            alt={item.name}
                                                            className="h-full w-full object-contain"
                                                            loading="lazy"
                                                            decoding="async"
                                                        />
                                                    </div>

                                                    <div className="flex-1">
                                                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
                                                            {item.color}
                                                        </p>

                                                        <h3 className="mt-1 text-sm font-black uppercase leading-tight text-black">
                                                            {item.name}
                                                        </h3>

                                                        <p className="mt-1 text-sm text-neutral-600">
                                                            Size: {item.size}
                                                        </p>

                                                        <p className="mt-1 text-sm text-neutral-600">
                                                            Quantity: {item.quantity}
                                                        </p>
                                                    </div>

                                                    <div className="text-right">
                                                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
                                                            Total
                                                        </p>
                                                        <p className="mt-1 text-sm font-black text-black">
                                                            GHS {(getDiscountedPrice(item.price) * item.quantity).toFixed(2)}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}

            {isStoreLive && isOrdersOpen && (
                <>
                    <div
                        className="fixed inset-0 z-50 bg-black/50"
                        onClick={() => setIsOrdersOpen(false)}
                    />

                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[1.25rem] bg-white p-4 shadow-2xl md:p-6"
                        >
                            <div className="flex items-start justify-between gap-4 border-b border-black/10 pb-4">
                                <div>
                                    <h2 className="text-xl font-black uppercase">My Orders</h2>
                                    <p className="mt-2 text-sm text-neutral-600">
                                        Review your past website orders in one place.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setIsOrdersOpen(false)}
                                    className="rounded-full border border-black px-3 py-1 text-sm font-semibold hover:bg-black hover:text-white"
                                >
                                    Close
                                </button>
                            </div>

                            {!user ? (
                                <div className="py-8 text-center">
                                    <p className="text-sm text-neutral-600">
                                        Please sign in to view your orders.
                                    </p>
                                </div>
                            ) : orders.length === 0 ? (
                                <div className="py-8 text-center">
                                    <p className="text-sm text-neutral-600">
                                        No saved orders yet.
                                    </p>
                                </div>
                            ) : (
                                <div className="mt-5 space-y-5">
                                    {orders.map((order) => (
                                        <div
                                            key={order.id}
                                            className="overflow-hidden rounded-[1.25rem] border border-black/10 bg-white shadow-sm"
                                        >
                                            <div className="border-b border-black/10 bg-neutral-50 px-4 py-4">
                                                <div className="flex flex-col gap-4">
                                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                                        <div>
                                                            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-500">
                                                                Order Reference
                                                            </p>
                                                            <p className="mt-1 text-sm font-black text-black">
                                                                {order.reference || "N/A"}
                                                            </p>
                                                        </div>

                                                        <div className="flex flex-wrap gap-2">
                                                            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.15em] text-green-700">
                                                                <span className="text-xs">✓</span>
                                                                <span>Paid</span>
                                                            </span>

                                                           
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                                        <div>
                                                            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-500">
                                                                Order Date
                                                            </p>
                                                            <p className="mt-1 text-sm font-semibold text-black">
                                                                {order.createdAt?.seconds
                                                                    ? new Date(order.createdAt.seconds * 1000).toLocaleString()
                                                                    : "N/A"}
                                                            </p>
                                                        </div>

                                                        <div>
                                                            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-500">
                                                                Total
                                                            </p>
                                                            <p className="mt-1 text-sm font-black text-black">
                                                                GHS {Number(order.total || 0).toFixed(2)}
                                                            </p>
                                                        </div>

                                                        <div>
                                                            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-500">
                                                                Items
                                                            </p>
                                                            <p className="mt-1 text-sm font-semibold text-black">
                                                                {order.itemCount || order.items?.length || 0}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="p-4">
                                                <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-500">
                                                    Products
                                                </p>

                                                <div className="mt-3 space-y-3">
                                                    {(order.items || []).map((item, index) => (
                                                        <div
                                                            key={`${item.name}-${item.size}-${index}`}
                                                            className="flex gap-3 rounded-[1rem] border border-black/10 bg-neutral-50 p-3"
                                                        >
                                                            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-[0.75rem] bg-white p-2">
                                                                <img
                                                                    src={item.front}
                                                                    alt={item.name}
                                                                    className="h-full w-full object-contain"
                                                                    loading="lazy"
                                                                    decoding="async"
                                                                />
                                                            </div>

                                                            <div className="flex-1">
                                                                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
                                                                    {item.color}
                                                                </p>

                                                                <h3 className="mt-1 text-sm font-black uppercase leading-tight text-black">
                                                                    {item.name}
                                                                </h3>

                                                                <p className="mt-1 text-sm text-neutral-600">
                                                                    Size: {item.size}
                                                                </p>

                                                                <p className="mt-1 text-sm text-neutral-600">
                                                                    Quantity: {item.quantity}
                                                                </p>
                                                            </div>

                                                            <div className="text-right">
                                                                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
                                                                    Total
                                                                </p>
                                                                <p className="mt-1 text-sm font-black text-black">
                                                                    GHS {(getDiscountedPrice(item.price) * item.quantity).toFixed(2)}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}

            {isStoreLive && selectedTee && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                    <div
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[1.25rem] bg-white p-4 shadow-2xl md:p-6"
                    >
                        <button
                            onClick={() => setSelectedTee(null)}
                            className="absolute right-4 top-4 rounded-full border border-black px-3 py-1 text-sm font-semibold hover:bg-black hover:text-white"
                        >
                            Close
                        </button>

                        <div className="grid gap-6 md:grid-cols-2 md:items-start">
                            <div className="rounded-[1rem] bg-neutral-50 p-4">
                                <img
                                    src={selectedTee.front}
                                    alt={`${selectedTee.name} front`}
                                    className="h-[240px] w-full object-contain md:h-[360px]"
                                    loading="lazy"
                                    decoding="async"
                                />
                            </div>

                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
                                    {selectedTee.color}
                                </p>
                                <h2 className="mt-2 text-2xl font-black uppercase">
                                    {selectedTee.name}
                                </h2>
                                <div className="mt-2">
                                    {isWebsiteDiscountActive ? (
                                        <div className="flex flex-col gap-1">
                                            <p className="text-sm text-neutral-400 line-through">{selectedTee.price}</p>
                                            <p className="text-lg font-semibold">
                                                GHS {getDiscountedPrice(selectedTee.price).toFixed(2)}
                                            </p>
                                            <p className="text-xs font-semibold uppercase text-red-600">
                                                15% Website Discount
                                            </p>
                                        </div>
                                    ) : (
                                        <p className="text-lg font-semibold">{selectedTee.price}</p>
                                    )}
                                </div>

                                <div className="mt-5 rounded-[1rem] bg-neutral-50 p-4">
                                    <img
                                        src={selectedTee.back}
                                        alt={`${selectedTee.name} back`}
                                        className="h-[200px] w-full object-contain md:h-[260px]"
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>

                                <div className="mt-5">
                                    <p className="text-sm font-bold uppercase tracking-[0.18em]">
                                        Sizes
                                    </p>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {sizes.map((size) => {
                                            const isOutOfStock = outOfStockSizes.includes(size);

                                            return (
                                                <button
                                                    type="button"
                                                    key={size}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        if (!isOutOfStock) setSelectedSize(size);
                                                    }}
                                                    className={`rounded-full border px-4 py-2 text-sm font-semibold ${isOutOfStock
                                                            ? "cursor-not-allowed border-red-200 bg-red-50 text-red-500"
                                                            : selectedSize === size
                                                                ? "border-black bg-black text-white"
                                                                : "border-black/15 bg-white text-black hover:border-black"
                                                        }`}
                                                    disabled={isOutOfStock}
                                                >
                                                    {size} {isOutOfStock ? "(Out of Stock)" : ""}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <p className="mt-3 text-sm text-neutral-600">
                                        Selected size: {selectedSize || "None"}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();

                                        if (selectedSize === "") {
                                            alert("Please select a size first.");
                                            return;
                                        }

                                        if (outOfStockSizes.includes(selectedSize)) {
                                            alert("This size is currently out of stock.");
                                            return;
                                        }

                                        setCartItems((prev) => {
                                            const existingItem = prev.find(
                                                (item) =>
                                                    item.name === selectedTee.name &&
                                                    item.color === selectedTee.color &&
                                                    item.size === selectedSize
                                            );

                                            if (existingItem) {
                                                return prev.map((item) =>
                                                    item.name === selectedTee.name &&
                                                        item.color === selectedTee.color &&
                                                        item.size === selectedSize
                                                        ? { ...item, quantity: item.quantity + 1 }
                                                        : item
                                                );
                                            }

                                            return [
                                                ...prev,
                                                {
                                                    name: selectedTee.name,
                                                    color: selectedTee.color,
                                                    size: selectedSize,
                                                    price: selectedTee.price,
                                                    front: selectedTee.front,
                                                    quantity: 1,
                                                },
                                            ];
                                        });

                                        setIsCartOpen(true);
                                        setSelectedTee(null);
                                        setSelectedSize("");
                                    }}
                                    className={`mt-6 rounded-full px-6 py-3 text-sm font-semibold text-white ${selectedSize === ""
                                        ? "bg-neutral-400 cursor-not-allowed"
                                        : "bg-black hover:opacity-90"
                                        }`}
                                    disabled={selectedSize === ""}
                                >
                                    {selectedSize === "" ? "Select a Size First" : `Add to Cart · ${selectedSize}`}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}



            {isStoreLive && isCartOpen && (
                <>
                    <div
                        className="fixed inset-0 z-40 bg-black/40"
                        onClick={() => setIsCartOpen(false)}
                    />

                    <div className="fixed right-0 top-0 z-50 h-full w-full max-w-md overflow-y-auto bg-white p-4 shadow-2xl md:p-5">
                        <div className="flex items-center justify-between border-b border-black/10 pb-4">
                            <h2 className="text-xl font-black uppercase">Your Cart</h2>
                            <button
                                type="button"
                                onClick={() => setIsCartOpen(false)}
                                className="rounded-full border border-black px-3 py-1 text-sm font-semibold hover:bg-black hover:text-white"
                            >
                                Close
                            </button>
                        </div>

                        {cartItems.length === 0 ? (
                            <div className="py-10 text-center">
                                <p className="text-sm text-neutral-500">Your cart is empty.</p>
                            </div>
                        ) : (
                            <>
                                <div className="mt-5 space-y-4">
                                    {cartItems.map((item) => (
                                        <div
                                            key={`${item.name}-${item.color}-${item.size}`}
                                            className="flex gap-3 rounded-[1rem] border border-black/10 p-3"
                                        >
                                            <div className="h-20 w-20 overflow-hidden rounded-[0.75rem] bg-neutral-50 p-2">
                                                <img
                                                    src={item.front}
                                                    alt={item.name}
                                                    className="h-full w-full object-contain"
                                                />
                                            </div>

                                            <div className="flex-1">
                                                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
                                                    {item.color}
                                                </p>
                                                <h3 className="mt-1 text-sm font-black uppercase leading-tight">
                                                    {item.name}
                                                </h3>
                                                <p className="mt-1 text-sm text-neutral-600">Size: {item.size}</p>
                                                <div className="mt-1">
                                                    {isWebsiteDiscountActive ? (
                                                        <>
                                                            <p className="text-xs text-neutral-400 line-through">
                                                                GHS {(getNumericPrice(item.price) * item.quantity).toFixed(2)}
                                                            </p>
                                                            <p className="text-sm font-semibold">
                                                                GHS {(getDiscountedPrice(item.price) * item.quantity).toFixed(2)}
                                                            </p>
                                                        </>
                                                    ) : (
                                                        <p className="text-sm font-semibold">
                                                            GHS {(getNumericPrice(item.price) * item.quantity).toFixed(2)}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="mt-2 flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setCartItems((prev) =>
                                                                prev
                                                                    .map((cartItem) =>
                                                                        cartItem.name === item.name &&
                                                                            cartItem.color === item.color &&
                                                                            cartItem.size === item.size
                                                                            ? { ...cartItem, quantity: cartItem.quantity - 1 }
                                                                            : cartItem
                                                                    )
                                                                    .filter((cartItem) => cartItem.quantity > 0)
                                                            )
                                                        }
                                                        className="flex h-7 w-7 items-center justify-center rounded-full border border-black/15 text-sm font-bold hover:border-black"
                                                    >
                                                        -
                                                    </button>

                                                    <span className="min-w-[24px] text-center text-sm font-semibold">
                                                        {item.quantity}
                                                    </span>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setCartItems((prev) =>
                                                                prev.map((cartItem) =>
                                                                    cartItem.name === item.name &&
                                                                        cartItem.color === item.color &&
                                                                        cartItem.size === item.size
                                                                        ? { ...cartItem, quantity: cartItem.quantity + 1 }
                                                                        : cartItem
                                                                )
                                                            )
                                                        }
                                                        className="flex h-7 w-7 items-center justify-center rounded-full border border-black/15 text-sm font-bold hover:border-black"
                                                    >
                                                        +
                                                    </button>
                                                </div>

                                            </div>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setCartItems((prev) =>
                                                        prev.filter(
                                                            (cartItem) =>
                                                                !(
                                                                    cartItem.name === item.name &&
                                                                    cartItem.color === item.color &&
                                                                    cartItem.size === item.size
                                                                )
                                                        )
                                                    )
                                                }
                                                className="self-start text-xs font-semibold uppercase text-neutral-500 hover:text-black"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-6 border-t border-black/10 pt-4">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="font-medium text-neutral-600">Items</span>
                                        <span className="font-semibold">{cartCount}</span>
                                    </div>

                                    <div className="mt-2 flex items-center justify-between text-sm">
                                        <span className="font-medium text-neutral-600">Subtotal</span>
                                            <span className="font-black">GHS {cartSubtotal.toFixed(2)}</span>
                                    </div>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (!user) {
                                                    setPendingCheckout(true);
                                                    setAuthPromptMessage("Sign in or create an account to continue to checkout.");
                                                    setAuthMode("signin");
                                                    setIsAuthOpen(true);
                                                    return;
                                                }

                                                setPendingCheckout(false);
                                                setAuthPromptMessage("");
                                                setIsCheckoutOpen(true);
                                            }}
                                            className="mt-4 w-full rounded-full bg-black px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
                                        >
                                            Checkout
                                        </button>
                                    <button
                                        type="button"
                                        onClick={() => setIsCartOpen(false)}
                                        className="mt-3 w-full rounded-full border border-black px-6 py-3 text-sm font-semibold text-black hover:bg-black hover:text-white"
                                    >
                                        Continue Shopping
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </>
            )}

            {isStoreLive && isCheckoutOpen && (
                <>
                    <div
                        className="fixed inset-0 z-50 bg-black/50"
                        onClick={() => setIsCheckoutOpen(false)}
                    />

                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[1.25rem] bg-white p-4 shadow-2xl md:p-6"
                        >
                            <div className="flex items-center justify-between border-b border-black/10 pb-4">
                                <h2 className="text-xl font-black uppercase">Checkout</h2>
                                <button
                                    type="button"
                                    onClick={() => setIsCheckoutOpen(false)}
                                    className="rounded-full border border-black px-3 py-1 text-sm font-semibold hover:bg-black hover:text-white"
                                >
                                    Close
                                </button>
                            </div>

                            <div className="mt-5 grid gap-4 md:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-sm font-semibold">Full Name</label>
                                    <input
                                        type="text"
                                        value={checkoutForm.fullName}
                                        onChange={(e) =>
                                            setCheckoutForm({ ...checkoutForm, fullName: e.target.value })
                                        }
                                        className="w-full rounded-lg border border-black/15 px-4 py-3 text-sm outline-none focus:border-black"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-semibold">Email</label>
                                    <input
                                        type="email"
                                        value={checkoutForm.email}
                                        onChange={(e) =>
                                            setCheckoutForm({ ...checkoutForm, email: e.target.value })
                                        }
                                        className="w-full rounded-lg border border-black/15 px-4 py-3 text-sm outline-none focus:border-black"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-semibold">Phone</label>
                                    <input
                                        type="text"
                                        value={checkoutForm.phone}
                                        onChange={(e) =>
                                            setCheckoutForm({ ...checkoutForm, phone: e.target.value })
                                        }
                                        className="w-full rounded-lg border border-black/15 px-4 py-3 text-sm outline-none focus:border-black"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-semibold">Address</label>
                                    <input
                                        type="text"
                                        value={checkoutForm.address}
                                        onChange={(e) =>
                                            setCheckoutForm({ ...checkoutForm, address: e.target.value })
                                        }
                                        className="w-full rounded-lg border border-black/15 px-4 py-3 text-sm outline-none focus:border-black"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-semibold">City</label>
                                    <input
                                        type="text"
                                        value={checkoutForm.city}
                                        onChange={(e) =>
                                            setCheckoutForm({ ...checkoutForm, city: e.target.value })
                                        }
                                        className="w-full rounded-lg border border-black/15 px-4 py-3 text-sm outline-none focus:border-black"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-semibold">State</label>
                                    <input
                                        type="text"
                                        value={checkoutForm.state}
                                        onChange={(e) =>
                                            setCheckoutForm({ ...checkoutForm, state: e.target.value })
                                        }
                                        className="w-full rounded-lg border border-black/15 px-4 py-3 text-sm outline-none focus:border-black"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-semibold">Country</label>
                                    <select
                                        value={checkoutForm.country}
                                        onChange={(e) =>
                                            setCheckoutForm({ ...checkoutForm, country: e.target.value })
                                        }
                                        className="w-full rounded-lg border border-black/15 px-4 py-3 text-sm outline-none focus:border-black bg-white"
                                    >
                                        <option value="">Select country</option>
                                        {countries.map((country) => (
                                            <option key={country} value={country}>
                                                {country}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-semibold">Postal Code (Optional)</label>
                                    <input
                                        type="text"
                                        value={checkoutForm.postalCode}
                                        onChange={(e) =>
                                            setCheckoutForm({ ...checkoutForm, postalCode: e.target.value.toUpperCase() })
                                        }
                                        placeholder="e.g. AK-786-7534"
                                        className="w-full rounded-lg border border-black/15 px-4 py-3 text-sm outline-none focus:border-black"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="mb-1 block text-sm font-semibold">ZIP Code (Optional)</label>
                                    <input
                                        type="text"
                                        value={checkoutForm.zip}
                                        onChange={(e) =>
                                            setCheckoutForm({ ...checkoutForm, zip: e.target.value })
                                        }
                                        placeholder="e.g. 10001"
                                        className="w-full rounded-lg border border-black/15 px-4 py-3 text-sm outline-none focus:border-black"
                                    />
                                </div>
                            </div>
                            <p className="md:col-span-2 mt-2 text-xs text-neutral-500">
                                {checkoutForm.country === "Ghana"
                                    ? "For Ghana addresses, use Postal Code if available. ZIP Code is optional."
                                    : "For countries that use ZIP codes, enter ZIP Code if available. Postal Code is optional."}
                            </p>
                            <div className="mt-6 rounded-[1rem] border border-black/10 bg-neutral-50 p-4">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-neutral-600">Items</span>
                                    <span className="font-semibold">{cartCount}</span>
                                </div>

                                <div className="mt-2 flex items-center justify-between text-sm">
                                    <span className="text-neutral-600">Subtotal</span>
                                    <span className="font-semibold">GHS {cartSubtotal.toFixed(2)}</span>
                                </div>

                                <div className="mt-2 flex items-center justify-between text-sm">
                                    <span className="text-neutral-600">Shipping</span>
                                    <span className="font-semibold">Free</span>
                                </div>

                                <div className="mt-3 flex items-center justify-between border-t border-black/10 pt-3 text-base">
                                    <span className="font-black uppercase">Total</span>
                                    <span className="font-black">GHS {cartSubtotal.toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={() => setIsCheckoutOpen(false)}
                                    className="w-full rounded-full border border-black px-6 py-3 text-sm font-semibold text-black hover:bg-black hover:text-white"
                                >
                                    Back
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        if (!user) {
                                            setPendingCheckout(true);
                                            setAuthPromptMessage("Sign in or create an account to place your order.");
                                            setAuthMode("signin");
                                            setIsAuthOpen(true);
                                            setIsCheckoutOpen(false);
                                            return;
                                        }

                                        initializePaystackPayment();
                                    }}
                                    className="w-full rounded-full bg-black px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
                                >
                                    Place Order
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {isForgotPasswordSuccessOpen && (
                <>
                    <div
                        className="fixed inset-0 z-50 bg-black/50"
                        onClick={() => setIsForgotPasswordSuccessOpen(false)}
                    />

                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[1.25rem] bg-white p-4 text-center shadow-2xl md:p-6"
                        >
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-600 text-3xl font-black text-white">
                                ✓
                            </div>

                            <h2 className="mt-4 text-2xl font-black uppercase">
                                Reset Link Sent
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-neutral-600">
                                We’ve sent a password reset link to your email address.
                            </p>

                            <div className="mt-5 rounded-[1rem] border border-black/10 bg-neutral-50 p-4 text-center">
                                <p className="text-sm font-semibold text-black">
                                    Check your inbox.
                                </p>
                                <p className="mt-2 text-sm text-neutral-600">
                                    If you don’t see it, check your spam or promotions folder.
                                </p>
                            </div>

                            <div className="mt-6 flex flex-col gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsForgotPasswordSuccessOpen(false)}
                                    className="w-full rounded-full bg-black px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
                                >
                                    Back to Sign In
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {isSignOutSuccessOpen && (
                <>
                    <div
                        className="fixed inset-0 z-50 bg-black/50"
                        onClick={() => setIsSignOutSuccessOpen(false)}
                    />

                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[1.25rem] bg-white p-4 text-center shadow-2xl md:p-6"
                        >
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-600 text-3xl font-black text-white">
                                ✓
                            </div>

                            <h2 className="mt-4 text-2xl font-black uppercase">
                                Signed Out Successfully
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-neutral-600">
                                You have been signed out of your AVAIA account.
                            </p>

                            <div className="mt-5 rounded-[1rem] border border-black/10 bg-neutral-50 p-4 text-center">
                                <p className="text-sm font-semibold text-black">
                                    Stay bold. We'll see you again soon.
                                </p>
                                <p className="mt-2 text-sm text-neutral-600">
                                    Don't Do Normal. Stay different. Come back anytime.
                                </p>
                            </div>

                            <div className="mt-6 flex flex-col gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsSignOutSuccessOpen(false)}
                                    className="w-full rounded-full bg-black px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
                                >
                                    Continue Browsing
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {isPaymentCancelledOpen && (
                <>
                    <div
                        className="fixed inset-0 z-50 bg-black/50"
                        onClick={() => setIsPaymentCancelledOpen(false)}
                    />

                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[1.25rem] bg-white p-4 text-center shadow-2xl md:p-6"
                        >
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-600 text-3xl font-black text-white">
                                ×
                            </div>

                            <h2 className="mt-4 text-2xl font-black uppercase">
                                Payment Cancelled
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-neutral-600">
                                Your payment was not completed. You can return to checkout and try again anytime.
                            </p>

                            <div className="mt-5 rounded-[1rem] border border-black/10 bg-neutral-50 p-4 text-center">
                                <p className="text-sm font-semibold text-black">
                                    No worries.
                                </p>
                                <p className="mt-2 text-sm text-neutral-600">
                                    Your cart is still saved and ready for checkout.
                                </p>
                            </div>

                            <div className="mt-6 flex flex-col gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsPaymentCancelledOpen(false);
                                        setIsCheckoutOpen(true);
                                    }}
                                    className="w-full rounded-full bg-black px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
                                >
                                    Return to Checkout
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setIsPaymentCancelledOpen(false)}
                                    className="w-full rounded-full border border-black px-6 py-3 text-sm font-semibold text-black hover:bg-black hover:text-white"
                                >
                                    Continue Shopping
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {isPaymentFailedOpen && (
                <>
                    <div
                        className="fixed inset-0 z-50 bg-black/50"
                        onClick={() => setIsPaymentFailedOpen(false)}
                    />

                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[1.25rem] bg-white p-4 text-center shadow-2xl md:p-6"
                        >
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-600 text-3xl font-black text-white">
                                ×
                            </div>

                            <h2 className="mt-4 text-2xl font-black uppercase">
                                Payment Failed
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-neutral-600">
                                We could not complete your payment. Please try again or use another payment method.
                            </p>

                            <div className="mt-5 rounded-[1rem] border border-black/10 bg-neutral-50 p-4 text-center">
                                <p className="text-sm font-semibold text-black">
                                    No worries. Your cart is still ready.
                                </p>
                                <p className="mt-2 text-sm text-neutral-600">
                                    Review your details and try checkout again.
                                </p>
                            </div>

                            <div className="mt-6 flex flex-col gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsPaymentFailedOpen(false);
                                        setIsCheckoutOpen(true);
                                    }}
                                    className="w-full rounded-full bg-black px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
                                >
                                    Try Again
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setIsPaymentFailedOpen(false)}
                                    className="w-full rounded-full border border-black px-6 py-3 text-sm font-semibold text-black hover:bg-black hover:text-white"
                                >
                                    Continue Shopping
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {isOrderSuccessOpen && (
                <>
                    <div
                        className="fixed inset-0 z-50 bg-black/50"
                        onClick={() => setIsOrderSuccessOpen(false)}
                    />

                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[1.25rem] bg-white p-4 text-center shadow-2xl md:p-6"
                        >
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-600 text-3xl font-black text-white">
                                ✓
                            </div>

                            <h2 className="mt-4 text-2xl font-black uppercase">
                                Payment Successful
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-neutral-600">
                                Your payment was successful. Your order has been received and a payment receipt has been sent to your email.
                            </p>
                            <div className="mt-5 rounded-[1rem] border border-black/10 bg-neutral-50 p-4 text-left">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-neutral-600">Order Reference</span>
                                    <span className="font-semibold">{orderReference || "N/A"}</span>
                                </div>

                                <div className="mt-2 flex items-center justify-between text-sm">
                                    <span className="text-neutral-600">Total Paid</span>
                                    <span className="font-black">GHS{lastPaidTotal.toFixed(2)}</span>
                                </div>
                            </div>
                            <div className="mt-6 flex flex-col gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsOrderSuccessOpen(false)}
                                    className="w-full rounded-full bg-black px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
                                >
                                    Continue Shopping
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsOrderSuccessOpen(false);
                                        const shopSection = document.getElementById("shop");
                                        if (shopSection) {
                                            shopSection.scrollIntoView({ behavior: "smooth" });
                                        }
                                    }}
                                    className="w-full rounded-full border border-black px-6 py-3 text-sm font-semibold text-black hover:bg-black hover:text-white"
                                >
                                    Back to Shop
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}