/* =========================================================
   HOLIDAY SALE EVENT - 공통 데이터 모듈 (viewer + admin)
   - 카탈로그 데이터 구조, 기본값, IndexedDB 저장, 포맷 함수
   ========================================================= */
(function (global) {
  'use strict';

  // 같은 도메인(예: 한 GitHub 계정)에 여러 매장 카탈로그를 올려도 데이터가 섞이지 않도록
  // 사이트 폴더 경로별로 저장소를 분리합니다. 예) /store-a/ 와 /store-b/ 는 별도 데이터
  var SCOPE = location.pathname.replace(/[^\/]*$/, '') || '/';
  var DB_NAME = 'holiday-catalog:' + SCOPE;
  var DB_STORE = 'kv';
  var DB_KEY = 'catalog';
  var SCHEMA_VERSION = 1;

  /** 기본 설정값 */
  function defaultSettings() {
    return {
      storeName: 'MY RETAIL STORE',
      eventTitle: 'HOLIDAY SALE EVENT',
      subtitle: 'Special prices for the season',
      startDate: '',
      endDate: '',            // YYYY-MM-DD
      endTime: '23:59',       // HH:MM (매장 현지시간)
      currency: '$',
      phone: '',
      address: '',
      hours: '',
      website: '',
      catalogUrl: '',         // QR 코드에 들어갈 고객용 카탈로그 주소
      themeColor: '#b3121f',  // 메인 색 (빨강)
      accentColor: '#14532d', // 보조 색 (초록)
      coverNote: 'Swipe or tap the page corner to turn pages',
      disclaimer: 'While supplies last. Prices valid through the sale end date.',
      flyerHeadline: 'SCAN TO SEE ALL SALE ITEMS',
      flyerFeatured: 6,       // 전단지에 보여줄 상품 수 (0~6)
      hideWhenEnded: true     // 세일 종료 후 카탈로그 대신 종료 안내 표시
    };
  }

  function emptyCatalog() {
    return {
      schema: SCHEMA_VERSION,
      settings: defaultSettings(),
      products: [],
      updatedAt: new Date().toISOString()
    };
  }

  function newProduct() {
    return {
      id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      name: '',
      description: '',
      regularPrice: '',
      salePrice: '',
      unit: '',        // 예: ea, lb, pack
      promo: '',       // 예: BUY ONE GET ONE FREE
      image: '',       // data URL (관리자) 또는 상대경로 (게시본)
      active: true
    };
  }

  /** 불러온 데이터의 누락 필드를 기본값으로 채움 */
  function normalize(data) {
    var c = emptyCatalog();
    if (!data || typeof data !== 'object') return c;
    var s = defaultSettings();
    var ds = data.settings || {};
    Object.keys(s).forEach(function (k) {
      if (ds[k] !== undefined && ds[k] !== null) s[k] = ds[k];
    });
    c.settings = s;
    c.products = Array.isArray(data.products) ? data.products.map(function (p) {
      var n = newProduct();
      Object.keys(n).forEach(function (k) { if (p[k] !== undefined && p[k] !== null) n[k] = p[k]; });
      return n;
    }) : [];
    c.updatedAt = data.updatedAt || c.updatedAt;
    return c;
  }

  /* ---------------- IndexedDB ---------------- */
  function openDB() {
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function () { req.result.createObjectStore(DB_STORE); };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }

  function dbGet(key) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(DB_STORE, 'readonly');
        var r = tx.objectStore(DB_STORE).get(key);
        r.onsuccess = function () { resolve(r.result); };
        r.onerror = function () { reject(r.error); };
      });
    });
  }

  function dbSet(key, value) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(DB_STORE, 'readwrite');
        tx.objectStore(DB_STORE).put(value, key);
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }

  function loadLocal() {
    return dbGet(DB_KEY).then(function (d) { return d ? normalize(d) : null; });
  }

  function saveLocal(catalog) {
    catalog.updatedAt = new Date().toISOString();
    return dbSet(DB_KEY, catalog);
  }

  /* ---------------- 포맷 / 계산 ---------------- */
  function toNumber(v) {
    if (v === '' || v === null || v === undefined) return NaN;
    var n = parseFloat(String(v).replace(/[^0-9.\-]/g, ''));
    return isNaN(n) ? NaN : n;
  }

  function money(v, currency) {
    var n = toNumber(v);
    if (isNaN(n)) return '';
    var cur = currency === undefined ? '$' : currency;
    return cur + n.toFixed(2);
  }

  /** 할인율(%) - 정가/할인가가 모두 있을 때만 */
  function percentOff(regular, sale) {
    var r = toNumber(regular), s = toNumber(sale);
    if (isNaN(r) || isNaN(s) || r <= 0 || s >= r) return 0;
    return Math.round((1 - s / r) * 100);
  }

  /** 세일 종료 시각 (Date) - 없으면 null */
  function endDateTime(settings) {
    if (!settings.endDate) return null;
    var t = settings.endTime || '23:59';
    var d = new Date(settings.endDate + 'T' + t + ':59');
    return isNaN(d.getTime()) ? null : d;
  }

  function startDateTime(settings) {
    if (!settings.startDate) return null;
    var d = new Date(settings.startDate + 'T00:00:00');
    return isNaN(d.getTime()) ? null : d;
  }

  function formatDate(isoDate) {
    if (!isoDate) return '';
    var d = new Date(isoDate + 'T12:00:00');
    if (isNaN(d.getTime())) return isoDate;
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  }

  function escapeHtml(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /** 줄바꿈을 <br>로 */
  function multiline(s) { return escapeHtml(s).replace(/\n/g, '<br>'); }

  function activeProducts(catalog) {
    return catalog.products.filter(function (p) { return p.active !== false; });
  }

  global.Catalog = {
    SCHEMA_VERSION: SCHEMA_VERSION,
    SCOPE: SCOPE,
    defaultSettings: defaultSettings,
    emptyCatalog: emptyCatalog,
    newProduct: newProduct,
    normalize: normalize,
    loadLocal: loadLocal,
    saveLocal: saveLocal,
    dbGet: dbGet,
    dbSet: dbSet,
    toNumber: toNumber,
    money: money,
    percentOff: percentOff,
    endDateTime: endDateTime,
    startDateTime: startDateTime,
    formatDate: formatDate,
    escapeHtml: escapeHtml,
    multiline: multiline,
    activeProducts: activeProducts
  };
})(window);
