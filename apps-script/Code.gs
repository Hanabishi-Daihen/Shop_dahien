// 🧿〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰 ระบบสั่งเครื่องดื่มออนไลน์ v2 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰🧿
// - หน้าร้าน        : <URL เว็บแอป>
// - หน้าผู้ดูแล     : <URL เว็บแอป>?page=admin
// - ครั้งแรก: เปิดเมนู "🛠 ร้านค้า > ตั้งค่าเริ่มต้น" (หรือรันฟังก์ชัน setup) 1 ครั้ง
// - รหัสเข้า Admin เริ่มต้น: Control123456 (เปลี่ยนได้ที่ชีต setting แถว 7 คอลัมน์ B)
// - รองรับ 3 ภาษา (ไทย / English / 日本語) — คำแปลเมนูอยู่ในคอลัมน์ J-M ของชีตรายการสินค้า
/*💥  ▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱ 💥*/

const SH = {
  SETTING: 'setting',
  CATEGORY: 'หมวดหมู่สินค้า',
  PRODUCT: 'รายการสินค้า',
  ORDER: 'ออเดอร์',           // ชีตใหม่ (ชีต "บันทึกการสั่งซื้อ" เดิมเก็บไว้เป็นประวัติได้)
  ROSTER: 'รายชื่อ'           // รายชื่อพนักงานสำหรับเช็กว่าใครสั่งแล้ว/ยังไม่สั่ง (แอดมินเพิ่ม/ลบได้จากหน้าแอดมิน)
};
const ROSTER_HEADERS = ['รหัส', 'ชื่อ', 'ชื่อเล่น / ชื่ออื่น (คั่นด้วย ,)', 'แผนก', 'เพิ่มเมื่อ'];

// แถวในชีต setting (คอลัมน์ A = ชื่อ, คอลัมน์ B = ค่า) — แถว 1-5 ตรงกับของเดิม
const SETTING_ROWS = [
  ['(ไม่ใช้แล้ว) LINE Notify token', ''],
  ['ชื่อร้าน', ''],
  ['เบอร์โทรร้าน', ''],
  ['ข้อความแบนเนอร์ (ใช้ {งบ} แทนจำนวนงบได้)', ''],
  ['โลโก้ (URL รูป)', ''],
  ['งบต่อคน (บาท/วัน, 1 แก้ว) 0 = ไม่มีงบ', '60'],
  ['รหัสเข้า Admin', 'Control123456'],
  ['สถานะร้าน (เปิด/ปิด)', 'เปิด'],
  ['แสดงภาพรวมออเดอร์ให้ลูกค้า (เปิด/ปิด)', 'เปิด'],
  ['หัวข้อแบนเนอร์ (ว่าง = อัตโนมัติ, ใช้ {งบ} ได้)', '']
];
const S_ROW = { shopName: 2, phone: 3, notice: 4, logo: 5, budget: 6, adminPin: 7, shopOpen: 8, overview: 9, bannerTitle: 10 };

const DEFAULT_ADMIN_PASSWORD = 'Control123456';
const LANGS = ['th', 'en', 'ja'];

const STATUS = { NEW: 'รอทำ', DONE: 'เสร็จแล้ว', CANCEL: 'ยกเลิก' };
// สถานะเมนู (คอลัมน์ "สถานะเมนู" ในชีตรายการสินค้า): ว่าง/เปิดขาย = ขาย · HIDDEN = ไม่แสดงหน้าร้าน · ข้อความอื่น = แสดงเป็นเมนูที่หมด สั่งไม่ได้
const PSTATE = { OPEN: 'เปิดขาย', NO_INGR: 'วัตถุดิบหมด', SOLD: 'Sold out', HIDDEN: 'ไม่ทำเมนูนี้' };
const PSTATE_HEADER = 'สถานะเมนู';
const CHECK_DAYS = 14;   // ตรวจออเดอร์ค้าง (รอทำ) ที่มีเมนูปิดแล้ว ย้อนหลังกี่วัน
const IMAGE_FOLDER = 'รูปเมนูร้าน (เว็บสั่งเครื่องดื่ม)';
const PAY = { NONE: '-', UNPAID: 'ยังไม่จ่าย', PAID: 'จ่ายแล้ว' };

const ORDER_HEADERS = ['วันที่เวลา', 'วันที่', 'เลขคิว', 'ชื่อผู้สั่ง', 'เบอร์โทร', 'หมายเหตุ',
  'รายการ', 'จำนวน', 'ยอดรวม', 'บริษัทจ่าย', 'ผู้สั่งจ่าย (ส่วนต่าง)', 'สถานะ', 'ชำระส่วนต่าง',
  'ข้อมูลรายการ (JSON)', 'รหัสออเดอร์', 'ภาษา', 'คีย์ลูกค้า', 'อุปกรณ์', 'หมายเหตุร้าน'];
const C = { TS: 1, DAY: 2, QUEUE: 3, NAME: 4, PHONE: 5, NOTE: 6, TEXT: 7, QTY: 8, TOTAL: 9,
  COMPANY: 10, EXTRA: 11, STATUS: 12, PAY: 13, ITEMS: 14, ID: 15, LANG: 16, KEY: 17, DEVICE: 18, STAFF_NOTE: 19 };
const MY_ORDERS_MAX = 30;

const MAX_QTY_PER_LINE = 20;
const MAX_LINES = 30;
const ADMIN_SESSION_SEC = 6 * 60 * 60;

/*💥  ▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱  หน้าเว็บ  ▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱ 💥*/

function doGet(e) {
  const isAdmin = e && e.parameter && e.parameter.page === 'admin';
  const cfg = publicSettings_();
  const t = HtmlService.createTemplateFromFile(isAdmin ? 'admin' : 'index');
  t.cfg = cfg;
  t.cfgJson = JSON.stringify(cfg).replace(/</g, '\\u003c');
  t.appUrl = ScriptApp.getService().getUrl();
  return t.evaluate()
    .setTitle(cfg.shopName + (isAdmin ? ' · ผู้ดูแล' : ''))
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu('🛠 ร้านค้า')
    .addItem('ตั้งค่าเริ่มต้น (สร้างชีต/หัวตาราง)', 'setup')
    .addItem('แปลชื่อเมนูอัตโนมัติ (EN / JA)', 'translateMenu')
    .addToUi();
}

/** สร้างชีตที่ต้องใช้ + หัวตาราง + ป้ายชื่อในชีต setting (รันซ้ำได้ ไม่ลบข้อมูลเดิม) */
function setup() {
  const ss = ss_();
  let st = ss.getSheetByName(SH.SETTING) || ss.insertSheet(SH.SETTING);
  SETTING_ROWS.forEach((r, i) => {
    const a = st.getRange(i + 1, 1), b = st.getRange(i + 1, 2);
    if (a.getValue() === '') a.setValue(r[0]);
    if (b.getValue() === '' && r[1] !== '') b.setValue(r[1]);
  });

  let sh = ss.getSheetByName(SH.ORDER) || ss.insertSheet(SH.ORDER);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, ORDER_HEADERS.length).setValues([ORDER_HEADERS])
      .setFontWeight('bold').setBackground('#2f6b4f').setFontColor('#ffffff');
    sh.setFrozenRows(1);
    sh.getRange('A:A').setNumberFormat('dd/MM/yyyy HH:mm:ss');
    sh.getRange('B:B').setNumberFormat('@');
    sh.getRange('E:E').setNumberFormat('@');
    sh.setColumnWidth(C.TEXT, 320);
    sh.setColumnWidth(C.ITEMS, 120);
  } else {
    [C.LANG, C.KEY, C.DEVICE, C.STAFF_NOTE].forEach(col => {
      if (sh.getRange(1, col).getValue() === '') sh.getRange(1, col).setValue(ORDER_HEADERS[col - 1]).setFontWeight('bold');
    });
  }
  ensureI18nHeaders_();
  const msg = 'ตั้งค่าเรียบร้อย ✅\n\nรหัสเข้า Admin เริ่มต้นคือ "' + DEFAULT_ADMIN_PASSWORD + '"\n' +
    'แนะนำให้เปลี่ยนที่ชีต setting แถว 7 คอลัมน์ B\n\n' +
    'ต่อไป: เมนู "🛠 ร้านค้า > แปลชื่อเมนูอัตโนมัติ" เพื่อเติมชื่อภาษาอังกฤษ/ญี่ปุ่น';
  try { SpreadsheetApp.getUi().alert(msg); } catch (err) { console.log(msg); }
}

/*💥  ▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱  ฝั่งลูกค้า  ▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱ 💥*/

/** โหลดเมนู + หมวดหมู่ + การตั้งค่า ในการเรียกครั้งเดียว */
function getMenu() {
  // เมนูที่ปิดเพราะของหมดยังแสดงอยู่ (stock = 0 + closed) ส่วนเมนูที่ซ่อน/stock 0 ในชีตไม่ส่งไปหน้าร้าน
  const all = loadProducts_();
  const products = all.filter(p => p.stock > 0 || (p.closed && p.closed !== PSTATE.HIDDEN && p.sheetStock > 0));
  const used = {};
  products.forEach(p => { used[p.category] = true; });
  return {
    settings: publicSettings_(),
    categories: loadCategories_().filter(c => used[c.name]),
    products: products,
    gone: all.filter(p => products.indexOf(p) < 0).map(p => ({ id: p.id, name: p.name, i18n: p.i18n, closed: closedReason_(p) }))   // ไว้บอกชื่อเมนูที่หายไปจากตะกร้า/ออเดอร์
  };
}

/**
 * รับออเดอร์ — ราคา/งบ/ส่วนต่าง คำนวณใหม่ที่ฝั่ง server ทั้งหมด (ไม่เชื่อตัวเลขจากเบราว์เซอร์)
 * payload = { name, phone, note, items: [{ id, qty, sweet }] }
 */
function placeOrder(payload) {
  payload = payload || {};
  const lang = LANGS.indexOf(payload.lang) >= 0 ? payload.lang : 'th';
  const fail = (code, a, b, c) => fail_(lang, code, a, b, c);
  const s = readSettings_();
  if (!s.shopOpen) fail('CLOSED');

  const name = clean_(payload.name, 80);
  if (!name) fail('NAME');
  const phone = clean_(payload.phone, 20).replace(/[^\d+\- ]/g, '');
  const note = clean_(payload.note, 300);
  const device = /^[0-9a-f]{16,32}$/.test(String(payload.device || '')) ? String(payload.device) : '';

  const req = Array.isArray(payload.items) ? payload.items : [];
  if (!req.length) fail('EMPTY');
  if (req.length > MAX_LINES) fail('TOO_MANY');

  const byId = {};
  loadProducts_().forEach(p => { byId[p.id] = p; });

  const merged = {};
  const order = [];
  req.forEach(it => {
    const p = byId[String(it && it.id)];
    if (!p || p.stock <= 0) fail('SOLD_OUT');
    const qty = Math.floor(Number(it.qty));
    if (!(qty >= 1 && qty <= MAX_QTY_PER_LINE)) fail('QTY', pname_(p, lang));
    let sweet = String(it.sweet == null ? '' : it.sweet).replace('%', '').trim();
    if (p.sweetness.length) {
      if (p.sweetness.indexOf(sweet) < 0) fail('SWEET', pname_(p, lang));
    } else {
      sweet = '';
    }
    const key = p.id + '|' + sweet;
    if (!merged[key]) { merged[key] = { p: p, sweet: sweet, qty: 0 }; order.push(key); }
    merged[key].qty += qty;
  });

  const qtyById = {};
  const items = order.map(k => {
    const m = merged[k];
    qtyById[m.p.id] = (qtyById[m.p.id] || 0) + m.qty;
    if (qtyById[m.p.id] > m.p.stock) fail('STOCK', pname_(m.p, lang), m.p.stock);
    return { id: m.p.id, name: m.p.name, unit: m.p.unit, sweet: m.sweet, qty: m.qty, price: m.p.price };
  });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = orderSheet_();
    const now = new Date();
    const day = fmt_(now, 'yyyy-MM-dd');
    // งบบริษัท: คนละ 1 แก้วต่อวัน — เช็คภายใน lock กันสั่งพร้อมกัน 2 ครั้งแล้วได้งบทั้งคู่
    const used = s.budget > 0 ? budgetUsedToday_(sh, day, name, device) : false;
    applyBudget_(items, s.budget, !used);
    const totals = sumItems_(items);
    const text = items.map(itemLine_).join('\n');
    const queue = nextQueue_(sh, day);
    const id = fmt_(now, 'yyMMdd') + '-' + ('00' + queue).slice(-3);
    const key = Utilities.getUuid().replace(/-/g, '').slice(0, 16);   // คีย์ลับ ใช้ดูออเดอร์ของตัวเอง
    sh.appendRow([now, day, queue, safe_(name), phone ? "'" + phone : '', safe_(note), text,
      totals.qty, totals.total, totals.company, totals.extra, STATUS.NEW,
      totals.extra > 0 ? PAY.UNPAID : PAY.NONE, JSON.stringify(items), id, lang, key, device]);
    SpreadsheetApp.flush();
    touchOverview_();
    return { id: id, key: key, queue: queue, day: day, budget: s.budget, budgetUsedBefore: used, items: items,
      qty: totals.qty, total: totals.total, company: totals.company, extra: totals.extra };
  } finally {
    lock.releaseLock();
  }
}

