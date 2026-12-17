# Hosting environment

The storefront is a Vite static site on Netlify. The payment and shipping integrations run in the Supabase `store-api` Edge Function. Keep those two environment scopes separate. The combined checklist template is [`.env.hosting.example`](../.env.hosting.example); it intentionally has blanks for credentials and account values that are not available in this workspace.

## Netlify: storefront build variables

Set the variables in `.env.example` in the Netlify site's build environment. The `VITE_` prefix means those values are bundled into browser code; use only public keys there. `VITE_RAZORPAY_KEY_ID` must be the public live key ID for the Razorpay account being used.

Build command: `npm run build`

Publish directory: `dist`

Connect the GitHub repository in the intended Netlify account so pushes can build and deploy. The storefront variables must be set in that account before its first build.

## Supabase: Edge Function secrets

Copy `.env.supabase.example` to a private file, fill in the matching live Razorpay key pair and the Shiprocket API credentials, pickup location, and measured parcel dimensions, then set those values as Supabase Edge Function secrets. Do not paste this file into Netlify: Netlify cannot pass its variables to the Supabase function.

The Razorpay backend key ID and secret must come from the same live key pair. The workspace `.env` contains a test-mode pair, while the deployed storefront exposes a live-mode public key ID. The project settings currently have `checkout_enabled=false` and `preview_mode=true`, so the site does not accept orders or payments. Confirm or set the matching live key pair in Supabase before enabling production checkout.

Supabase supplies its project URL and service role credentials to deployed Edge Functions automatically. Do not add the service role key to Netlify or any `VITE_` variable.

Shiprocket setup and the manual shipment booking flow are described in [SHIPROCKET_SETUP.md](SHIPROCKET_SETUP.md).

## Current go-live state

- Supabase store API health responds successfully, but store settings are in preview mode and checkout is disabled.
- The live app's current hero asset is not the newly provided video; the latest GitHub commit is not deployed by the currently open Netlify project.
- Shiprocket credentials and package measurements are not configured. Payment success currently does not create a shipment automatically; staff must book a paid shipment from Commerce.
