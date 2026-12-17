# Hosting environment

The storefront is a Vite static site on Netlify. The payment and shipping integrations run in the Supabase `store-api` Edge Function. Keep those two environment scopes separate.

## Netlify: storefront build variables

Set the variables in `.env.example` in the Netlify site's build environment. The `VITE_` prefix means those values are bundled into browser code; use only public keys there. `VITE_RAZORPAY_KEY_ID` must be the public live key ID for the Razorpay account being used.

Build command: `npm run build`

Publish directory: `dist`

Connect the GitHub repository in the intended Netlify account so pushes can build and deploy. The storefront variables must be set in that account before its first build.

## Supabase: Edge Function secrets

Copy `.env.supabase.example` to a private file, fill in the matching live Razorpay key pair and the Shiprocket API credentials, pickup location, and measured parcel dimensions, then set those values as Supabase Edge Function secrets. Do not paste this file into Netlify: Netlify cannot pass its variables to the Supabase function.

The Razorpay backend key ID and secret must come from the same live key pair. The live public key ID currently in the deployed storefront does not match the test key ID in the workspace `.env`; the current workspace secret is therefore not a valid production pair. Generate or retrieve the matching live secret from Razorpay, then update the Supabase function secrets before accepting live payments.

Supabase supplies its project URL and service role credentials to deployed Edge Functions automatically. Do not add the service role key to Netlify or any `VITE_` variable.

Shiprocket setup and the manual shipment booking flow are described in [SHIPROCKET_SETUP.md](SHIPROCKET_SETUP.md).
