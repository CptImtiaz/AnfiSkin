/**
 * AnfiSkin orders → Google Sheet
 *
 * Paste this into the sheet's Extensions → Apps Script, set TOKEN, then
 * Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).
 * Put the web app URL in Vercel as ORDERS_SHEET_URL and the same TOKEN as ORDERS_SHEET_TOKEN.
 */
const TOKEN = 'PASTE-A-LONG-RANDOM-TEXT-HERE';
const SHEET = 'Orders';
const HEADERS = [
  'Order ID', 'Date', 'Status', 'Name', 'Phone', 'Email', 'Division', 'District', 'Area', 'Address',
  'Delivery area', 'Items', 'Subtotal (৳)', 'Delivery (৳)', 'Total (৳)', 'Payment', 'Note',
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000); // one order at a time, so rows never collide
  try {
    const data = JSON.parse(e.postData.contents);
    if (!TOKEN || TOKEN.indexOf('PASTE-') === 0 || data.token !== TOKEN) return reply({ ok: false, error: 'unauthorized' });
    const o = data.order;
    const c = o.customer;
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
    const items = o.items.map(function (i) { return i.name + ' × ' + i.qty + ' (৳' + i.price * i.qty + ')'; }).join('\n');
    sheet.appendRow([
      o.id,
      Utilities.formatDate(new Date(o.created_at), 'Asia/Dhaka', 'yyyy-MM-dd HH:mm'),
      'Pending',
      c.name, "'" + c.phone, o.email, c.division, c.district, c.area, c.address,
      o.zone === 'inside' ? 'Inside Dhaka' : 'Outside Dhaka',
      items, o.subtotal, o.delivery, o.total, 'Cash on delivery', o.note || '',
    ]);
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
