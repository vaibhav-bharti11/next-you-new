// Authored site copy. Policy pages hold PROPOSED terms that need owner approval before launch.
export const INFO = {
  '/shipping': { tag: 'Delivery', title: 'Delivery, from our door to yours.', policy: true,
    intro: 'Circaden ships in protective, plain outer packaging. Here is how delivery works, from checkout to your doorstep.',
    rows: [
      ['Where we deliver', 'We deliver across India to any PIN code served by our courier partners. Enter your PIN code at checkout and we will confirm whether it can be served before you pay.'],
      ['How long it takes', 'Orders are packed and dispatched within 2 business days. Standard delivery then takes 3 to 7 business days depending on where you live. Remote locations can take a little longer, and the estimate at checkout will say so.'],
      ['What it costs', 'Delivery is free on orders above Rs 999. Below that, a flat delivery charge is shown at checkout before you pay. There are no hidden handling fees.'],
      ['Tracking', 'When your order ships, we send an email and SMS with a tracking link. You can also follow it on the Track order page.'],
      ['If nobody is home', 'The courier will try again, usually the next business day. If a delivery cannot be completed after the attempts, the parcel returns to us and we will contact you to arrange a second dispatch.'],
      ['Keep it cool and dry', 'Store Circaden in a cool, dry place away from direct sunlight, and keep it out of reach of children. If a parcel arrives visibly damaged or opened, do not use the product and contact us.']
    ], link: ['/returns', 'Returns and refunds'] },
  '/returns': { tag: 'Returns', title: 'If something is not right, we will fix it.', policy: true,
    intro: 'A short, plain policy. If your order arrives damaged, wrong or expired, we replace it or refund you.',
    rows: [
      ['Damaged, wrong or expired items', 'Tell us within 7 days of delivery and send a photo of the item and the outer package. We will send a replacement or refund the full amount, including delivery, at no cost to you.'],
      ['Change of mind', 'For hygiene and safety, we cannot take back an opened supplement. An unopened, sealed pack can be returned within 7 days of delivery. The return courier cost is yours unless the item was faulty.'],
      ['How to start a return', 'Write to us from the Contact page with your order number and a short description. We reply within 2 business days with the next step.'],
      ['When you get your money back', 'Approved refunds go back to the original payment method within 5 to 7 business days of us receiving the return or approving the claim. Your bank may take a few more days to show it.'],
      ['Cancelling an order', 'You can cancel any order before it is dispatched, and we will refund it in full. Once an order has shipped, the returns policy above applies.'],
      ['Talk to a professional first', 'Circaden is a supplement, not a medicine. If you are unsure whether it suits you, speak to a doctor or pharmacist before taking it. This does not affect your rights under this policy.']
    ], link: ['/shipping', 'Delivery details'] },
  '/track-order': { tag: 'Order status', title: 'Follow your order, step by step.', policy: false,
    intro: 'Every NextYou order moves through the same five steps. Here is what each one means, and what to do if something looks stuck.',
    rows: [
      ['Order confirmed', 'We have your order and payment, and you have an order number by email.'],
      ['Packed', 'Your Circaden is checked and sealed. This normally happens within 2 business days.'],
      ['Shipped', 'The courier has the parcel. You get a tracking link by email and SMS.'],
      ['Out for delivery', 'The parcel is on the courier\u2019s last-mile route. Keep your phone nearby, since the courier may call.'],
      ['Delivered', 'The parcel has reached you. If something is wrong, tell us within 7 days.'],
      ['If tracking looks stuck', 'Couriers sometimes skip a scan. If a status has not changed in 3 business days, write to us from the Contact page with your order number and we will chase it.']
    ], link: ['/shipping', 'Delivery details'] },
  '/account': { tag: 'Account', title: 'Your account, kept simple.', policy: false,
    intro: 'A NextYou account keeps the practical things in one place, so reordering takes a minute.',
    rows: [
      ['Your orders', 'See current and past orders, download invoices and open tracking links.'],
      ['Saved details', 'Keep your delivery address and contact details so you do not retype them at checkout.'],
      ['Your bag', 'Your bag is saved in this browser while you shop, so it is still there when you come back.'],
      ['Your data', 'You decide what we keep. You can ask us to correct or delete your account details at any time. See the privacy policy for the full picture.'],
      ['Need a hand?', 'The Help page covers common questions, and the Contact page reaches a person.']
    ], link: ['/privacy-policy', 'Privacy policy'] }
};
export const QUALITY = {
  title: 'Quality, explained plainly.',
  intro: 'Trust in a supplement starts with understanding it. This page explains how to read what is on the pack, and how we present the documents behind a product.',
  rows: [
    ['The label comes first', 'Every Circaden pack carries the full ingredient list, the serving size and the amount of each active per serving. One serving is two capsules and contains 1,000 mg of magnesium bisglycinate (110 mg of elemental magnesium), 200 mg of L-theanine and 2 mg of melatonin.'],
    ['Named ingredients, named amounts', 'We list each active on its own with its own amount. There are no blends that hide how much of each ingredient is inside.'],
    ['What a quality document shows', 'A useful document names the product or raw material, the batch, the laboratory, the method, the date and the result. Different documents answer different questions: a supplier specification describes a raw material, and a finished-product report describes a sample of the final product.'],
    ['How we will present documents', 'When we publish a certificate or report, it will be shown in full, with the batch it covers and who issued it, rather than summarised in a badge. We will not describe a test as completed until the report exists.'],
    ['Where documentation stands today', 'There are no third-party laboratory reports or certifications published on this site at the moment. This page will list them as they are added.'],
    ['Ask us', 'If you want to know more about an ingredient, the label or how to read a report, the Help page and the Journal are good places to start, and the Contact page reaches a person.']
  ]
};
export const LEGAL = {
  terms: ['Terms and conditions', [
    ['Using this site', 'This site describes NextYou and Circaden and lets you buy it when the store is open. By using it you agree to these terms. If you do not agree, please do not use the site.'],
    ['Product information', 'We aim to keep product information accurate. The label on the pack is the final word on ingredients, amounts, directions and warnings.'],
    ['Health information', 'Content on this site is general information. It is not medical advice and does not replace a conversation with a doctor or pharmacist, particularly if you are pregnant, nursing, taking medicines or have a health condition.'],
    ['Orders and payment', 'An order is accepted when we confirm it by email. Prices are shown in Indian rupees and include applicable taxes unless stated. We may cancel an order and refund it in full if an item is unavailable or a price was shown in error.'],
    ['Delivery and returns', 'Delivery and returns are covered by the Shipping and Returns pages, which form part of these terms.'],
    ['Our content', 'The NextYou name, logo, text, photography and design belong to NextYou. You may not copy or reuse them without written permission.'],
    ['Changes', 'We may update these terms from time to time. The version on this page applies when you place an order.'],
    ['Governing law', 'These terms are governed by the laws of India. Disputes are subject to the courts at the location of our registered office.']
  ]],
  privacy: ['Privacy policy', [
    ['What we collect', 'When you place an order we collect your name, delivery address, email, phone number and order details. When you write to us we keep your message so we can reply.'],
    ['What we use it for', 'We use your details to process and deliver orders, answer your questions, send order updates and meet legal obligations. We do not sell your personal information.'],
    ['Your bag', 'While you shop, your bag is saved in your own browser so it is still there when you return. It is not sent anywhere until you check out.'],
    ['Who we share it with', 'We share only what is needed with delivery partners and payment providers so your order can reach you. They may only use it for that purpose.'],
    ['How long we keep it', 'We keep order records for as long as tax and accounting rules require, and other details until you ask us to delete them.'],
    ['Your choices', 'You can ask to see, correct or delete the information we hold about you, and withdraw consent to marketing at any time, by writing to us from the Contact page.'],
    ['Security', 'We use reputable providers and sensible safeguards, and we collect only what we need. No online service can promise perfect security, so please use a strong, unique password.']
  ]],
  access: ['Accessibility', [
    ['Our aim', 'We want everyone to be able to read about and buy Circaden. We build with semantic headings, readable type, visible focus states and good colour contrast.'],
    ['What we do', 'Pages work with a keyboard and screen reader, images carry descriptions, text resizes without breaking the layout, and moving content respects the reduced motion setting on your device.'],
    ['Still improving', 'We have not had an independent accessibility audit yet, and some areas, such as the rotating 3D bottle, are visual first. The product information is also available as plain text on the product page.'],
    ['Tell us what is hard', 'If something on the site is difficult for you to use, write to us from the Contact page and we will help you and fix it.']
  ]]
};
export const STORY = [
  ['The idea', 'Why we started', 'Good nights are not an accident. They come from small, repeatable choices in the hours before bed. NextYou exists to make those choices easier, starting with one nightly formula.'],
  ['The formula', 'Three ingredients, named', 'Circaden is built around magnesium bisglycinate, L-theanine and melatonin. Each is listed with its amount, so you can see exactly what a serving contains.'],
  ['The routine', 'Part of an evening, not the whole of it', 'A capsule does not replace a dark room, a steady bedtime or a calm last hour. We write about the whole evening in the Journal, because that is where good sleep is built.'],
  ['The promise', 'Plain language, honest limits', 'We say what is in the pack and cite our sources. We do not promise miracles, and we will not describe a test as done until the report exists.']
];
export const FAQ = [
  ['What is Circaden?', 'Circaden is NextYou\u2019s nightly supplement. It contains magnesium bisglycinate, L-theanine and melatonin, and is taken in the evening.'],
  ['What is in a serving?', 'One serving is two capsules: 1,000 mg magnesium bisglycinate (110 mg elemental magnesium), 200 mg L-theanine and 2 mg melatonin.'],
  ['How do I take it?', 'Follow the directions on the pack. Take it in the evening and do not exceed the recommended daily usage. Speak to a doctor or pharmacist first if you take medicines or have a health condition.'],
  ['Is it a medicine?', 'No. Circaden is a supplement and is not for medicinal use. It does not diagnose, treat or prevent any disease.'],
  ['Who should check with a professional first?', 'Anyone who is pregnant or nursing, taking medicines, or living with a health condition. Magnesium can interact with some medicines. Circaden is not intended for children.'],
  ['How long does delivery take?', 'Orders dispatch within 2 business days and usually arrive in 3 to 7 business days anywhere in India. See the Delivery page for details.'],
  ['What if my order arrives damaged?', 'Tell us within 7 days with a photo and we will replace it or refund you. The Returns page explains the steps.'],
  ['Where can I read more about the ingredients?', 'The Journal article \u201cThree ingredients, one nightly serving\u201d explains each one and links to its sources.']
];
