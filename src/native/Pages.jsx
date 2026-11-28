import Shell from './Shell.jsx';
import useHead from './useHead.js';
import useCms, { published } from './useCms.js';

export function Faq({ c, bag, setBag }) {
  const cms = useCms();
  const rows = cms && published(cms.faqs).length ? published(cms.faqs).map(f => [f.question, f.answer]) : c.faq;
  useHead({ title: 'Questions | NextYou Circaden', description: 'Plain answers about Circaden: ingredients, serving amounts, pack size and what is still pending.', path: '/faq', json: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: c.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) } });
  return <Shell bag={bag} setBag={setBag}><main id="main" className="nx-faq nx-page"><h1>Questions, answered plainly.</h1>
    {rows.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</main></Shell>;
}

export const LEGAL = {
  terms: ['Terms and conditions', [
    ['Draft', 'These terms are a draft for the website preview. Final text needs legal review before publication.'],
    ['Use of the site', 'The site describes the Circaden product. Product information must match the approved label.'],
    ['Orders', 'No sale can be completed here. Adding an item to the bag is not an order, offer or payment.'],
    ['Health', 'Content is general information. It is not medical advice. Ask a doctor or pharmacist about suitability.'],
    ['Entity and contact', '[Legal entity, address and contact details have not been supplied.]'],
  ]],
  privacy: ['Privacy policy', [
    ['Draft', 'This notice is a draft. A privacy contact and legal entity have not been supplied.'],
    ['What this preview stores', 'Your bag count is stored in your own browser. It is not sent anywhere.'],
    ['Accounts and email', 'No account, newsletter or payment system is active in this preview.'],
    ['Your rights', '[To be completed by legal review against applicable Indian data protection law.]'],
  ]],
  access: ['Accessibility', [
    ['Our aim', 'We aim for text that is readable, controls that work with a keyboard, and motion that respects reduced-motion settings.'],
    ['Known gaps', 'The 360 product view is a placeholder. A full accessibility review has not been done.'],
    ['Contact', '[Accessibility contact not yet supplied.]'],
  ]],
};
export function Legal({ k, bag, setBag }) {
  const [t, s] = LEGAL[k];
  useHead({ title: t + ' | NextYou', description: t + ' for the NextYou Circaden website. Draft text pending legal review.', path: '/' + ({terms:'terms-conditions',privacy:'privacy-policy',access:'accessibility'})[k] });
  return <Shell bag={bag} setBag={setBag}><main id="main" className="nx-page nx-legal"><h1>{t}</h1>
    {s.map(([h, p]) => <section key={h}><h2>{h}</h2><p>{p}</p></section>)}</main></Shell>;
}

export function Quality({ c, bag, setBag }) {
  useHead({ title: 'Quality and documents | NextYou Circaden', description: 'The kinds of quality document this page can show for Circaden. None have been provided for this draft.', path: '/quality' });
  return <Shell bag={bag} setBag={setBag}><main id="main" className="nx-page nx-legal"><h1>Quality and documents.</h1>
    <p>This draft has no quality documents attached. That says only that none were provided here. It is not a statement about testing or certification either way.</p>
    {c.pending.map(p => <section key={p} className="nx-q"><h2>{p}</h2><p><b>Document:</b> none provided for this draft.</p></section>)}
    <section><h2>If documents are added</h2><p>A document is linked here only when supplied and approved for use, with its type, the batch it covers and who issued it.</p></section></main></Shell>;
}
export function Contact({ bag, setBag }) {
  useHead({ title: 'Contact | NextYou', description: 'Contact details for NextYou are not yet supplied.', path: '/contact' });
  return <Shell bag={bag} setBag={setBag}><main id="main" className="nx-page nx-legal"><h1>Contact.</h1>
    <p>[Support email, phone and grievance officer details have not been supplied. They will appear here once confirmed.]</p></main></Shell>;
}
