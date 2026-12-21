# Stage 9 — Secure payment integration boundary

The checkout continues to create orders with `payment_status = unpaid`. No code in this release marks an order paid based on a browser redirect or client-submitted value.

A live gateway has deliberately **not** been selected or activated. Before activation, the store owner must choose a supported Iranian payment provider and obtain its merchant credentials through that provider's official merchant dashboard. Credentials must be stored only as server environment variables/secrets, never in `public/index.html`, source control, or chat.

Required provider adapter contract:

1. Create a payment request server-side using the order's server-calculated `total_toman`.
2. Persist the provider's transaction/reference identifier against the order.
3. Redirect the customer only to the provider URL returned by the provider.
4. Verify the callback server-to-server with the provider API and validate amount, order reference, and final provider status.
5. Use an idempotent database transaction before changing payment status to `paid`.
6. Treat cancelled, failed, malformed, repeated, or unverifiable callbacks as not paid.

Until provider selection and credentials are supplied, online payment remains unavailable/not-paid. This is intentional and prevents simulated payment success.
