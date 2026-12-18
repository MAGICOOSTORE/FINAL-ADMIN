/**
 * Magicoo Store - Google Apps Script Backend
 * Columns expected in the first sheet:
 * id | name | price | sub_category | category | image_url | description | isPromo | promoPrice | promoEndDate | eligibleForPack
 */

var DRIVE_FOLDER_NAME = 'Magicoo_Store_Images';
var SETTINGS_SHEET_NAME = 'Settings';
var DEFAULT_PACK_PRICE = 250;

function getProductsSheet_() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
}

function getPackPrice_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SETTINGS_SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 1) {
    return DEFAULT_PACK_PRICE;
  }
  var rows = sheet.getDataRange().getValues();
  for (var i = 0; i < rows.length; i++) {
    var key = String(rows[i][0] || '').trim();
    if (key === 'pack_price' || key === 'packPrice') {
      var parsed = Number(rows[i][1]);
      if (!isNaN(parsed) && parsed >= 0) {
        return parsed;
      }
    }
  }
  return DEFAULT_PACK_PRICE;
}

function savePackPrice_(packPrice) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SETTINGS_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SETTINGS_SHEET_NAME);
    sheet.appendRow(['key', 'value']);
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(['key', 'value']);
  }
  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    var key = String(rows[i][0] || '').trim();
    if (key === 'pack_price' || key === 'packPrice') {
      sheet.getRange(i + 1, 1).setValue('pack_price');
      sheet.getRange(i + 1, 2).setValue(packPrice);
      return packPrice;
    }
  }
  sheet.appendRow(['pack_price', packPrice]);
  return packPrice;
}

function getOrCreateImageFolder_() {
  var folders = DriveApp.getFoldersByName(DRIVE_FOLDER_NAME);
  if (folders.hasNext()) {
    return folders.next();
  }
  return DriveApp.createFolder(DRIVE_FOLDER_NAME);
}

function uploadBase64Images_(images) {
  if (!images || !images.length) return [];
  var folder = getOrCreateImageFolder_();
  var urls = [];

  for (var i = 0; i < images.length; i++) {
    var img = images[i];
    if (!img || !img.base64) continue;
    var decoded = Utilities.base64Decode(img.base64);
    var blob = Utilities.newBlob(
      decoded,
      img.mimeType || 'image/jpeg',
      img.name || ('product_' + Date.now() + '_' + i + '.jpg')
    );
    var file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    urls.push('https://lh3.googleusercontent.com/d/' + file.getId());
  }

  return urls;
}

function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function normalizeBool_(val) {
  if (val === true || val === 1) return true;
  if (typeof val === 'string') {
    var lower = val.trim().toLowerCase();
    return lower === 'true' || lower === '1' || lower === 'oui' || lower === 'yes';
  }
  return false;
}

function getHeaderIndexMap_(sheet) {
  var lastCol = sheet.getLastColumn();
  if (lastCol === 0) return {};
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  var map = {};
  for (var i = 0; i < headers.length; i++) {
    var key = String(headers[i] || '').trim();
    if (key) map[key] = i;
  }
  return map;
}

