// 🧿〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰 ระบบร้านค้าออนไลน์ อัปเดตใหม่ล่าสุด 10 ก.พ. 2567 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰🧿
/*💥  ▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱ 💥*/
let ss = SpreadsheetApp.getActive()
let jo = {};
let result

// 🧿〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰 ตั้งค่าระบบ 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰🧿
let setting = ss.getSheetByName("setting").getDataRange().getDisplayValues().map(r => r[1])
let token = setting[0]

function doGet() {
  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename)
    .getContent();
}
/*💥  ▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱▰▱ 💥*/

// 🧿〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰 บันทึกข้อมูลการสั่งซื้อสินค้าลงในชีต บันทึกการสั่งซื้อ 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰🧿
function saveData(fullName, address, phone, order, total) {
  let ws = ss.getSheetByName("บันทึกการสั่งซื้อ");
  ws.appendRow([new Date(), fullName, address, "'"+phone, order, total]);

  let message = '\n🔔รายการสั่งซื้อสินค้า\n' + '\n 🙋‍♂️ชื่อ สกุล : ' + fullName + '\n 📫ที่อยู่ : ' + address + '\n 📞เบอร์โทร : ' + phone + '\n\n 📝รายการ : ' + order + '\n 💰รวมเป็นเงิน : ' + total
  NotifyApp.sendNotify(token, message)
  return "บันทึกการสั่งซื้อเรียบร้อยแล้ว";
}

// 🧿〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰 โหลดข้อมูลหมวดหมู่จากชีต หมวดหมู่สินค้า 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰🧿
function categoryLoad() {
  let result = {};
  let sheet = ss.getSheetByName("หมวดหมู่สินค้า");
  let dataArray = [];
  let rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).getValues();

  for (let i = 0, l = rows.length; i < l; i++) {
    let dataRow = rows[i];
    let record = {};
    record['id'] = dataRow[0];
    record['categoria'] = dataRow[1];
    dataArray.push(record);
  }

  jo.user = dataArray;
  result = JSON.stringify(jo);
  return result;
}

// 🧿〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰 โหลดข้อมูลสินค้าจากชีต รายการสินค้า 〰〰〰〰〰〰〰〰〰〰〰〰〰〰〰🧿
function productLoad() {
  let result = {};
  let sheet = ss.getSheetByName("รายการสินค้า");
  let dataArray = [];
  let rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).getValues();

  for (let i = 0, l = rows.length; i < l; i++) {
    let dataRow = rows[i];
    let record = {};
    record['id'] = dataRow[0];
    record['producto'] = dataRow[1];
    record['precio'] = dataRow[2];
    record['medida'] = dataRow[3];
    record['stock'] = dataRow[4];
    record['imagen'] = dataRow[5];
    record['descripcion'] = dataRow[6];
    record['categoria'] = dataRow[7];
    record['percentage'] = dataRow[8]; // ดึงข้อมูลเปอร์เซ็นต์ความหวานจาก Column I
    dataArray.push(record);
  }

  jo.user = dataArray;
  result = JSON.stringify(jo);
  return result;
}