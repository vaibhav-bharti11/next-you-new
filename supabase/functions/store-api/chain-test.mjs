// Payment-to-shipment chain test.
//
// Runs the real store-api handler against the real database, with only the
// Razorpay HTTP boundary replaced by a local stub (their system, not ours).
// It creates its own orders, asserts the money and fulfilment invariants, and
// deletes what it created.
//
//   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... \
//   RAZORPAY_KEY_ID=... RAZORPAY_KEY_SECRET=... RAZORPAY_WEBHOOK_SECRET=... \
//   node supabase/functions/store-api/chain-test.mjs
//
// Required: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RAZORPAY_KEY_SECRET,
// RAZORPAY_WEBHOOK_SECRET. Never point this at production data you care about:
// it inserts and removes orders.
import http from 'node:http';
import crypto from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import {handler} from './api.mjs';

const env=process.env;
for(const key of ['SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY','RAZORPAY_KEY_SECRET','RAZORPAY_WEBHOOK_SECRET'])if(!env[key]){console.error('Missing '+key);process.exit(1);}
const db=createClient(env.SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});
const stubs={payments:new Map()};
const realFetch=globalThis.fetch;
globalThis.fetch=async(url,init={})=>{
  const u=String(url);
  if(u.startsWith('https://api.razorpay.com/v1/orders')){
    const body=JSON.parse(init.body||'{}');
    return new Response(JSON.stringify({id:'order_'+crypto.randomBytes(7).toString('hex').toUpperCase(),entity:'order',amount:body.amount,amount_paid:0,amount_due:body.amount,currency:body.currency,receipt:body.receipt,status:'created',attempts:0,created_at:Math.floor(Date.now()/1000)}),{status:200,headers:{'content-type':'application/json'}});
  }
  const m=u.match(/^https:\/\/api\.razorpay\.com\/v1\/payments\/([^/?]+)$/);
  if(m){const p=stubs.payments.get(decodeURIComponent(m[1]));
    if(!p)return new Response(JSON.stringify({error:{code:'BAD_REQUEST_ERROR',description:'The id provided does not exist'}}),{status:400,headers:{'content-type':'application/json'}});
    return new Response(JSON.stringify(p),{status:200,headers:{'content-type':'application/json'}});}
  return realFetch(url,init);
};
const srv=http.createServer(async(req,res)=>{const chunks=[];for await(const c of req)chunks.push(c);const raw=Buffer.concat(chunks).toString();
  const url=new URL(req.url,'http://x');
  if(url.pathname==='/__stub/payment'){const p=JSON.parse(raw);stubs.payments.set(p.id,{id:p.id,entity:'payment',amount:p.amount,currency:'INR',status:p.status||'captured',order_id:p.order_id,method:'card',captured:true,created_at:Math.floor(Date.now()/1000)});res.writeHead(200);return res.end('{"ok":true}');}
  const ev={httpMethod:req.method,path:'/api'+url.pathname,headers:Object.fromEntries(Object.entries(req.headers).map(([k,v])=>[k.toLowerCase(),Array.isArray(v)?v.join(','):v])),queryStringParameters:Object.fromEntries(url.searchParams),body:['GET','HEAD'].includes(req.method)?undefined:raw};
  const r=await handler(ev);res.writeHead(r.statusCode,{'content-type':'application/json'});res.end(r.body);});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const B='http://127.0.0.1:'+srv.address().port;
const call=async(method,path,body,headers={})=>{const r=await fetch(B+path,{method,headers:{'content-type':'application/json',...headers},body:body===undefined?undefined:(typeof body==='string'?body:JSON.stringify(body))});const t=await r.text();let j;try{j=JSON.parse(t);}catch{j=t;}return {status:r.status,body:j};};
const sig=(secret,msg)=>crypto.createHmac('sha256',secret).update(msg).digest('hex');
const results=[];
const check=(step,ok,detail)=>results.push({step,ok:!!ok,detail});
const created=[];

const {data:product}=await db.from('products').select('id,name,sku,price_paise').limit(1).single();
check('a product exists to price the cart',!!product,product&&{name:product.name,price_paise:product.price_paise});
const mkOrder=async(tag)=>{const razorpayOrderId='order_'+crypto.randomBytes(7).toString('hex').toUpperCase();const amount=product.price_paise;
  const {data,error}=await db.from('orders').insert({status:'pending',payment_status:'unpaid',items:[{product_id:product.id,name:product.name,sku:product.sku||'',quantity:1,unit_price_paise:amount}],customer:{name:'Chain Test '+tag,email:`chain-test-${tag}@example.com`,phone:'9876543210'},shipping_address:{line1:'1 Test Road',line2:'',city:'Dehradun',state:'Uttarakhand',pincode:'248001',country:'IN'},totals:{subtotal_paise:amount,total_paise:amount,currency:'INR',razorpay_order_id:razorpayOrderId}}).select('id').single();
  if(error)throw new Error(JSON.stringify(error));created.push(data.id);return {...data,razorpayOrderId,amount};};

const gate=await call('POST','/create-order',{items:[{product_id:product.id,quantity:1}],customer:{name:'Chain Test',email:'chain-test@example.com',phone:'9876543210'},shipping_address:{line1:'1 Test Road',city:'Dehradun',state:'Uttarakhand',pincode:'248001',country:'IN'}});
check('checkout gate fails safe when live checkout is off',gate.status===409&&gate.body.code==='CHECKOUT_DISABLED',gate);

