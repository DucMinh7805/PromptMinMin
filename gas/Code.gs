/**
 * Google Apps Script API cho MiniApp Kho Prompt Y Khoa (6 cột tiếng Việt chuẩn)
 * Cột: Mã | Tiêu đề | Nhãn (Tags) | Nội dung Prompt | Người tạo | Cập nhật
 * (Vẫn tương thích ngược nếu dùng tiêu đề tiếng Anh id | title | tags | prompt_content | owner | updated_at)
 */

const SHEET_NAME = 'Prompts';
// Nếu web công khai cho bạn bè đọc, để READ_KEY = '' và đặt WRITE_KEY (hoặc Script Property WRITE_KEY) để khóa quyền ghi.
const READ_KEY = '';
const WRITE_KEY = '';
const SECRET_KEY = ''; // Tương thích ngược: nếu đặt thì khóa cả đọc và ghi
const HEADERS = [
  'Mã',
  'Tiêu đề',
  'Nhãn (Tags)',
  'Nội dung Prompt',
  'Người tạo',
  'Cập nhật',
  'Ô thay đổi',
];

const HEADER_ALIASES = {
  id: ['mã', 'ma', 'id', 'code'],
  title: ['tiêu đề', 'tieu de', 'tên prompt', 'ten prompt', 'title', 'name'],
  tags: ['nhãn (tags)', 'nhãn', 'nhan', 'tags', 'tag', 'chuyên khoa'],
  prompt_content: ['nội dung prompt', 'noi dung prompt', 'nội dung', 'noi dung', 'prompt_content', 'prompt', 'content'],
  owner: ['người tạo', 'nguoi tao', 'tác giả', 'tac gia', 'owner', 'author'],
  updated_at: ['cập nhật', 'cap nhat', 'ngày cập nhật', 'updated_at', 'updated'],
  variables: ['ô thay đổi', 'o thay doi', 'chỗ thay đổi', 'variables', 'placeholders', 'targets'],
};

function getWriteKey() {
  try {
    const propKey = PropertiesService.getScriptProperties().getProperty('WRITE_KEY');
    if (propKey) return String(propKey).trim();
  } catch (e) {
    // Ignore property access error
  }
  return String(WRITE_KEY || SECRET_KEY || '').trim();
}

function getReadKey() {
  return String(READ_KEY || SECRET_KEY || '').trim();
}

function isReadAuthorized(key) {
  const required = getReadKey();
  if (!required) return true;
  return String(key || '').trim() === required;
}

function isWriteAuthorized(key) {
  const required = getWriteKey();
  if (!required) return true;
  return String(key || '').trim() === required;
}

/**
 * Chạy 1 lần trong Apps Script Editor để đặt mã quản trị mà không cần ghi vào code.
 */
function setupWriteKey(newKey) {
  PropertiesService.getScriptProperties().setProperty('WRITE_KEY', String(newKey || '').trim());
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function styleHeaderRow(sheet) {
  const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
  headerRange
    .setFontWeight('bold')
    .setBackground('#FFE4EA')
    .setFontColor('#881337')
    .setVerticalAlignment('middle');
  sheet.setFrozenRows(1);
  sheet.setRowHeight(1, 34);
  sheet.setColumnWidth(1, 100);
  sheet.setColumnWidth(2, 260);
  sheet.setColumnWidth(3, 180);
  sheet.setColumnWidth(4, 460);
  sheet.setColumnWidth(5, 130);
  sheet.setColumnWidth(6, 160);
  sheet.setColumnWidth(7, 260);
}

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  const lastRow = sheet.getLastRow();
  if (lastRow === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    styleHeaderRow(sheet);
  }
  return sheet;
}

function normalizeVietnameseHeaders(sheet) {
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  styleHeaderRow(sheet);
}

function getHeaderMap(sheet) {
  const lastCol = Math.max(sheet.getLastColumn(), HEADERS.length);
  const rawHeaders = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  const normalized = rawHeaders.map((h) => String(h || '').trim().toLowerCase());

  const map = {};
  Object.keys(HEADER_ALIASES).forEach((field, defaultIdx) => {
    const aliases = HEADER_ALIASES[field];
    const foundIdx = normalized.findIndex((h) => aliases.indexOf(h) !== -1);
    map[field] = foundIdx !== -1 ? foundIdx : defaultIdx;
  });
  return map;
}

