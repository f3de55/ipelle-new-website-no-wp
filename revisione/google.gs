const CARTELLA = 'I.Pelle² – Revisione del sito';
const TABELLA = 'Testi e richieste';
const RICHIESTE = 'Richieste';
const ARCHIVIO = 'Archivio';
const SCHEDE = [RICHIESTE, ARCHIVIO];
const COLONNE = [
  { nome: 'Data', tipo: 'DATE_TIME', largo: 150 },
  { nome: 'Pagina', tipo: 'TEXT', largo: 200 },
  { nome: 'Sezione', tipo: 'TEXT', largo: 240 },
  { nome: 'Testo', tipo: 'TEXT', largo: 480 },
  { nome: 'Foto, video e documenti', tipo: 'TEXT', largo: 300 },
  { nome: 'Fatto', tipo: 'BOOLEAN', largo: 90 },
];

function prepara() {
  Logger.log('Tutto pronto. La cartella è qui: ' + collega().cartella);
}

function doPost(e) {
  try {
    const dati = JSON.parse(e.postData.contents);
    const lavori = { collega, file, richiesta };
    return risposta(lavori[dati.lavoro](dati));
  } catch (errore) {
    return risposta({ errore: String((errore && errore.message) || errore) });
  }
}

function risposta(oggetto) {
  return ContentService.createTextOutput(JSON.stringify(oggetto)).setMimeType(ContentService.MimeType.JSON);
}

function unoAllaVolta(lavoro) {
  const blocco = LockService.getScriptLock();
  blocco.waitLock(30000);
  try {
    return lavoro();
  } finally {
    blocco.releaseLock();
  }
}

function cartella() {
  const memoria = PropertiesService.getScriptProperties();
  const id = memoria.getProperty('CARTELLA');
  if (id) {
    try {
      const salvata = DriveApp.getFolderById(id);
      if (!salvata.isTrashed()) return salvata;
    } catch (errore) {}
  }
  const nuova = DriveApp.createFolder(CARTELLA);
  memoria.setProperty('CARTELLA', nuova.getId());
  return nuova;
}

function libro() {
  const memoria = PropertiesService.getScriptProperties();
  const id = memoria.getProperty('TABELLA');
  if (id) {
    try {
      if (!DriveApp.getFileById(id).isTrashed()) return SpreadsheetApp.openById(id);
    } catch (errore) {}
  }
  const nuovo = SpreadsheetApp.create(TABELLA);
  DriveApp.getFileById(nuovo.getId()).moveTo(cartella());
  memoria.setProperty('TABELLA', nuovo.getId());
  ascolta(nuovo);
  return nuovo;
}

function ascolta(file) {
  if (ScriptApp.getProjectTriggers().some((avvio) => avvio.getTriggerSourceId() === file.getId())) return;
  ScriptApp.newTrigger('spunta').forSpreadsheet(file).onEdit().create();
}

function foglio(nome) {
  const file = libro();
  let scheda = file.getSheetByName(nome);
  if (!scheda) {
    const senzaNome = nome === RICHIESTE && file.getSheets().find((altra) => altra.getName() !== ARCHIVIO);
    scheda = senzaNome ? senzaNome.setName(nome) : file.insertSheet(nome, SCHEDE.indexOf(nome));
  }
  if (!scheda.getLastRow()) imposta(scheda);
  return scheda;
}

function imposta(scheda) {
  scheda.deleteColumns(COLONNE.length + 1, scheda.getMaxColumns() - COLONNE.length);
  scheda.setFrozenRows(1);
  scheda.getRange(1, 1, scheda.getMaxRows(), COLONNE.length).setVerticalAlignment('top').setWrap(true);
  scheda
    .getRange(1, 1, 1, COLONNE.length)
    .setValues([COLONNE.map((colonna) => colonna.nome)])
    .setFontWeight('bold');
  COLONNE.forEach((colonna, i) => scheda.setColumnWidth(i + 1, colonna.largo));
}

function servizio() {
  if (typeof Sheets === 'undefined') throw new Error('Nel progetto Google premi + accanto a «Servizi», aggiungi «Google Sheets API» e riprova.');
  return Sheets.Spreadsheets;
}

function cambia(scheda, ...requests) {
  SpreadsheetApp.flush();
  return servizio().batchUpdate({ requests }, scheda.getParent().getId()).replies;
}

function tabella(scheda) {
  const { sheets } = servizio().get(scheda.getParent().getId(), { fields: 'sheets(properties(sheetId),tables(tableId,range))' });
  const { tables } = sheets.find(({ properties }) => (properties.sheetId || 0) === scheda.getSheetId());
  if (tables) return tables[0];
  scheda.getRange(1, 1, 1, COLONNE.length).setBackground(null);
  const [risposta] = cambia(scheda, {
    addTable: {
      table: {
        name: scheda.getName(),
        range: {
          sheetId: scheda.getSheetId(),
          startRowIndex: 0,
          endRowIndex: scheda.getLastRow(),
          startColumnIndex: 0,
          endColumnIndex: COLONNE.length,
        },
        rowsProperties: { headerColorStyle: tinta(11, 13, 13), firstBandColorStyle: tinta(255, 255, 255), secondBandColorStyle: tinta(243, 243, 240) },
        columnProperties: COLONNE.map(({ nome, tipo }, i) => ({ columnIndex: i, columnName: nome, columnType: tipo })),
      },
    },
  });
  return risposta.addTable.table;
}

function tinta(rosso, verde, blu) {
  return { rgbColor: { red: rosso / 255, green: verde / 255, blue: blu / 255 } };
}

