/**
 * Точка взгляда — Apps Script для Google Таблицы CMS
 *
 * Листы: Екатеринбург | Тюмень | Прайс | Заявки | Галерея | Общие настройки | Инструкция
 *
 * Установка:
 * 1) Таблица → Расширения → Apps Script
 * 2) Вставьте этот файл целиком, сохраните
 * 3) Запустите один раз authorizePermissions_ из меню / редактора (разрешить почту)
 * 4) Триггер onEdit ставится автоматически при первом открытии (или вручную: installTriggers)
 *
 * Письмо клиенту уходит ТОЛЬКО если:
 * - статус стал «Подтверждена» или «Отменена»
 * - «Статус уведомления клиенту» ещё не «Отправлено…»
 * Правка комментария администратора письмо НЕ запускает.
 */

var SHEET_APPLICATIONS = 'Заявки';
var SHEET_SETTINGS = 'Общие настройки';
var DATA_START_ROW = 5;

/** Колонки листа «Заявки» (1-based), заголовки в строке 4 */
var COL = {
  ID: 1,
  CREATED: 2,
  CITY: 3,
  SERVICE: 4,
  PRODUCT: 5,
  NAME: 6,
  PHONE: 7,
  EMAIL: 8,
  PARTICIPANTS: 9,
  PREFERRED_DATE: 10,
  PREFERRED_TIME: 11,
  CONFIRMED_DATE: 12,
  CONFIRMED_TIME: 13,
  CLIENT_COMMENT: 14,
  ADMIN_COMMENT: 15,
  STATUS: 16,
  UPDATED_AT: 17,
  NOTIFY: 18,
};

var STATUS_CONFIRMED = 'Подтверждена';
var STATUS_CANCELLED = 'Отменена';

var NOTIFY_NONE = 'Не отправлено';
var NOTIFY_CONFIRMED = 'Отправлено подтверждение';
var NOTIFY_CANCELLED = 'Отправлено об отмене';
var NOTIFY_ERROR = 'Ошибка';

var BRAND = 'Точка взгляда';

/* ───────────────── меню ───────────────── */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Точка взгляда')
    .addItem('Установить триггеры', 'installTriggers')
    .addItem('Проверить admin_email', 'checkAdminEmail')
    .addItem('Тестовое письмо себе', 'sendTestEmailToAdmin')
    .addItem('Экспорт CMS → JSON (лог)', 'exportCmsJsonToLog')
    .addToUi();
}

/** Вызовите один раз из редактора Apps Script после вставки кода. */
function authorizePermissions_() {
  MailApp.getRemainingDailyQuota();
  SpreadsheetApp.getActive().getName();
}

function installTriggers() {
  var ss = SpreadsheetApp.getActive();
  var handlers = ['onEditApplications', 'onOpen'];
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (handlers.indexOf(t.getHandlerFunction()) !== -1) {
      ScriptApp.deleteTrigger(t);
    }
  });

  ScriptApp.newTrigger('onEditApplications')
    .forSpreadsheet(ss)
    .onEdit()
    .create();

  SpreadsheetApp.getUi().alert(
    'Триггер onEdit установлен.\n' +
      'При смене статуса на «Подтверждена» / «Отменена» клиенту уйдёт письмо (один раз).'
  );
}

/* ───────────────── onEdit ───────────────── */

/**
 * Устанавливаемый триггер (не простой onEdit): нужен для MailApp.
 * Простой onEdit_* без установки триггера письмо отправить не сможет.
 */
function onEditApplications(e) {
  if (!e || !e.range) return;

  var sheet = e.range.getSheet();
  if (sheet.getName() !== SHEET_APPLICATIONS) return;

  var row = e.range.getRow();
  var col = e.range.getColumn();
  if (row < DATA_START_ROW) return;

  // Любая правка строки заявки → дата изменения
  if (col !== COL.UPDATED_AT && col !== COL.NOTIFY) {
    sheet.getRange(row, COL.UPDATED_AT).setValue(new Date());
  }

  // Письма только при смене Статуса
  if (col !== COL.STATUS) return;

  var status = String(e.value || sheet.getRange(row, COL.STATUS).getDisplayValue()).trim();
  if (status !== STATUS_CONFIRMED && status !== STATUS_CANCELLED) return;

  var notify = String(sheet.getRange(row, COL.NOTIFY).getDisplayValue() || '').trim();
  if (notify === NOTIFY_CONFIRMED || notify === NOTIFY_CANCELLED) {
    // Уже отправляли — не дублируем
    return;
  }

  try {
    sendStatusEmail_(sheet, row, status);
  } catch (err) {
    sheet.getRange(row, COL.NOTIFY).setValue(NOTIFY_ERROR);
    sheet.getRange(row, COL.UPDATED_AT).setValue(new Date());
    Logger.log('Ошибка письма заявки row=%s: %s', row, err);
  }
}