/**
 * ลูกค้าดูรายการที่ตัวเองสั่ง — refs = [{ id, key }] ที่เบราว์เซอร์เก็บไว้ตอนสั่ง
 * ต้องมีคีย์ลับตรงกันเท่านั้น (เดารหัสออเดอร์ของคนอื่นแล้วดูไม่ได้)
 */
function getMyOrders(refs, lang) {
  lang = LANGS.indexOf(lang) >= 0 ? lang : 'th';
  const want = {};
  (Array.isArray(refs) ? refs : []).slice(0, MY_ORDERS_MAX).forEach(r => {
    const id = String(r && r.id || '').trim(), key = String(r && r.key || '').trim();
    if (/^\d{6}-\d{3,}$/.test(id) && /^[0-9a-f]{16}$/.test(key)) want[id] = key;
  });
  const ids = Object.keys(want);
  if (!ids.length) return { orders: [], missing: [] };

  const sh = orderSheet_();
  const last = sh.getLastRow();
  if (last < 2) return { orders: [], missing: ids };
  const start = Math.max(2, last - 2999);
  const rows = sh.getRange(start, 1, last - start + 1, ORDER_HEADERS.length).getValues();

  const pendingByDay = {};
  rows.forEach(r => {
    if (r[C.STATUS - 1] !== STATUS.NEW) return;
    const d = dayKey_(r[C.DAY - 1]);
    (pendingByDay[d] = pendingByDay[d] || []).push(num_(r[C.QUEUE - 1]));
  });

  const orders = [], found = {};
  rows.forEach(r => {
    const id = String(r[C.ID - 1]);
    if (!want[id] || String(r[C.KEY - 1]) !== want[id]) return;
    found[id] = true;
    let items = [];
    try { items = JSON.parse(r[C.ITEMS - 1] || '[]'); } catch (e) { items = []; }
    const day = dayKey_(r[C.DAY - 1]), queue = num_(r[C.QUEUE - 1]), status = String(r[C.STATUS - 1]) || STATUS.NEW;
    const ts = r[C.TS - 1];
    orders.push({
      id: id, day: day, time: ts instanceof Date ? fmt_(ts, 'HH:mm') : '', queue: queue, status: status,
      pay: String(r[C.PAY - 1]) || PAY.NONE, note: String(r[C.NOTE - 1] || ''),
      staffNote: staffNoteFor_(r[C.STAFF_NOTE - 1], lang),
      qty: num_(r[C.QTY - 1]), total: num_(r[C.TOTAL - 1]), company: num_(r[C.COMPANY - 1]), extra: num_(r[C.EXTRA - 1]),
      items: items.map(it => ({ id: it.id, name: it.name, sweet: it.sweet, qty: it.qty, subtotal: it.subtotal, extra: it.extra })),
      queueAhead: status === STATUS.NEW ? (pendingByDay[day] || []).filter(q => q < queue).length : 0
    });
  });
  markClosed_(orders.filter(o => o.day >= daysAgo_(CHECK_DAYS)));
  orders.sort((a, b) => a.day === b.day ? b.queue - a.queue : (a.day < b.day ? 1 : -1));
  return { orders: orders, missing: ids.filter(id => !found[id]) };
}

/**
 * ลูกค้ายกเลิกออเดอร์ของตัวเอง — ต้องมีคีย์ลับตรงกัน และออเดอร์ยัง "รอทำ" และยังไม่ได้จ่ายส่วนต่าง
 * ref = { id, key } · หมายเหตุของออเดอร์จะมีข้อความ "(ลูกค้ายกเลิกเอง HH:mm)" ต่อท้ายให้พนักงานเห็น
 */
function cancelMyOrder(ref, lang) {
  lang = LANGS.indexOf(lang) >= 0 ? lang : 'th';
  const id = String(ref && ref.id || '').trim(), key = String(ref && ref.key || '').trim();
  if (!/^\d{6}-\d{3,}$/.test(id) || !/^[0-9a-f]{16}$/.test(key)) fail_(lang, 'BAD_ID');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const row = findOrderRow_(id);
    const sh = orderSheet_();
    const v = row ? sh.getRange(row, 1, 1, ORDER_HEADERS.length).getValues()[0] : null;
    if (!v || String(v[C.KEY - 1]) !== key) fail_(lang, 'NOT_FOUND');
    if (v[C.STATUS - 1] !== STATUS.NEW) fail_(lang, 'NOT_PENDING');
    if (v[C.PAY - 1] === PAY.PAID) fail_(lang, 'PAID');
    const note = String(v[C.NOTE - 1] || '');
    const mark = '(ลูกค้ายกเลิกเอง ' + fmt_(new Date(), 'HH:mm') + ')';
    sh.getRange(row, C.STATUS).setValue(STATUS.CANCEL);
    sh.getRange(row, C.NOTE).setValue(safe_(note ? note + ' ' + mark : mark));
    touchOverview_();
    return { id: id, status: STATUS.CANCEL };
  } finally {
    lock.releaseLock();
  }
}

/** หน้าตะกร้าถามว่าวันนี้ชื่อนี้/เครื่องนี้ยังมีสิทธิ์งบบริษัทไหม (ใช้แสดงยอดล่วงหน้า — ตอนสั่งจริงเช็คซ้ำอีกครั้ง) */
function getBudgetStatus(name, device) {
  const s = readSettings_();
  if (!(s.budget > 0)) return { budget: 0, available: false };
  device = /^[0-9a-f]{16,32}$/.test(String(device || '')) ? String(device) : '';
  name = clean_(name, 80);
  if (!name && !device) return { budget: s.budget, available: true };
  return { budget: s.budget, available: !budgetUsedToday_(orderSheet_(), fmt_(new Date(), 'yyyy-MM-dd'), name, device) };
}

/**
 * ภาพรวมออเดอร์ของวันนี้ (ทุกคน) ให้ลูกค้าดู — แสดงเลขคิว ชื่อ เมนู ความหวาน สถานะ
 * ไม่ส่งเบอร์โทร หมายเหตุ ยอดเงิน หรือคีย์ลับ · ปิดได้ที่ชีต setting แถว 9 / หน้าแอดมิน
 */
function getOverview(range) {
  range = range === 'today' ? 'today' : 'week';
  const s = readSettings_();
  if (!s.showOverview) return { enabled: false };
  const cache = CacheService.getScriptCache();
  const hit = cache.get('overview_' + range);
  if (hit) { try { return JSON.parse(hit); } catch (e) { /* อ่านใหม่ */ } }
  const res = buildOverview_(range);
  const json = JSON.stringify(res);
  if (json.length < 90000) cache.put('overview_' + range, json, 15);   // ลูกค้าหลายคนเปิดพร้อมกัน → อ่านชีตไม่เกินทุก 15 วินาที
  return res;
}

/** ล้างแคชภาพรวม เมื่อมีออเดอร์ใหม่/เปลี่ยนสถานะ/ลบ */
function touchOverview_() {
  try { CacheService.getScriptCache().removeAll(['overview_week', 'overview_today']); } catch (e) { /* ไม่เป็นไร */ }
}

function buildOverview_(range) {
  const today = fmt_(new Date(), 'yyyy-MM-dd');
  const r0 = range === 'today' ? { from: today, to: today } : weekRange_();
  const out = { enabled: true, range: range, from: r0.from, to: r0.to, today: today, orders: [],
    summary: { orders: 0, qty: 0, pending: 0, done: 0, cancelled: 0, menu: [] } };
  const menu = {};
  rowsInRange_(r0.from, r0.to).forEach(r => {
    const status = String(r[C.STATUS - 1]) || STATUS.NEW;
    if (status === STATUS.CANCEL) { out.summary.cancelled++; return; }
    let items = [];
    try { items = JSON.parse(r[C.ITEMS - 1] || '[]'); } catch (e) { items = []; }
    const ts = r[C.TS - 1];
    out.orders.push({ id: String(r[C.ID - 1]), day: dayKey_(r[C.DAY - 1]), queue: num_(r[C.QUEUE - 1]), time: ts instanceof Date ? fmt_(ts, 'HH:mm') : '',
      name: String(r[C.NAME - 1]), status: status,
      items: items.map(it => ({ id: it.id, name: it.name, sweet: it.sweet, qty: it.qty })) });
    out.summary.orders++;
    if (status === STATUS.NEW) out.summary.pending++; else out.summary.done++;
    items.forEach(it => {
      const k = it.id + '|' + it.sweet;
      if (!menu[k]) menu[k] = { id: it.id, name: it.name, sweet: it.sweet, qty: 0 };
      menu[k].qty += it.qty; out.summary.qty += it.qty;
    });
  });
  out.orders.sort((a, b) => a.day === b.day ? a.queue - b.queue : (a.day < b.day ? 1 : -1));   // วันล่าสุดก่อน
  out.summary.menu = Object.keys(menu).map(k => menu[k]).sort((a, b) => b.qty - a.qty || a.name.localeCompare(b.name, 'th'));
  return out;
}

/*💥  ▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱  ฝั่งผู้ดูแล  ▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱ 💥*/

const LOGIN_MAX_FAILS = 5, LOGIN_LOCK_SEC = 10 * 60;

function adminLogin(pin) {
  const cache = CacheService.getScriptCache();
  const fails = num_(cache.get('adm_fails'));
  if (fails >= LOGIN_MAX_FAILS) throw new Error('ใส่รหัสผิดหลายครั้ง ระบบล็อกการเข้าสู่ระบบ 10 นาที');
  const s = readSettings_();
  if (String(pin || '').trim() !== s.adminPin) {
    cache.put('adm_fails', String(fails + 1), LOGIN_LOCK_SEC);
    Utilities.sleep(1500);
    throw new Error('รหัสเข้า Admin ไม่ถูกต้อง' + (fails + 1 >= LOGIN_MAX_FAILS ? ' — ล็อก 10 นาที' : ' (เหลือ ' + (LOGIN_MAX_FAILS - fails - 1) + ' ครั้ง)'));
  }
  cache.remove('adm_fails');
  const token = Utilities.getUuid();
  CacheService.getScriptCache().put('adm_' + token, '1', ADMIN_SESSION_SEC);
  return { token: token, settings: publicSettings_() };
}

function adminLogout(token) {
  if (token) CacheService.getScriptCache().remove('adm_' + token);
  return true;
}