function doGet(e) {
  var queryAction = e && e.parameter ? String(e.parameter.action || '').trim() : '';
  if (queryAction === 'get_pack_price') {
    return jsonResponse_({ status: 'success', pack_price: getPackPrice_() });
  }

  var sheet = getProductsSheet_();
  var values = sheet.getDataRange().getValues();
  if (values.length <= 1) {
    return jsonResponse_([]);
  }

  var headers = values[0].map(function (h) {
    return String(h || '').trim();
  });
  var products = [];

  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    if (row[0] === '' && row[1] === '') continue;

    var item = {};
    for (var c = 0; c < headers.length; c++) {
      var key = headers[c];
      if (!key) continue;
      item[key] = row[c];
    }

    products.push({
      id: item.id,
      name: item.name || '',
      price: item.price !== undefined && item.price !== '' ? Number(item.price) : 0,
      sub_category: item.sub_category || '',
      category: item.category || '',
      image_url: item.image_url || '',
      description: item.description || '',
      isPromo: normalizeBool_(item.isPromo),
      promoPrice: item.promoPrice !== undefined && item.promoPrice !== '' ? Number(item.promoPrice) : '',
      promoEndDate: item.promoEndDate instanceof Date
        ? Utilities.formatDate(item.promoEndDate, Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm")
        : (item.promoEndDate ? String(item.promoEndDate) : ''),
      eligibleForPack: normalizeBool_(item.eligibleForPack),
    });
  }

  return jsonResponse_(products);
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var sheet = getProductsSheet_();
    var headersMap = getHeaderIndexMap_(sheet);
    var action = data.action;

    if (action === 'add') {
      var lastRow = sheet.getLastRow();
      var nextId = 1;
      if (lastRow > 1) {
        var ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
        for (var i = 0; i < ids.length; i++) {
          var numericId = Number(ids[i][0]);
          if (!isNaN(numericId) && numericId >= nextId) {
            nextId = numericId + 1;
          }
        }
      }

      var uploadedUrls = uploadBase64Images_(data.images);
      var newRow = new Array(Math.max(sheet.getLastColumn(), 11)).fill('');
      var valuesByCol = {
        id: nextId,
        name: data.name || '',
        price: Number(data.price || 0),
        sub_category: data.sub_category || '',
        category: data.category || '',
        image_url: uploadedUrls.join(', '),
        description: data.description || '',
        isPromo: normalizeBool_(data.isPromo),
        promoPrice: data.promoPrice !== '' && data.promoPrice !== undefined ? Number(data.promoPrice) : '',
        promoEndDate: data.promoEndDate || '',
        eligibleForPack: normalizeBool_(data.eligibleForPack),
      };

      Object.keys(valuesByCol).forEach(function (colName) {
        if (headersMap[colName] !== undefined) {
          newRow[headersMap[colName]] = valuesByCol[colName];
        }
      });

      sheet.appendRow(newRow);
      return jsonResponse_({ status: 'success', id: nextId });
    }

    if (action === 'edit') {
      var rows = sheet.getDataRange().getValues();
      var targetRowIndex = -1;
      for (var r = 1; r < rows.length; r++) {
        if (String(rows[r][0]) === String(data.id)) {
          targetRowIndex = r + 1;
          break;
        }
      }

      if (targetRowIndex === -1) {
        return jsonResponse_({ status: 'error', message: 'Produit introuvable.' });
      }

      var keptImages = String(data.existing_images || '')
        .split(',')
        .map(function (u) { return u.trim(); })
        .filter(Boolean);
      var addedImages = uploadBase64Images_(data.images);
      var allImages = keptImages.concat(addedImages).join(', ');

      var updatesByCol = {
        name: data.name !== undefined ? data.name : rows[targetRowIndex - 1][headersMap.name],
        price: data.price !== undefined ? Number(data.price) : rows[targetRowIndex - 1][headersMap.price],
        sub_category: data.sub_category !== undefined ? data.sub_category : rows[targetRowIndex - 1][headersMap.sub_category],
        category: data.category !== undefined ? data.category : rows[targetRowIndex - 1][headersMap.category],
        image_url: allImages,
        description: data.description !== undefined ? data.description : rows[targetRowIndex - 1][headersMap.description],
        isPromo: normalizeBool_(data.isPromo),
        promoPrice: data.promoPrice !== '' && data.promoPrice !== undefined ? Number(data.promoPrice) : '',
        promoEndDate: data.promoEndDate !== undefined ? String(data.promoEndDate) : '',
        eligibleForPack: normalizeBool_(data.eligibleForPack),
      };

      Object.keys(updatesByCol).forEach(function (colName) {
        if (headersMap[colName] !== undefined) {
          sheet.getRange(targetRowIndex, headersMap[colName] + 1).setValue(updatesByCol[colName]);
        }
      });

      return jsonResponse_({ status: 'success', id: data.id });
    }

    if (action === 'toggle_promo') {
      var promoRows = sheet.getDataRange().getValues();
      for (var p = 1; p < promoRows.length; p++) {
        if (String(promoRows[p][0]) === String(data.id)) {
          if (headersMap.isPromo !== undefined) {
            sheet.getRange(p + 1, headersMap.isPromo + 1).setValue(normalizeBool_(data.isPromo));
          }
          return jsonResponse_({ status: 'success', id: data.id, isPromo: normalizeBool_(data.isPromo) });
        }
      }
      return jsonResponse_({ status: 'error', message: 'Produit introuvable.' });
    }

    if (action === 'delete') {
      var allRows = sheet.getDataRange().getValues();
      for (var d = 1; d < allRows.length; d++) {
        if (String(allRows[d][0]) === String(data.id)) {
          sheet.deleteRow(d + 1);
          return jsonResponse_({ status: 'success', id: data.id });
        }
      }
      return jsonResponse_({ status: 'error', message: 'Produit introuvable.' });
    }

    if (action === 'update_pack_price') {
      var nextPrice = Number(data.pack_price);
      if (isNaN(nextPrice) || nextPrice < 0) {
        return jsonResponse_({ status: 'error', message: 'Prix du pack invalide.' });
      }
      var savedPrice = savePackPrice_(nextPrice);
      return jsonResponse_({ status: 'success', pack_price: savedPrice });
    }

    return jsonResponse_({ status: 'error', message: 'Action non reconnue.' });
  } catch (err) {
    return jsonResponse_({ status: 'error', message: err.message });
  }
}
