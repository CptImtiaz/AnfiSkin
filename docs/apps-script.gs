/**
 * AnfiSkin → Google Sheet (orders + customers + welcome email)
 *
 * Setup:
 * 1. In your Google Sheet open Extensions → Apps Script, delete what's there, paste this file.
 * 2. Set TOKEN below to a long random text (keep it private).
 * 3. Deploy → New deployment → type "Web app": Execute as: Me, Who has access: Anyone.
 *    Allow the permissions (it needs to edit this sheet and send email as you).
 * 4. Put the web app URL in Vercel as ORDERS_SHEET_URL and the same TOKEN as ORDERS_SHEET_TOKEN.
 * After editing this script later: Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy.
 */
const TOKEN = 'PASTE-A-LONG-RANDOM-TEXT-HERE';
const SITE_URL = 'https://anfiskin.vercel.app';

const ORDER_HEADERS = [
  'Order ID', 'Date', 'Status', 'Name', 'Phone', 'Email', 'Division', 'District', 'Area', 'Address',
  'Delivery area', 'Items', 'Subtotal (৳)', 'Delivery (৳)', 'Total (৳)', 'Payment', 'Note',
];
const CUSTOMER_HEADERS = ['Email', 'Name', 'First sign-in', 'Welcome email'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000); // one request at a time, so rows never collide
  try {
    const data = JSON.parse(e.postData.contents);
    if (!TOKEN || TOKEN.indexOf('PASTE-') === 0 || data.token !== TOKEN) return reply({ ok: false, error: 'unauthorized' });
    if (data.action === 'welcome') return reply(welcome(data.user));
    return reply(addOrder(data.order));
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- Orders ---------- */
function addOrder(o) {
  const c = o.customer;
  const sheet = tab('Orders', ORDER_HEADERS);
  const items = o.items.map(function (i) { return i.name + ' × ' + i.qty + ' (৳' + i.price * i.qty + ')'; }).join('\n');
  sheet.appendRow([
    o.id,
    Utilities.formatDate(new Date(o.created_at), 'Asia/Dhaka', 'yyyy-MM-dd HH:mm'),
    'Pending',
    c.name, "'" + c.phone, o.email, c.division, c.district, c.area, c.address,
    o.zone === 'inside' ? 'Inside Dhaka' : 'Outside Dhaka',
    items, o.subtotal, o.delivery, o.total, 'Cash on delivery', o.note || '',
  ]);
  return { ok: true };
}

/* ---------- Customers + welcome email (sent once per email address) ---------- */
function welcome(user) {
  const email = String(user && user.email || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: 'bad email' };
  const name = String(user.name || '').slice(0, 80);
  const sheet = tab('Customers', CUSTOMER_HEADERS);
  const last = sheet.getLastRow();
  if (last > 1) {
    const known = sheet.getRange(2, 1, last - 1, 1).getValues().some(function (r) { return String(r[0]).toLowerCase() === email; });
    if (known) return { ok: true, sent: false };
  }
  const when = Utilities.formatDate(new Date(), 'Asia/Dhaka', 'yyyy-MM-dd HH:mm');
  let status = 'Sent';
  try {
    if (MailApp.getRemainingDailyQuota() < 1) throw new Error('daily email quota reached');
    MailApp.sendEmail({
      to: email,
      subject: 'Welcome to AnfiSkin, ' + ((name || '').split(' ')[0] || 'friend') + ' ✦',
      name: 'AnfiSkin',
      htmlBody: welcomeHtml(name),
      body: welcomeText(name),
    });
  } catch (err) {
    status = 'Not sent: ' + err.message;
  }
  sheet.appendRow([email, name, when, status]);
  return { ok: true, sent: status === 'Sent' };
}

/* Welcome email: "Nightly ritual" design (logo, full-width model photo, lilac poster block, button). */
function welcomeHtml(name) {
  const font = "Inter,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
  const ink = '#111827', blush = '#f9f0f5', lilac = '#cbb6ea', grey = '#6a6b76';
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">' +
    '<style>@media (max-width:620px){.wrap{width:100%!important}.h1{font-size:38px!important}.lead{font-size:18px!important}.pad{padding-left:22px!important;padding-right:22px!important}}</style></head>' +
    '<body style="margin:0;padding:0;background:' + blush + '">' +
    // Inbox preview text
    '<div style="display:none;max-height:0;overflow:hidden;opacity:0">Meet the Lunelle collection: four clean, vegan formulas for a ten-minute nightly ritual.&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + blush + '"><tr><td align="center">' +
    '<table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:600px">' +

    // Header: logo
    '<tr><td align="center" style="padding:20px 30px 16px;background:' + blush + '">' +
    '<a href="' + SITE_URL + '"><img src="' + SITE_URL + '/brand/anfiskin-logo-dark.png" width="123" height="40" alt="AnfiSkin" style="display:block;border:0;width:123px;height:40px;font:600 20px ' + font + ';color:' + ink + '"></a></td></tr>' +

    // Full-width photo
    '<tr><td style="padding:0;line-height:0;font-size:0">' +
    '<a href="' + SITE_URL + '/products/radiance-serum"><img src="' + SITE_URL + '/email/welcome-model.jpg" width="600" alt="Model holding the Lunelle serum" style="display:block;width:100%;max-width:600px;height:auto;border:0;background:#d9cfe3"></a></td></tr>' +

    // Lilac poster block
    '<tr><td class="pad" align="center" style="background:' + lilac + ';padding:28px 30px 30px;font-family:' + font + ';color:' + ink + '">' +
    '<p style="margin:0 0 12px;font:700 12px/1.4 ' + font + ';letter-spacing:2px;text-transform:uppercase;color:' + ink + '">Nightly ritual</p>' +
    '<h1 class="h1" style="margin:0 0 .5em;font:700 52px/1.02 ' + font + ';letter-spacing:-1px;color:' + ink + '">Your skin, radiantly rested.</h1>' +
    '<p class="lead" style="margin:0;font:400 20px/1.5 ' + font + ';color:' + ink + '">Meet the Lunelle collection: four clean, vegan formulas built to layer in ten minutes a day. ' +
    'Each pairs a botanical hero with one proven active, with nothing your skin doesn’t need.</p></td></tr>' +

    // Button
    '<tr><td align="center" style="background:' + blush + ';padding:28px 30px 20px">' +
    '<table role="presentation" cellpadding="0" cellspacing="0"><tr><td align="center" style="border-radius:34px;background:' + lilac + '">' +
    '<a href="' + SITE_URL + '/#shop" style="display:inline-block;padding:14px 32px;font:600 16px/1.2 ' + font + ';color:' + ink + ';text-decoration:none;border-radius:34px">Shop best sellers</a>' +
    '</td></tr></table></td></tr>' +

    // Footer
    '<tr><td align="center" style="background:' + blush + ';padding:0 20px 24px;font:12px/1.6 ' + font + ';color:' + grey + '">' +
    '<p style="margin:0 0 8px"><strong>AnfiSkin</strong></p>' +
    '<p style="margin:0">You’re receiving this because you signed in at AnfiSkin. <a href="' + SITE_URL + '/privacy" style="color:' + grey + '">Privacy Policy</a></p>' +
    '</td></tr>' +
    '</table></td></tr></table></body></html>';
}

function welcomeText(name) {
  return 'NIGHTLY RITUAL\n\nYour skin, radiantly rested.\n\n' +
    'Meet the Lunelle collection: four clean, vegan formulas built to layer in ten minutes a day. ' +
    'Each pairs a botanical hero with one proven active, with nothing your skin doesn’t need.\n\n' +
    'Shop best sellers: ' + SITE_URL + '/#shop\n\n' +
    'AnfiSkin\nYou’re receiving this because you signed in at AnfiSkin. Privacy Policy: ' + SITE_URL + '/privacy\n';
}

/* ---------- helpers ---------- */
function tab(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Run this once from the editor (select "testWelcome" → Run) to see the email in your own inbox. */
function testWelcome() {
  MailApp.sendEmail({ to: Session.getActiveUser().getEmail(), subject: 'Welcome to AnfiSkin ✦ (test)', name: 'AnfiSkin', htmlBody: welcomeHtml('Test Customer'), body: welcomeText('Test Customer') });
}