/** ออเดอร์ + สรุป ในช่วงวันที่ from..to (yyyy-MM-dd) */
function adminGetOrders(token, from, to) {
  requireAdmin_(token);
  const range = checkRange_(from, to);
  const orders = markClosed_(readOrders_(range.from, range.to));
  return { from: range.from, to: range.to, orders: orders, summary: summarize_(orders), affected: affectedOrders_(),
    settings: publicSettings_(), serverTime: fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss') };
}

/** ออเดอร์ "รอทำ" ที่มีเมนูปิดแล้ว ย้อนหลัง CHECK_DAYS วัน (ไม่ขึ้นกับช่วงวันที่ที่เลือก) */
function affectedOrders_() {
  if (!loadProducts_().some(closedReason_)) return { count: 0, from: '', to: '' };
  const list = markClosed_(readOrders_(daysAgo_(CHECK_DAYS), fmt_(new Date(), 'yyyy-MM-dd'))).filter(o => o.needsChange);
  return { count: list.length, from: list.length ? list[0].day : '', to: list.length ? list[list.length - 1].day : '' };
}

/** เปลี่ยนสถานะออเดอร์ (field = 'status' | 'pay') */
function adminUpdateOrder(token, id, field, value) {
  requireAdmin_(token);
  const allowed = field === 'status' ? [STATUS.NEW, STATUS.DONE, STATUS.CANCEL]
    : field === 'pay' ? [PAY.UNPAID, PAY.PAID] : null;
  if (!allowed || allowed.indexOf(value) < 0) throw new Error('ค่าที่ส่งมาไม่ถูกต้อง');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const row = findOrderRow_(id);
    if (!row) throw new Error('ไม่พบออเดอร์ ' + id);
    const sh = orderSheet_();
    const v = sh.getRange(row, 1, 1, ORDER_HEADERS.length).getValues()[0];
    if (field === 'pay' && num_(v[C.EXTRA - 1]) <= 0) throw new Error('ออเดอร์นี้ไม่มีส่วนต่าง');
    // เอาออเดอร์ที่ยกเลิกกลับมา: ถ้าคนนี้ใช้งบของวันนั้นไปแล้วในออเดอร์อื่น จะได้งบซ้ำ → ไม่อนุญาต
    if (field === 'status' && v[C.STATUS - 1] === STATUS.CANCEL && value !== STATUS.CANCEL && num_(v[C.COMPANY - 1]) > 0 &&
        budgetUsedToday_(sh, dayKey_(v[C.DAY - 1]), v[C.NAME - 1], String(v[C.DEVICE - 1] || ''))) {
      throw new Error('คนนี้ใช้งบของวันนั้นไปแล้วในออเดอร์อื่น เอาออเดอร์นี้กลับมาจะได้งบซ้ำ — ให้ลูกค้าสั่งใหม่แทน');
    }
    sh.getRange(row, field === 'status' ? C.STATUS : C.PAY).setValue(value);
    touchOverview_();
    return { id: id, field: field, value: value };
  } finally {
    lock.releaseLock();
  }
}

function adminSaveSettings(token, data) {
  requireAdmin_(token);
  data = data || {};
  const budget = Number(data.budget);
  if (!(budget >= 0 && budget <= 100000)) throw new Error('งบต่อแก้วไม่ถูกต้อง');
  const st = ss_().getSheetByName(SH.SETTING);
  st.getRange(S_ROW.budget, 2).setValue(budget);
  st.getRange(S_ROW.shopOpen, 2).setValue(data.shopOpen ? 'เปิด' : 'ปิด');
  st.getRange(S_ROW.notice, 2).setValue(safe_(clean_(data.notice, 200)));
  if (typeof data.bannerTitle === 'string') {
    if (st.getRange(S_ROW.bannerTitle, 1).getValue() === '') st.getRange(S_ROW.bannerTitle, 1).setValue(SETTING_ROWS[S_ROW.bannerTitle - 1][0]);
    st.getRange(S_ROW.bannerTitle, 2).setValue(safe_(clean_(data.bannerTitle, 80)));
  }
  if (typeof data.showOverview === 'boolean') {
    if (st.getRange(S_ROW.overview, 1).getValue() === '') st.getRange(S_ROW.overview, 1).setValue(SETTING_ROWS[S_ROW.overview - 1][0]);
    st.getRange(S_ROW.overview, 2).setValue(data.showOverview ? 'เปิด' : 'ปิด');
  }
  return publicSettings_();
}

/**
 * หมายเหตุร้าน (แยกจากหมายเหตุของลูกค้า) — เช่น "วัตถุดิบหมด เปลี่ยนเป็นลาเต้เย็น" · ส่งข้อความว่างเพื่อลบ
 * ลูกค้าเห็นข้อความนี้ในหน้า "ออเดอร์ของฉัน" และแสดงในรายงาน PDF
 */
function adminSetStaffNote(token, id, text) {
  requireAdmin_(token);
  text = clean_(text, 300);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const row = findOrderRow_(id);
    if (!row) throw new Error('ไม่พบออเดอร์ ' + id);
    const sh = orderSheet_();
    if (sh.getRange(1, C.STAFF_NOTE).getValue() === '') sh.getRange(1, C.STAFF_NOTE).setValue(ORDER_HEADERS[C.STAFF_NOTE - 1]).setFontWeight('bold');
    sh.getRange(row, C.STAFF_NOTE).setValue(safe_(text));
    return { id: id, staffNote: text };
  } finally {
    lock.releaseLock();
  }
}

/**
 * เปลี่ยนเมนูในออเดอร์ — items = [{ id, sweet, qty }] คือรายการใหม่ทั้งหมดของออเดอร์
 * - คำนวณยอดรวม/งบ/ส่วนต่างใหม่ที่ server · เมนูเดิมที่ยังอยู่ในออเดอร์ใช้ราคาเดิม (ถึงจะหมดหรือปรับราคาไปแล้ว)
 * - ถ้าส่วนต่างเปลี่ยน สถานะจ่ายจะกลับเป็น "ยังไม่จ่าย" และถ้าเคยรับเงินแล้วจะจดยอดที่รับไว้ในหมายเหตุร้าน
 * - จดเมนูเดิม → เมนูใหม่ ในหมายเหตุร้านให้อัตโนมัติ
 */
function adminChangeItems(token, id, req) {
  requireAdmin_(token);
  return changeItems_(id, () => req, 'เปลี่ยนเมนู');
}

/**
 * ลูกค้าเปลี่ยนเมนูที่ปิดแล้วในออเดอร์ของตัวเอง (คงคิวเดิม) — เปลี่ยนได้เฉพาะเมนูที่ปิด รายการอื่นไม่ถูกแตะ
 * changes = [{ id, sweet, newId, newSweet }] · newId ว่าง = เอารายการนั้นออก
 */
function replaceMyItems(ref, changes, lang) {
  lang = LANGS.indexOf(lang) >= 0 ? lang : 'th';
  const id = String(ref && ref.id || '').trim(), key = String(ref && ref.key || '').trim();
  if (!/^\d{6}-\d{3,}$/.test(id) || !/^[0-9a-f]{16}$/.test(key)) fail_(lang, 'BAD_ID');
  if (!findOrderRow_(id)) fail_(lang, 'NOT_FOUND');
  changes = (Array.isArray(changes) ? changes : []).slice(0, MAX_LINES);
  return changeItems_(id, (v, old, byId) => {
    if (String(v[C.KEY - 1]) !== key) fail_(lang, 'NOT_FOUND');
    if (v[C.STATUS - 1] !== STATUS.NEW) fail_(lang, 'NOT_PENDING');
    if (v[C.PAY - 1] === PAY.PAID) fail_(lang, 'PAID_CHG');
    let touched = 0;
    const qty = {}, req = [];
    old.forEach(it => {
      const p = byId[it.id], c = changes.filter(x => x && String(x.id) === String(it.id) && String(x.sweet) === String(it.sweet))[0];
      if (!c || !p || !closedReason_(p)) { req.push({ id: it.id, sweet: it.sweet, qty: it.qty }); return; }
      touched++;
      if (!c.newId) return;
      const n = byId[String(c.newId)];
      if (!n || n.stock <= 0) fail_(lang, 'SOLD_OUT_NEW');
      const sweet = n.sweetness.length ? String(c.newSweet) : '';
      if (n.sweetness.length && n.sweetness.indexOf(sweet) < 0) fail_(lang, 'SWEET', pname_(n, lang));
      req.push({ id: n.id, sweet: sweet, qty: it.qty });
      qty[n.id] = 0;
    });
    if (!touched) fail_(lang, 'REOPENED');
    if (!req.length) fail_(lang, 'EMPTY');
    req.forEach(r => { if (r.id in qty) qty[r.id] += r.qty; });
    Object.keys(qty).forEach(k => { if (qty[k] > byId[k].stock) fail_(lang, 'STOCK', pname_(byId[k], lang), byId[k].stock); });
    return req;
  }, 'ลูกค้าเปลี่ยนเมนูเอง');
}

/** แกนกลางของการเปลี่ยนเมนู — build(แถวออเดอร์, รายการเดิม, เมนูตามรหัส) คืนรายการใหม่ทั้งหมด (เรียกภายใน lock) */
function changeItems_(id, build, label) {
  const s = readSettings_();
  const byId = {};
  loadProducts_().forEach(p => { byId[p.id] = p; });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const row = findOrderRow_(id);
    if (!row) throw new Error('ไม่พบออเดอร์ ' + id);
    const sh = orderSheet_();
    const v = sh.getRange(row, 1, 1, ORDER_HEADERS.length).getValues()[0];
    let old = [];
    try { old = JSON.parse(v[C.ITEMS - 1] || '[]'); } catch (e) { old = []; }
    let req = build(v, old, byId);
    if (v[C.STATUS - 1] === STATUS.CANCEL) throw new Error('ออเดอร์นี้ถูกยกเลิกแล้ว เปลี่ยนเมนูไม่ได้');
    req = Array.isArray(req) ? req : [];
    if (!req.length) throw new Error('ต้องมีอย่างน้อย 1 รายการ (ถ้าไม่เอาแล้วให้ยกเลิกออเดอร์แทน)');
    if (req.length > MAX_LINES) throw new Error('รายการมากเกินไป');

    const merged = {}, items = [], qtyById = {}, oldQty = {};
    old.forEach(it => { oldQty[it.id] = (oldQty[it.id] || 0) + it.qty; });
    req.forEach(q => {
      const pid = String(q && q.id), was = old.filter(it => String(it.id) === pid), p = byId[pid];
      const base = was[0] || p;
      if (!base) throw new Error('ไม่พบเมนูที่เลือก กรุณาเลือกใหม่');
      if (!was.length && p.stock <= 0) throw new Error('"' + p.name + '" หมดแล้ว');
      const qty = Math.floor(Number(q.qty));
      if (!(qty >= 1 && qty <= MAX_QTY_PER_LINE)) throw new Error('จำนวนของ "' + base.name + '" ไม่ถูกต้อง');
      let sweet = String(q.sweet == null ? '' : q.sweet).replace('%', '').trim();
      const levels = p ? p.sweetness : [];
      if (!was.some(it => String(it.sweet) === sweet)) {
        if (levels.length && levels.indexOf(sweet) < 0) throw new Error('กรุณาเลือกระดับความหวานของ "' + base.name + '"');
        if (!levels.length) sweet = was.length ? String(was[0].sweet) : '';
      }
      qtyById[pid] = (qtyById[pid] || 0) + qty;
      if (p && qtyById[pid] > Math.max(p.stock, oldQty[pid] || 0)) throw new Error('"' + base.name + '" เหลือเพียง ' + p.stock);
      const key = pid + '|' + sweet;
      if (!merged[key]) {
        merged[key] = { id: pid, name: base.name, unit: base.unit, sweet: sweet, qty: 0, price: num_(base.price) };
        items.push(merged[key]);
      }
      merged[key].qty += qty;
    });

    const brief = list => list.map(it => it.name + (it.sweet !== '' ? ' ' + it.sweet + '%' : '') + ' ×' + it.qty).join(', ');
    if (brief(old) === brief(items)) return { id: id, changed: false };

    // งบ: ใช้ได้ถ้าคนนี้ยังไม่ได้ใช้งบของวันนั้นในออเดอร์อื่น · ออเดอร์ที่ได้งบไปแล้วไม่เสียงบเพราะร้านลดงบทีหลัง
    const budget = Math.max(s.budget, num_(v[C.COMPANY - 1]));
    const used = budgetUsedToday_(sh, dayKey_(v[C.DAY - 1]), v[C.NAME - 1], String(v[C.DEVICE - 1] || ''), String(id));
    applyBudget_(items, budget, !used);
    const t = sumItems_(items);

    const oldExtra = num_(v[C.EXTRA - 1]), wasPaid = v[C.PAY - 1] === PAY.PAID;
    const pay = t.extra === oldExtra ? v[C.PAY - 1] : (t.extra > 0 ? PAY.UNPAID : PAY.NONE);
    const paidBefore = wasPaid && t.extra !== oldExtra ? oldExtra : 0;
    const prev = String(v[C.STAFF_NOTE - 1] || '').trim();
    const note = clean_((paidBefore ? 'รับเงินไว้แล้ว ' + money_(paidBefore) + ' บาท · ' : '') +
      label + ': ' + brief(old) + ' → ' + brief(items) + (prev ? ' · ' + prev : ''), 300);

    if (sh.getRange(1, C.STAFF_NOTE).getValue() === '') sh.getRange(1, C.STAFF_NOTE).setValue(ORDER_HEADERS[C.STAFF_NOTE - 1]).setFontWeight('bold');
    sh.getRange(row, C.TEXT, 1, 5).setValues([[items.map(itemLine_).join('\n'), t.qty, t.total, t.company, t.extra]]);
    sh.getRange(row, C.PAY).setValue(pay);
    sh.getRange(row, C.ITEMS).setValue(JSON.stringify(items));
    sh.getRange(row, C.STAFF_NOTE).setValue(note);
    SpreadsheetApp.flush();
    touchOverview_();
    return { id: id, changed: true, total: t.total, company: t.company, extra: t.extra, oldExtra: oldExtra, paidBefore: paidBefore };
  } finally {
    lock.releaseLock();
  }
}

