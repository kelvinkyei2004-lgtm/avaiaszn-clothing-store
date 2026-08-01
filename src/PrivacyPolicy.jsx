export default function PrivacyPolicy() {
    return (
        <div className="min-h-screen bg-white px-6 py-12 text-black">
            <div className="mx-auto max-w-4xl">
                <h1 className="text-3xl font-black uppercase">Privacy Policy</h1>

                <div className="mt-6 space-y-4 text-sm leading-7 text-neutral-700">
                    <p>
                        AVAIA collects customer information only for order processing, payment confirmation,
                        customer communication, and delivery fulfillment.
                    </p>
                    <p>
                        Personal details such as name, email, phone number, and address are handled only as
                        necessary for the operation of the store.
                    </p>
                    <p>
                        AVAIA does not intentionally sell or distribute customer information to unrelated
                        third parties.
                    </p>
                    <p>
                        Payment details are handled through secure third party payment providers.
                        AVAIA does not store full debit or credit card details directly on the site.
                    </p>
                </div>
            </div>
        </div>
    );
}