const o1=await mkOrder('return');
const pay1='pay_'+crypto.randomBytes(7).toString('hex').toUpperCase();
await call('POST','/__stub/payment',{id:pay1,order_id:o1.razorpayOrderId,amount:o1.amount,status:'captured'});
const v1=await call('POST','/verify-payment',{razorpay_order_id:o1.razorpayOrderId,razorpay_payment_id:pay1,razorpay_signature:sig(env.RAZORPAY_KEY_SECRET,`${o1.razorpayOrderId}|${pay1}`)});
const after1=(await db.from('orders').select('payment_status,status,shipment_state,shipment_error').eq('id',o1.id).single()).data;
check('a signed return marks the order paid and confirmed',v1.status===200&&after1.payment_status==='paid'&&after1.status==='confirmed',{response:v1,order:after1});
const v1b=await call('POST','/verify-payment',{razorpay_order_id:o1.razorpayOrderId,razorpay_payment_id:pay1,razorpay_signature:sig(env.RAZORPAY_KEY_SECRET,`${o1.razorpayOrderId}|${pay1}`)});
check('a refreshed return page does not write twice',v1b.status===200&&v1b.body.already_confirmed===true,v1b);
const forged=await call('POST','/verify-payment',{razorpay_order_id:o1.razorpayOrderId,razorpay_payment_id:pay1,razorpay_signature:'0'.repeat(64)});
check('a forged signature is rejected',forged.status===400&&forged.body.code==='PAYMENT_SIGNATURE_INVALID',forged);
const shortId='pay_'+crypto.randomBytes(7).toString('hex').toUpperCase();
await call('POST','/__stub/payment',{id:shortId,order_id:o1.razorpayOrderId,amount:o1.amount-100,status:'captured'});
const short=await call('POST','/verify-payment',{razorpay_order_id:o1.razorpayOrderId,razorpay_payment_id:shortId,razorpay_signature:sig(env.RAZORPAY_KEY_SECRET,`${o1.razorpayOrderId}|${shortId}`)});
check('a payment for the wrong amount is rejected',short.status===409&&short.body.code==='PAYMENT_AMOUNT_MISMATCH',short);

const o2=await mkOrder('webhook');
const pay2='pay_'+crypto.randomBytes(7).toString('hex').toUpperCase();
await call('POST','/__stub/payment',{id:pay2,order_id:o2.razorpayOrderId,amount:o2.amount,status:'captured'});
const raw=JSON.stringify({entity:'event',event:'payment.captured',contains:['payment'],payload:{payment:{entity:{id:pay2,entity:'payment',amount:o2.amount,currency:'INR',status:'captured',order_id:o2.razorpayOrderId,method:'card',captured:true}}}});
const wh=await call('POST','/webhook/razorpay',raw,{'x-razorpay-signature':sig(env.RAZORPAY_WEBHOOK_SECRET,raw)});
const after2=(await db.from('orders').select('payment_status').eq('id',o2.id).single()).data;
check('a signed webhook confirms the order before the return page',wh.status===200&&after2.payment_status==='paid',{response:wh,payment_status:after2.payment_status});
const wh2=await call('POST','/webhook/razorpay',raw,{'x-razorpay-signature':sig(env.RAZORPAY_WEBHOOK_SECRET,raw)});
const fulfil2=(await db.from('order_fulfillments').select('id').eq('order_id',o2.id)).data||[];
check('a duplicated webhook does not write twice',wh2.status===200&&wh2.body.already_confirmed===true&&fulfil2.length===0,{response:wh2,fulfilments:fulfil2.length});
const whBad=await call('POST','/webhook/razorpay',raw,{'x-razorpay-signature':'deadbeef'.repeat(8)});
check('a webhook with the wrong signature is rejected',whBad.status===400&&whBad.body.code==='WEBHOOK_SIGNATURE_INVALID',whBad);
const ret=await call('POST','/verify-payment',{razorpay_order_id:o2.razorpayOrderId,razorpay_payment_id:pay2,razorpay_signature:sig(env.RAZORPAY_KEY_SECRET,`${o2.razorpayOrderId}|${pay2}`)});
check('the return page after a webhook does not write twice',ret.status===200&&ret.body.already_confirmed===true,ret);

const o3=await mkOrder('abandoned');
const st3=(await db.from('orders').select('payment_status,status').eq('id',o3.id).single()).data;
check('an abandoned payment leaves the order pending',st3.payment_status==='unpaid'&&st3.status==='pending',st3);
const o4=await mkOrder('failed');
const rawF=JSON.stringify({entity:'event',event:'payment.failed',contains:['payment'],payload:{payment:{entity:{id:'pay_'+crypto.randomBytes(6).toString('hex').toUpperCase(),entity:'payment',amount:o4.amount,currency:'INR',status:'failed',order_id:o4.razorpayOrderId,error_code:'BAD_REQUEST_ERROR',error_description:'Payment failed'}}}});
const whF=await call('POST','/webhook/razorpay',rawF,{'x-razorpay-signature':sig(env.RAZORPAY_WEBHOOK_SECRET,rawF)});
const after4=(await db.from('orders').select('payment_status,totals').eq('id',o4.id).single()).data;
check('a failed payment is recorded and the order stays unpaid',whF.status===200&&after4.payment_status==='unpaid'&&after4.totals.last_payment_failure?.code==='BAD_REQUEST_ERROR',{response:whF,payment_status:after4.payment_status});

check('a shipment failure after payment is recorded, not swallowed',after1.shipment_state==='failed'&&!!after1.shipment_error,{shipment_state:after1.shipment_state,shipment_error:after1.shipment_error});

for(const id of created){await db.from('orders').delete().eq('id',id);}
const pass=results.filter(r=>r.ok).length;
console.log(JSON.stringify({pass,total:results.length,results},null,1));
srv.close();
process.exit(pass===results.length?0:1);