function collega() {
  return unoAllaVolta(() => {
    SCHEDE.forEach((nome) => tabella(foglio(nome)));
    ascolta(libro());
    smista(RICHIESTE);
    apriCaricamento({ nome: 'prova', formato: 'text/plain', peso: 1 }, cartella());
    return { cartella: cartella().getUrl() };
  });
}

function file(dati) {
  const dove = unoAllaVolta(() => {
    const trovate = cartella().getFoldersByName(dati.pagina);
    return trovate.hasNext() ? trovate.next() : cartella().createFolder(dati.pagina);
  });
  return { sessione: apriCaricamento(dati, dove) };
}

function apriCaricamento(dati, dove) {
  const avvio = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name', {
    method: 'post',
    contentType: 'application/json; charset=UTF-8',
    headers: {
      Authorization: 'Bearer ' + ScriptApp.getOAuthToken(),
      'X-Upload-Content-Type': dati.formato,
      'X-Upload-Content-Length': String(dati.peso),
    },
    payload: JSON.stringify({ name: dati.nome, parents: [dove.getId()] }),
    muteHttpExceptions: true,
  });
  if (avvio.getResponseCode() === 403 && /accessNotConfigured|SERVICE_DISABLED/.test(avvio.getContentText()))
    throw new Error('Nel progetto Google premi + accanto a «Servizi», aggiungi «Drive API» e riprova.');
  if (avvio.getResponseCode() !== 200) throw new Error('Google Drive: ' + avvio.getContentText());
  const intestazioni = avvio.getAllHeaders();
  return intestazioni.Location || intestazioni.location;
}

function scritta(...voci) {
  const stringValue = voci.map((v) => v.nome).join('\n');
  if (!stringValue) return {};
  const textFormatRuns = [];
  let da = 0;
  voci.forEach((v) => {
    const fine = da + v.nome.length;
    if (v.url) textFormatRuns.push({ startIndex: da, format: { link: { uri: v.url } } });
    if (v.url && fine < stringValue.length) textFormatRuns.push({ startIndex: fine, format: {} });
    da = fine + 1;
  });
  return { userEnteredValue: { stringValue }, textFormatRuns };
}

function data(quando, fuso) {
  const [anno, mese, giorno, ora, minuti] = Utilities.formatDate(new Date(quando), fuso, 'yyyy M d H m').split(' ').map(Number);
  return {
    userEnteredValue: { numberValue: (Date.UTC(anno, mese - 1, giorno, ora, minuti) - Date.UTC(1899, 11, 30)) / 864e5 },
    userEnteredFormat: { numberFormat: { type: 'DATE_TIME', pattern: 'dd/mm/yyyy hh:mm' } },
  };
}

function allunga(scheda, { tableId, range }, quante) {
  const startIndex = range.endRowIndex;
  const endIndex = startIndex + quante;
  return [
    {
      insertDimension: {
        range: { sheetId: scheda.getSheetId(), dimension: 'ROWS', startIndex, endIndex },
        inheritFromBefore: startIndex > 1,
      },
    },
    { updateTable: { table: { tableId, range: { ...range, endRowIndex: endIndex } }, fields: 'range' } },
  ];
}

function richiesta(dati) {
  return unoAllaVolta(() => {
    const arrivata = SCHEDE.map(foglio).some((scheda) =>
      scheda
        .getRange(1, 1, scheda.getLastRow(), 1)
        .getNotes()
        .some(([nota]) => nota === dati.id),
    );
    if (arrivata) return {};
    const scheda = foglio(RICHIESTE);
    const tavola = tabella(scheda);
    const values = [
      { ...data(dati.quando, scheda.getParent().getSpreadsheetTimeZone()), note: dati.id },
      scritta({ nome: dati.pagina, url: dati.indirizzo }),
      scritta({ nome: dati.sezione }),
      scritta({ nome: dati.testo }),
      scritta(...dati.file),
      { userEnteredValue: { boolValue: false }, dataValidation: { condition: { type: 'BOOLEAN' } } },
    ];
    cambia(scheda, ...allunga(scheda, tavola, 1), {
      updateCells: {
        start: { sheetId: scheda.getSheetId(), rowIndex: tavola.range.endRowIndex, columnIndex: 0 },
        rows: [{ values }],
        fields: 'userEnteredValue,textFormatRuns,note,dataValidation,userEnteredFormat.numberFormat',
      },
    });
    return {};
  });
}

function spunta({ range }) {
  const nome = range.getSheet().getName();
  if (SCHEDE.includes(nome) && range.getLastColumn() >= COLONNE.length) unoAllaVolta(() => smista(nome));
}

function smista(nome) {
  const daFare = nome === RICHIESTE;
  const partenza = foglio(nome);
  const quante = tabella(partenza).range.endRowIndex - 1;
  if (!quante) return;
  const righe = partenza
    .getRange(2, COLONNE.length, quante, 1)
    .getValues()
    .flatMap(([fatto], i) => (fatto === daFare ? [i + 1] : []));
  if (!righe.length) return;
  const arrivo = foglio(daFare ? ARCHIVIO : RICHIESTE);
  const tavola = tabella(arrivo);
  const riga = (scheda, startRowIndex) => ({
    sheetId: scheda.getSheetId(),
    startRowIndex,
    endRowIndex: startRowIndex + 1,
    startColumnIndex: 0,
    endColumnIndex: COLONNE.length,
  });
  cambia(
    partenza,
    ...allunga(arrivo, tavola, righe.length),
    ...righe.map((da, i) => ({
      copyPaste: { source: riga(partenza, da), destination: riga(arrivo, tavola.range.endRowIndex + i), pasteType: 'PASTE_NORMAL' },
    })),
    ...righe.reverse().map((da) => ({
      deleteDimension: { range: { sheetId: partenza.getSheetId(), dimension: 'ROWS', startIndex: da, endIndex: da + 1 } },
    })),
  );
}