function sendStatusEmail_(sheet, row, status) {
  var email = String(sheet.getRange(row, COL.EMAIL).getDisplayValue() || '').trim();
  if (!email || email.indexOf('@') === -1) {
    throw new Error('Нет корректного email клиента');
  }

  var name = String(sheet.getRange(row, COL.NAME).getDisplayValue() || 'Клиент').trim();
  var city = String(sheet.getRange(row, COL.CITY).getDisplayValue() || '').trim();
  var service = String(sheet.getRange(row, COL.SERVICE).getDisplayValue() || '').trim();
  var product = String(sheet.getRange(row, COL.PRODUCT).getDisplayValue() || '').trim();
  var id = String(sheet.getRange(row, COL.ID).getDisplayValue() || ('#' + row)).trim();
  var confDate = String(sheet.getRange(row, COL.CONFIRMED_DATE).getDisplayValue() || '').trim();
  var confTime = String(sheet.getRange(row, COL.CONFIRMED_TIME).getDisplayValue() || '').trim();
  var phone = String(sheet.getRange(row, COL.PHONE).getDisplayValue() || '').trim();

  var subject;
  var body;

  if (status === STATUS_CONFIRMED) {
    subject = BRAND + ': запись подтверждена';
    body =
      'Здравствуйте' + (name ? ', ' + name : '') + '!\n\n' +
      'Ваша заявка подтверждена.\n\n' +
      'Номер: ' + id + '\n' +
      (city ? 'Город: ' + city + '\n' : '') +
      (service ? 'Услуга: ' + service + '\n' : '') +
      (product ? 'Дополнение: ' + product + '\n' : '') +
      (confDate || confTime
        ? 'Дата и время: ' + [confDate, confTime].filter(Boolean).join(' ') + '\n'
        : 'Дату и время уточнит администратор.\n') +
      (phone ? 'Телефон в заявке: ' + phone + '\n' : '') +
      '\nЕсли нужно перенести или отменить — ответьте на это письмо или напишите в Instagram @tvoi.vzgliad.\n\n' +
      '— ' + BRAND;
  } else {
    subject = BRAND + ': заявка отменена';
    body =
      'Здравствуйте' + (name ? ', ' + name : '') + '!\n\n' +
      'Заявка ' + id + ' отменена.\n' +
      (city ? 'Город: ' + city + '\n' : '') +
      (service ? 'Услуга: ' + service + '\n' : '') +
      '\nЕсли это ошибка или хотите записаться снова — ответьте на письмо или напишите администратору.\n\n' +
      '— ' + BRAND;
  }

  var options = {};
  var admin = getAdminEmail_();
  if (admin) {
    options.bcc = admin;
    options.name = BRAND;
  } else {
    options.name = BRAND;
  }

  MailApp.sendEmail(email, subject, body, options);

  sheet
    .getRange(row, COL.NOTIFY)
    .setValue(status === STATUS_CONFIRMED ? NOTIFY_CONFIRMED : NOTIFY_CANCELLED);
  sheet.getRange(row, COL.UPDATED_AT).setValue(new Date());
}

/* ───────────────── настройки ───────────────── */

function getAdminEmail_() {
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName(SHEET_SETTINGS);
  if (!sh) return '';

  var values = sh.getDataRange().getDisplayValues();
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][0]).trim() === 'admin_email') {
      return String(values[i][1] || '').trim();
    }
  }
  return '';
}

function checkAdminEmail() {
  var email = getAdminEmail_();
  SpreadsheetApp.getUi().alert(
    email
      ? 'admin_email: ' + email + '\nКопии писем клиентам будут уходить сюда (BCC).'
      : 'admin_email пуст на листе «Общие настройки».\nЗаполните жёлтое поле — иначе копия администратору не уйдёт.'
  );
}

function sendTestEmailToAdmin() {
  var email = getAdminEmail_();
  if (!email) {
    SpreadsheetApp.getUi().alert('Сначала заполните admin_email в «Общие настройки».');
    return;
  }
  MailApp.sendEmail(
    email,
    BRAND + ': тест Apps Script',
    'Если вы получили это письмо — отправка из таблицы работает.\n\n— ' + BRAND
  );
  SpreadsheetApp.getUi().alert('Тестовое письмо отправлено на ' + email);
}

/* ───────────────── экспорт JSON / веб-API (без service account key) ───────────────── */

