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
const SITE_URL = 'https://anfiskin-ahmedimtiaz44914-4983.vercel.app';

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

const BEST_SELLERS = [
  { name: 'Radiance dropper serum', note: 'Niacinamide 10% · 30 ml', price: 1450, img: 'serum.jpg', url: '/products/radiance-serum' },
  { name: 'Cloud peptide cream', note: 'Barrier repair · 50 ml', price: 1650, img: 'cream.jpg', url: '/products/cloud-cream' },
  { name: 'Velvet cleansing gel', note: 'pH 5.5 · 150 ml', price: 950, img: 'gel.jpg', url: '/products/velvet-gel' },
];
const RITUAL = [
  ['01', 'Cleanse', 'Velvet cleansing gel'],
  ['02', 'Treat', 'Radiance dropper serum'],
  ['03', 'Hydrate', 'Cloud peptide cream'],
  ['04', 'Protect', 'Dew radiance day oil'],
];

function welcomeHtml(name) {
  const first = esc((name || '').split(' ')[0] || 'there');
  const ink = '#3a1d43', soft = '#7a6580', faint = '#a593a8', blush = '#f9f0f5', panel = '#f3e6f0', lilac = '#cbb6ea';
  const serif = "Georgia,'Times New Roman',serif";
  const sans = 'Helvetica,Arial,sans-serif';
  const img = function (f) { return SITE_URL + '/email/' + f; };
  const taka = function (n) { return '৳' + n.toLocaleString('en-IN'); };

  const products = BEST_SELLERS.map(function (p) {
    return '<td class="col" width="33.33%" valign="top" style="padding:0 6px">' +
      '<a href="' + SITE_URL + p.url + '" style="text-decoration:none;color:' + ink + '">' +
      '<img src="' + img(p.img) + '" width="164" alt="' + p.name + '" style="display:block;width:100%;max-width:164px;height:auto;border:0;border-radius:14px;background:' + panel + '">' +
      '<div style="font:600 14px/1.3 ' + sans + ';color:' + ink + ';margin:12px 0 2px">' + p.name + '</div>' +
      '<div style="font:12px/1.4 ' + sans + ';color:' + faint + '">' + p.note + '</div>' +
      '<div style="font:600 14px/1.4 ' + sans + ';color:' + ink + ';margin-top:6px">' + taka(p.price) + ' <span style="font-weight:400;color:' + soft + '">&rarr; Shop</span></div>' +
      '</a></td>';
  }).join('');

  const ritual = RITUAL.map(function (r) {
    return '<td class="col" width="25%" valign="top" style="padding:0 6px">' +
      '<div style="font:italic 30px/1 ' + serif + ';color:' + lilac + '">' + r[0] + '</div>' +
      '<div style="font:600 14px/1.3 ' + sans + ';color:' + ink + ';margin-top:6px">' + r[1] + '</div>' +
      '<div style="font:12px/1.4 ' + sans + ';color:' + soft + ';margin-top:2px">' + r[2] + '</div></td>';
  }).join('');

  const perk = function (icon, title, text) {
    return '<td class="col" width="33.33%" valign="top" style="padding:0 6px;text-align:center">' +
      '<div style="font-size:22px;line-height:1">' + icon + '</div>' +
      '<div style="font:600 13px/1.3 ' + sans + ';color:' + ink + ';margin-top:8px">' + title + '</div>' +
      '<div style="font:12px/1.4 ' + sans + ';color:' + soft + ';margin-top:2px">' + text + '</div></td>';
  };

  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">' +
    '<style>@media (max-width:620px){.wrap{width:100%!important}.pad{padding-left:22px!important;padding-right:22px!important}' +
    '.col{display:block!important;width:100%!important;padding:0 0 18px!important}.col img{max-width:100%!important}.h1{font-size:30px!important}}</style></head>' +
    '<body style="margin:0;padding:0;background:' + blush + '">' +
    // Inbox preview text
    '<div style="display:none;max-height:0;overflow:hidden;opacity:0">Your glow starts here: cash on delivery across Bangladesh, free delivery over ৳3,000.&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + blush + '"><tr><td align="center" style="padding:28px 12px">' +
    '<table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:600px;background:#ffffff;border-radius:28px;overflow:hidden">' +

    // Logo
    '<tr><td class="pad" style="padding:28px 36px 20px"><a href="' + SITE_URL + '"><img src="' + SITE_URL + '/brand/anfiskin-logo-dark.png" width="150" height="49" alt="AnfiSkin" style="display:block;border:0;width:150px;height:49px;font:20px ' + sans + ';color:' + ink + '"></a></td></tr>' +

    // Hero
    '<tr><td class="pad" style="padding:0 20px"><a href="' + SITE_URL + '/#shop"><img src="' + img('hero.jpg') + '" width="560" alt="The AnfiSkin collection" style="display:block;width:100%;max-width:560px;height:auto;border:0;border-radius:20px;background:' + panel + '"></a></td></tr>' +

    // Headline
    '<tr><td class="pad" style="padding:30px 36px 6px">' +
    '<div style="font:600 11px/1 ' + sans + ';letter-spacing:2px;text-transform:uppercase;color:' + faint + '">Welcome to AnfiSkin</div>' +
    '<h1 class="h1" style="margin:12px 0 0;font:400 36px/1.1 ' + sans + ';letter-spacing:-1px;color:' + ink + '">Hi ' + first + ', your <i style="font-family:' + serif + ';font-weight:400">glow</i> starts here.</h1>' +
    '<p style="margin:16px 0 0;font:15px/1.65 ' + sans + ';color:' + soft + '">Thank you for joining AnfiSkin. You’re signed in, so next time checkout takes seconds and your delivery details are remembered. ' +
    'Here’s everything you need to start your ritual.</p>' +
    '<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:24px"><tr><td style="border-radius:999px;background:' + lilac + '">' +
    '<a href="' + SITE_URL + '/#shop" style="display:inline-block;padding:15px 30px;font:600 15px/1 ' + sans + ';color:#2c1433;text-decoration:none;border-radius:999px">Start shopping &rarr;</a></td></tr></table>' +
    '</td></tr>' +

    // Perks
    '<tr><td class="pad" style="padding:30px 30px 6px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + panel + ';border-radius:20px"><tr><td style="padding:22px 12px">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>' +
    perk('💵', 'Cash on delivery', 'Pay when your parcel arrives') +
    perk('🚚', 'Free over ৳3,000', '৳70 Dhaka · ৳130 outside') +
    perk('↺', '7-day returns', 'Exchange or refund') +
    '</tr></table></td></tr></table></td></tr>' +

    // Best sellers
    '<tr><td class="pad" style="padding:34px 30px 0">' +
    '<div style="padding:0 6px;font:400 24px/1.2 ' + sans + ';letter-spacing:-.5px;color:' + ink + '">Customer <i style="font-family:' + serif + '">favourites</i></div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px"><tr>' + products + '</tr></table></td></tr>' +

    // Ritual
    '<tr><td class="pad" style="padding:30px 30px 0">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #efe2ec"><tr><td style="padding-top:28px">' +
    '<div style="padding:0 6px;font:400 24px/1.2 ' + sans + ';letter-spacing:-.5px;color:' + ink + '">Your four-step <i style="font-family:' + serif + '">ritual</i></div>' +
    '<div style="padding:0 6px;font:14px/1.5 ' + sans + ';color:' + soft + ';margin-top:6px">Ten minutes a day, four products that work together.</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px"><tr>' + ritual + '</tr></table>' +
    '<div style="padding:4px 6px 0"><a href="' + SITE_URL + '/products/glow-ritual" style="font:600 14px/1.4 ' + sans + ';color:' + ink + '">Get the full glow ritual set for ৳3,650 (save ৳400) &rarr;</a></div>' +
    '</td></tr></table></td></tr>' +

    // Help
    '<tr><td class="pad" style="padding:34px 36px 34px">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + blush + ';border-radius:18px"><tr><td style="padding:20px 22px;font:14px/1.6 ' + sans + ';color:' + soft + '">' +
    '<b style="color:' + ink + '">Need help choosing?</b> Just reply to this email and tell us about your skin. A real person from our team will get back to you.' +
    '</td></tr></table></td></tr>' +
    '</table>' +

    // Footer
    '<table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:600px"><tr><td style="padding:22px 24px;text-align:center;font:12px/1.6 ' + sans + ';color:' + faint + '">' +
    'AnfiSkin · Skincare delivered across Bangladesh<br>' +
    'You’re receiving this one-time email because you signed in at AnfiSkin.<br>' +
    '<a href="' + SITE_URL + '" style="color:' + faint + '">Visit the shop</a> · <a href="' + SITE_URL + '/privacy" style="color:' + faint + '">Privacy Policy</a> · <a href="' + SITE_URL + '/terms" style="color:' + faint + '">Terms</a>' +
    '</td></tr></table>' +
    '</td></tr></table></body></html>';
}

function welcomeText(name) {
  const first = (name || '').split(' ')[0] || 'there';
  return 'Hi ' + first + ', welcome to AnfiSkin. Your glow starts here.\n\n' +
    'Thank you for joining us. Next time checkout takes seconds and your delivery details are remembered.\n\n' +
    '- Cash on delivery across Bangladesh\n' +
    '- Free delivery over ৳3,000 (৳70 inside Dhaka, ৳130 outside)\n' +
    '- 7-day exchange or refund\n\n' +
    'Customer favourites:\n' +
    BEST_SELLERS.map(function (p) { return '- ' + p.name + ' — ৳' + p.price.toLocaleString('en-IN') + ' — ' + SITE_URL + p.url; }).join('\n') + '\n\n' +
    'Start shopping: ' + SITE_URL + '/#shop\n\n' +
    'Need help choosing? Just reply to this email.\n\n' +
    'AnfiSkin · You’re receiving this one-time email because you signed in at AnfiSkin.\n';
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
