// Dry run for the Shiprocket shipment payload. Reads a real order from the
// database and prints the exact body the shipment path would post. It never
// calls Shiprocket's write endpoints: no order is created, no AWB is assigned.
//
//   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... SHIPROCKET_PICKUP_LOCATION=work \
//   SHIPROCKET_WEIGHT_KG=0.35 SHIPROCKET_LENGTH_CM=12 SHIPROCKET_BREADTH_CM=9 \
//   SHIPROCKET_HEIGHT_CM=9 node supabase/functions/store-api/shiprocket-dry-run.mjs
//
// All four are required: SHIPROCKET_LENGTH_CM, SHIPROCKET_BREADTH_CM,
// SHIPROCKET_HEIGHT_CM (each above 0.5) and SHIPROCKET_WEIGHT_KG (above 0).
import {createClient} from '@supabase/supabase-js';
import {shiprocketPackage, buildShiprocketPayload} from './api.mjs';

const env=process.env;
for(const key of ['SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY'])if(!env[key]){console.error('Missing '+key);process.exit(1);}
const db=createClient(env.SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});

const {data:order,error}=await db.from('orders')
  .select('id,number,status,payment_status,items,totals,customer,shipping_address,created_at')
  .not('shipping_address','is',null).order('created_at',{ascending:false}).limit(1).single();
if(error){console.error('No order to dry run against:',error.message);process.exit(1);}

const pkg=shiprocketPackage(env);
if(!pkg.weight||!pkg.dimensions){console.error('Length, breadth, height and weight must all be set; the real path would fail closed here');process.exit(1);}

const payload=buildShiprocketPayload(order,pkg);
console.log(JSON.stringify({
  order_number:order.number,
  package:{weight_kg:pkg.weight,dimensions:pkg.dimensions},
  would_post_to:'POST https://apiv2.shiprocket.in/v1/external/orders/create/adhoc',
  payload
},null,2));
