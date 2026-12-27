import { CONTACT_EMAIL as M } from '../../config';
const note = 'This is a translation. The French version prevails.';
const pages = {
  mentions: {
    title: 'Legal notice', intro: note,
    sections: [
      { h: 'Publisher', p: ['PENDO is published on a non-professional basis by a private individual living in France, who has chosen to remain anonymous, as allowed by article 1-1 of French law no. 2004-575 of 21 June 2004.', `Contact: ${M}`] },
      { h: 'Host', p: ['Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, United States. Website: vercel.com'] },
      { h: 'Content and trademarks', p: ['The PENDO name, logo, texts and code are protected. Articles, prices, photos and trademarks belong to their owners; the source is shown next to each item of data.'] },
      { h: 'Report content', p: [`To report unlawful content or an error, or to request a right of reply, write to ${M} with the page address and the reason.`] },
    ],
  },
  confidentialite: {
    title: 'Privacy policy', intro: `PENDO does not sell your data and shows no advertising. ${note}`,
    sections: [
      { h: 'Who is responsible', p: [`The publisher of PENDO, a private individual living in France. For any question about your data: ${M}`] },
      { h: 'What we store', list: [
        'Account: name, email address, password (never in plain text), preferences. The phone number and country requested at sign-up are optional and are not kept.',
        'Virtual portfolio, price alerts and notifications linked to your account.',
        'Messages posted on the forum and chat, with your name. Other visitors can see them.',
        'Feedback: message, page concerned, browser type and, if you give it, your email.',
        'Password reset requests.',
      ] },
      { h: 'Why, and on what basis', list: [
        'To run your account, virtual portfolio, the forum and the chat: performance of the terms of use.',
        'To read your feedback, fix the site and protect it from abuse: legitimate interest of the publisher.',
      ] },
      { h: 'How long', p: ['Account data is kept until you ask for its deletion. A password reset link is valid for one hour. Feedback is deleted on request. If your account is deleted, your public messages may stay online; ask for their deletion too if you wish.'] },
      { h: 'Who has access', p: ['The publisher, and the providers needed to run the service:'], list: [
        'Vercel (United States): hosting. It processes your IP address to serve and protect the site.',
        'Supabase: database, located in Frankfurt, Germany.',
        'Resend (United States): password reset emails.',
      ] },
      { h: 'Services shown in the pages', p: ['Your browser connects directly to some services, which then receive your IP address and apply their own rules:'], list: [
        'TradingView: price ticker and charts.',
        'Google: fonts and, in some languages, article translation.',
        'QuickChart and QR Code Crafter: only if you open a chart image or the QR code.',
      ] },
      { h: 'Transfers outside Europe', p: ['Some of these providers are based in the United States. Transfers rely on the safeguards in their contracts. You can ask us for details.'] },
      { h: 'Cookies and storage', p: ['PENDO sets no advertising cookies. Your browser keeps your sign-in token (24 hours), language, favourites, chart alerts and translations already made. You can clear them in your browser settings. TradingView may use its own cookies.'] },
      { h: 'Your rights', p: [`You can ask to access, correct, delete, copy or restrict the use of your data, or object to it. Write to ${M} from your account address; we reply within one month.`, 'If the answer does not satisfy you, you can complain to the French authority, the CNIL (cnil.fr), or to the one in your country.'] },
    ],
  },
  conditions: {
    title: 'Terms of use', intro: `By using PENDO, you accept these terms. ${note}`,
    sections: [
      { h: 'The service', p: ['PENDO is a free site in beta that gathers information about financial markets and the economy in Africa. It may change, be interrupted or contain errors.'] },
      { h: 'No investment advice', p: ['Prices, articles, scores, alerts and opportunities are for information only. They are neither investment advice nor a recommendation to buy or sell. Investing carries a risk of loss. Check each item at its source and consult a licensed professional before deciding.', 'PENDO takes no money, transmits no orders and sells no investments. Links to projects or tenders are not guarantees.'] },
      { h: 'The data', p: ['Prices come from public sources. Depending on the market, they are live, delayed or closing prices. The date or delay is shown. They may be incomplete or wrong; only the official publications of the exchanges are authoritative.'] },
      { h: 'The portfolio is virtual', p: ['The portfolio is for practice. Its money does not exist and its results do not predict real gains.'] },
      { h: 'Your account', p: ['Accounts are for people aged 15 or over. Give a valid email address, keep your password secret and do not use anyone else\'s account.'] },
      { h: 'Forum and chat', p: ['You remain responsible for your messages. Not allowed: hateful, threatening or defamatory content, scams, unsolicited advertising, false information meant to move a price, and other people\'s personal data. A message or account that breaks these rules may be removed.'] },
      { h: 'Use of the site', p: ['You may view and share pages for personal use. Automated extraction, resale of data and intrusion attempts are prohibited.', 'Some data comes from the FRED® API. By using PENDO, you also agree to be bound by its terms: fred.stlouisfed.org/docs/api/terms_of_use.html'] },
      { h: 'Liability', p: ['The publisher does its best to provide accurate information but cannot guarantee it. Within the limits of the law, it is not liable for losses linked to a decision based on the site.'] },
      { h: 'Applicable law', p: ['These terms are governed by French law, without depriving consumers of the protection of the law of their country. In case of disagreement, please write to us first.', `Contact: ${M}`] },
    ],
  },
};
export default pages;
