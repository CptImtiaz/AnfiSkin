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
      subject: 'Welcome to AnfiSkin ✦',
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

function welcomeHtml(name) {
  const first = esc((name || '').split(' ')[0] || 'there');
  return '' +
    '<div style="background:#f9f0f5;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#3a1d43">' +
    '<div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:24px;overflow:hidden">' +
    '<div style="padding:28px 32px 8px"><img src="' + SITE_URL + '/brand/anfiskin-logo-dark.png" alt="AnfiSkin" width="160" height="52" style="display:block;border:0;width:160px;height:52px;font-size:20px;color:#3a1d43"></div>' +
    '<div style="padding:8px 32px 28px">' +
    '<h1 style="font-size:28px;line-height:1.15;font-weight:500;margin:16px 0 12px">Welcome to AnfiSkin, ' + first + '.</h1>' +
    '<p style="font-size:15px;line-height:1.6;color:#6b5470;margin:0 0 16px">Thank you for joining us. You’re now signed in, so checkout is quicker next time and your delivery details are remembered.</p>' +
    '<div style="background:#f3e6f0;border-radius:16px;padding:16px 20px;margin:0 0 20px;font-size:14px;line-height:1.7">' +
    '💵 <b>Cash on delivery</b> across Bangladesh<br>' +
    '🚚 ৳70 inside Dhaka · ৳130 outside · <b>free over ৳3,000</b><br>' +
    '📞 We call to confirm every order before dispatch' +
    '</div>' +
    '<a href="' + SITE_URL + '/#shop" style="display:inline-block;background:#cbb6ea;color:#2c1433;text-decoration:none;font-size:15px;padding:14px 26px;border-radius:999px">Shop best sellers</a>' +
    '<p style="font-size:13px;line-height:1.6;color:#9a879e;margin:24px 0 0">Questions? Just reply to this email.</p>' +
    '</div></div>' +
    '<p style="text-align:center;font-size:12px;color:#9a879e;margin:16px 0 0">You received this because you signed in at AnfiSkin. ' +
    '<a href="' + SITE_URL + '/privacy" style="color:#9a879e">Privacy Policy</a></p>' +
    '</div>';
}

function welcomeText(name) {
  const first = (name || '').split(' ')[0] || 'there';
  return 'Welcome to AnfiSkin, ' + first + '.\n\n' +
    'Thank you for joining us. Checkout is quicker next time and your delivery details are remembered.\n\n' +
    '- Cash on delivery across Bangladesh\n' +
    '- ৳70 inside Dhaka, ৳130 outside, free over ৳3,000\n' +
    '- We call to confirm every order before dispatch\n\n' +
    'Shop: ' + SITE_URL + '/#shop\n\nQuestions? Just reply to this email.\n';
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
