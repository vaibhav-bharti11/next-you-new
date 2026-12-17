# Backend state, 17 Dec 2026

What the deployed backend actually has, as opposed to what the migrations in this
repo describe. Check this before debugging "it works locally" problems.

## Supabase project kisewvontarimskgagnw

Edge function `store-api` is deployed and public (JWT verification bypassed; the
storefront calls it without a session). **Deploy it with `--no-verify-jwt`** —
without that flag every storefront request returns 401 and the whole site goes
dead, which happened once on 17 Dec.

Function secrets present: `SUPABASE_URL`, `SUPABASE_ANON_KEY`,
`SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`,
`RAZORPAY_WEBHOOK_SECRET`, `SHIPROCKET_EMAIL`, `SHIPROCKET_PASSWORD`,
`SHIPROCKET_PICKUP_LOCATION`.

Package config: `SHIPROCKET_WEIGHT_KG` is required. `SHIPROCKET_LENGTH_CM`,
`SHIPROCKET_BREADTH_CM` and `SHIPROCKET_HEIGHT_CM` are optional — set them and the
adhoc payload carries dimensions, leave them out and it sends declared weight
only, which Shiprocket prices on. The path fails closed only when the weight is
missing, because that genuinely cannot be priced.
Dry run: `node supabase/functions/store-api/shiprocket-dry-run.mjs` prints the
exact body it would post, using a real order from the database, without creating
anything in Shiprocket.

### Wallet, top-up and what an AWB needs

- Minimum top-up is **Rs 500, in multiples of Rs 100**. Source: Shiprocket
  support, both modified 24 Jun 2024 —
  support.shiprocket.in/support/solutions/articles/43000660009 and
  .../43000477892. "Add Rs 100" is not a thing the recharge form accepts.
- There is no fixed balance threshold published by Shiprocket for AWB
  assignment: the wallet must cover that shipment's charge. The Rs 100 figure
  comes from a third-party seller guide, not from Shiprocket.
- Live quote for the real lane, pickup 110062 to delivery 248001 at 0.35 kg,
  requested with weight only and no dimensions: Shadowfax Surface Rs 98.72,
  Instant pickup Shadowfax Rs 102.25, Amazon Prepaid Surface 500g Rs 98.72,
  Delhivery Air Rs 125.72, all at charge weight 0.5 kg. So one AWB needs about
  Rs 99 to Rs 126 of balance, and a Rs 500 top-up covers about four to five
  shipments.

### Migrations applied by hand on 17 Dec

These existed in the repo but had never been applied to the remote database, so
the features they back were broken in production:

- `20261129000000_site_content_enquiries.sql` — `enquiries`. Without it the
  contact form returned a database error.
- `20261129020000_customers_firebase.sql` — `customers`. Without it, account
  sign-in failed on first use.
- `20261129040000_account_addresses_wishlist.sql` — `customer_addresses`,
  `wishlist_items`.

- `20261217020000_campaigns.sql` — `campaigns`, written on 17 Dec because the
  table was referenced by the store API and the CMS but no migration had ever
  created it, so creating a campaign failed. Verified end to end: created from
  the CMS API (201), read back through `GET /campaigns` (200, one row), rendered
  on the built site as the top bar and the banner, deleted from the CMS (200),
  table empty again.

## Razorpay

Live key `rzp_live_UCrLMb6AgjUxdX` with a generated secret, both in the function
secrets. The dashboard uses the newer split UI (public keys and secrets
separate), so the secret can be rotated without changing the public key.

Webhook registered: `https://kisewvontarimskgagnw.supabase.co/functions/v1/store-api/webhook/razorpay`
on `payment.captured`, `payment.failed`, `payment.authorized`.

## Netlify

The `nextyou-circaden` site on team `lucky-bhaskar` refuses every deploy —
builds and direct uploads alike — with `Account credit usage exceeded - new
deploys are blocked until credits are added` (HTTP 403), while the account usage
API reports `capabilities.credits {included: 300, used: 0}`. Nothing in this
repo can work around it.

## Verification

`node supabase/functions/store-api/chain-test.mjs` (needs the function env) runs
the payment-to-shipment invariants against the real database with only Razorpay's
HTTP boundary stubbed. 13 checks, all passing.

## Customer accounts

Firebase project `nextyou-c2242`, web app `1:328923660474:web:e511c45f22e11cb6690283`.
The public client config belongs in the build environment and in `.env.example`
(it is not a secret):

    VITE_FIREBASE_API_KEY=AIzaSyAcpP_kmpW6H5_Mv-ibbVr9CNnIocU2Fm4
    VITE_FIREBASE_AUTH_DOMAIN=nextyou-c2242.firebaseapp.com
    VITE_FIREBASE_PROJECT_ID=nextyou-c2242
    VITE_FIREBASE_APP_ID=1:328923660474:web:e511c45f22e11cb6690283

`store-api` verifies customer sessions with Firebase ID tokens, so without these
values `/account` says "Sign-in is not available on this build." A build with
them renders the real sign-in form. Netlify already carries all four on the site.

Proven end to end against the live database: sign-up, sign-in, `/account/me`,
add and read an address, save and read a wishlist item, an order in history with
its tracking link, then the test customer and every row deleted.

## Flipping live checkout on

When the parcel numbers are set and a deploy exists, checkout opens with one
call, as an owner session:

    PATCH /functions/v1/store-api/admin/settings
    {"checkout_enabled": true, "preview_mode": false}

`preview_mode` must go false as well, because `create-order` refuses to run
while preview mode is on. Do it only after
`node supabase/functions/store-api/chain-test.mjs` passes against the deployed
function.
