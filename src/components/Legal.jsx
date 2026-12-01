import { useEffect } from 'react';
import { CONTACT_EMAIL, DELIVERY, FREE_SHIPPING, POLICY_DATE, tk } from '../data';

function Page({ title, children }) {
  useEffect(() => {
    document.title = `AnfiSkin: ${title}`;
  }, [title]);
  return (
    <article className="legal">
      <p className="u-small-text-1 u-fonts-50">Last updated {POLICY_DATE}</p>
      <h1 className="sec__title">{title}</h1>
      <div className="legal__body">{children}</div>
    </article>
  );
}

const Mail = () => <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;

export function PrivacyPage() {
  return (
    <Page title="Privacy Policy">
      <p>
        AnfiSkin (“we”, “us”) sells skincare products online in Bangladesh. This policy explains what information we
        collect when you use this website, why we collect it, and the choices you have.
      </p>

      <h2>Information we collect</h2>
      <ul>
        <li><b>Your Google account basics</b>, when you choose “Sign in with Google”: your name, email address and profile picture. We do not receive your Google password and cannot post to or change your Google account.</li>
        <li><b>Order and delivery details</b> you enter at checkout: your name, mobile number, division, district, area, address, any order note, and the products you order.</li>
        <li><b>Information stored on your device</b>: your shopping bag, saved delivery details, colour theme and a list of orders you placed are kept in your browser’s local storage so the site remembers them. You can clear them at any time by clearing your browser data.</li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To process your order, call you to confirm it, and deliver it with cash on delivery.</li>
        <li>To contact you about your order, returns or exchanges.</li>
        <li>To prevent fake or fraudulent orders.</li>
      </ul>
      <p>We do not sell your information and we do not use it for advertising.</p>

      <h2>Where it is stored and who sees it</h2>
      <ul>
        <li>Orders are recorded in a private Google Sheet that only AnfiSkin staff can access (Google acts as our storage provider).</li>
        <li>Your name, phone number and address are shared with our delivery/courier partner only so they can deliver your parcel and collect payment.</li>
        <li>This website is hosted by Vercel, which processes standard technical data (such as IP address) to serve the site securely.</li>
      </ul>

      <h2>How long we keep it</h2>
      <p>We keep order records for as long as needed to fulfil the order, handle returns, and meet accounting and legal requirements, and then delete them.</p>

      <h2>Your choices</h2>
      <ul>
        <li>You can sign out at any time from <a href="/account">My account</a>.</li>
        <li>You can ask us to see, correct or delete the information we hold about you by emailing <Mail />.</li>
        <li>You can remove AnfiSkin’s access to your Google account at any time from your Google Account → Security → Third-party connections.</li>
      </ul>

      <h2>Children</h2>
      <p>This website is not intended for children under 13, and we do not knowingly collect their information.</p>

      <h2>Changes</h2>
      <p>If we change this policy we will update the date at the top of this page.</p>

      <h2>Contact</h2>
      <p>Questions about privacy: <Mail />.</p>
    </Page>
  );
}

export function TermsPage() {
  return (
    <Page title="Terms of Service">
      <p>By placing an order on AnfiSkin you agree to these terms.</p>

      <h2>Orders</h2>
      <ul>
        <li>You can order as a guest or signed in with Google. Please give a correct mobile number and address; we call to confirm every order before dispatch.</li>
        <li>We may cancel an order we cannot confirm, or if a product is out of stock. You will not be charged for cancelled orders.</li>
        <li>Prices are in Bangladeshi taka (৳) and may change; the price shown at checkout is the price you pay.</li>
      </ul>

      <h2>Payment and delivery</h2>
      <ul>
        <li>Payment is cash on delivery only. Please pay the delivery person when your parcel arrives.</li>
        <li>Delivery is {tk(DELIVERY.inside)} inside Dhaka city (usually 1 to 2 days) and {tk(DELIVERY.outside)} elsewhere in Bangladesh (usually 2 to 4 days), free on orders over {tk(FREE_SHIPPING)}.</li>
        <li>Please check your parcel when it arrives. If something is damaged or wrong, tell the delivery person and contact us.</li>
      </ul>

      <h2>Returns and exchanges</h2>
      <p>If a product is damaged, wrong or not suitable for your skin, contact us within 7 days of delivery for an exchange or refund. Products must be returned with their packaging.</p>

      <h2>Use of products</h2>
      <p>Our products are for external use. Patch test before first use and stop using a product if irritation occurs. Product information on this site is not medical advice.</p>

      <h2>Contact</h2>
      <p>Questions or problems with an order: <Mail />.</p>

      <p className="u-fonts-50">See also our <a href="/privacy">Privacy Policy</a>.</p>
    </Page>
  );
}
