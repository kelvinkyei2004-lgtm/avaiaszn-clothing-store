export default function ShippingPolicy() {
  return (
    <div className="min-h-screen bg-white px-6 py-12 text-black">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-black uppercase">Shipping Policy</h1>

        <div className="mt-6 space-y-4 text-sm leading-7 text-neutral-700">
          <p>
            All orders are processed only after full payment has been successfully confirmed.
            AVAIA does not ship unpaid or partially paid orders.
          </p>
          <p>
            Processing time may take between 1 to 5 business days, depending on order volume
            and product availability.
          </p>
          <p>
            Delivery timelines may vary based on location, courier operations, and circumstances
            beyond our control.
          </p>
          <p>
            Customers are responsible for entering the correct delivery details at checkout.
            AVAIA is not responsible for failed deliveries caused by incorrect addresses or
            unavailable recipients.
          </p>
          <p>
            Additional shipping fees, customs charges, or delivery costs remain the responsibility
            of the customer unless otherwise stated.
          </p>
        </div>
      </div>
    </div>
  );
}