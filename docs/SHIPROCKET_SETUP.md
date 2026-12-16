# Shiprocket setup

Checkout stores the customer's name, email, phone number, and Indian delivery address on the order. An owner, administrator, or fulfillment user can open a paid order in Commerce and choose **Create with Shiprocket**. The server creates the Shiprocket order, assigns an AWB, requests pickup, generates the label, and saves tracking details to the order.

The Shiprocket integration runs only in the Supabase Edge Function. Set these Edge Function secrets before enabling the action:

- `SHIPROCKET_EMAIL` and `SHIPROCKET_PASSWORD`: credentials for a Shiprocket API user (create one in Shiprocket under Settings → API).
- `SHIPROCKET_PICKUP_LOCATION`: exact pickup address name already registered in the Shiprocket account.
- `SHIPROCKET_LENGTH_CM`, `SHIPROCKET_BREADTH_CM`, `SHIPROCKET_HEIGHT_CM`, `SHIPROCKET_WEIGHT_KG`: measured dimensions and packed weight for the parcel. Do not use the sample values in `.env.example` as live package data.

The Shiprocket API user and pickup address must be set up and verified in Shiprocket. Account onboarding can require the business's legal name, business type, registered and pickup addresses, contact email and phone, tax/KYC records, and bank or payout details. Supply the business's real documents and details directly in Shiprocket; the website should not invent or substitute them. After the account is active, create the API user and copy the exact pickup location name into the Edge Function secrets.

The shipment action is idempotent for completed shipments. It is available only for paid, confirmed or processing orders with a saved delivery address. Shiprocket credentials and customer addresses are never sent to storefront JavaScript.