function formatDateCell(val) {
  if (!val) return '';
  if (val instanceof Date) {
    return Utilities.formatDate(val, 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH:mm:ss');
  }
  return String(val);
}

function rowToPrompt(row, headerMap) {
  return {
    id: String(row[headerMap.id] || '').trim(),
    title: String(row[headerMap.title] || ''),
    tags: String(row[headerMap.tags] || ''),
    prompt_content: String(row[headerMap.prompt_content] || ''),
    owner: String(row[headerMap.owner] || ''),
    updated_at: formatDateCell(row[headerMap.updated_at]),
    variables: String(row[headerMap.variables] || ''),
  };
}

function generateNextId(sheet, headerMap) {
  const lastRow = sheet.getLastRow();
  let maxNum = 0;
  if (lastRow > 1) {
    const ids = sheet.getRange(2, headerMap.id + 1, lastRow - 1, 1).getValues();
    ids.forEach(([val]) => {
      const match = String(val || '').match(/^PRM-(\d+)$/i);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) maxNum = num;
      }
    });
  }
  const next = String(maxNum + 1).padStart(3, '0');
  return 'PRM-' + next;
}

function formatNow() {
  return Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH:mm:ss');
}

function doGet(e) {
  try {
    const key = (e && e.parameter && e.parameter.key) || '';
    if (!isReadAuthorized(key)) {
      return jsonResponse({ ok: false, error: 'Sai key truy cập.' });
    }

    const sheet = getOrCreateSheet();
    if (e && e.parameter && e.parameter.action === 'normalize_headers') {
      if (!isWriteAuthorized(key)) {
        return jsonResponse({ ok: false, error: 'Không có quyền ghi dữ liệu.' });
      }
      normalizeVietnameseHeaders(sheet);
    }

    const headerMap = getHeaderMap(sheet);
    const lastRow = sheet.getLastRow();

    if (lastRow <= 1) {
      return jsonResponse({
        ok: true,
        prompts: [],
        syncedAt: formatNow(),
      });
    }

    const lastCol = Math.max(sheet.getLastColumn(), HEADERS.length);
    const values = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
    const prompts = [];

    values.forEach((row, index) => {
      const item = rowToPrompt(row, headerMap);
      if (!item.title && !item.prompt_content) return;
      if (!item.id) {
        item.id = 'ROW-' + (index + 2);
      }
      prompts.push(item);
    });

    return jsonResponse({
      ok: true,
      prompts: prompts,
      syncedAt: formatNow(),
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function findRowById(sheet, headerMap, targetId) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return -1;

  const ids = sheet.getRange(2, headerMap.id + 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0] || '').trim() === targetId) {
      return i + 2;
    }
  }

  const rowMatch = targetId.match(/^ROW-(\d+)$/);
  if (rowMatch) {
    const rowNum = parseInt(rowMatch[1], 10);
    if (rowNum >= 2 && rowNum <= lastRow) {
      const currentId = String(sheet.getRange(rowNum, headerMap.id + 1).getValue() || '').trim();
      if (!currentId) return rowNum;
    }
  }

  return -1;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const raw = (e && e.postData && e.postData.contents) || '{}';
    const payload = JSON.parse(raw);

    if (!isReadAuthorized(payload.key)) {
      return jsonResponse({ ok: false, error: 'Sai key truy cập.' });
    }

    const action = payload.action || '';
    const writeProtected = Boolean(getWriteKey());

    if (action === 'verify_write') {
      if (!isWriteAuthorized(payload.key)) {
        return jsonResponse({ ok: false, writeProtected: writeProtected, error: 'Sai mã quản trị (WRITE_KEY).' });
      }
      return jsonResponse({ ok: true, writeProtected: writeProtected });
    }

    const sheet = getOrCreateSheet();
    const headerMap = getHeaderMap(sheet);

    if (action === 'ping') {
      return jsonResponse({
        ok: true,
        sheetName: sheet.getName(),
        count: Math.max(0, sheet.getLastRow() - 1),
        writeProtected: writeProtected,
      });
    }

    // Mọi thao tác ghi dữ liệu phải kiểm tra quyền ghi phía máy chủ
    if (!isWriteAuthorized(payload.key)) {
      return jsonResponse({
        ok: false,
        writeProtected: writeProtected,
        error: 'Từ chối quyền ghi: Sai hoặc thiếu mã quản trị.',
      });
    }

    if (action === 'normalize_headers') {
      normalizeVietnameseHeaders(sheet);
      return jsonResponse({ ok: true, headers: HEADERS, syncedAt: formatNow() });
    }

    if (action === 'create') {
      const data = payload.prompt || {};
      const id = data.id && String(data.id).trim() ? String(data.id).trim() : generateNextId(sheet, headerMap);
      const now = formatNow();
      const newPrompt = {
        id: id,
        title: String(data.title || '').trim(),
        tags: String(data.tags || '').trim(),
        prompt_content: String(data.prompt_content || ''),
        owner: String(data.owner || '').trim(),
        updated_at: now,
        variables: String(data.variables || '').trim(),
      };

      const rowWidth = Math.max(sheet.getLastColumn(), HEADERS.length);
      const rowData = new Array(rowWidth).fill('');
      rowData[headerMap.id] = newPrompt.id;
      rowData[headerMap.title] = newPrompt.title;
      rowData[headerMap.tags] = newPrompt.tags;
      rowData[headerMap.prompt_content] = newPrompt.prompt_content;
      rowData[headerMap.owner] = newPrompt.owner;
      rowData[headerMap.updated_at] = newPrompt.updated_at;
      rowData[headerMap.variables] = newPrompt.variables;

      sheet.appendRow(rowData);
      return jsonResponse({ ok: true, prompt: newPrompt, syncedAt: now });
    }

    if (action === 'update') {
      const data = payload.prompt || {};
      const targetId = String(data.id || '').trim();
      if (!targetId) {
        return jsonResponse({ ok: false, error: 'Thiếu mã prompt để cập nhật.' });
      }

      const foundRow = findRowById(sheet, headerMap, targetId);
      if (foundRow === -1) {
        return jsonResponse({ ok: false, error: 'Không tìm thấy prompt: ' + targetId });
      }

      const finalId = /^ROW-\d+$/.test(targetId) ? generateNextId(sheet, headerMap) : targetId;
      const now = formatNow();
      const updatedPrompt = {
        id: finalId,
        title: String(data.title || '').trim(),
        tags: String(data.tags || '').trim(),
        prompt_content: String(data.prompt_content || ''),
        owner: String(data.owner || '').trim(),
        updated_at: now,
        variables: String(data.variables || '').trim(),
      };

      sheet.getRange(foundRow, headerMap.id + 1).setValue(updatedPrompt.id);
      sheet.getRange(foundRow, headerMap.title + 1).setValue(updatedPrompt.title);
      sheet.getRange(foundRow, headerMap.tags + 1).setValue(updatedPrompt.tags);
      sheet.getRange(foundRow, headerMap.prompt_content + 1).setValue(updatedPrompt.prompt_content);
      sheet.getRange(foundRow, headerMap.owner + 1).setValue(updatedPrompt.owner);
      sheet.getRange(foundRow, headerMap.updated_at + 1).setValue(updatedPrompt.updated_at);
      sheet.getRange(foundRow, headerMap.variables + 1).setValue(updatedPrompt.variables);

      return jsonResponse({ ok: true, prompt: updatedPrompt, syncedAt: now });
    }

    if (action === 'delete') {
      const targetId = String(payload.id || '').trim();
      if (!targetId) {
        return jsonResponse({ ok: false, error: 'Thiếu mã prompt để xóa.' });
      }

      const foundRow = findRowById(sheet, headerMap, targetId);
      if (foundRow === -1) {
        return jsonResponse({ ok: false, error: 'Không tìm thấy prompt: ' + targetId });
      }

      sheet.deleteRow(foundRow);
      return jsonResponse({ ok: true, id: targetId, syncedAt: formatNow() });
    }

    return jsonResponse({ ok: false, error: 'Action không hợp lệ: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