/**
 * ลบออเดอร์ออกจากชีตถาวร — ลบได้เฉพาะออเดอร์ที่ "ยกเลิก" แล้วเท่านั้น
 * ids = รายการรหัสออเดอร์ · คืน { deleted, skipped }
 */
function adminDeleteOrders(token, ids) {
  requireAdmin_(token);
  ids = (Array.isArray(ids) ? ids : [ids]).map(String).filter(x => /^\d{6}-\d{3,}$/.test(x)).slice(0, 1000);
  if (!ids.length) throw new Error('ไม่มีออเดอร์ที่จะลบ');
  const set = {};
  ids.forEach(id => { set[id] = true; });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = orderSheet_();
    const last = sh.getLastRow();
    if (last < 2) return { deleted: 0, skipped: ids.length };
    const vals = sh.getRange(2, 1, last - 1, ORDER_HEADERS.length).getValues();
    const rows = [];
    vals.forEach((r, i) => {
      if (set[String(r[C.ID - 1])] && r[C.STATUS - 1] === STATUS.CANCEL) rows.push(i + 2);
    });
    // ลบจากล่างขึ้นบน และรวมแถวที่ติดกันเป็นก้อนเดียว
    rows.sort((a, b) => b - a);
    for (let i = 0; i < rows.length;) {
      let j = i;
      while (j + 1 < rows.length && rows[j + 1] === rows[j] - 1) j++;
      sh.deleteRows(rows[j], j - i + 1);   // rows[i..j] เป็นแถวติดกัน (เรียงจากมากไปน้อย) → เริ่มที่ rows[j]
      i = j + 1;
    }
    touchOverview_();
    return { deleted: rows.length, skipped: ids.length - rows.length };
  } finally {
    lock.releaseLock();
  }
}

/*💥  ▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱  รายชื่อ (เช็กว่าใครสั่งแล้ว)  ▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱ 💥*/

function rosterSheet_() {
  let sh = ss_().getSheetByName(SH.ROSTER);
  if (!sh) {
    sh = ss_().insertSheet(SH.ROSTER);
    sh.getRange(1, 1, 1, ROSTER_HEADERS.length).setValues([ROSTER_HEADERS]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function splitAliases_(v) {
  return String(v || '').split(/[,،、，]/).map(x => clean_(x, 60)).filter(Boolean);
}

function readRoster_() {
  const sh = rosterSheet_();
  if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, ROSTER_HEADERS.length).getValues()
    .map((r, i) => ({ row: i + 2, id: String(r[0]).trim(), name: String(r[1]).trim(), aliases: splitAliases_(r[2]), dept: String(r[3] || '').trim() }))
    .filter(m => m.name);
}

/**
 * เช็กรายชื่อในช่วงวันที่: ใครสั่งแล้ว / ยังไม่สั่ง (ไม่นับออเดอร์ที่ยกเลิก)
 * จับคู่ชื่อในออเดอร์กับ "ชื่อ" หรือ "ชื่อเล่น/ชื่ออื่น" ในรายชื่อ (ไม่สนตัวพิมพ์เล็ก/ใหญ่และช่องว่าง)
 */
function adminRosterCheck(token, from, to) {
  requireAdmin_(token);
  const range = checkRange_(from, to);
  const roster = readRoster_();
  const byName = {};
  roster.forEach(m => [m.name].concat(m.aliases).forEach(n => { const k = normName_(n); if (k && !byName[k]) byName[k] = m.id; }));
  const ordersOf = {}, unmatched = {};
  readOrders_(range.from, range.to).forEach(o => {
    if (o.status === STATUS.CANCEL) return;
    const brief = { id: o.id, day: o.day, time: o.time, queue: o.queue, status: o.status, name: o.name,
      items: o.items.map(it => it.name + (it.sweet !== '' ? ' ' + it.sweet + '%' : '') + (it.qty > 1 ? ' ×' + it.qty : '')).join(', ') };
    const mid = byName[normName_(o.name)];
    if (mid) (ordersOf[mid] = ordersOf[mid] || []).push(brief);
    else {
      const k = normName_(o.name);
      if (!unmatched[k]) unmatched[k] = { name: o.name, orders: [] };
      unmatched[k].orders.push(brief);
    }
  });
  const members = roster.map(m => ({ id: m.id, name: m.name, aliases: m.aliases, dept: m.dept, orders: ordersOf[m.id] || [] }));
  const ordered = members.filter(m => m.orders.length).length;
  return { from: range.from, to: range.to, total: members.length, ordered: ordered, notOrdered: members.length - ordered,
    members: members, unmatched: Object.keys(unmatched).map(k => unmatched[k]) };
}

/** เพิ่มรายชื่อ — entries = [{ name, aliases, dept }] · ชื่อที่ซ้ำกับชื่อ/ชื่อเล่นที่มีอยู่แล้วจะถูกข้าม */
function adminRosterAdd(token, entries) {
  requireAdmin_(token);
  entries = (Array.isArray(entries) ? entries : [entries]).slice(0, 500);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = rosterSheet_();
    const roster = readRoster_();
    const taken = {};
    roster.forEach(m => [m.name].concat(m.aliases).forEach(n => { taken[normName_(n)] = true; }));
    // รหัสไม่ใช้ซ้ำแม้ลบคนออกไปแล้ว (กันหน้าจอที่ค้างอยู่ลบผิดคน)
    const props = PropertiesService.getScriptProperties();
    let maxId = num_(props.getProperty('rosterSeq'));
    roster.forEach(m => { const n = Number(String(m.id).replace(/\D/g, '')); if (n > maxId) maxId = n; });
    const rows = [], skipped = [];
    entries.forEach(e => {
      const name = clean_(e && e.name, 80);
      if (!name) return;
      const aliases = splitAliases_(e.aliases).filter(a => !taken[normName_(a)] && normName_(a) !== normName_(name));
      if (taken[normName_(name)]) { skipped.push(name); return; }
      taken[normName_(name)] = true;
      aliases.forEach(a => { taken[normName_(a)] = true; });
      maxId++;
      rows.push(['R' + ('00' + maxId).slice(-3), safe_(name), safe_(aliases.join(', ')), safe_(clean_(e.dept, 60)), new Date()]);
    });
    if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, ROSTER_HEADERS.length).setValues(rows);
    props.setProperty('rosterSeq', String(maxId));
    return { added: rows.length, skipped: skipped };
  } finally {
    lock.releaseLock();
  }
}

/** ลบรายชื่อตามรหัส */
function adminRosterDelete(token, ids) {
  requireAdmin_(token);
  const set = {};
  (Array.isArray(ids) ? ids : [ids]).forEach(id => { set[String(id)] = true; });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = rosterSheet_();
    const rows = readRoster_().filter(m => set[m.id]).map(m => m.row).sort((a, b) => b - a);
    rows.forEach(r => sh.deleteRow(r));
    return { deleted: rows.length };
  } finally {
    lock.releaseLock();
  }
}

/** เพิ่มชื่อเล่น/ชื่ออื่นให้คนในรายชื่อ (ใช้ตอนผูกชื่อที่สั่งแต่ไม่ตรงกับรายชื่อ) */
function adminRosterAddAlias(token, id, alias) {
  requireAdmin_(token);
  alias = clean_(alias, 60);
  if (!alias) throw new Error('ไม่มีชื่อที่จะเพิ่ม');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const roster = readRoster_();
    const m = roster.filter(x => x.id === String(id))[0];
    if (!m) throw new Error('ไม่พบรายชื่อนี้');
    const k = normName_(alias);
    const other = roster.filter(x => x.id !== m.id && [x.name].concat(x.aliases).some(n => normName_(n) === k))[0];
    if (other) throw new Error('"' + alias + '" เป็นชื่อของ ' + other.name + ' อยู่แล้ว');
    if ([m.name].concat(m.aliases).some(n => normName_(n) === k)) return { id: m.id, aliases: m.aliases };
    const aliases = m.aliases.concat([alias]);
    rosterSheet_().getRange(m.row, 3).setValue(safe_(aliases.join(', ')));
    return { id: m.id, aliases: aliases };
  } finally {
    lock.releaseLock();
  }
}

/** แปลชื่อเมนู/หมวดหมู่ที่ยังว่างเป็น EN / JA (จากหน้าแอดมิน) */
function adminTranslateMenu(token) {
  requireAdmin_(token);
  const r = translateMenu_();
  r.status = countMissingTranslations_();
  return r;
}

/*💥  ▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱  จัดการเมนู  ▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱ 💥*/

/** เมนูทั้งหมด (รวมที่ปิด/ซ่อน) + หมวดหมู่ สำหรับหน้าแอดมิน */
function adminListProducts(token) {
  requireAdmin_(token);
  const cats = loadCategories_().map(c => c.name);
  const products = loadProducts_().map(p => {
    if (p.category && cats.indexOf(p.category) < 0) cats.push(p.category);
    return { id: p.id, name: p.name, price: p.price, unit: p.unit, stock: p.sheetStock, image: p.image, desc: p.desc,
      category: p.category, sweetness: p.sweetness, closed: p.closed };
  });
  return { products: products, categories: cats };
}

function productRow_(sh, id) {
  if (sh.getLastRow() < 2) return 0;
  const ids = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]).trim() === String(id)) return i + 2;
  return 0;
}

/** เปิด/ปิดเมนู — state = ค่าใน PSTATE · เปิดเมนูที่ stock เป็น 0 จะตั้ง stock เป็น 100 ให้ */
function adminSetProductState(token, id, state) {
  requireAdmin_(token);
  if (Object.keys(PSTATE).map(k => PSTATE[k]).indexOf(state) < 0) throw new Error('สถานะเมนูไม่ถูกต้อง');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = ss_().getSheetByName(SH.PRODUCT);
    const row = sh ? productRow_(sh, id) : 0;
    if (!row) throw new Error('ไม่พบเมนูนี้');
    const open = state === PSTATE.OPEN;
    sh.getRange(row, statusCol_(sh, true)).setValue(open ? '' : state);
    if (open && num_(sh.getRange(row, 5).getValue()) <= 0) sh.getRange(row, 5).setValue(100);
    return { id: String(id), closed: open ? '' : state, stock: num_(sh.getRange(row, 5).getValue()) };
  } finally {
    lock.releaseLock();
  }
}