/** Находит лист по точному имени или если имя заканчивается на needle (напр. «12 Тюмень»). */
function findSheet_(needle) {
  var ss = SpreadsheetApp.getActive();
  var exact = ss.getSheetByName(needle);
  if (exact) return exact;
  var sheets = ss.getSheets();
  for (var i = 0; i < sheets.length; i++) {
    var name = sheets[i].getName();
    if (name === needle || name.indexOf(needle) !== -1) return sheets[i];
  }
  return null;
}

function buildCmsPayload_() {
  var ss = SpreadsheetApp.getActive();
  return {
    exported_at: new Date().toISOString(),
    spreadsheet_id: ss.getId(),
    settings: readKeyValueSheet_(findSheet_(SHEET_SETTINGS)),
    cities: {
      ekb: readCitySheet_(findSheet_('Екатеринбург')),
      tyumen: readCitySheet_(findSheet_('Тюмень')),
    },
    price: readTableSheet_(findSheet_('Прайс'), 4),
    gallery: readTableSheet_(findSheet_('Галерея'), 4),
    applications: readTableSheet_(findSheet_(SHEET_APPLICATIONS), 4),
  };
}

/**
 * Веб-приложение: сайт читает CMS по URL /exec без JSON-ключа Google Cloud.
 * Развёртывание: Развернуть → Новое → Тип: Веб-приложение →
 * Кто имеет доступ: Все → Развернуть. После правок кода — новая версия.
 */
function doGet() {
  var payload = buildCmsPayload_();
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/**
 * Собирает снимок CMS в Logger (Вид → Журнал выполнения).
 */
function exportCmsJsonToLog() {
  var json = JSON.stringify(buildCmsPayload_(), null, 2);
  Logger.log(json);
  SpreadsheetApp.getUi().alert(
    'JSON записан в журнал выполнения Apps Script.\n' +
      'Редактор → Выполнить exportCmsJsonToLog → Вид → Журнал.\n' +
      'Размер ≈ ' + Math.round(json.length / 1024) + ' КБ'
  );
}

function readKeyValueSheet_(sheet) {
  if (!sheet) return {};
  var values = sheet.getDataRange().getDisplayValues();
  var out = {};
  for (var i = 0; i < values.length; i++) {
    var key = String(values[i][0] || '').trim();
    if (!key || key === 'Ключ' || key.indexOf('ОБЩИЕ') === 0) continue;
    // пропускаем заголовки секций
    if (key.indexOf('—') !== -1 && !values[i][1]) continue;
    out[key] = values[i][1];
  }
  return out;
}

function readCitySheet_(sheet) {
  if (!sheet) return null;
  var values = sheet.getDataRange().getDisplayValues();
  var branch = {};
  var priceStart = -1;

  for (var i = 0; i < values.length; i++) {
    var a = String(values[i][0] || '').trim();
    var b = values[i][1];
    if (a === 'ID позиции' || String(values[i][0]).indexOf('ПРАЙС') === 0) {
      // следующая строка с ID позиции — заголовок прайса
      if (a === 'ID позиции') {
        priceStart = i;
        break;
      }
      continue;
    }
    if (
      a &&
      a !== 'Ключ' &&
      a.indexOf('ГДЕ МЫ') === -1 &&
      a.indexOf('ПРАЙС') === -1 &&
      /^[a-z0-9_]+$/i.test(a)
    ) {
      branch[a] = b;
    }
  }

  var price = [];
  if (priceStart >= 0) {
    var headers = values[priceStart].map(function (h) {
      return String(h || '').trim();
    });
    for (var r = priceStart + 1; r < values.length; r++) {
      var row = values[r];
      if (!String(row[0] || '').trim()) continue;
      var item = {};
      for (var c = 0; c < headers.length; c++) {
        if (!headers[c]) continue;
        item[headers[c]] = row[c];
      }
      price.push(item);
    }
  }

  return { branch: branch, price: price };
}

function readTableSheet_(sheet, headerRow1Based) {
  if (!sheet) return [];
  var values = sheet.getDataRange().getDisplayValues();
  var hi = headerRow1Based - 1;
  if (hi >= values.length) return [];
  var headers = values[hi].map(function (h) {
    return String(h || '').trim();
  });
  var rows = [];
  for (var r = hi + 1; r < values.length; r++) {
    var row = values[r];
    // пропуск пустых / секционных строк без ID
    var first = String(row[0] || '').trim();
    if (!first) continue;
    if (first.indexOf('Блок:') === 0 || first === 'Екатеринбург' || first === 'Тюмень') continue;
    if (first.indexOf('Жёлтые') !== -1) continue;

    var item = {};
    var hasData = false;
    for (var c = 0; c < headers.length; c++) {
      if (!headers[c]) continue;
      item[headers[c]] = row[c];
      if (String(row[c] || '').trim()) hasData = true;
    }
    if (hasData) rows.push(item);
  }
  return rows;
}
