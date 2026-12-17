import {PreviewError, previewProducts, previewShipping, previewQuote, previewCheckout} from './preview-commerce.mjs';
import process from 'node:process';

const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const settingsKeys=['store_name','currency','support_email','support_phone','checkout_enabled','preview_mode','announcement','shipping_note','returns_policy','privacy_policy','terms','business_name','business_address','gstin','invoice_prefix'];
const policyPages={returns_policy:['returns','RETURNS & REFUNDS.'],privacy_policy:['privacy','YOUR PRIVACY.'],terms:['terms','TERMS OF USE.']};
const defaults={store_name:'NextYou',currency:'INR',checkout_enabled:false,preview_mode:false,support_email:''};
class HttpError extends Error {constructor(message,status=400,code='INVALID_INPUT'){super(message);this.status=status;this.code=code;}}
const fail=(message,status=400,code)=>{throw new HttpError(message,status,code);};
const object=v=>v&&typeof v==='object'&&!Array.isArray(v);
const str=(v,max=500,required=false)=>{if(typeof v!=='string'||v.length>max||(required&&!v.trim()))fail('Invalid text field');return v.trim();};
const integer=(v,min=0,max=100000000)=>{if(!Number.isSafeInteger(v)||v<min||v>max)fail('Invalid integer amount or quantity');return v;};
const only=(v,keys)=>{if(!object(v)||Object.keys(v).some(k=>!keys.includes(k)))fail('Unknown or invalid fields');return v;};
export function effectivePrice(p,now=Date.now()){const sp=p.sale_price_paise;if(sp==null||sp>=p.price_paise)return {price_paise:p.price_paise,on_sale:false};const a=p.sale_starts_at?Date.parse(p.sale_starts_at):-Infinity,b=p.sale_ends_at?Date.parse(p.sale_ends_at):Infinity;const on=now>=a&&now<b;return {price_paise:on?sp:p.price_paise,on_sale:on};}
export function applyCampaigns(products,camps,now=Date.now()){const act=(camps||[]).filter(c=>c&&c.is_active&&(!c.starts_at||Date.parse(c.starts_at)<=now)&&(!c.ends_at||now<Date.parse(c.ends_at)));if(!act.length)return products;return products.map(p=>{let best=null;for(const c of act){if(c.applies_to==='selected'&&!(c.product_ids||[]).includes(p.id))continue;const base=p.price_paise;if(!(base>0))continue;const d=c.discount_type==='fixed'?Math.min(base,c.value):Math.round(base*Math.min(c.value,10000)/10000);const price=Math.max(base-d,0);if(price<base&&(!best||price<best.price))best={price,c};}if(!best)return p;const own=effectivePrice(p,now);const cur=own.on_sale?own.price_paise:Infinity;if(cur<=best.price)return p;return {...p,sale_price_paise:best.price,sale_starts_at:null,sale_ends_at:best.c.ends_at||null,campaign:{id:best.c.id,name:best.c.name,badge:best.c.badge||''}};});}
export const publicCampaign=c=>({id:c.id,name:c.name,discount_type:c.discount_type,value:c.value,applies_to:c.applies_to,starts_at:c.starts_at,ends_at:c.ends_at,badge:c.badge,bar_text:c.bar_text,bar_link:c.bar_link,bar_bg:c.bar_bg,bar_fg:c.bar_fg,banner_title:c.banner_title,banner_text:c.banner_text,banner_image:c.banner_image,banner_link:c.banner_link,banner_button:c.banner_button});
export const activeCampaigns=(camps,now=Date.now())=>(camps||[]).filter(c=>c&&c.is_active&&(!c.starts_at||Date.parse(c.starts_at)<=now)&&(!c.ends_at||now<Date.parse(c.ends_at)));
export const withPrice=p=>({...p,...effectivePrice(p),regular_price_paise:p.price_paise});
export const publicSettings=v=>Object.fromEntries(Object.entries(v||{}).filter(([k,v])=>settingsKeys.includes(k)&&(k!=='preview_mode'||typeof v==='boolean')));
export const publicContent=v=>({...(({site_draft,...rest})=>rest)(v||{}),...Object.fromEntries(['pages','faqs','articles'].map(k=>[k,(v?.[k]||[]).filter(x=>x.is_active!==false&&x.is_published!==false)]))});
export function validateItems(items){if(!Array.isArray(items)||!items.length||items.length>30)fail('Cart must contain 1–30 items');const seen=new Set();return items.map(i=>{only(i,['product_id','quantity']);if(!uuid.test(i.product_id)||seen.has(i.product_id.toLowerCase()))fail('Invalid or duplicate product');seen.add(i.product_id.toLowerCase());return {product_id:i.product_id.toLowerCase(),quantity:integer(i.quantity,1,99)};});}
function address(v){only(v,['line1','line2','city','state','pincode','country']);const out={};for(const k of ['line1','city','state'])out[k]=str(v[k],200,true);out.line2=str(v.line2||'',200);if(!/^[1-9]\d{5}$/.test(v.pincode))fail('Invalid Indian pincode');out.pincode=v.pincode;if(v.country&&v.country!=='IN'&&v.country!=='India')fail('Only India is supported');out.country='IN';return out;}
export function validateOrder(v){only(v,['items','coupon_code','shipping_method','customer','shipping_address','billing_address','gstin','idempotency_key','expected_total_paise']);integer(v.expected_total_paise);const items=validateItems(v.items);only(v.customer,['name','email','phone']);const customer={name:str(v.customer.name,120,true),email:str(v.customer.email,254,true).toLowerCase(),phone:str(v.customer.phone,20,true)};if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)||!/^\+?[\d ()-]{10,20}$/.test(customer.phone))fail('Valid email and phone required');const key=str(v.idempotency_key,100,true);if(!/^[a-zA-Z0-9_-]{16,100}$/.test(key))fail('Invalid idempotency key');if(v.gstin&&!/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/.test(v.gstin))fail('Invalid GSTIN');return {...v,items,customer,shipping_address:address(v.shipping_address),billing_address:v.billing_address?address(v.billing_address):null,idempotency_key:key,coupon_code:str(v.coupon_code||'',40).toUpperCase(),shipping_method:str(v.shipping_method,80,true)};}
export function productPatch(v){only(v,['slug','sku','category','tags','seo','name','subtitle','description','price_paise','compare_at_paise','gst_bps','stock','is_active','images','details','discount_bps','sale_price_paise','sale_starts_at','sale_ends_at']);for(const k of ['sale_starts_at','sale_ends_at'])if(k in v&&v[k]!==null&&(typeof v[k]!=='string'||Number.isNaN(Date.parse(v[k]))))fail('Invalid sale date');if(v.sale_starts_at&&v.sale_ends_at&&Date.parse(v.sale_ends_at)<=Date.parse(v.sale_starts_at))fail('Sale end must be after sale start');for(const k of ['price_paise','stock','gst_bps','discount_bps','compare_at_paise','sale_price_paise'])if(k in v&&v[k]!==null)integer(v[k],0,k.endsWith('_bps')?10000:100000000);if('is_active'in v&&typeof v.is_active!=='boolean')fail('Invalid publication state');for(const k of ['slug','sku','category','name','subtitle','description'])if(k in v)str(v[k],k==='description'?20000:300,k==='name'||k==='slug');if(v.slug&&!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v.slug))fail('Invalid slug');if(v.sku&&!/^[A-Za-z0-9._-]{2,80}$/.test(v.sku))fail('Invalid SKU');if(v.tags&&(!Array.isArray(v.tags)||v.tags.length>30||v.tags.some(x=>typeof x!=='string'||x.length>50)))fail('Invalid product tags');if(v.seo&&(!object(v.seo)||JSON.stringify(v.seo).length>5000))fail('Invalid SEO metadata');if(v.images&&(!Array.isArray(v.images)||v.images.length>12||v.images.some(x=>typeof x!=='string'||!/^(https:\/\/|\/[a-z0-9])/i.test(x))))fail('Invalid product images');if(v.details&&(!object(v.details)||JSON.stringify(v.details).length>30000))fail('Invalid details');return v;}
function campaignPatch(v){only(v,['name','discount_type','value','applies_to','product_ids','starts_at','ends_at','is_active','badge','bar_text','bar_link','bar_bg','bar_fg','banner_title','banner_text','banner_image','banner_link','banner_button']);if('name'in v){v.name=str(v.name,120,true);}if(v.discount_type&&!['percent','fixed'].includes(v.discount_type))fail('Invalid discount type');if(v.value!=null){integer(v.value,0);if((v.discount_type||'percent')==='percent'&&v.value>10000)fail('Percentage cannot exceed 100');}if(v.applies_to&&!['all','selected'].includes(v.applies_to))fail('Invalid scope');if('product_ids'in v&&(!Array.isArray(v.product_ids)||v.product_ids.some(id=>!uuid.test(id))))fail('Invalid products');for(const k of ['starts_at','ends_at'])if(v[k]!=null&&v[k]!==''&&!Number.isFinite(Date.parse(v[k])))fail('Invalid date');for(const k of ['starts_at','ends_at'])if(v[k]==='')v[k]=null;if(v.starts_at&&v.ends_at&&Date.parse(v.ends_at)<=Date.parse(v.starts_at))fail('End must be after start');for(const k of ['badge','bar_text','banner_title','banner_text','banner_button'])if(v[k]!=null)v[k]=str(v[k],300);for(const k of ['bar_link','banner_link','banner_image'])if(v[k]){v[k]=str(v[k],2000);if(!/^(https:\/\/|\/)/.test(v[k]))fail('Links must be https or site paths');}for(const k of ['bar_bg','bar_fg'])if(v[k]&&!/^#[0-9a-fA-F]{6}$/.test(v[k]))fail('Colours must be #rrggbb');if('is_active'in v&&typeof v.is_active!=='boolean')fail('Invalid active state');v.updated_at=new Date().toISOString();return v;}
function couponPatch(v){only(v,['code','type','value','min_subtotal_paise','max_discount_paise','usage_limit','starts_at','ends_at','is_active']);if(v.code){v.code=str(v.code,40,true).toUpperCase();if(!/^[A-Z0-9_-]+$/.test(v.code))fail('Invalid coupon code');}if(v.type&&!['percent','fixed'].includes(v.type))fail('Invalid coupon type');for(const k of ['value','min_subtotal_paise','max_discount_paise','usage_limit'])if(v[k]!=null)integer(v[k],0);for(const k of ['starts_at','ends_at'])if(v[k]!=null&&!Number.isFinite(Date.parse(v[k])))fail('Invalid date');if('is_active'in v&&typeof v.is_active!=='boolean')fail('Invalid active state');return v;}
function shippingPatch(v){only(v,['label','prefixes','fee_paise','free_above_paise','estimated_days','is_active']);for(const k of ['label','estimated_days'])if(k in v)str(v[k],200,k==='label');for(const k of ['fee_paise','free_above_paise'])if(v[k]!=null)integer(v[k]);if(v.prefixes&&(!Array.isArray(v.prefixes)||v.prefixes.length>1000||v.prefixes.some(p=>!/^\d{1,6}$/.test(p))))fail('Invalid pincode prefixes');if('is_active'in v&&typeof v.is_active!=='boolean')fail('Invalid active state');return v;}
const json=(statusCode,body)=>({statusCode,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'},body:JSON.stringify(body)});
function result(r){if(r.error){if(r.error.code==='23505')fail('A record with this identifier already exists',409,'DUPLICATE');if(['23514','23502','22P02'].includes(r.error.code))fail('Invalid or incomplete record',400);const message=r.error.message||'';if(/stock|checkout|coupon|shipping|idempotency|transition|unavailable|empty|quantity|pincode|payment|cart/i.test(message))fail(message,409,'CONFLICT');throw new HttpError('Database operation failed',500,'DATABASE_ERROR');}return r.data;}

const FB_PROJECT=()=>process.env.FIREBASE_PROJECT_ID||'nextyou-c2242';
let fbKeys={keys:[],at:0};
const b64u=v=>Uint8Array.from(atob(v.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(v.length/4)*4,'=')),c=>c.charCodeAt(0));
async function fbJwks(force){if(!force&&fbKeys.keys.length&&Date.now()-fbKeys.at<3600000)return fbKeys.keys;const r=await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com');if(!r.ok)fail('Could not verify session',503,'AUTH_UNAVAILABLE');fbKeys={keys:(await r.json()).keys||[],at:Date.now()};return fbKeys.keys;}
export async function verifyFirebaseToken(token,now=Date.now()){
  const parts=String(token||'').split('.');if(parts.length!==3)fail('Session is invalid or expired',401,'UNAUTHORIZED');
  let header,claims;try{header=JSON.parse(new TextDecoder().decode(b64u(parts[0])));claims=JSON.parse(new TextDecoder().decode(b64u(parts[1])));}catch{fail('Session is invalid or expired',401,'UNAUTHORIZED');}
  if(header.alg!=='RS256'||!header.kid)fail('Session is invalid or expired',401,'UNAUTHORIZED');
  let jwk=(await fbJwks(false)).find(k=>k.kid===header.kid);if(!jwk)jwk=(await fbJwks(true)).find(k=>k.kid===header.kid);if(!jwk)fail('Session is invalid or expired',401,'UNAUTHORIZED');
  const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  const ok=await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,b64u(parts[2]),new TextEncoder().encode(parts[0]+'.'+parts[1]));
  const sec=Math.floor(now/1000),pid=FB_PROJECT();
  if(!ok||claims.aud!==pid||claims.iss!=='https://securetoken.google.com/'+pid||!(claims.exp>sec)||!(claims.iat<=sec+60)||typeof claims.sub!=='string'||!claims.sub||claims.sub.length>128)fail('Session is invalid or expired',401,'UNAUTHORIZED');
  return {uid:claims.sub,email:String(claims.email||'').toLowerCase(),email_verified:claims.email_verified===true,name:String(claims.name||'')};
}
async function customerAuth(db,event){const header=event.headers?.authorization||event.headers?.Authorization||'';if(!/^Bearer \S+$/.test(header))fail('Sign in required',401,'UNAUTHORIZED');const c=await verifyFirebaseToken(header.slice(7));const row=result(await db.from('customers').upsert({firebase_uid:c.uid,email:c.email,last_seen_at:new Date().toISOString()},{onConflict:'firebase_uid'}).select('id,firebase_uid,email,name,phone,created_at').single());return {...c,customer:row};}
async function auth(db,event,admin=false){const header=event.headers?.authorization||event.headers?.Authorization||'';if(!/^Bearer \S+$/.test(header))fail('Sign in required',401,'UNAUTHORIZED');const {data,error}=await db.auth.getUser(header.slice(7));if(error||!data?.user)fail('Session is invalid or expired',401,'UNAUTHORIZED');if(admin){const member=result(await db.from('admin_users').select('role').eq('user_id',data.user.id).maybeSingle());if(!member)fail('Administrator access required',403,'FORBIDDEN');return {...data.user,cmsRole:member.role};}return data.user;}
function requireRole(user,roles){if(!roles.includes(user.cmsRole))fail('This workspace role cannot access this area',403,'FORBIDDEN');}
async function getSettings(db){return publicSettings({...defaults,...result(await db.from('store_settings').select('data').eq('id',1).single())?.data});}
async function loadCampaigns(db){const r=await db.from('campaigns').select('*');return r.error?[]:(r.data||[]);}
async function previewData(db){const values=await Promise.all([db.from('products').select('*').order('created_at'),db.from('shipping_rules').select('*').eq('is_active',true),db.from('coupons').select('*')]);const camps=await loadCampaigns(db);return {products:applyCampaigns(result(values[0]),camps).map(withPrice),shippingRules:result(values[1]),coupons:result(values[2])};}
async function shiprocketRequest(token,path,payload){const response=await fetch('https://apiv2.shiprocket.in/v1/external/'+path,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(payload)});const data=await response.json().catch(()=>({}));if(!response.ok)throw new HttpError('Shiprocket request failed ('+response.status+'): '+String(data.message||data.errors?.[0]||'Please check Shiprocket setup and order details').slice(0,240),response.status===401?401:502,'SHIPROCKET_ERROR');return data;}
async function shiprocketToken(){const response=await fetch('https://apiv2.shiprocket.in/v1/external/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:process.env.SHIPROCKET_EMAIL,password:process.env.SHIPROCKET_PASSWORD})});const data=await response.json().catch(()=>({}));if(!response.ok||!data.token)throw new HttpError(response.status===401?'Shiprocket credentials were rejected':'Could not authenticate with Shiprocket',response.status===401?401:502,'SHIPROCKET_AUTH_FAILED');return data.token;}

async function hmacHex(secret,message){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);const digest=new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(message)));return Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('');}
function safeEqual(expected,supplied){const a=String(expected||'').toLowerCase(),b=String(supplied||'').toLowerCase();if(a.length!==b.length||!a.length)return false;let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;}
export async function razorpayFetchPayment(paymentId){
  if(!process.env.RAZORPAY_KEY_ID||!process.env.RAZORPAY_KEY_SECRET)fail('Payment provider is not configured',503,'PAYMENT_NOT_CONFIGURED');
  const credentials=new TextEncoder().encode(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`);
  let binary='';for(const byte of credentials)binary+=String.fromCharCode(byte);
  let response;
  try{response=await fetch('https://api.razorpay.com/v1/payments/'+encodeURIComponent(paymentId),{headers:{'Authorization':'Basic '+globalThis.btoa(binary)}});}
  catch(error){console.error('Razorpay payment fetch failed',error?.name);fail('Could not reach the payment provider to confirm this payment',502,'PAYMENT_LOOKUP_FAILED');}
  const payment=await response.json().catch(()=>({}));
  if(!response.ok){console.error('Razorpay payment fetch rejected',response.status,payment?.error?.code||'');fail('The payment provider did not recognise this payment',response.status===404?404:502,response.status===404?'PAYMENT_NOT_FOUND':'PAYMENT_LOOKUP_FAILED');}
  return payment;
}
export function assertPaymentSettles(payment,order,expectedOrderId){
  const status=String(payment?.status||'');
  if(!['captured','authorized'].includes(status))fail('This payment has not been captured yet',409,'PAYMENT_NOT_CAPTURED');
  if(String(payment?.order_id||'')!==String(expectedOrderId||''))fail('This payment belongs to a different order',409,'PAYMENT_ORDER_MISMATCH');
  const paid=Number(payment?.amount),due=Number(order?.totals?.total_paise||0);
  if(!Number.isSafeInteger(paid)||paid!==due)fail('The amount paid does not match the order total',409,'PAYMENT_AMOUNT_MISMATCH');
  if(String(payment?.currency||'INR').toUpperCase()!=='INR')fail('Unsupported payment currency',409,'PAYMENT_CURRENCY_MISMATCH');
  return payment;
}
export async function confirmPaidOrder(db,orderId,paymentId,source){
  if(!orderId||!uuid.test(orderId))fail('Invalid order');
  const claimed=result(await db.from('orders').update({payment_status:'paid',status:'confirmed'}).eq('id',orderId).neq('payment_status','paid').select('id,totals'));
  if(!claimed||!claimed.length){
    const current=result(await db.from('orders').select('id,payment_status,status,totals').eq('id',orderId).maybeSingle());
    if(!current)fail('Payment order was not found',404,'ORDER_NOT_FOUND');
    const recorded=current.totals?.razorpay_payment_id;
    if(recorded&&String(recorded)!==String(paymentId))fail('This order is already linked to another payment',409,'PAYMENT_ALREADY_RECORDED');
    return {order_id:orderId,payment_id:recorded||paymentId,already_confirmed:true,source};
  }
  const totals={...(claimed[0].totals||{}),razorpay_payment_id:paymentId,payment_confirmed_by:source||'client'};
  result(await db.from('orders').update({totals}).eq('id',orderId));
  try{await autoShipPaidOrder(db,orderId,null);}catch(error){console.error('automatic shipment failed '+JSON.stringify({order_id:orderId,code:error&&error.code,message:error&&error.message}));}
  return {order_id:orderId,payment_id:paymentId,already_confirmed:false,source};
}

async function autoShipPaidOrder(db,orderId,createdBy){
  if(!orderId||!uuid.test(orderId))return null;
  const claim=result(await db.from('orders').update({shipment_state:'processing',shipment_error:null}).eq('id',orderId).is('shipment_state',null).select('id'));
  if(!claim||!claim.length){
    const retry=result(await db.from('orders').update({shipment_state:'processing',shipment_error:null}).eq('id',orderId).eq('shipment_state','failed').select('id'));
    if(!retry||!retry.length)return null;
  }
  try{

      
      if(!process.env.SHIPROCKET_EMAIL||!process.env.SHIPROCKET_PASSWORD||!process.env.SHIPROCKET_PICKUP_LOCATION)fail('Shiprocket credentials and pickup location are not configured',503,'SHIPROCKET_NOT_CONFIGURED');
      const dimensionKeys=['SHIPROCKET_LENGTH_CM','SHIPROCKET_BREADTH_CM','SHIPROCKET_HEIGHT_CM','SHIPROCKET_WEIGHT_KG'],dimensions=dimensionKeys.map(key=>Number(process.env[key]));if(dimensions.some(value=>!Number.isFinite(value)||value<=0))fail('Shiprocket parcel dimensions and weight must be configured',503,'SHIPROCKET_PACKAGE_NOT_CONFIGURED');
      const order=result(await db.from('orders').select('id,number,status,payment_status,items,totals,customer,shipping_address,created_at').eq('id',orderId).single());
      if(order.payment_status!=='paid'||!['confirmed','processing'].includes(order.status))fail('Only paid orders can be sent to Shiprocket',409,'ORDER_NOT_READY');
      if(!order.customer?.name||!order.customer?.email||!order.customer?.phone||!order.shipping_address?.pincode)fail('This order has no complete delivery address',409,'DELIVERY_ADDRESS_REQUIRED');
      const totals=order.totals||{},meta={...(totals.shiprocket||{})},previousRows=result(await db.from('order_fulfillments').select('*').eq('order_id',orderId).order('created_at',{ascending:false}).limit(20)),previous=previousRows.find(row=>meta.awb&&row.tracking_number===meta.awb);if(previous){result(await db.from('orders').update({shipment_state:'created'}).eq('id',orderId));return {already_created:true,tracking_number:previous.tracking_number};}
      const name=String(order.customer.name).trim().split(/\s+/),first=name.shift()||'Customer',last=name.join(' '),phone=String(order.customer.phone).replace(/\D/g,'').slice(-10),addressLine=order.shipping_address;
      if(phone.length!==10)fail('Customer phone must contain a valid Indian mobile number',409,'INVALID_CUSTOMER_PHONE');
      const token=await shiprocketToken();
      if(!meta.shipment_id){
        const totalRupees=Math.round(Number(totals.total_paise||0)/100);if(totalRupees<1)fail('Order total is invalid for Shiprocket',409,'INVALID_ORDER_TOTAL');
        const ref=BigInt('0x'+order.id.replace(/-/g,'')).toString();
        const payload={order_id:ref,order_date:new Date(order.created_at).toISOString().slice(0,16).replace('T',' '),pickup_location:process.env.SHIPROCKET_PICKUP_LOCATION,billing_customer_name:first,billing_last_name:last,billing_address:addressLine.line1,billing_address_2:addressLine.line2||'',billing_city:addressLine.city,billing_pincode:Number(addressLine.pincode),billing_state:addressLine.state,billing_country:'India',billing_email:order.customer.email,billing_phone:phone,shipping_is_billing:true,order_items:(order.items||[]).map(item=>({name:item.name,sku:item.sku||item.product_id,units:Number(item.quantity),selling_price:Math.round(Number(item.unit_price_paise||0)/100),discount:0,tax:'',hsn:''})),payment_method:'Prepaid',shipping_charges:0,giftwrap_charges:0,transaction_charges:0,total_discount:0,sub_total:totalRupees,length:dimensions[0],breadth:dimensions[1],height:dimensions[2],weight:dimensions[3]};
        const created=await shiprocketRequest(token,'orders/create/adhoc',payload);meta.order_id=created.order_id;meta.shipment_id=created.shipment_id;if(!meta.shipment_id)fail('Shiprocket did not return a shipment ID',502,'SHIPROCKET_INVALID_RESPONSE');
        result(await db.from('orders').update({totals:{...totals,shiprocket:meta}}).eq('id',orderId));
      }
      if(!meta.awb){const assigned=await shiprocketRequest(token,'courier/assign/awb',{shipment_id:meta.shipment_id});const info=assigned.response?.data||assigned.data||{};meta.awb=info.awb_code||assigned.awb_code;meta.courier=info.courier_name||assigned.courier_name||'Shiprocket';if(!meta.awb)fail('Shiprocket did not assign an AWB',502,'SHIPROCKET_AWB_FAILED');result(await db.from('orders').update({totals:{...totals,shiprocket:meta}}).eq('id',orderId));}
      if(!meta.pickup_requested){await shiprocketRequest(token,'courier/generate/pickup',{shipment_id:Number(meta.shipment_id)});meta.pickup_requested=true;result(await db.from('orders').update({totals:{...totals,shiprocket:meta}}).eq('id',orderId));}
      if(!meta.label_url){const label=await shiprocketRequest(token,'courier/generate/label',{shipment_id:[String(meta.shipment_id)]});meta.label_url=label.label_url||label.response?.label_url||null;result(await db.from('orders').update({totals:{...totals,shiprocket:meta}}).eq('id',orderId));}
      const trackingUrl='https://shiprocket.co/tracking/awb/'+encodeURIComponent(meta.awb),shipment=result(await db.from('order_fulfillments').insert({order_id:orderId,items:(order.items||[]).map(item=>({product_id:item.product_id,quantity:Number(item.quantity)})),carrier:String(meta.courier||'Shiprocket'),tracking_number:String(meta.awb),tracking_url:trackingUrl,status:'packed',created_by:createdBy}).select().single());
      result(await db.from('orders').update({carrier:String(meta.courier||'Shiprocket'),tracking_number:String(meta.awb),tracking_url:trackingUrl}).eq('id',orderId));
      result(await db.from('orders').update({shipment_state:'created',shipment_error:null}).eq('id',orderId));return {order_id:meta.order_id,shipment_id:meta.shipment_id,awb:meta.awb,courier:meta.courier,label_url:meta.label_url};
  }catch(error){
    try{await db.from('orders').update({shipment_state:'failed',shipment_error:String(error&&error.message||error).slice(0,300)}).eq('id',orderId);}catch(e){}
    throw error;
  }
}

export async function handler(event){try{
  const method=event.httpMethod||'GET';const path=(event.path||'/').replace(/^\/\.netlify\/functions\/api/,'').replace(/^\/api/,'').replace(/\/$/,'')||'/';const q=event.queryStringParameters||{};
  if(method==='OPTIONS')return json(204,{});
  const configured=!!(process.env.SUPABASE_URL&&process.env.SUPABASE_ANON_KEY&&process.env.SUPABASE_SERVICE_ROLE_KEY);
  if(!configured){if(path==='/config'||path==='/health')return json(path==='/health'?503:200,{configured:false,supabase:{url:'',anonKey:''},settings:defaults});fail('Store backend is not configured',503,'NOT_CONFIGURED');}
  const {createClient}=await import('@supabase/supabase-js');const db=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  if(method==='GET'&&path==='/config')return json(200,{configured:true,supabase:{url:process.env.SUPABASE_URL,anonKey:process.env.SUPABASE_ANON_KEY},settings:await getSettings(db)});
  if(method==='GET'&&path==='/health'){result(await db.from('store_settings').select('id').limit(1));return json(200,{configured:true,ok:true});}
  if(method==='GET'&&path==='/campaigns'){const cs=await loadCampaigns(db);return json(200,{campaigns:activeCampaigns(cs).map(publicCampaign)});}
  if(method==='GET'&&path==='/products'){const settings=await getSettings(db);const camps=await loadCampaigns(db);if(settings.preview_mode===true)return json(200,{products:applyCampaigns(previewProducts(result(await db.from('products').select('*').order('created_at'))),camps).map(withPrice),preview:true});return json(200,{products:applyCampaigns(result(await db.from('products').select('*').eq('is_active',true).order('created_at')),camps).map(withPrice)});}
  if(method==='GET'&&path==='/content')return json(200,{content:publicContent(result(await db.from('store_content').select('data').eq('id',1).single()).data),settings:await getSettings(db)});
  if(method==='GET'&&path==='/shipping'){if((await getSettings(db)).preview_mode===true)return json(200,previewShipping(q.pincode,true,result(await db.from('shipping_rules').select('*').eq('is_active',true))));if(!/^[1-9]\d{5}$/.test(q.pincode))fail('Enter a valid Indian pincode');const rules=result(await db.from('shipping_rules').select('*').eq('is_active',true));const options=rules.filter(r=>!r.prefixes.length||r.prefixes.some(p=>q.pincode.startsWith(p))).map(({id,label,fee_paise,estimated_days})=>({id,label,fee_paise,estimated_days}));return json(200,{serviceable:!!options.length,options});}
  if(method==='GET'&&path==='/orders/track'){if(!q.number||!uuid.test(q.token))fail('Order number and tracking token required');const order=result(await db.rpc('track_order',{p_number:str(q.number,50,true),p_token:q.token}));if(!order)fail('Order not found',404);return json(200,{order});}
  if(method==='GET'&&path==='/orders/invoice'){if(!q.number||!uuid.test(q.token))fail('Order number and tracking token required');const order=result(await db.from('orders').select('id,number,created_at,status,payment_status,items,totals,customer,shipping_address,billing_address,gstin,invoice_identity').eq('number',str(q.number,50,true)).eq('tracking_token',q.token).maybeSingle());if(!order)fail('Order not found',404);return json(200,{order:{...order,...order.totals,document_type:order.payment_status==='paid'&&order.invoice_identity?.gstin?'tax_invoice':'order_summary'}});}
  if(method==='GET'&&path==='/account/role'){const user=await auth(db,event);const member=result(await db.from('admin_users').select('role').eq('user_id',user.id).maybeSingle());return json(200,{is_admin:!!member,role:member?.role||null});}
  if(method==='GET'&&path==='/account/me'){const c=await customerAuth(db,event);return json(200,{customer:c.customer,email_verified:c.email_verified});}
  if(method==='GET'&&path==='/account/orders'){const c=await customerAuth(db,event);const orders=result(await db.from('orders').select('id,number,status,payment_status,items,totals,tracking_url,created_at').eq('firebase_uid',c.uid).order('created_at',{ascending:false}).limit(100));return json(200,{orders:orders.map(o=>({...o,...o.totals}))});}
  let body={};if(!['GET','HEAD'].includes(method)){if((event.body||'').length>7000000)fail('Request too large',413);try{body=JSON.parse(event.body||'{}');}catch{fail('Invalid JSON');}if(!object(body))fail('JSON object required');}
  if(method==='POST'&&path==='/create-order'){
    const settings=await getSettings(db);
    if(settings.checkout_enabled!==true||settings.preview_mode===true)fail('Live checkout is not enabled',409,'CHECKOUT_DISABLED');
    if(!process.env.RAZORPAY_KEY_ID||!process.env.RAZORPAY_KEY_SECRET)fail('Payment provider is not configured',503,'PAYMENT_NOT_CONFIGURED');
    only(body,['items','customer','shipping_address']);only(body.customer,['name','email','phone']);
    const customer={name:str(body.customer.name,120,true),email:str(body.customer.email,254,true).toLowerCase(),phone:str(body.customer.phone,20,true)};
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)||!/^[+\d ()-]{10,20}$/.test(customer.phone))fail('Valid email and phone required');
    const shippingAddress=address(body.shipping_address);
    if(!Array.isArray(body.items)||!body.items.length||body.items.length>30)fail('Cart must contain 1–30 items');
    const seen=new Set(),lines=body.items.map(item=>{only(item,['product_id','product_slug','quantity']);integer(item.quantity,1,99);const id=item.product_id,slug=item.product_slug;if((id&&!uuid.test(id))||(!id&&(!slug||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)))||(id&&slug))fail('Invalid product');const key=id||slug;if(seen.has(key))fail('Duplicate product');seen.add(key);return {id,slug,quantity:item.quantity};});
    const loaded=await Promise.all(lines.map(line=>{const query=db.from('products').select('*').eq('is_active',true);return line.id?query.eq('id',line.id).maybeSingle():query.eq('slug',line.slug).maybeSingle();}));
    const products=loaded.map(result);if(products.some(p=>!p))fail('A product is no longer available',409,'PRODUCT_UNAVAILABLE');
    const priced=new Map(products.map(p=>[p.id,Number(p.price_paise)]));
    const amount=lines.reduce((sum,line,index)=>sum+Number(priced.get(products[index].id)||0)*line.quantity,0);
    integer(amount,100,100000000);
    try{const receipt=`ny_${crypto.randomUUID().replace(/-/g,'').slice(0,24)}`;
      const credentials=new TextEncoder().encode(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`);
      let binary='';for(const byte of credentials)binary+=String.fromCharCode(byte);
      const authorization=globalThis.btoa(binary);
      const response=await fetch('https://api.razorpay.com/v1/orders',{method:'POST',headers:{'Authorization':'Basic '+authorization,'Content-Type':'application/json'},body:JSON.stringify({amount,currency:'INR',receipt})});
      const order=await response.json();
      if(!response.ok){const status=response.status;console.error('Razorpay order API failed',status,order?.error?.code||'');return json(status===401?401:500,{error:status===401?'Payment provider authentication failed':'Could not create payment order',code:'PAYMENT_ORDER_FAILED'});}
      const items=lines.map((line,index)=>({product_id:products[index].id,name:products[index].name,sku:products[index].sku||'',quantity:line.quantity,unit_price_paise:Number(priced.get(products[index].id))}));
      result(await db.from('orders').insert({status:'pending',payment_status:'unpaid',items,customer,shipping_address:shippingAddress,totals:{subtotal_paise:amount,total_paise:amount,currency:'INR',razorpay_order_id:order.id}}));
      return json(201,{order_id:order.id,amount:order.amount,currency:order.currency});}
    catch(error){console.error('Razorpay order creation failed',error?.name,error?.message);return json(error?.statusCode===401?401:500,{error:error?.statusCode===401?'Payment provider authentication failed':'Could not create payment order',code:'PAYMENT_ORDER_FAILED'});}
  }
  if(method==='POST'&&path==='/verify-payment'){
    only(body,['razorpay_order_id','razorpay_payment_id','razorpay_signature']);
    const orderId=str(body.razorpay_order_id,100,true),paymentId=str(body.razorpay_payment_id,100,true),signature=str(body.razorpay_signature,256,true);
    if(!process.env.RAZORPAY_KEY_SECRET)fail('Payment provider is not configured',503,'PAYMENT_NOT_CONFIGURED');
    const expected=await hmacHex(process.env.RAZORPAY_KEY_SECRET,`${orderId}|${paymentId}`);
    if(!safeEqual(expected,signature))fail('Payment signature did not match',400,'PAYMENT_SIGNATURE_INVALID');
    const order=result(await db.from('orders').select('id,payment_status,status,totals').contains('totals',{razorpay_order_id:orderId}).maybeSingle());
    if(!order)fail('Payment order was not found',404,'ORDER_NOT_FOUND');
    const payment=assertPaymentSettles(await razorpayFetchPayment(paymentId),order,orderId);
    const confirmed=await confirmPaidOrder(db,order.id,paymentId,'return');
    return json(200,{verified:true,order_id:orderId,payment_id:paymentId,payment_status:payment.status,already_confirmed:confirmed.already_confirmed});
  }
  if(method==='POST'&&path==='/webhook/razorpay'){
    const raw=String(event.body||'');
    const supplied=(event.headers&&(event.headers['x-razorpay-signature']||event.headers['X-Razorpay-Signature']))||'';
    if(!process.env.RAZORPAY_WEBHOOK_SECRET)fail('Webhook secret is not configured',503,'WEBHOOK_NOT_CONFIGURED');
    const expected=await hmacHex(process.env.RAZORPAY_WEBHOOK_SECRET,raw);
    if(!safeEqual(expected,supplied))fail('Webhook signature did not match',400,'WEBHOOK_SIGNATURE_INVALID');
    let payload={};try{payload=JSON.parse(raw||'{}');}catch{fail('Invalid JSON');}
    const eventName=String(payload.event||'');
    if(!['payment.captured','order.paid','payment.authorized','payment.failed'].includes(eventName))return json(200,{received:true,ignored:true,event:eventName});
    const entity=(payload.payload&&(payload.payload.payment&&payload.payload.payment.entity))||{};
    const razorpayOrderId=String(entity.order_id||(payload.payload&&payload.payload.order&&payload.payload.order.entity&&payload.payload.order.entity.id)||'');
    if(!razorpayOrderId)return json(200,{received:true,ignored:true,reason:'no order reference'});
    const order=result(await db.from('orders').select('id,payment_status,status,totals').contains('totals',{razorpay_order_id:razorpayOrderId}).maybeSingle());
    if(!order)return json(200,{received:true,ignored:true,reason:'order not found'});
    if(eventName==='payment.failed'){
      result(await db.from('orders').update({totals:{...(order.totals||{}),last_payment_failure:{payment_id:String(entity.id||''),code:String(entity.error_code||''),description:String(entity.error_description||'').slice(0,200),at:new Date().toISOString()}}}).eq('id',order.id).neq('payment_status','paid'));
      return json(200,{received:true,event:eventName,order_id:order.id,payment_status:'failed'});
    }
    try{assertPaymentSettles(entity,order,razorpayOrderId);}catch(error){console.error('webhook payment did not settle '+JSON.stringify({order_id:order.id,code:error&&error.code,message:error&&error.message}));return json(200,{received:true,event:eventName,ignored:true,reason:error&&error.code||'not settled'});}
    const confirmed=await confirmPaidOrder(db,order.id,String(entity.id||''),'webhook');
    return json(200,{received:true,event:eventName,order_id:order.id,already_confirmed:confirmed.already_confirmed});
  }
  if(path.startsWith('/account/addresses')||path.startsWith('/account/wishlist')||/^\/account\/orders\/[0-9a-f-]+$/i.test(path)){
    const c=await customerAuth(db,event);const uid=c.uid;
    const addrFields=['label','full_name','phone','line1','line2','city','state','postal_code','is_default'];
    const cleanAddr=(b,partial)=>{only(b,addrFields);const f={};const t=(k,max,req)=>{if(k in b||(!partial&&req)){f[k]=str(b[k]??'',max,req&&!partial)}};t('label',40);t('full_name',120);t('phone',20);t('line1',200,true);t('line2',200);t('city',80,true);t('state',80,true);t('postal_code',12,true);if(f.phone&&!/^\+?[\d ()-]{10,20}$/.test(f.phone))fail('Invalid phone');if(f.postal_code&&!/^[A-Za-z0-9 -]{3,12}$/.test(f.postal_code))fail('Invalid postal code');if('is_default'in b)f.is_default=b.is_default===true;return f;};
    const addrCols='id,label,full_name,phone,line1,line2,city,state,postal_code,country,is_default,created_at';
    const clearDefault=async(except)=>{let q=db.from('customer_addresses').update({is_default:false}).eq('firebase_uid',uid);if(except)q=q.neq('id',except);result(await q);};
    if(method==='GET'&&path==='/account/addresses')return json(200,{addresses:result(await db.from('customer_addresses').select(addrCols).eq('firebase_uid',uid).order('is_default',{ascending:false}).order('created_at',{ascending:false}).limit(20))});
    if(method==='POST'&&path==='/account/addresses'){const n=result(await db.from('customer_addresses').select('id',{count:'exact'}).eq('firebase_uid',uid));if((n||[]).length>=10)fail('You can save up to 10 addresses');const f=cleanAddr(body,false);const first=!(n||[]).length;if(first)f.is_default=true;if(f.is_default)await clearDefault();return json(201,{address:result(await db.from('customer_addresses').insert({...f,firebase_uid:uid}).select(addrCols).single())});}
    const am=path.match(/^\/account\/addresses\/([0-9a-f-]+)$/i);
    if(am){const id=am[1];if(!uuid.test(id))fail('Not found',404);
      if(method==='PATCH'){const f=cleanAddr(body,true);if(f.is_default)await clearDefault(id);const row=result(await db.from('customer_addresses').update(f).eq('id',id).eq('firebase_uid',uid).select(addrCols).maybeSingle());if(!row)fail('Not found',404);return json(200,{address:row});}
      if(method==='DELETE'){const row=result(await db.from('customer_addresses').delete().eq('id',id).eq('firebase_uid',uid).select('id').maybeSingle());if(!row)fail('Not found',404);return json(200,{ok:true});}}
    if(method==='GET'&&path==='/account/wishlist'){const rows=result(await db.from('wishlist_items').select('product_id,created_at,products(id,name,slug,price_paise,images)').eq('firebase_uid',uid).order('created_at',{ascending:false}).limit(100));return json(200,{items:rows.filter(r=>r.products).map(r=>({product_id:r.product_id,added_at:r.created_at,name:r.products.name,slug:r.products.slug,price_paise:r.products.price_paise,image:(r.products.images||[])[0]||null}))});}
    if(method==='POST'&&path==='/account/wishlist'){only(body,['product_id']);if(!uuid.test(body.product_id||''))fail('Invalid product');const p=result(await db.from('products').select('id').eq('id',body.product_id).maybeSingle());if(!p)fail('Product not found',404);result(await db.from('wishlist_items').upsert({firebase_uid:uid,product_id:body.product_id},{onConflict:'firebase_uid,product_id'}));return json(201,{ok:true});}
    const wm=path.match(/^\/account\/wishlist\/([0-9a-f-]+)$/i);
    if(wm&&method==='DELETE'){if(!uuid.test(wm[1]))fail('Not found',404);result(await db.from('wishlist_items').delete().eq('firebase_uid',uid).eq('product_id',wm[1]));return json(200,{ok:true});}
    const om=path.match(/^\/account\/orders\/([0-9a-f-]+)$/i);
    if(om&&method==='GET'){if(!uuid.test(om[1]))fail('Not found',404);const o=result(await db.from('orders').select('id,number,status,payment_status,items,totals,shipping_address,tracking_url,carrier,tracking_number,created_at').eq('id',om[1]).eq('firebase_uid',uid).maybeSingle());if(!o)fail('Not found',404);const f=result(await db.from('order_fulfillments').select('*').eq('order_id',o.id).order('created_at',{ascending:true}));return json(200,{order:{...o,...o.totals},fulfillments:(f||[]).map(x=>({carrier:x.carrier||null,tracking_number:x.tracking_number||null,tracking_url:x.tracking_url||null,status:x.status||null,shipped_at:x.shipped_at||null,delivered_at:x.delivered_at||null}))});}
    fail('Not found',404);
  }
  if(method==='PATCH'&&path==='/account/me'){const c=await customerAuth(db,event);only(body,['name','phone']);const f={};if('name'in body)f.name=str(body.name,120);if('phone'in body){const ph=str(body.phone,20);if(ph&&!/^\+?[\d ()-]{10,20}$/.test(ph))fail('Invalid phone');f.phone=ph;}return json(200,{customer:result(await db.from('customers').update(f).eq('firebase_uid',c.uid).select('id,firebase_uid,email,name,phone,created_at').single())});}
  if(method==='POST'&&path==='/enquiries'){only(body,['name','email','subject','message','website']);if(body.website)return json(201,{ok:true});const name=str(body.name,120,true),email=str(body.email,254,true).toLowerCase(),subject=str(body.subject||'',200),message=str(body.message,4000,true);if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))fail('Enter a valid email address');result(await db.from('enquiries').insert({name,email,subject,message}));return json(201,{ok:true});}
  if(method==='POST'&&path==='/quote'){only(body,['items','coupon_code','pincode','shipping_method']);validateItems(body.items);if((await getSettings(db)).preview_mode===true){const data=await previewData(db);return json(200,previewQuote(body,data.products,true,data));}if(!/^[1-9]\d{5}$/.test(body.pincode))fail('Enter a valid Indian pincode');const quote=result(await db.rpc('quote_order',{p_items:body.items,p_coupon:str(body.coupon_code||'',40).toUpperCase(),p_pincode:body.pincode,p_shipping:str(body.shipping_method||'',80)}));return json(200,quote);}
  if(method==='POST'&&path==='/preview/checkout'){const enabled=(await getSettings(db)).preview_mode===true;if(!enabled)fail('Commerce preview is disabled',404,'PREVIEW_DISABLED');const data=validateOrder(body);const rules=await previewData(db);return json(200,previewCheckout(data,rules.products,true,rules));}
  if(method==='POST'&&path==='/orders'){if((await getSettings(db)).preview_mode===true)fail('Payments are not configured; use checkout preview',409,'PAYMENT_NOT_CONFIGURED');const data=validateOrder(body);let user=null;if(event.headers?.authorization||event.headers?.Authorization)user=await auth(db,event);const order=result(await db.rpc('place_order',{p_payload:data,p_user_id:user?.id||null}));return json(201,{order});}
  if(path.startsWith('/admin/')){
    const adminUser=await auth(db,event,true), role=adminUser.cmsRole;
    if(method==='GET'&&path==='/admin/orders'){requireRole(adminUser,['owner','admin','fulfillment','support']);const offset=Number(q.offset||0);integer(offset,0,10000000);return json(200,{orders:result(await db.from('orders').select('*').order('created_at',{ascending:false}).order('id',{ascending:false}).range(offset,offset+199))});}
    if(method==='GET'&&path==='/admin/bootstrap'){
      const owner=['owner','admin'].includes(role), canCatalog=['owner','admin','catalog','marketing'].includes(role);
      const [products,coupons,shipping,orders,categories,variants,movements,customers,reviews,settings,content,metrics,fulfillments]=await Promise.all([
        canCatalog?db.from('products').select('*').order('created_at',{ascending:false}).limit(1000):Promise.resolve({data:[]}),
        ['owner','admin','marketing'].includes(role)?db.from('coupons').select('*').order('created_at',{ascending:false}):Promise.resolve({data:[]}),
        ['owner','admin','fulfillment'].includes(role)?db.from('shipping_rules').select('*').order('created_at',{ascending:false}):Promise.resolve({data:[]}),
        ['owner','admin','fulfillment','support'].includes(role)?db.from('orders').select('*').order('created_at',{ascending:false}).order('id',{ascending:false}).limit(200):Promise.resolve({data:[]}),
        canCatalog?db.from('product_categories').select('*').order('sort_order'):Promise.resolve({data:[]}),
        canCatalog?db.from('product_variants').select('*').order('created_at',{ascending:false}):Promise.resolve({data:[]}),
        ['owner','admin','catalog','fulfillment'].includes(role)?db.from('inventory_movements').select('*').order('created_at',{ascending:false}).limit(300):Promise.resolve({data:[]}),
        ['owner','admin','support','fulfillment'].includes(role)?db.from('customer_records').select('*').order('last_order_at',{ascending:false}).limit(1000):Promise.resolve({data:[]}),
        ['owner','admin','content','support'].includes(role)?db.from('product_reviews').select('*').order('created_at',{ascending:false}).limit(1000):Promise.resolve({data:[]}),
        owner?db.from('store_settings').select('data').eq('id',1).single():Promise.resolve({data:null}),
        ['owner','admin','content'].includes(role)?db.from('store_content').select('data').eq('id',1).single():Promise.resolve({data:null}),
        owner?db.rpc('store_metrics'):Promise.resolve({data:null}),
        ['owner','admin','fulfillment','support'].includes(role)?db.from('order_fulfillments').select('*').order('created_at',{ascending:false}).limit(500):Promise.resolve({data:[]})
      ]);
      const accountCount=['owner','admin','support','fulfillment'].includes(role)?((await db.from('customers').select('id',{count:'exact',head:true})).count||0):0;
      const campaignsRows=['owner','admin','marketing'].includes(role)?await loadCampaigns(db):[];
      const out={account_count:accountCount,role,campaigns:campaignsRows,products:result(products),coupons:result(coupons),shipping_rules:result(shipping),orders:result(orders),product_categories:result(categories),product_variants:result(variants),inventory_movements:result(movements),customers:result(customers),reviews:result(reviews),fulfillments:result(fulfillments),settings:settings?.data?.data||defaults,content:content?.data?.data||{home:{},pages:[],faqs:[],articles:[]},metrics:owner?result(metrics):null};
      if(owner)out.invites=result(await db.from('admin_invites').select('email,role,claimed_by,claimed_at').order('email'));
      return json(200,out);
    }
    const shiprocketMatch=path.match(/^\/admin\/orders\/([0-9a-f-]+)\/shiprocket$/);
    if(shiprocketMatch&&method==='POST'){
      requireRole(adminUser,['owner','admin','fulfillment']);only(body,[]);const orderId=shiprocketMatch[1];if(!uuid.test(orderId))fail('Invalid order');
      if(!process.env.SHIPROCKET_EMAIL||!process.env.SHIPROCKET_PASSWORD||!process.env.SHIPROCKET_PICKUP_LOCATION)fail('Shiprocket credentials and pickup location are not configured',503,'SHIPROCKET_NOT_CONFIGURED');
      const dimensionKeys=['SHIPROCKET_LENGTH_CM','SHIPROCKET_BREADTH_CM','SHIPROCKET_HEIGHT_CM','SHIPROCKET_WEIGHT_KG'],dimensions=dimensionKeys.map(key=>Number(process.env[key]));if(dimensions.some(value=>!Number.isFinite(value)||value<=0))fail('Shiprocket parcel dimensions and weight must be configured',503,'SHIPROCKET_PACKAGE_NOT_CONFIGURED');
      const order=result(await db.from('orders').select('id,number,status,payment_status,items,totals,customer,shipping_address,created_at').eq('id',orderId).single());
      if(order.payment_status!=='paid'||!['confirmed','processing'].includes(order.status))fail('Only paid orders can be sent to Shiprocket',409,'ORDER_NOT_READY');
      if(!order.customer?.name||!order.customer?.email||!order.customer?.phone||!order.shipping_address?.pincode)fail('This order has no complete delivery address',409,'DELIVERY_ADDRESS_REQUIRED');
      const totals=order.totals||{},meta={...(totals.shiprocket||{})},previousRows=result(await db.from('order_fulfillments').select('*').eq('order_id',orderId).order('created_at',{ascending:false}).limit(20)),previous=previousRows.find(row=>meta.awb&&row.tracking_number===meta.awb);if(previous)return json(200,{shipment:previous,already_created:true});
      const name=String(order.customer.name).trim().split(/\s+/),first=name.shift()||'Customer',last=name.join(' '),phone=String(order.customer.phone).replace(/\D/g,'').slice(-10),addressLine=order.shipping_address;
      if(phone.length!==10)fail('Customer phone must contain a valid Indian mobile number',409,'INVALID_CUSTOMER_PHONE');
      const token=await shiprocketToken();
      if(!meta.shipment_id){
        const totalRupees=Math.round(Number(totals.total_paise||0)/100);if(totalRupees<1)fail('Order total is invalid for Shiprocket',409,'INVALID_ORDER_TOTAL');
        const ref=BigInt('0x'+order.id.replace(/-/g,'')).toString();
        const payload={order_id:ref,order_date:new Date(order.created_at).toISOString().slice(0,16).replace('T',' '),pickup_location:process.env.SHIPROCKET_PICKUP_LOCATION,billing_customer_name:first,billing_last_name:last,billing_address:addressLine.line1,billing_address_2:addressLine.line2||'',billing_city:addressLine.city,billing_pincode:Number(addressLine.pincode),billing_state:addressLine.state,billing_country:'India',billing_email:order.customer.email,billing_phone:phone,shipping_is_billing:true,order_items:(order.items||[]).map(item=>({name:item.name,sku:item.sku||item.product_id,units:Number(item.quantity),selling_price:Math.round(Number(item.unit_price_paise||0)/100),discount:0,tax:'',hsn:''})),payment_method:'Prepaid',shipping_charges:0,giftwrap_charges:0,transaction_charges:0,total_discount:0,sub_total:totalRupees,length:dimensions[0],breadth:dimensions[1],height:dimensions[2],weight:dimensions[3]};
        const created=await shiprocketRequest(token,'orders/create/adhoc',payload);meta.order_id=created.order_id;meta.shipment_id=created.shipment_id;if(!meta.shipment_id)fail('Shiprocket did not return a shipment ID',502,'SHIPROCKET_INVALID_RESPONSE');
        result(await db.from('orders').update({totals:{...totals,shiprocket:meta}}).eq('id',orderId));
      }
      if(!meta.awb){const assigned=await shiprocketRequest(token,'courier/assign/awb',{shipment_id:meta.shipment_id});const info=assigned.response?.data||assigned.data||{};meta.awb=info.awb_code||assigned.awb_code;meta.courier=info.courier_name||assigned.courier_name||'Shiprocket';if(!meta.awb)fail('Shiprocket did not assign an AWB',502,'SHIPROCKET_AWB_FAILED');result(await db.from('orders').update({totals:{...totals,shiprocket:meta}}).eq('id',orderId));}
      if(!meta.pickup_requested){await shiprocketRequest(token,'courier/generate/pickup',{shipment_id:Number(meta.shipment_id)});meta.pickup_requested=true;result(await db.from('orders').update({totals:{...totals,shiprocket:meta}}).eq('id',orderId));}
      if(!meta.label_url){const label=await shiprocketRequest(token,'courier/generate/label',{shipment_id:[String(meta.shipment_id)]});meta.label_url=label.label_url||label.response?.label_url||null;result(await db.from('orders').update({totals:{...totals,shiprocket:meta}}).eq('id',orderId));}
      const trackingUrl='https://shiprocket.co/tracking/awb/'+encodeURIComponent(meta.awb),shipment=result(await db.from('order_fulfillments').insert({order_id:orderId,items:(order.items||[]).map(item=>({product_id:item.product_id,quantity:Number(item.quantity)})),carrier:String(meta.courier||'Shiprocket'),tracking_number:String(meta.awb),tracking_url:trackingUrl,status:'packed',created_by:adminUser.id}).select().single());
      result(await db.from('orders').update({carrier:String(meta.courier||'Shiprocket'),tracking_number:String(meta.awb),tracking_url:trackingUrl}).eq('id',orderId));
      return json(201,{shipment,shiprocket:{order_id:meta.order_id,shipment_id:meta.shipment_id,awb:meta.awb,courier:meta.courier,label_url:meta.label_url}});
    }
    const fulfillmentMatch=path.match(/^\/admin\/orders\/([0-9a-f-]+)\/fulfillments$/);
    if(fulfillmentMatch&&method==='POST'){
      requireRole(adminUser,['owner','admin','fulfillment']);const orderId=fulfillmentMatch[1];if(!uuid.test(orderId))fail('Invalid order');only(body,['items','carrier','tracking_number','tracking_url']);
      if(!Array.isArray(body.items)||!body.items.length||body.items.length>30)fail('Select at least one order line');
      const order=result(await db.from('orders').select('id,number,status,items').eq('id',orderId).single());
      if(!['confirmed','processing','shipped'].includes(order.status))fail('Confirm or process the order before creating a shipment',409,'ORDER_NOT_READY');
      const ordered=new Map((order.items||[]).map(i=>[i.product_id,Number(i.quantity)])),ids=new Set();
      const lines=body.items.map(i=>{only(i,['product_id','quantity']);if(!uuid.test(i.product_id)||ids.has(i.product_id))fail('Invalid or duplicate shipment line');ids.add(i.product_id);integer(i.quantity,1,99);return {product_id:i.product_id,quantity:i.quantity};});
      const previous=result(await db.from('order_fulfillments').select('items,status').eq('order_id',orderId).neq('status','cancelled'));
      for(const line of lines){const qty=previous.flatMap(f=>f.items||[]).filter(x=>x.product_id===line.product_id).reduce((sum,x)=>sum+Number(x.quantity),0);if(!ordered.has(line.product_id)||qty+line.quantity>ordered.get(line.product_id))fail('Shipment quantity exceeds the unfulfilled order quantity');}
      if(body.tracking_url&&(!/^https:\/\//.test(body.tracking_url)||body.tracking_url.length>2000))fail('Invalid tracking URL');
      const shipment=result(await db.from('order_fulfillments').insert({order_id:orderId,items:lines,carrier:str(body.carrier||'',120),tracking_number:str(body.tracking_number||'',120),tracking_url:body.tracking_url||null,status:'shipped',shipped_at:new Date().toISOString(),created_by:adminUser.id}).select().single());
      const allFulfillments=[...previous,shipment],allShipped=(order.items||[]).every(i=>allFulfillments.flatMap(f=>f.items||[]).filter(x=>x.product_id===i.product_id).reduce((sum,x)=>sum+Number(x.quantity),0)>=Number(i.quantity));
      if(allShipped&&['confirmed','processing'].includes(order.status))await db.rpc('update_order_status',{p_id:orderId,p_status:'shipped',p_tracking:body.tracking_url||null});
      return json(201,{fulfillment:shipment,fully_shipped:allShipped});
    }
    if(method==='GET'&&path==='/admin/team'){requireRole(adminUser,['owner','admin']);const [users,invites]=await Promise.all([db.auth.admin.listUsers({page:1,perPage:500}),db.from('admin_users').select('user_id,role,created_at').order('created_at')]);const members=result(invites).map(member=>({...member,email:users.data.users.find(u=>u.id===member.user_id)?.email||''}));return json(200,{members,invites:result(await db.from('admin_invites').select('email,role,claimed_by,claimed_at').order('email'))});}
    if(method==='POST'&&path==='/admin/team/invites'){requireRole(adminUser,['owner','admin']);only(body,['email','role']);const email=str(body.email,254,true).toLowerCase(),inviteRole=body.role||'admin';if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!['admin','catalog','marketing','fulfillment','content','support'].includes(inviteRole))fail('Enter a valid email and team role');const pending=result(await db.from('admin_invites').select('email,claimed_by').eq('email',email).maybeSingle());if(pending?.claimed_by)fail('This team member has already claimed access',409);result(await db.from('admin_invites').upsert({email,role:inviteRole,claimed_by:null,claimed_at:null},{onConflict:'email'}));const invited=await db.auth.admin.inviteUserByEmail(email);if(invited.error){await db.from('admin_invites').delete().eq('email',email);fail('Invitation email could not be sent',502);}return json(201,{invite:{email,role:inviteRole}});}
    const teamRole=path.match(/^\/admin\/team\/([0-9a-f-]+)$/);
    if(teamRole&&method==='PATCH'){requireRole(adminUser,['owner']);if(!uuid.test(teamRole[1]))fail('Invalid team member');only(body,['role']);if(!['admin','catalog','marketing','fulfillment','content','support'].includes(body.role))fail('Invalid team role');if(teamRole[1]===adminUser.id)fail('The owner cannot change their own role');return json(200,{member:result(await db.from('admin_users').update({role:body.role}).eq('user_id',teamRole[1]).select('user_id,role').single())});}
    const inviteDelete=path.match(/^\/admin\/team\/invites\/([^/]+)$/);
    if(inviteDelete&&method==='DELETE'){requireRole(adminUser,['owner','admin']);const email=decodeURIComponent(inviteDelete[1]).toLowerCase();result(await db.from('admin_invites').delete().eq('email',email).is('claimed_by',null));return json(200,{ok:true});}
    if(method==='GET'&&path==='/admin/customers'){requireRole(adminUser,['owner','admin','support','fulfillment']);const offset=Math.max(0,Number(q.offset||0));integer(offset,0,10000000);return json(200,{customers:result(await db.from('customer_records').select('*').order('last_order_at',{ascending:false}).range(offset,offset+199))});}
    if(method==='GET'&&path==='/admin/enquiries'){requireRole(adminUser,['owner','admin','support']);return json(200,{enquiries:result(await db.from('enquiries').select('*').order('created_at',{ascending:false}).limit(500))});}
    const enqMatch=path.match(/^\/admin\/enquiries\/([^/]+)$/);
    if(enqMatch&&method==='PATCH'){requireRole(adminUser,['owner','admin','support']);if(!uuid.test(enqMatch[1]))fail('Invalid enquiry');only(body,['status','note']);if('status'in body&&!['new','read','replied','closed'].includes(body.status))fail('Invalid status');if('note'in body)str(body.note,4000);return json(200,{enquiry:result(await db.from('enquiries').update({...body,updated_at:new Date().toISOString()}).eq('id',enqMatch[1]).select().single())});}
    if(method==='GET'&&path==='/admin/reviews'){requireRole(adminUser,['owner','admin','content','support']);return json(200,{reviews:result(await db.from('product_reviews').select('*').order('created_at',{ascending:false}).limit(1000))});}
    const reviewMatch=path.match(/^\/admin\/reviews\/([0-9a-f-]+)$/);
    if(reviewMatch&&method==='PATCH'){requireRole(adminUser,['owner','admin','content','support']);if(!uuid.test(reviewMatch[1]))fail('Invalid review');only(body,['status']);if(!['pending','published','rejected'].includes(body.status))fail('Invalid review state');return json(200,{review:result(await db.from('product_reviews').update({status:body.status,moderated_at:new Date().toISOString(),moderated_by:adminUser.id}).eq('id',reviewMatch[1]).select().single())});}
    if(method==='PATCH'&&path==='/admin/settings'){requireRole(adminUser,['owner','admin']);only(body,settingsKeys);if(body.currency&&body.currency!=='INR')fail('Only INR supported');for(const key of ['checkout_enabled','preview_mode'])if(key in body&&typeof body[key]!=='boolean')fail('Invalid checkout setting');if(body.checkout_enabled===true&&(!process.env.RAZORPAY_KEY_ID||!process.env.RAZORPAY_KEY_SECRET))fail('Configure Razorpay API credentials before enabling checkout',409,'PAYMENT_NOT_CONFIGURED');for(const [k,v]of Object.entries(body))if(!['checkout_enabled','preview_mode'].includes(k))str(v,20000);if(body.invoice_prefix&&!/^[A-Za-z0-9_-]{1,20}$/.test(body.invoice_prefix))fail('Invoice prefix must be 1–20 letters, numbers, hyphens or underscores');if(body.gstin&&!/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/.test(body.gstin))fail('Invalid business GSTIN');const data={...await getSettings(db),...body};result(await db.from('store_settings').update({data}).eq('id',1));
      if(Object.keys(policyPages).some(key=>key in body)){
        const content=result(await db.from('store_content').select('data').eq('id',1).single()).data;
        const pages=[...(content.pages||[])];
        for(const [key,[slug,title]]of Object.entries(policyPages))if(key in body){const index=pages.findIndex(page=>page.slug===slug);if(index>=0)pages[index]={...pages[index],body:body[key]};else pages.push({slug,title,body:body[key],is_active:true});}
        result(await db.from('store_content').update({data:{...content,pages}}).eq('id',1));
      }
      return json(200,{settings:data});}
    if(method==='PUT'&&path==='/admin/content'){requireRole(adminUser,['owner','admin','content']);only(body,['home','pages','faqs','articles','site','site_draft']);if(['site','site_draft'].some(k=>k in body&&!object(body[k])))fail('Invalid site content');if(!object(body.home)||['pages','faqs','articles'].some(k=>!Array.isArray(body[k]))||JSON.stringify(body).length>300000)fail('Invalid content');result(await db.from('store_content').update({data:body}).eq('id',1));
      const policies={};for(const [key,[slug]]of Object.entries(policyPages)){const page=body.pages.find(page=>page.slug===slug);if(page)policies[key]=page.body||page.content||'';}
      if(Object.keys(policies).length)result(await db.from('store_settings').update({data:{...await getSettings(db),...policies}}).eq('id',1));
      return json(200,{content:body});}
    if(method==='POST'&&path==='/admin/products/bulk'){requireRole(adminUser,['owner','admin','catalog']);only(body,['ids','patch']);if(!Array.isArray(body.ids)||!body.ids.length||body.ids.length>100||body.ids.some(id=>!uuid.test(id)))fail('Invalid product IDs');only(body.patch,['is_active','discount_bps']);productPatch(body.patch);return json(200,{products:result(await db.from('products').update(body.patch).in('id',body.ids).select())});}
    const match=path.match(/^\/admin\/(products|coupons|campaigns|shipping|orders)(?:\/([^/]+))?$/);
    if(match){const [,kind,id]=match;requireRole(adminUser,kind==='products'?['owner','admin','catalog']:kind==='coupons'||kind==='campaigns'?['owner','admin','marketing']:kind==='shipping'?['owner','admin','fulfillment']:['owner','admin','fulfillment']);if(id&&!uuid.test(id))fail('Invalid ID');if(kind==='orders'&&method==='PATCH'&&id){only(body,['status','tracking_url','tracking_number','carrier','internal_notes']);if(body.status&&!['pending','confirmed','processing','shipped','delivered','cancelled'].includes(body.status))fail('Invalid status');if(body.tracking_url&&(!/^https:\/\//.test(body.tracking_url)||body.tracking_url.length>2000))fail('Invalid tracking URL');const updated=result(await db.rpc('update_order_status',{p_id:id,p_status:body.status||null,p_tracking:body.tracking_url??null}));const fields={};for(const field of ['tracking_number','carrier','internal_notes'])if(field in body)fields[field]=str(body[field]||'',field==='internal_notes'?2000:200);if(body.status==='delivered'||body.status==='shipped')fields.fulfilled_at=new Date().toISOString();if(Object.keys(fields).length)Object.assign(updated,result(await db.from('orders').update(fields).eq('id',id).select().single()));return json(200,{order:updated});}
      if(kind==='products'&&id&&'stock'in body)fail('Use Inventory to record stock adjustments',409,'INVENTORY_LEDGER_REQUIRED');
      if(kind==='campaigns'&&method==='DELETE'&&id){result(await db.from('campaigns').delete().eq('id',id));return json(200,{deleted:true});}
      if(kind!=='orders'&&((method==='POST'&&!id)||(method==='PATCH'&&id))){const table=kind==='shipping'?'shipping_rules':kind;const patch=kind==='products'?productPatch(body):kind==='coupons'?couponPatch(body):kind==='campaigns'?campaignPatch(body):shippingPatch(body);let query=id?db.from(table).update(patch).eq('id',id):db.from(table).insert(patch);return json(id?200:201,{[kind==='shipping'?'shipping_rule':kind.slice(0,-1)]:result(await query.select().single())});}}
    if(method==='GET'&&path==='/admin/media'){requireRole(adminUser,['owner','admin','catalog','content']);const offset=Number(q.offset||0);integer(offset,0,1000000);const bucket=db.storage.from('product-media');const files=result(await bucket.list('',{limit:101,offset,sortBy:{column:'created_at',order:'desc'}}));const media=files.slice(0,100).filter(file=>file.id&&/\.(jpe?g|png|webp|avif)$/i.test(file.name)).map(file=>({name:file.name,url:bucket.getPublicUrl(file.name).data.publicUrl}));return json(200,{media,has_more:files.length>100,next_offset:files.length>100?offset+100:null});}
    if(method==='POST'&&path==='/admin/media'){requireRole(adminUser,['owner','admin','catalog','content']);only(body,['data_base64','filename','mime_type']);if(!['image/jpeg','image/png','image/webp','image/avif'].includes(body.mime_type))fail('Only raster product images allowed');if(typeof body.data_base64!=='string'||!/^[A-Za-z0-9+/]+={0,2}$/.test(body.data_base64))fail('Invalid base64 image');let binary;try{binary=atob(body.data_base64);}catch{fail('Invalid base64 image');}const bytes=Uint8Array.from(binary,char=>char.charCodeAt(0));if(bytes.byteLength>4500000)fail('Image exceeds 4.5 MB',413);const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/avif':'avif'}[body.mime_type];const name=`${crypto.randomUUID()}.${ext}`;result(await db.storage.from('product-media').upload(name,bytes,{contentType:body.mime_type,upsert:false}));return json(201,{url:db.storage.from('product-media').getPublicUrl(name).data.publicUrl});}
  }
  return json(404,{error:'Endpoint not found',code:'NOT_FOUND'});
  }catch(error){if(!((error instanceof HttpError||error instanceof PreviewError)))console.error('API failure '+JSON.stringify({name:error?.name,message:error?.message,stack:error?.stack,code:error?.code}));return json(error.status||500,{error:(error instanceof HttpError||error instanceof PreviewError)?error.message:'Unexpected server error',code:error.code||'INTERNAL_ERROR'});}}