/** บันทึกรูปลง Google Drive ของเจ้าของร้าน และเปิดให้ทุกคนที่มีลิงก์ดูได้ (จำเป็นเพื่อให้ลูกค้าเห็นรูป) */
function saveImage_(img, name) {
  const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[img && img.mime];
  if (!ext || typeof img.base64 !== 'string') throw new Error('รองรับเฉพาะรูป JPG, PNG หรือ WebP');
  if (img.base64.length > 4000000) throw new Error('รูปใหญ่เกินไป (สูงสุดประมาณ 3 MB)');
  const blob = Utilities.newBlob(Utilities.base64Decode(img.base64), img.mime, name.replace(/[\\/:*?"<>|]/g, ' ').trim() + '.' + ext);
  const it = DriveApp.getFoldersByName(IMAGE_FOLDER);
  const file = (it.hasNext() ? it.next() : DriveApp.createFolder(IMAGE_FOLDER)).createFile(blob);
  try {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (e) {
    file.setTrashed(true);
    throw new Error('บัญชี Google นี้ไม่อนุญาตให้แชร์รูปแบบสาธารณะ — ใช้ช่อง "ลิงก์รูป" แทน');
  }
  return { file: file, url: 'https://lh3.googleusercontent.com/d/' + file.getId() };
}

/**
 * เพิ่มเมนูใหม่ (ไม่มี d.id) หรือแก้เมนูเดิม
 * d = { id?, name, price, category, unit, desc, sweetness: ['0','50'], imageUrl, image?: { mime, base64 } }
 * แก้เมนูเดิม: เขียนเฉพาะช่องที่เปลี่ยน · ถ้าเปลี่ยนชื่อ/คำอธิบาย จะแปล EN/JA ให้ใหม่
 */
function adminSaveProduct(token, d) {
  requireAdmin_(token);
  d = d || {};
  const f = { name: clean_(d.name, 100), price: r2_(Number(d.price)), category: clean_(d.category, 60), unit: clean_(d.unit, 60),
    desc: clean_(d.desc, 300), image: String(d.imageUrl || '').trim() };
  if (!f.name) throw new Error('กรุณาใส่ชื่อเมนู');
  if (!(f.price > 0 && f.price <= 100000)) throw new Error('ราคาไม่ถูกต้อง');
  if (!f.category) throw new Error('กรุณาเลือกหมวดหมู่');
  const levels = (Array.isArray(d.sweetness) ? d.sweetness : []).map(x => String(x).replace('%', '').trim()).filter(x => x !== '');
  if (levels.some(x => !/^\d{1,3}$/.test(x))) throw new Error('ระดับความหวานต้องเป็นตัวเลข');
  f.sweet = levels.filter((x, i) => levels.indexOf(x) === i).sort((a, b) => a - b).join(', ');
  const isNew = !d.id;
  const cur = isNew ? null : loadProducts_().filter(p => p.id === String(d.id))[0];
  if (!isNew && !cur) throw new Error('ไม่พบเมนูนี้');
  if (f.image && !/^https:\/\/\S+$/i.test(f.image) && !(cur && f.image === cur.image)) throw new Error('ลิงก์รูปต้องขึ้นต้นด้วย https://');

  // แปลและอัปโหลดก่อนเข้า lock (ช้า) จะได้ไม่ขวางการสั่งซื้อ
  const tr = (text, was) => was === text ? null : ['en', 'ja'].map(l => translateCached_(text, l));
  const nameTr = tr(f.name, cur && clean_(cur.name, 100)), descTr = tr(skipDesc_(f.desc) ? '' : f.desc, cur && clean_(cur.desc, 300));
  const newCat = loadCategories_().every(c => c.name !== f.category);
  const catTr = newCat ? ['en', 'ja'].map(l => translateCached_(f.category, l)) : null;
  ensureI18nHeaders_();
  const up = d.image ? saveImage_(d.image, f.name) : null;
  if (up) f.image = up.url;

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const sh = ss_().getSheetByName(SH.PRODUCT);
    if (!sh) throw new Error('ไม่พบชีต ' + SH.PRODUCT);
    const sweetCell = f.sweet ? "'" + f.sweet : '';   // กันชีตอ่าน "25, 50" เป็นตัวเลข
    let id = String(d.id || ''), row;
    if (isNew) {
      const props = PropertiesService.getScriptProperties();
      const ids = sh.getLastRow() < 2 ? [] : sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
      const next = ids.reduce((m, r) => Math.max(m, num_(r[0])), num_(props.getProperty('productSeq'))) + 1;
      props.setProperty('productSeq', String(next));   // ไม่ใช้รหัสซ้ำ เพราะออเดอร์เก่าอ้างถึงรหัสนี้
      id = String(next);
      let last = ids.length;                            // ต่อท้ายเมนูสุดท้าย (ข้ามแถวว่างที่มีแค่รูปแบบ/สูตร)
      while (last > 0 && String(ids[last - 1][0]).trim() === '') last--;
      row = last + 2;
      if (row > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 1);
      sh.getRange(row, 1, 1, 13).setValues([[next, safe_(f.name), f.price, safe_(f.unit), 100, f.image, safe_(f.desc), safe_(f.category), sweetCell,
        safe_(nameTr[0]), safe_(nameTr[1]), safe_((descTr || ['', ''])[0]), safe_((descTr || ['', ''])[1])]]);
    } else {
      row = productRow_(sh, id);
      if (!row) throw new Error('ไม่พบเมนูนี้');
      const put = (col, changed, v) => { if (changed) sh.getRange(row, col).setValue(v); };
      put(2, f.name !== clean_(cur.name, 100), safe_(f.name));
      put(3, f.price !== cur.price, f.price);
      put(4, f.unit !== clean_(cur.unit, 60), safe_(f.unit));
      put(6, f.image !== cur.image, f.image);
      put(7, f.desc !== clean_(cur.desc, 300), safe_(f.desc));
      put(8, f.category !== clean_(cur.category, 60), safe_(f.category));
      put(9, f.sweet !== cur.sweetness.slice().sort((a, b) => a - b).join(', '), sweetCell);
      if (nameTr) sh.getRange(row, 10, 1, 2).setValues([nameTr.map(safe_)]);
      if (descTr && f.desc !== clean_(cur.desc, 300)) sh.getRange(row, 12, 1, 2).setValues([descTr.map(safe_)]);
    }
    if (newCat) {
      const cs = ss_().getSheetByName(SH.CATEGORY);
      if (cs) {
        const n = cs.getLastRow() < 2 ? 0 : cs.getRange(2, 1, cs.getLastRow() - 1, 1).getValues().reduce((m, r) => Math.max(m, num_(r[0])), 0);
        cs.appendRow([n + 1, safe_(f.category), safe_(catTr[0]), safe_(catTr[1])]);
      }
    }
    SpreadsheetApp.flush();
    return { id: id, isNew: isNew, image: f.image, translated: !nameTr || !!(nameTr[0] && nameTr[1]) };
  } catch (e) {
    if (up) { try { up.file.setTrashed(true); } catch (x) { /* ไม่เป็นไร */ } }
    throw e;
  } finally {
    lock.releaseLock();
  }
}

/** สถานะคำแปล: จำนวนเมนู/หมวดหมู่ที่ยังไม่มีคำแปล EN หรือ JA */
function adminTranslationStatus(token) {
  requireAdmin_(token);
  return countMissingTranslations_();
}

/** รายงานเป็น HTML (ใช้สั่งพิมพ์ / บันทึกเป็น PDF จากเบราว์เซอร์) */
function adminReportHtml(token, from, to) {
  requireAdmin_(token);
  const range = checkRange_(from, to);
  const orders = markClosed_(readOrders_(range.from, range.to));
  return buildReportHtml_(orders, summarize_(orders), readSettings_(), range.from, range.to, true);
}

/** รายงานเป็นไฟล์ PDF (base64) */
function adminExportPdf(token, from, to) {
  requireAdmin_(token);
  const range = checkRange_(from, to);
  const orders = markClosed_(readOrders_(range.from, range.to));
  const html = buildReportHtml_(orders, summarize_(orders), readSettings_(), range.from, range.to, false);
  const name = 'order-report_' + range.from + (range.to !== range.from ? '_to_' + range.to : '') + '.pdf';
  const pdf = Utilities.newBlob(html, 'text/html', 'report.html').getAs('application/pdf');
  return { filename: name, base64: Utilities.base64Encode(pdf.getBytes()) };
}

/*💥  ▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱  ฟังก์ชันภายใน  ▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱ 💥*/

function ss_() { return SpreadsheetApp.getActive(); }
function tz_() { return ss_().getSpreadsheetTimeZone() || 'Asia/Bangkok'; }
function fmt_(d, pattern) { return Utilities.formatDate(d, tz_(), pattern); }
function num_(v) { const n = parseFloat(String(v).replace(/,/g, '')); return isFinite(n) ? n : 0; }
function r2_(n) { return Math.round(n * 100) / 100; }

function clean_(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}
/** กันข้อความที่ขึ้นต้นด้วย = + - @ ถูกชีตตีความเป็นสูตร */
function safe_(s) { return /^[=+\-@]/.test(s) ? "'" + s : s; }

function readSettings_() {
  const sh = ss_().getSheetByName(SH.SETTING);
  const vals = sh ? sh.getDataRange().getDisplayValues() : [];
  const v = row => (vals[row - 1] && vals[row - 1][1] != null) ? String(vals[row - 1][1]).trim() : '';
  const budget = num_(v(S_ROW.budget));
  const open = v(S_ROW.shopOpen).toLowerCase();
  return {
    shopName: v(S_ROW.shopName) || 'ร้านค้าออนไลน์',
    phone: v(S_ROW.phone),
    notice: v(S_ROW.notice),
    bannerTitle: v(S_ROW.bannerTitle),
    logo: imageUrl_(v(S_ROW.logo)),
    budget: budget > 0 ? budget : 0,
    adminPin: v(S_ROW.adminPin) || DEFAULT_ADMIN_PASSWORD,
    shopOpen: !(open === 'ปิด' || open === 'false' || open === '0' || open === 'close'),
    showOverview: !/^(ปิด|false|0|close)$/i.test(v(S_ROW.overview))
  };
}

/** แทน {งบ} / {budget} ด้วยจำนวนงบ เช่น "งบกลางคนละ {งบ} บาท" → "งบกลางคนละ 60 บาท" */
function fillBudget_(text, budget) {
  return String(text || '').replace(/\{\s*(งบ|budget)\s*\}/gi, money_(budget));
}

function publicSettings_() {
  const s = readSettings_();
  delete s.adminPin;
  // ข้อความแบนเนอร์: {งบ} → จำนวนงบปัจจุบัน แล้วแปล EN/JA อัตโนมัติ (ค่าดิบส่งไปด้วยให้หน้าแอดมินแก้ต่อ)
  s.noticeRaw = s.notice;
  s.bannerTitleRaw = s.bannerTitle;
  s.notice = fillBudget_(s.notice, s.budget);
  s.bannerTitle = fillBudget_(s.bannerTitle, s.budget);
  s.noticeI18n = { en: translateCached_(s.notice, 'en'), ja: translateCached_(s.notice, 'ja') };
  s.titleI18n = { en: translateCached_(s.bannerTitle, 'en'), ja: translateCached_(s.bannerTitle, 'ja') };
  return s;
}

function requireAdmin_(token) {
  if (!token || !CacheService.getScriptCache().get('adm_' + token)) throw new Error('SESSION_EXPIRED');
}

// คอลัมน์ชีต "หมวดหมู่สินค้า": A id | B ชื่อ (ไทย) | C ชื่อ (EN) | D ชื่อ (JA)
function loadCategories_() {
  const sh = ss_().getSheetByName(SH.CATEGORY);
  if (!sh || sh.getLastRow() < 2) return [];
  return readRows_(sh, 4)
    .map(r => ({ name: String(r[1]).trim(), en: String(r[2] || '').trim(), ja: String(r[3] || '').trim() }))
    .filter(c => c.name && c.name !== 'แสดงสินค้าทั้งหมด');
}

// คอลัมน์ชีต "รายการสินค้า": A id | B ชื่อ | C ราคา | D หน่วย | E stock | F รูป | G คำอธิบาย | H หมวดหมู่ | I ระดับความหวาน
//                            J ชื่อ (EN) | K ชื่อ (JA) | L คำอธิบาย (EN) | M คำอธิบาย (JA)   ← ว่างได้ จะแสดงภาษาไทยแทน
function loadProducts_() {
  const sh = ss_().getSheetByName(SH.PRODUCT);
  if (!sh || sh.getLastRow() < 2) return [];
  const sc = statusCol_(sh, false);
  const closed = r => { const v = sc ? String(r[sc - 1] || '').trim() : ''; return /^(เปิด|เปิดขาย|open)?$/i.test(v) ? '' : v; };
  return readRows_(sh, Math.max(13, sc))
    .filter(r => String(r[0]).trim() !== '' && String(r[1]).trim() !== '')
    .map(r => ({
      closed: closed(r), sheetStock: num_(r[4]),
      id: String(r[0]).trim(),
      name: String(r[1]).trim(),
      price: num_(r[2]),
      unit: String(r[3] || '').trim(),
      stock: closed(r) ? 0 : num_(r[4]),   // เมนูที่ปิด = สั่งไม่ได้ เหมือนของหมด
      image: imageUrl_(String(r[5] || '').trim()),
      desc: String(r[6] || '').trim(),
      category: String(r[7] || '').trim(),
      sweetness: String(r[8] == null ? '' : r[8]).split(',')
        .map(x => x.replace('%', '').trim()).filter(x => x !== ''),
      i18n: {
        en: { name: String(r[9] || '').trim(), desc: String(r[11] || '').trim() },
        ja: { name: String(r[10] || '').trim(), desc: String(r[12] || '').trim() }
      }
    }));
}

/** เหตุผลที่สั่งเมนูนี้ไม่ได้ ('' = สั่งได้) */
function closedReason_(p) { return p.closed || (p.sheetStock <= 0 ? PSTATE.SOLD : ''); }

/** ติดเครื่องหมายออเดอร์ "รอทำ" ที่มีเมนูปิดแล้ว: it.closed = เหตุผล, o.needsChange = true */
function markClosed_(orders) {
  if (!orders.some(o => o.status === STATUS.NEW)) return orders;
  const why = {};
  loadProducts_().forEach(p => { const r = closedReason_(p); if (r) why[p.id] = r; });
  orders.forEach(o => {
    if (o.status !== STATUS.NEW) return;
    o.items.forEach(it => { if (why[it.id]) { it.closed = why[it.id]; o.needsChange = true; } });
  });
  return orders;
}

function daysAgo_(n) { return fmt_(new Date(Date.now() - n * 86400000), 'yyyy-MM-dd'); }

/** เลขคอลัมน์ "สถานะเมนู" (หาจากหัวตาราง ไม่ทับคอลัมน์ที่มีอยู่แล้ว) · create = สร้างถ้ายังไม่มี · คืน 0 ถ้าไม่มี */
function statusCol_(sh, create) {
  const head = sh.getRange(1, 1, 1, sh.getMaxColumns()).getValues()[0].map(x => String(x).trim());
  const at = head.indexOf(PSTATE_HEADER);
  if (at >= 0) return at + 1;
  if (!create) return 0;
  const col = Math.max(13, sh.getLastColumn()) + 1;
  if (sh.getMaxColumns() < col) sh.insertColumnsAfter(sh.getMaxColumns(), col - sh.getMaxColumns());
  sh.getRange(1, col).setValue(PSTATE_HEADER).setFontWeight('bold');
  return col;
}

/** อ่านแถวข้อมูล (ตั้งแต่แถว 2) n คอลัมน์ — ถ้าชีตมีคอลัมน์น้อยกว่าจะเติมช่องว่างให้ */
function readRows_(sh, n) {
  const cols = Math.min(n, sh.getMaxColumns());
  return sh.getRange(2, 1, sh.getLastRow() - 1, cols).getValues()
    .map(r => { while (r.length < n) r.push(''); return r; });
}

/*💥  ▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱  หลายภาษา  ▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱ 💥*/

const MSG = {
  CLOSED:    { th: 'ขณะนี้ร้านปิดรับออเดอร์ชั่วคราว', en: 'The shop is not taking orders right now.', ja: 'ただいま注文の受付を停止しています。' },
  NAME:      { th: 'กรุณาใส่ชื่อผู้สั่ง', en: 'Please enter your name.', ja: 'お名前を入力してください。' },
  EMPTY:     { th: 'ยังไม่มีสินค้าในตะกร้า', en: 'Your cart is empty.', ja: 'カートが空です。' },
  TOO_MANY:  { th: 'รายการในตะกร้ามากเกินไป', en: 'Too many items in the cart.', ja: 'カートの商品が多すぎます。' },
  SOLD_OUT_NEW: { th: 'เมนูที่เลือกหมดพอดี กรุณาเลือกเมนูอื่น', en: 'That item has just sold out. Please choose another.', ja: '選択したメニューは売り切れました。別のメニューをお選びください。' },
  SOLD_OUT:  { th: 'มีเมนูที่หมดแล้วในตะกร้า กรุณาลบออกแล้วสั่งใหม่', en: 'An item in your cart is sold out. Please remove it and try again.', ja: 'カート内に売り切れの商品があります。削除してから再度ご注文ください。' },
  QTY:       { th: 'จำนวนของ "{0}" ไม่ถูกต้อง', en: 'Invalid quantity for "{0}".', ja: '「{0}」の数量が正しくありません。' },
  SWEET:     { th: 'กรุณาเลือกระดับความหวานของ "{0}"', en: 'Please choose a sweetness level for "{0}".', ja: '「{0}」の甘さを選んでください。' },
  STOCK:     { th: '"{0}" เหลือเพียง {1}', en: 'Only {1} left of "{0}".', ja: '「{0}」は残り{1}点です。' },
  BAD_ID:    { th: 'รหัสออเดอร์ไม่ถูกต้อง', en: 'Invalid order number.', ja: '注文番号が正しくありません。' },
  NOT_FOUND: { th: 'ไม่พบออเดอร์นี้', en: 'Order not found.', ja: '注文が見つかりません。' },
  NOT_PENDING: { th: 'ออเดอร์นี้ทำเสร็จหรือถูกยกเลิกไปแล้ว จึงยกเลิกไม่ได้', en: 'This order is already completed or cancelled, so it can no longer be cancelled.', ja: 'この注文はすでに完成またはキャンセル済みのため、キャンセルできません。' },
  REOPENED:  { th: 'เมนูในออเดอร์นี้กลับมาขายแล้วหรือถูกเปลี่ยนไปแล้ว ไม่ต้องเปลี่ยนเมนู', en: 'This item is available again or was already changed, so no change is needed.', ja: 'このメニューは再び提供中か、すでに変更済みです。変更は不要です。' },
  PAID_CHG:  { th: 'ออเดอร์นี้จ่ายส่วนต่างแล้ว กรุณาติดต่อพนักงานเพื่อเปลี่ยนเมนู', en: 'You have already paid for this order. Please ask the staff to change it.', ja: 'この注文は支払い済みです。変更はスタッフにお申し付けください。' },
  PAID:      { th: 'ออเดอร์นี้จ่ายส่วนต่างแล้ว กรุณาติดต่อพนักงานเพื่อยกเลิก', en: 'You have already paid for this order. Please ask the staff to cancel it.', ja: 'この注文は支払い済みです。キャンセルはスタッフにお申し付けください。' }
};

/** โยน error ตามภาษาของลูกค้า รูปแบบ "CODE|ข้อความ" (หน้าเว็บตัด CODE ออกก่อนแสดง) */
function fail_(lang, code, a, b, c) {
  const m = (MSG[code] && (MSG[code][lang] || MSG[code].th)) || code;
  throw new Error(code + '|' + m.replace('{0}', a).replace('{1}', b).replace('{2}', c));
}

/** หมายเหตุร้านสำหรับลูกค้า: ภาษาไทยตามที่พิมพ์ / ภาษาอื่นแปลอัตโนมัติ (ต่อท้ายต้นฉบับไว้ด้วย) */
function staffNoteFor_(v, lang) {
  const th = String(v || '').trim();
  if (!th || lang === 'th') return th;
  const tr = translateCached_(th, lang);
  return tr && tr !== th ? tr + ' (' + th + ')' : th;
}

function pname_(p, lang) {
  return (p.i18n && p.i18n[lang] && p.i18n[lang].name) || p.name;
}

function translate_(text, to) {
  text = String(text || '').trim();
  if (!text) return '';
  try { return LanguageApp.translate(text, 'th', to); } catch (e) { return ''; }
}

/** แปลข้อความประกาศ (เก็บแคช 6 ชม. ไม่ต้องแปลซ้ำทุกครั้งที่เปิดหน้าเว็บ) */
function translateCached_(text, to) {
  text = String(text || '').trim();
  if (!text) return '';
  const cache = CacheService.getScriptCache();
  const key = 'tr_' + to + '_' + text.slice(0, 200);
  const hit = cache.get(key);
  if (hit != null) return hit;
  const v = translate_(text, to);
  if (v) cache.put(key, v, 21600);   // ไม่แคชค่าว่าง (เช่น ตอนโควต้าหมด) จะได้ลองใหม่รอบหน้า
  return v;
}

function ensureI18nHeaders_() {
  const ps = ss_().getSheetByName(SH.PRODUCT);
  if (ps) {
    if (ps.getMaxColumns() < 13) ps.insertColumnsAfter(ps.getMaxColumns(), 13 - ps.getMaxColumns());
    const h = ps.getRange(1, 10, 1, 4).getValues()[0];
    const labels = ['ชื่อ (EN)', 'ชื่อ (JA)', 'คำอธิบาย (EN)', 'คำอธิบาย (JA)'];
    ps.getRange(1, 10, 1, 4).setValues([h.map((x, i) => x || labels[i])]);
  }
  const cs = ss_().getSheetByName(SH.CATEGORY);
  if (cs) {
    if (cs.getMaxColumns() < 4) cs.insertColumnsAfter(cs.getMaxColumns(), 4 - cs.getMaxColumns());
    const h = cs.getRange(1, 3, 1, 2).getValues()[0];
    cs.getRange(1, 3, 1, 2).setValues([[h[0] || 'ชื่อ (EN)', h[1] || 'ชื่อ (JA)']]);
  }
}

const TR_CHUNK_LINES = 40;      // แปลทีละหลายบรรทัดในการเรียกครั้งเดียว (ประหยัดโควต้า LanguageApp)
const TR_CHUNK_CHARS = 4000;

/** ข้อความที่ไม่ต้องแปล (คำอธิบายระดับความหวาน — หน้าเว็บมีปุ่มเลือกให้แล้ว) */
function skipDesc_(desc) { return /ความหวาน/.test(String(desc)); }

/**
 * แปลข้อความหลายรายการเป็นภาษา `to` — เก็บผลลงใน out[text]
 * รวมหลายบรรทัดเป็นคำขอเดียว ถ้าจำนวนบรรทัดที่ได้กลับมาไม่ตรงจะแปลทีละรายการแทน
 * ถ้า LanguageApp error (เช่น โควต้าหมด) จะ throw ออกไป แต่ผลที่แปลได้แล้วยังอยู่ใน out
 */
function translateBatch_(texts, to, out) {
  const cache = CacheService.getScriptCache();
  const todo = [];
  texts.forEach(t => {
    const hit = cache.get('tr_' + to + '_' + t.slice(0, 200));
    if (hit) out[t] = hit; else todo.push(t);
  });
  const save = (t, v) => {
    v = String(v || '').trim();
    if (!v) return;
    out[t] = v;
    cache.put('tr_' + to + '_' + t.slice(0, 200), v, 21600);
  };
  let chunk = [], len = 0;
  const flush = () => {
    if (!chunk.length) return;
    const res = String(LanguageApp.translate(chunk.join('\n'), 'th', to)).split('\n');
    if (res.length === chunk.length) chunk.forEach((t, i) => save(t, res[i]));
    else chunk.forEach(t => save(t, LanguageApp.translate(t, 'th', to)));
    chunk = []; len = 0;
  };
  todo.forEach(t => {
    if (chunk.length >= TR_CHUNK_LINES || len + t.length > TR_CHUNK_CHARS) flush();
    chunk.push(t); len += t.length + 1;
  });
  flush();
}

/**
 * เติมคำแปล EN / JA ในช่องที่ยังว่าง (ช่องที่มีคำแปลอยู่แล้วจะไม่ถูกแก้)
 * คืน { filled: จำนวนช่องที่เติม, missing: ช่องที่ยังว่าง, error: ข้อความ error ถ้ามี }
 */
function translateMenu_() {
  ensureI18nHeaders_();
  const ps = ss_().getSheetByName(SH.PRODUCT);
  const cs = ss_().getSheetByName(SH.CATEGORY);
  const prows = ps && ps.getLastRow() >= 2 ? readRows_(ps, 13) : [];
  const crows = cs && cs.getLastRow() >= 2 ? readRows_(cs, 4) : [];

  // [แถว, คอลัมน์ต้นฉบับ, คอลัมน์ปลายทาง, ภาษา] ของทุกช่องที่ต้องการคำแปล
  const pJobs = [[1, 9, 'en'], [1, 10, 'ja'], [6, 11, 'en'], [6, 12, 'ja']];
  const cJobs = [[1, 2, 'en'], [1, 3, 'ja']];
  const src = (rows, r, from) => {
    const v = String(rows[r][from] || '').trim();
    if (!v || v === 'แสดงสินค้าทั้งหมด') return '';
    return from === 6 && skipDesc_(v) ? '' : v;
  };
  const need = { en: [], ja: [] };
  const want = (rows, jobs) => rows.forEach((row, r) => jobs.forEach(j => {
    const t = src(rows, r, j[0]);
    if (t && !String(row[j[1]] || '').trim() && need[j[2]].indexOf(t) < 0) need[j[2]].push(t);
  }));
  want(crows, cJobs);   // หมวดหมู่ก่อน (น้อยแต่เห็นชัด)
  want(prows, pJobs);

  const tr = { en: {}, ja: {} };
  let error = '';
  try {
    translateBatch_(need.en, 'en', tr.en);
    translateBatch_(need.ja, 'ja', tr.ja);
  } catch (e) {
    error = String((e && e.message) || e);
  }

  let filled = 0, missing = 0;
  const apply = (rows, jobs) => rows.map((row, r) => jobs.map(j => {
    const cur = String(row[j[1]] || '').trim(), t = src(rows, r, j[0]);
    if (cur || !t) return row[j[1]];
    if (tr[j[2]][t]) { filled++; return tr[j[2]][t]; }
    missing++;
    return '';
  }));
  if (crows.length) cs.getRange(2, 3, crows.length, 2).setValues(apply(crows, cJobs));
  if (prows.length) ps.getRange(2, 10, prows.length, 4).setValues(apply(prows, pJobs));
  return { filled: filled, missing: missing, error: error };
}

/** นับช่องคำแปลที่ยังว่าง (แสดงในหน้าแอดมิน) */
function countMissingTranslations_() {
  const ps = ss_().getSheetByName(SH.PRODUCT), cs = ss_().getSheetByName(SH.CATEGORY);
  let names = 0, cats = 0;
  if (ps && ps.getLastRow() >= 2) readRows_(ps, 13).forEach(r => {
    if (String(r[1]).trim() && (!String(r[9]).trim() || !String(r[10]).trim())) names++;
  });
  if (cs && cs.getLastRow() >= 2) readRows_(cs, 4).forEach(r => {
    const n = String(r[1]).trim();
    if (n && n !== 'แสดงสินค้าทั้งหมด' && (!String(r[2]).trim() || !String(r[3]).trim())) cats++;
  });
  return { products: names, categories: cats };
}

function translateResultText_(r) {
  return 'เติมคำแปล ' + r.filled + ' ช่อง' +
    (r.missing ? '\nยังว่างอีก ' + r.missing + ' ช่อง' : '\nครบทุกช่องแล้ว ✅') +
    (r.error ? '\n\n⚠️ Google Translate แจ้งว่า: ' + r.error + '\n(ถ้าเป็นเรื่องโควต้า ให้รออีกสักพัก/พรุ่งนี้แล้วกดแปลอีกครั้ง หรือพิมพ์คำแปลเองในชีต)' : '');
}

/** เรียกจากเมนู "🛠 ร้านค้า" ในชีต */
function translateMenu() {
  const r = translateMenu_();
  const msg = translateResultText_(r) + '\n\nตรวจ/แก้คำแปลได้ที่คอลัมน์ J-M ของชีต "รายการสินค้า" และคอลัมน์ C-D ของชีต "หมวดหมู่สินค้า"';
  try { SpreadsheetApp.getUi().alert(msg); } catch (err) { console.log(msg); }
  return r;
}

/** แปลงลิงก์รูปจาก Google Drive ให้แสดงบนเว็บได้ */
function imageUrl_(url) {
  const m = String(url || '').match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/);
  return m ? 'https://lh3.googleusercontent.com/d/' + m[1] : url;
}

/**
 * งบบริษัท: คนละ 1 แก้วต่อวัน ไม่เกิน budget บาท — ใช้กับแก้วที่ได้ประโยชน์มากที่สุดในออเดอร์
 * แก้วอื่น ๆ (และออเดอร์ถัดไปของคนเดิมในวันเดียวกัน) จ่ายเต็มราคา · budget = 0 → ผู้สั่งจ่ายเต็มทุกแก้ว
 * ต้องตรงกับ applyBudget() ใน js.html
 */
function applyBudget_(items, budget, available) {
  let best = -1, cover = 0;
  if (budget > 0 && available) {
    items.forEach((it, i) => { const c = Math.min(it.price, budget); if (c > cover) { cover = c; best = i; } });
  }
  items.forEach((it, i) => {
    it.subtotal = r2_(it.price * it.qty);
    it.company = i === best ? r2_(cover) : 0;
    it.extra = r2_(it.subtotal - it.company);
  });
  return items;
}

/** ชื่อสำหรับเทียบว่าเป็นคนเดียวกัน (ไม่สนตัวพิมพ์เล็ก/ใหญ่และช่องว่าง) */
function normName_(name) {
  return String(name || '').toLowerCase().replace(/[\s\u200b]+/g, '');
}

/** วันนี้คนนี้ (ชื่อเดียวกัน หรือเครื่องเดียวกัน) ใช้งบบริษัทไปแล้วหรือยัง — ไม่นับออเดอร์ที่ยกเลิก */
function budgetUsedToday_(sh, day, name, device, exceptId) {
  const last = sh.getLastRow();
  if (last < 2) return false;
  const start = Math.max(2, last - 1999);
  const rows = sh.getRange(start, 1, last - start + 1, ORDER_HEADERS.length).getValues();
  const nn = normName_(name);
  return rows.some(r => dayKey_(r[C.DAY - 1]) === day && String(r[C.ID - 1]) !== exceptId && r[C.STATUS - 1] !== STATUS.CANCEL && num_(r[C.COMPANY - 1]) > 0 &&
    ((nn && normName_(r[C.NAME - 1]) === nn) || (device && String(r[C.DEVICE - 1]) === device)));
}

function sumItems_(items) {
  return items.reduce((a, it) => ({
    qty: a.qty + it.qty, total: r2_(a.total + it.subtotal),
    company: r2_(a.company + it.company), extra: r2_(a.extra + it.extra)
  }), { qty: 0, total: 0, company: 0, extra: 0 });
}

function itemLine_(it) {
  return '• ' + it.name + (it.sweet !== '' ? ' (หวาน ' + it.sweet + '%)' : '') +
    ' × ' + it.qty + ' = ' + it.subtotal + (it.extra > 0 ? ' [ส่วนต่าง ' + it.extra + ']' : '');
}

function orderSheet_() {
  let sh = ss_().getSheetByName(SH.ORDER);
  if (!sh) { setupOrderSheetOnly_(); sh = ss_().getSheetByName(SH.ORDER); }
  return sh;
}

function setupOrderSheetOnly_() {
  const sh = ss_().insertSheet(SH.ORDER);
  sh.getRange(1, 1, 1, ORDER_HEADERS.length).setValues([ORDER_HEADERS]).setFontWeight('bold');
  sh.setFrozenRows(1);
  sh.getRange('B:B').setNumberFormat('@');
}

function dayKey_(v) {
  return v instanceof Date ? fmt_(v, 'yyyy-MM-dd') : String(v || '').trim();
}

function nextQueue_(sh, day) {
  const last = sh.getLastRow();
  const start = Math.max(2, last - 999);   // ดูแค่ 1000 แถวล่าสุดก็พอสำหรับคิวของวันนี้
  const vals = last < 2 ? [] : sh.getRange(start, C.DAY, last - start + 1, 2).getValues();
  let max = 0;
  vals.forEach(r => { if (dayKey_(r[0]) === day) max = Math.max(max, num_(r[1])); });
  // จำเลขคิวล่าสุดของวันไว้ด้วย — ถ้าแอดมินลบออเดอร์ที่ยกเลิก เลขคิว/รหัสออเดอร์จะไม่ถูกใช้ซ้ำ
  const props = PropertiesService.getScriptProperties();
  let saved = {};
  try { saved = JSON.parse(props.getProperty('lastQueue') || '{}'); } catch (e) { saved = {}; }
  if (saved.day === day) max = Math.max(max, num_(saved.q));
  props.setProperty('lastQueue', JSON.stringify({ day: day, q: max + 1 }));
  return max + 1;
}

function findOrderRow_(id) {
  const sh = orderSheet_();
  if (sh.getLastRow() < 2) return 0;
  const cell = sh.getRange(2, C.ID, sh.getLastRow() - 1, 1)
    .createTextFinder(String(id)).matchEntireCell(true).findNext();
  return cell ? cell.getRow() : 0;
}

function checkRange_(from, to) {
  const re = /^\d{4}-\d{2}-\d{2}$/;
  const today = fmt_(new Date(), 'yyyy-MM-dd');
  from = re.test(String(from)) ? String(from) : today;
  to = re.test(String(to)) ? String(to) : from;
  if (to < from) { const t = from; from = to; to = t; }
  return { from: from, to: to };
}

/** แถวออเดอร์ในช่วงวันที่ from..to — อ่านคอลัมน์วันที่ก่อน แล้วอ่านทุกคอลัมน์เฉพาะช่วงแถวที่ต้องใช้ (ชีตโตขึ้นเรื่อย ๆ จะได้ไม่ช้า) */
function rowsInRange_(from, to) {
  const sh = orderSheet_();
  const last = sh.getLastRow();
  if (last < 2) return [];
  const days = sh.getRange(2, C.DAY, last - 1, 1).getValues();
  let first = -1, end = -1;
  days.forEach((d, i) => { const k = dayKey_(d[0]); if (k >= from && k <= to) { if (first < 0) first = i; end = i; } });
  if (first < 0) return [];
  return sh.getRange(first + 2, 1, end - first + 1, ORDER_HEADERS.length).getValues()
    .filter(r => { const k = dayKey_(r[C.DAY - 1]); return k >= from && k <= to; });
}

/** วันจันทร์–อาทิตย์ของสัปดาห์นี้ (ตามเวลาของสเปรดชีต) */
function weekRange_() {
  const now = new Date();
  const dow = Number(fmt_(now, 'u'));            // 1 = จันทร์ … 7 = อาทิตย์
  const mon = new Date(now.getTime() - (dow - 1) * 86400000);
  const sun = new Date(mon.getTime() + 6 * 86400000);
  return { from: fmt_(mon, 'yyyy-MM-dd'), to: fmt_(sun, 'yyyy-MM-dd') };
}

function readOrders_(from, to) {
  const rows = rowsInRange_(from, to);
  const out = [];
  rows.forEach(r => {
    const day = dayKey_(r[C.DAY - 1]);
    if (day < from || day > to) return;
    let items = [];
    try { items = JSON.parse(r[C.ITEMS - 1] || '[]'); } catch (e) { items = []; }
    const ts = r[C.TS - 1];
    out.push({
      id: String(r[C.ID - 1]), day: day,
      time: ts instanceof Date ? fmt_(ts, 'HH:mm') : '',
      queue: num_(r[C.QUEUE - 1]), name: String(r[C.NAME - 1]), phone: String(r[C.PHONE - 1]),
      note: String(r[C.NOTE - 1]), items: items, qty: num_(r[C.QTY - 1]),
      total: num_(r[C.TOTAL - 1]), company: num_(r[C.COMPANY - 1]), extra: num_(r[C.EXTRA - 1]),
      status: String(r[C.STATUS - 1]) || STATUS.NEW, 
      pay: r[C.PAY - 1] === PAY.PAID ? PAY.PAID : num_(r[C.EXTRA - 1]) > 0 ? PAY.UNPAID : PAY.NONE,   // มีส่วนต่างแต่ช่องชำระว่าง/"-" = ยังไม่จ่าย
      lang: String(r[C.LANG - 1] || 'th'), staffNote: String(r[C.STAFF_NOTE - 1] || '')
    });
  });
  out.sort((a, b) => a.day === b.day ? a.queue - b.queue : (a.day < b.day ? -1 : 1));
  return out;
}

/** สรุปยอด (ไม่นับออเดอร์ที่ยกเลิก) */
function summarize_(orders) {
  const s = { orders: 0, cancelled: 0, pending: 0, qty: 0, total: 0, company: 0, extra: 0,
    extraPaid: 0, extraUnpaid: 0, menu: [], people: [] };
  const menu = {}, people = {};
  orders.forEach(o => {
    if (o.status === STATUS.CANCEL) { s.cancelled++; return; }
    s.orders++;
    if (o.status === STATUS.NEW) s.pending++;
    s.qty += o.qty; s.total = r2_(s.total + o.total);
    s.company = r2_(s.company + o.company); s.extra = r2_(s.extra + o.extra);
    if (o.extra > 0) {
      if (o.pay === PAY.PAID) s.extraPaid = r2_(s.extraPaid + o.extra);
      else s.extraUnpaid = r2_(s.extraUnpaid + o.extra);
    }
    o.items.forEach(it => {
      const k = it.name + '|' + it.sweet;
      if (!menu[k]) menu[k] = { name: it.name, sweet: it.sweet, qty: 0, total: 0 };
      menu[k].qty += it.qty; menu[k].total = r2_(menu[k].total + it.subtotal);
    });
    const pk = normName_(o.name);
    if (!people[pk]) people[pk] = { name: o.name, orders: 0, qty: 0, total: 0, extra: 0, unpaid: 0 };
    const p = people[pk];
    p.orders++; p.qty += o.qty; p.total = r2_(p.total + o.total); p.extra = r2_(p.extra + o.extra);
    if (o.extra > 0 && o.pay !== PAY.PAID) p.unpaid = r2_(p.unpaid + o.extra);
  });
  s.menu = Object.keys(menu).map(k => menu[k])
    .sort((a, b) => a.name === b.name ? Number(a.sweet || 0) - Number(b.sweet || 0) : a.name.localeCompare(b.name, 'th'));
  s.people = Object.keys(people).map(k => people[k])
    .sort((a, b) => b.extra - a.extra || a.name.localeCompare(b.name, 'th'));
  return s;
}

function esc_(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
function money_(n) {
  return Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}
function thaiDate_(ymd) {
  const m = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const p = ymd.split('-');
  return Number(p[2]) + ' ' + m[Number(p[1]) - 1] + ' ' + (Number(p[0]) + 543);
}

function buildReportHtml_(orders, sum, s, from, to, forPrint) {
  const multiDay = from !== to;
  const period = multiDay ? thaiDate_(from) + ' – ' + thaiDate_(to) : thaiDate_(from);
  const hasBudget = s.budget > 0;
  const sweetTxt = v => v !== '' && v != null ? v + '%' : '-';

  const orderRows = orders.map(o => {
    const cancel = o.status === STATUS.CANCEL;
    const items = o.items.map(it => (it.closed ? '<span class="cl">⚠ ' + esc_(it.closed) + '</span> ' : '') + esc_(it.name) + (it.sweet !== '' ? ' <span class="sw">หวาน ' + esc_(it.sweet) + '%</span>' : '') +
      ' × ' + it.qty).join('<br>');
    return '<tr class="' + (cancel ? 'cancel' : o.needsChange ? 'chg' : '') + '">' +
      '<td class="c">' + (multiDay ? esc_(o.day.slice(8) + '/' + o.day.slice(5, 7)) + '<br>' : '') + '#' + o.queue + '</td>' +
      '<td class="c">' + esc_(o.time) + '</td>' +
      '<td>' + esc_(o.name) + (o.note ? '<div class="note">' + esc_(o.note) + '</div>' : '') + '</td>' +
      '<td>' + items + '</td>' +
      '<td class="snote">' + (o.needsChange ? '<b>ต้องเปลี่ยนเมนูหรือยกเลิก</b>' + (o.staffNote ? '<br>' : '') : '') + (o.staffNote ? esc_(o.staffNote) : '') + '</td>' +
      '<td class="r">' + money_(o.total) + '</td>' +
      (hasBudget ? '<td class="r">' + money_(o.company) + '</td>' : '') +
      '<td class="r b">' + (o.extra > 0 ? money_(o.extra) : '-') + '</td>' +
      '<td class="c">' + (cancel ? 'ยกเลิก' : (o.extra > 0 ? esc_(o.pay) : '-')) + '</td></tr>';
  }).join('');

  const menuRows = sum.menu.map(m => '<tr><td>' + esc_(m.name) + '</td><td class="c">' + esc_(sweetTxt(m.sweet)) +
    '</td><td class="c b">' + m.qty + '</td><td class="r">' + money_(m.total) + '</td></tr>').join('');

  const people = sum.people.filter(p => p.extra > 0);
  const peopleRows = people.map(p => '<tr><td>' + esc_(p.name) + '</td><td class="c">' + p.qty +
    '</td><td class="r b">' + money_(p.extra) + '</td><td class="r">' + (p.unpaid > 0 ? money_(p.unpaid) : 'ครบแล้ว') + '</td></tr>').join('');

  const stat = (label, value) => '<td><div class="sl">' + label + '</div><div class="sv">' + value + '</div></td>';

  return '<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><title>' + esc_('สรุปออเดอร์ ' + period) + '</title>' +
    (forPrint ? '<link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;600;700&display=swap" rel="stylesheet">' : '') +
    '<style>' +
    '@page{size:A4;margin:12mm}' +
    'body{font-family:"Sarabun","Noto Sans Thai","Tahoma",sans-serif;color:#222;font-size:12px;margin:0;' +
    '-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    'h1{font-size:18px;margin:0}h2{font-size:14px;margin:18px 0 6px;color:#2f6b4f;border-bottom:2px solid #2f6b4f;padding-bottom:3px}' +
    '.head{width:100%;border-collapse:collapse}.head td{vertical-align:bottom;padding:0}.muted{color:#777}' +
    'table.t{width:100%;border-collapse:collapse;page-break-inside:auto}table.t tr{page-break-inside:avoid}' +
    'table.t th{background:#2f6b4f;color:#fff;font-weight:600;padding:5px 6px;text-align:left}' +
    'table.t td{border-bottom:1px solid #ddd;padding:5px 6px;vertical-align:top}' +
    'table.t tfoot td{border-top:2px solid #2f6b4f;font-weight:700;background:#f3f7f5}' +
    '.c,table.t th.c{text-align:center}.r,table.t th.r{text-align:right}.b{font-weight:700}.sw{color:#a0602a;font-size:11px}' +
    'tr.chg td{background:#fdecec}.cl{color:#c62828;font-weight:700;font-size:11px}.alert{margin:10px 0 0;padding:7px 10px;border:1px solid #e57373;border-radius:6px;background:#fdecec;color:#b71c1c;font-weight:700}' +
    '.note{color:#777;font-size:11px}.snote{color:#b45309;font-size:11px;max-width:160px}.cancel td{color:#aaa;text-decoration:line-through}' +
    '.stats{width:100%;border-collapse:separate;border-spacing:6px;margin:10px -6px 0}' +
    '.stats td{border:1px solid #d9e4de;border-radius:6px;padding:6px 8px;background:#f7faf8}' +
    '.sl{color:#666;font-size:11px}.sv{font-size:16px;font-weight:700}' +
    '.sign{width:100%;margin-top:36px}.sign td{text-align:center;width:50%;padding-top:30px}' +
    '</style></head><body>' +
    '<table class="head"><tr><td><h1>' + esc_(s.shopName) + ' · สรุปออเดอร์</h1>' +
    '<div>ประจำวันที่ <b>' + esc_(period) + '</b>' +
    (hasBudget ? ' · งบบริษัท <b>' + money_(s.budget) + ' บาท/คน/วัน</b> (1 แก้ว)' : '') + '</div></td>' +
    '<td class="r muted">พิมพ์เมื่อ ' + esc_(fmt_(new Date(), 'dd/MM/yyyy HH:mm')) + '</td></tr></table>' +
    '<table class="stats"><tr>' +
    stat('ออเดอร์', sum.orders + (sum.cancelled ? ' <span class="muted" style="font-size:11px">(ยกเลิก ' + sum.cancelled + ')</span>' : '')) +
    stat('จำนวนแก้ว/ชิ้น', sum.qty) + stat('ยอดรวม (บาท)', money_(sum.total)) +
    (hasBudget ? stat('บริษัทจ่าย (บาท)', money_(sum.company)) : '') +
    stat(hasBudget ? 'ส่วนต่างผู้สั่งจ่าย' : 'ผู้สั่งจ่าย', money_(sum.extra)) +
    stat('ยังไม่ได้รับ', money_(sum.extraUnpaid)) + '</tr></table>' +

    (orders.some(o => o.needsChange) ? '<div class="alert">⚠ มี ' + orders.filter(o => o.needsChange).length + ' ออเดอร์ที่เมนูปิดแล้ว ต้องเปลี่ยนเมนูหรือยกเลิก: ' +
      orders.filter(o => o.needsChange).map(o => (multiDay ? esc_(o.day.slice(8) + '/' + o.day.slice(5, 7)) + ' ' : '') + '#' + o.queue + ' ' + esc_(o.name)).join(', ') + '</div>' : '') +
    '<h2>รายการออเดอร์</h2><table class="t"><thead><tr><th class="c">คิว</th><th class="c">เวลา</th><th>ผู้สั่ง</th>' +
    '<th>เมนู / ความหวาน / จำนวน</th><th>หมายเหตุร้าน</th><th class="r">ยอดรวม</th>' + (hasBudget ? '<th class="r">บริษัทจ่าย</th>' : '') +
    '<th class="r">ส่วนต่าง</th><th class="c">ชำระ</th></tr></thead><tbody>' +
    (orderRows || '<tr><td colspan="9" class="c muted">ไม่มีออเดอร์</td></tr>') + '</tbody>' +
    '<tfoot><tr><td colspan="5" class="r">รวม (ไม่นับที่ยกเลิก)</td><td class="r">' + money_(sum.total) + '</td>' +
    (hasBudget ? '<td class="r">' + money_(sum.company) + '</td>' : '') + '<td class="r">' + money_(sum.extra) + '</td><td></td></tr></tfoot></table>' +

    '<h2>สรุปเมนูตามระดับความหวาน</h2><table class="t"><thead><tr><th>เมนู</th><th class="c">ความหวาน</th>' +
    '<th class="c">จำนวน</th><th class="r">ยอดเงิน</th></tr></thead><tbody>' +
    (menuRows || '<tr><td colspan="4" class="c muted">-</td></tr>') + '</tbody>' +
    '<tfoot><tr><td colspan="2" class="r">รวม</td><td class="c">' + sum.qty + '</td><td class="r">' + money_(sum.total) + '</td></tr></tfoot></table>' +

    '<h2>' + (hasBudget ? 'ส่วนต่างที่ต้องชำระรายบุคคล' : 'ยอดที่ต้องชำระรายบุคคล') + '</h2><table class="t"><thead><tr><th>ชื่อ</th>' +
    '<th class="c">จำนวน</th><th class="r">ส่วนต่าง (บาท)</th><th class="r">ค้างชำระ</th></tr></thead><tbody>' +
    (peopleRows || '<tr><td colspan="4" class="c muted">ไม่มีผู้ที่ต้องจ่ายส่วนต่าง</td></tr>') + '</tbody>' +
    '<tfoot><tr><td colspan="2" class="r">รวม</td><td class="r">' + money_(sum.extra) + '</td><td class="r">' + money_(sum.extraUnpaid) + '</td></tr></tfoot></table>' +

    '<table class="sign"><tr><td>ลงชื่อ ..................................................<br>ผู้จัดทำ</td>' +
    '<td>ลงชื่อ ..................................................<br>ผู้ตรวจสอบ</td></tr></table>' +
    (forPrint ? '<script>window.onload=function(){setTimeout(function(){window.print()},400)}<\/script>' : '') +
    '</body></html>';
}
