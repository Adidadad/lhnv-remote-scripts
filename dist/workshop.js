// LHNV-REMOTE workshop.js 7.11.14
// ═══════════════════════════════════════════════════════════════════════════
// Xưởng Sáng Tạo Lạc Viên · Quản lý gói mở rộng cục bộ & cầu nối Web Workshop
// Phiên bản: 1.2.1 | Cho: Luân Hồi Lạc Viên
// ═══════════════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  const GLOBAL_KEY = '__LHNV_WORKSHOP__';
  const PUBLIC_KEY = 'LHNVWorkshop';
  const ENTRY_VERSION = '1.2.1';
  const PROTOCOL_KEY = 'lhnv_ws';
  const PROTOCOL_VER = 1;
  const BUTTON_NAME = 'Xưởng Sáng Tạo';

  const STATE_KEY = 'lhnv_workshop_state';
  const STATE_LS = 'lhnv-workshop-state:v1';
  const TALENT_KEY = 'LHNV_Workshop_Talents';
  const TALENT_LS = 'lhnv-workshop-talents:v1';
  const SAVE_KEY = 'LHNV_Workshop_Saves';
  const SAVE_LS = 'lhnv-workshop-saves:v1';
  const SITE_URL_LS = 'lhnv-workshop-site-url:v1';
  const BACKUP_BOOK = 'LHNV Workshop · Sao lưu (không xóa)';
  const KEEP_PREFIX = '【Lưu giữ khi gỡ】';
  const DEFAULT_SITE = 'https://lhnv-workshop.lthanhbinh771.workers.dev';

  const LINK_TIMEOUT = 15000;
  const CHECK_EVERY = 20 * 3600 * 1000;
  const ARM_MS = 900;
  const MAX_PARTS = 1500;
  const SAVE_LIMIT = 50;
  const TALENT_PACK_LIMIT = 300;
  const SAVE_DRAFT_MAX = 65536;

  const CORE_SCRIPT_NAMES = new Set([
    'mvu-runtime',
    'mvu-schema',
    'MVU',
    'ZOD',
    'Đồng Bộ Lục Vi Mở Đầu',
    'Khóa Xúc Xắc d100',
    'Nút Bảng Lạc Ấn',
    'Luận Đàn Lạc Viên',
    'Nút bấm',
    'Xưởng Sáng Tạo Lạc Viên',
    'Làm Đẹp Khối Lạc Viên',
    'Mở Đầu Luân Hồi Lạc Viên',
  ]);
  const CORE_SCRIPT_IDS = new Set([
    'db59c317-4817-419b-90b8-67dacdba8c2b',
    '8047116c-e8e9-43e8-8a4c-791c6d290e36',
    '3b3492fa-4f18-4ed2-8658-eb7800c3c508',
    '7a11e4e1-b07a-41be-9f2b-8530b02eb964',
    '030517a5-ca51-41a5-9e78-8ee416ab26b0',
    '7d1f6c3e-4b2a-4c55-9a51-1e0b7a9c4f21',
    'bbb84148-3397-46b5-8fab-609d93f0b629',
    'f4c8e2a1-9b3d-4e70-a512-7c9d3e8f10a4',
    'a9e4c1d2-7f3b-4c8e-b219-6e5f0a8c3d11',
    'b7c4e912-3a6d-4f88-9e21-5d1a7c8b2044',
  ]);
  const CORE_REGEX_NAMES = new Set([
    'Mở Đầu Luân Hồi Lạc Viên',
    '[Không Gửi] Loại Bỏ Cập Nhật Biến',
    'Lấy Biến Ẩn',
    '[Không Gửi] Ẩn CoT khỏi prompt',
    '[Không Gửi] Ẩn state_note cũ khỏi prompt',
    '[Làm Đẹp] Cập Nhật Toàn Bộ Biến',
    '[Làm Đẹp] Đang Cập Nhật Biến',
    '[Ẩn] Chỗ đặt bảng (đã chuyển sang nút Lạc Ấn)',
    'Đối với AI Ẩn thanh trạng thái',
    'Đối vớiAIẨn thanh trạng thái',
    'Chọn Thế Giới',
    '【Mở Cửa Hàng】',
    '[Làm Đẹp] Thu gọn CoT',
    '[Làm Đẹp] Thu gọn state_note',
    '[Làm Đẹp] Hiển thị khung htmlcontent',
  ]);
  const CORE_REGEX_IDS = new Set([
    '2e4fd656-d06f-4524-bd5b-15c29c86d6d3',
    'b3e7dc71-efc2-4e39-adfc-db90cfc292e2',
    'fix-001',
    '344346a9-a4eb-4909-bf43-9887e5908885',
    '5f436d94-98a8-4919-83cc-a6978749e730',
    'da375461-4530-42e7-8042-591aff855de3',
    '2540f405-d2a1-46c5-a06e-cf96809d5f57',
    'cb0f6de7-7a98-4e73-8ffc-3dab9fbc165d',
    'c2dcd114-0efe-45f1-a3bb-97d5007cadf6',
    '386b930c-9ba4-4a17-a852-4abf35bdf8b0',
    '83373dd7-0784-4fe7-b363-ff2488d7d419',
    'd13ac1e6-dc41-4707-a1d2-f0def881097f',
    '84a0b1b5-ef05-498c-b16e-260ecf2652cb',
    '93a4d5c9-2292-4440-afb2-2ba8fadc338d',
  ]);
  const BUILTIN_TALENT_NAMES = new Set([
    'Đao Thuật Chuyên Tinh',
    'Trọng Trang Tinh Thông',
    'Lôi Đình Thân Hòa',
    'Tử Linh Khế Ấn',
    'Thư Kích Chuyên Tinh',
    'Nguyên Tố Liệu Dũ',
    'Phù Văn Đoán Khắc',
    'Huyễn Tượng Chi Phối',
    'Thời Không Mẫn Duệ',
    'Vi Ước Truy Liệp',
    'Huyết Mạch Giác Tỉnh',
    'Cơ Khí Cải Tạo',
  ]);
  const BUILTIN_RUNTIME_URLS = new Set([
    'https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js',
    'https://fastly.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js',
    'https://cdn.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js',
    'https://testingcf.jsdelivr.net/npm/jquery@3.7.1/dist/jquery.min.js',
    'https://cdn.jsdelivr.net/npm/jquery@3.7.1/dist/jquery.min.js',
  ]);

  const KINDS = ['talent', 'character', 'entry', 'save', 'script', 'regex'];
  const isWbKind = (k) => k === 'entry' || k === 'character';
  const KIND_LABEL = {
    talent: 'Thiên Phú',
    character: 'Nhân Vật',
    entry: 'Thế Giới / Mục',
    save: 'Bản Lưu Mở Đầu',
    script: 'Kịch Bản',
    regex: 'Regex',
  };
  const OP_LABEL = { add: 'Thêm mới', replace: 'Thay thế', disable: 'Vô hiệu hóa' };
  const KIND_OPS = {
    talent: ['add'],
    character: ['add', 'replace', 'disable'],
    entry: ['add', 'replace', 'disable'],
    save: ['add'],
    script: ['add', 'replace', 'disable'],
    regex: ['add', 'replace', 'disable'],
  };

  class WorkshopError extends Error {
    constructor(message, code = 'error') {
      super(message);
      this.code = code;
    }
  }

  const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const cloneJson = (v) => JSON.parse(JSON.stringify(v));
  const isRegExp = (v) => Object.prototype.toString.call(v) === '[object RegExp]';
  const plainJson = (v) => JSON.parse(JSON.stringify(v, (_k, x) => (isRegExp(x) ? String(x) : x)));

  function oneLine(v, max = 200) {
    return String(v ?? '')
      .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, max);
  }

  function cleanText(v, max, label) {
    const s = v == null ? '' : typeof v === 'string' ? v : String(v);
    if (s.length > max) throw new WorkshopError(`${label} quá dài (${s.length}/${max} ký tự)`, 'bad-payload');
    return s;
  }

  function intClamp(v, min, max, fallback) {
    const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN;
    return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
  }

  function posOrNull(v) {
    const n = intClamp(v, 0, 1000000, 0);
    return n > 0 ? n : null;
  }

  function randomHex(bytes) {
    const a = new Uint8Array(bytes);
    if (globalThis.crypto?.getRandomValues) {
      globalThis.crypto.getRandomValues(a);
    } else {
      for (let i = 0; i < bytes; i++) a[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join('');
  }

  function uuid() {
    const h = randomHex(16);
    const variant = ((parseInt(h[16], 16) & 3) | 8).toString(16);
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-${variant}${h.slice(17, 20)}-${h.slice(20, 32)}`;
  }

  function slugify(str) {
    const base = String(str ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48);
    return base || 'pack';
  }

  // ── Module 1: SHA-256 (WebCrypto + Pure-JS fallback cho HTTP LAN/Mobile) ─
  const sha256 = (() => {
    const K = new Uint32Array([
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
    ]);

    function encodeUtf8(str) {
      if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str);
      const utf8 = unescape(encodeURIComponent(str));
      const out = new Uint8Array(utf8.length);
      for (let i = 0; i < utf8.length; i++) out[i] = utf8.charCodeAt(i);
      return out;
    }

    function sha256Bytes(bytes) {
      const h = new Uint32Array([
        0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
        0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
      ]);
      const len = bytes.length;
      const total = (((len + 9 + 63) >> 6) << 6) >>> 0;
      const buf = new Uint8Array(total);
      buf.set(bytes);
      buf[len] = 0x80;
      const view = new DataView(buf.buffer);
      view.setUint32(total - 8, Math.floor(len / 0x20000000));
      view.setUint32(total - 4, (len << 3) >>> 0);
      const w = new Uint32Array(64);
      for (let off = 0; off < total; off += 64) {
        for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4);
        for (let i = 16; i < 64; i++) {
          const a = w[i - 15];
          const b = w[i - 2];
          const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3);
          const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
          w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
        }
        let [a, b, c, d, e, f, g, hh] = h;
        for (let i = 0; i < 64; i++) {
          const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
          const ch = (e & f) ^ (~e & g);
          const t1 = (hh + S1 + ch + K[i] + w[i]) | 0;
          const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
          const maj = (a & b) ^ (a & c) ^ (b & c);
          const t2 = (S0 + maj) | 0;
          hh = g;
          g = f;
          f = e;
          e = (d + t1) | 0;
          d = c;
          c = b;
          b = a;
          a = (t1 + t2) | 0;
        }
        h[0] += a; h[1] += b; h[2] += c; h[3] += d;
        h[4] += e; h[5] += f; h[6] += g; h[7] += hh;
      }
      const out = new Uint8Array(32);
      const ov = new DataView(out.buffer);
      for (let i = 0; i < 8; i++) ov.setUint32(i * 4, h[i]);
      return out;
    }

    const toHex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

    async function hex(text, cryptoObj = globalThis.crypto) {
      const bytes = encodeUtf8(String(text ?? ''));
      if (cryptoObj?.subtle) {
        try {
          return toHex(new Uint8Array(await cryptoObj.subtle.digest('SHA-256', bytes)));
        } catch {
          // Fallback pure JS
        }
      }
      return toHex(sha256Bytes(bytes));
    }

    function hexSync(text) {
      return toHex(sha256Bytes(encodeUtf8(String(text ?? ''))));
    }

    return { bytes: sha256Bytes, hex, hexSync };
  })();

  // ── Module 2: Bảo mật (analyzeCode + Khóa bảo vệ lõi) ──────────────────
  const security = (() => {
    const REMOTE_PATTERNS = [
      /\bimport\s*(?:[\w*{}\s,$]+?\s*from\s*)?['"`](https?:\/\/[^'"`\s]+)['"`]/g,
      /\bimport\s*\(\s*['"`](https?:\/\/[^'"`\s]+)['"`]\s*\)/g,
      /<script\b[^>]*?\bsrc\s*=\s*['"]?(https?:\/\/[^'"\s>]+)/gi,
      /\$\.getScript\s*\(\s*['"`](https?:\/\/[^'"`\s]+)/g,
      /\bimportScripts\s*\(\s*['"`](https?:\/\/[^'"`\s]+)/g,
      /<link\b[^>]*?\bhref\s*=\s*['"]?(https?:\/\/[^'"\s>]+\.m?js\b[^'"\s>]*)/gi,
    ];
    const DYNAMIC_EXEC = /\beval\s*\(|\bFunction\s*\(|\bimport\s*\(\s*[^'"`\s)]/;
    const ANY_URL = /['"`](https?:\/\/[^'"`\s]+)['"`]/g;
    const CODE_PATTERNS = [/<script\b/i, /<%[\s\S]*?%>/, /<[a-z][^>]*\son[a-z]+\s*=/i, /\bjavascript\s*:/i];
    const BIDI_RE = /[\u202a-\u202e\u2066-\u2069]/;

    function remoteUrls(txt) {
      const urls = new Set();
      for (const re of REMOTE_PATTERNS) {
        re.lastIndex = 0;
        for (const m of txt.matchAll(re)) if (!BUILTIN_RUNTIME_URLS.has(m[1])) urls.add(m[1]);
      }
      if (DYNAMIC_EXEC.test(txt)) {
        ANY_URL.lastIndex = 0;
        for (const m of txt.matchAll(ANY_URL)) if (!BUILTIN_RUNTIME_URLS.has(m[1])) urls.add(m[1]);
      }
      return [...urls].slice(0, 30);
    }

    function stringsOf(kind, data) {
      if (!data) return [];
      if (kind === 'script') return [data.content];
      if (kind === 'regex') return [data.replace_string, data.find_regex];
      if (isWbKind(kind)) return [data.content];
      if (kind === 'talent') {
        const list = Array.isArray(data.items) ? data.items : [];
        return [data.packName, ...list.flatMap((x) => [x?.name, x?.summary, x?.description])];
      }
      if (kind === 'save') return [data.name, JSON.stringify(data.draft || {})];
      return [];
    }

    function analyzeCode(kind, data) {
      const texts = stringsOf(kind, data).filter((t) => typeof t === 'string' && t);
      const hiddenChars = texts.some((t) => BIDI_RE.test(t));
      if (kind === 'talent' || kind === 'save') {
        return { flag: 'none', urls: [], hiddenChars };
      }
      const urls = texts.flatMap(remoteUrls);
      const isCode = kind === 'script' || urls.length > 0 || texts.some((t) => CODE_PATTERNS.some((re) => re.test(t)));
      return {
        flag: urls.length ? 'remote' : isCode ? 'code' : 'none',
        urls: [...new Set(urls)],
        hiddenChars,
      };
    }

    function isCoreScript(nameOrObj, ownId = null) {
      if (!nameOrObj) return false;
      if (typeof nameOrObj === 'object') {
        const id = String(nameOrObj.id ?? '');
        const nm = oneLine(nameOrObj.name, 200);
        if (id && (CORE_SCRIPT_IDS.has(id) || (ownId && id === ownId))) return true;
        return CORE_SCRIPT_NAMES.has(nm);
      }
      const s = oneLine(nameOrObj, 200);
      return CORE_SCRIPT_NAMES.has(s) || CORE_SCRIPT_IDS.has(s) || (!!ownId && s === ownId);
    }

    function isCoreRegex(nameOrObj) {
      if (!nameOrObj) return false;
      if (typeof nameOrObj === 'object') {
        const id = String(nameOrObj.id ?? '');
        const nm = oneLine(nameOrObj.script_name ?? nameOrObj.scriptName, 200);
        if (id && CORE_REGEX_IDS.has(id)) return true;
        return CORE_REGEX_NAMES.has(nm);
      }
      const s = oneLine(nameOrObj, 200);
      return CORE_REGEX_NAMES.has(s) || CORE_REGEX_IDS.has(s);
    }

    return { analyzeCode, isCoreScript, isCoreRegex };
  })();

  // ── Module 3: Chuẩn hóa dữ liệu & tự động bọc file ST gốc ───────────────
  const normalizer = (() => {
    const LOGIC = ['and_any', 'not_all', 'not_any', 'and_all'];
    const POSITION = [
      'before_character_definition',
      'after_character_definition',
      'before_author_note',
      'after_author_note',
      'at_depth',
      'before_example_messages',
      'after_example_messages',
      'outlet',
    ];
    const ST_POS_NUM = [
      'before_character_definition',
      'after_character_definition',
      'before_author_note',
      'after_author_note',
      'at_depth',
      'before_example_messages',
      'after_example_messages',
      'outlet',
    ];
    const ST_POS_STR = {
      before_char: 'before_character_definition',
      after_char: 'after_character_definition',
      before_an: 'before_author_note',
      after_an: 'after_author_note',
      before_em: 'before_example_messages',
      after_em: 'after_example_messages',
    };
    const ROLE = ['system', 'user', 'assistant'];
    const LIMITS = { name: 200, keys: 500, entryContent: 2000000, regexFind: 200000, regexReplace: 4000000, scriptContent: 16000000, scriptData: 1000000 };
    const EXTRA_DEFAULTS = {
      addMemo: true,
      matchPersonaDescription: false,
      matchCharacterDescription: false,
      matchCharacterPersonality: false,
      matchCharacterDepthPrompt: false,
      matchScenario: false,
      matchCreatorNotes: false,
      group: '',
      groupOverride: false,
      groupWeight: 100,
      caseSensitive: null,
      matchWholeWords: null,
      useGroupScoring: null,
      automationId: '',
      ignoreBudget: false,
      outletName: '',
      triggers: [],
      characterFilter: { isExclude: false, names: [], tags: [] },
    };

    const strList = (v, max) => (Array.isArray(v) ? v : []).map((x) => String(x ?? '')).filter(Boolean).slice(0, max);
    const keyList = (v) =>
      (Array.isArray(v) ? v : [])
        .map((k) => (isRegExp(k) ? String(k) : String(k ?? '')))
        .filter((k) => k.trim())
        .slice(0, LIMITS.keys);

    function mapStLogic(v) {
      if (LOGIC.includes(v)) return v;
      if (typeof v === 'number' && LOGIC[v]) return LOGIC[v];
      return 'and_any';
    }

    function mapStRole(v) {
      if (v === 'model' || v === 2) return 'assistant';
      if (v === 1) return 'user';
      if (v === 0) return 'system';
      return ROLE.includes(v) ? v : 'system';
    }

    function mapStPosType(rawPos, extPos) {
      if (typeof extPos === 'number' && ST_POS_NUM[extPos]) return ST_POS_NUM[extPos];
      if (typeof rawPos === 'number' && ST_POS_NUM[rawPos]) return ST_POS_NUM[rawPos];
      if (typeof rawPos === 'string') {
        if (POSITION.includes(rawPos)) return rawPos;
        if (ST_POS_STR[rawPos]) return ST_POS_STR[rawPos];
      }
      return 'after_character_definition';
    }

    function normalizeExtras(e) {
      const ext = isObj(e.extensions) ? e.extensions : {};
      const out = {};
      for (const [k, d] of Object.entries(EXTRA_DEFAULTS)) {
        const snake = k.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);
        const v = e[k] !== undefined ? e[k] : ext[k] !== undefined ? ext[k] : ext[snake];
        if (k === 'characterFilter') {
          const cf = isObj(v) ? v : {};
          out[k] = { isExclude: !!cf.isExclude, names: strList(cf.names, 200), tags: strList(cf.tags, 200) };
        } else if (k === 'triggers') {
          out[k] = strList(v, 20);
        } else if (k === 'groupWeight') {
          out[k] = intClamp(v, 0, 1000000, d);
        } else if (typeof d === 'string') {
          out[k] = v == null ? d : String(v).slice(0, 1000);
        } else if (d === null) {
          out[k] = v === true ? true : v === false ? false : null;
        } else {
          out[k] = v == null ? d : !!v;
        }
      }
      return out;
    }

    function normalizeEntry(e) {
      if (!isObj(e)) throw new WorkshopError('Định dạng mục Worldbook không đúng', 'bad-payload');
      const ext = isObj(e.extensions) ? e.extensions : {};
      const hasThStrategy = isObj(e.strategy);
      const hasThPosition = isObj(e.position);
      const s = hasThStrategy ? e.strategy : {};
      const second = isObj(s.keys_secondary) ? s.keys_secondary : {};
      const p = hasThPosition ? e.position : {};
      const r = isObj(e.recursion) ? e.recursion : {};
      const f = isObj(e.effect) ? e.effect : {};
      const content = cleanText(e.content, LIMITS.entryContent, 'Nội dung mục');

      const stType = hasThStrategy
        ? (['constant', 'selective', 'vectorized'].includes(s.type) ? s.type : 'selective')
        : (e.constant ? 'constant' : (e.vectorized || ext.vectorized) ? 'vectorized' : 'selective');
      const rawKeys = hasThStrategy ? s.keys : (e.key ?? e.keys ?? []);
      const rawSecKeys = hasThStrategy ? second.keys : (e.keysecondary ?? e.secondary_keys ?? []);
      const rawLogic = hasThStrategy ? second.logic : (e.selectiveLogic ?? ext.selectiveLogic);
      const rawScanDepth = hasThStrategy ? s.scan_depth : (e.scanDepth ?? ext.scan_depth);

      const posType = hasThPosition
        ? (POSITION.includes(p.type) ? p.type : 'after_character_definition')
        : mapStPosType(e.position, ext.position);
      const posRole = hasThPosition ? mapStRole(p.role) : mapStRole(e.role !== undefined ? e.role : ext.role);
      const posDepth = hasThPosition ? intClamp(p.depth, 0, 10000, 4) : intClamp(e.depth ?? ext.depth, 0, 10000, 4);
      const posOrder = hasThPosition ? intClamp(p.order, -1000000, 1000000, 100) : intClamp(e.order ?? e.insertion_order, -1000000, 1000000, 100);

      const enabled = e.enabled !== undefined ? e.enabled !== false : e.disable !== true;
      const delayUntilRaw = isObj(e.recursion) ? r.delay_until : (e.delayUntilRecursion ?? ext.delay_until_recursion);

      return {
        ...normalizeExtras(e),
        name: oneLine(e.name ?? e.comment, LIMITS.name) || oneLine(content, 28) || 'Mục chưa đặt tên',
        enabled,
        strategy: {
          type: stType,
          keys: keyList(rawKeys),
          keys_secondary: { logic: mapStLogic(rawLogic), keys: keyList(rawSecKeys) },
          scan_depth: rawScanDepth == null || rawScanDepth === 'same_as_global' ? 'same_as_global' : intClamp(rawScanDepth, 0, 1000, 'same_as_global'),
        },
        position: {
          type: posType,
          role: posRole,
          depth: posDepth,
          order: posOrder,
        },
        content,
        probability: intClamp(e.probability ?? ext.probability, 0, 100, 100),
        recursion: {
          prevent_incoming: true,
          prevent_outgoing: true,
          delay_until: delayUntilRaw == null || delayUntilRaw === false ? null : intClamp(delayUntilRaw, 1, 100, 1),
        },
        effect: {
          sticky: posOrNull(isObj(e.effect) ? f.sticky : (e.sticky ?? ext.sticky)),
          cooldown: posOrNull(isObj(e.effect) ? f.cooldown : (e.cooldown ?? ext.cooldown)),
          delay: posOrNull(isObj(e.effect) ? f.delay : (e.delay ?? ext.delay)),
        },
      };
    }

    function normalizeRegex(r) {
      if (!isObj(r)) throw new WorkshopError('Định dạng regex không đúng', 'bad-payload');
      const isNative = r.scriptName !== undefined || r.findRegex !== undefined || Array.isArray(r.placement);
      const plc = Array.isArray(r.placement) ? r.placement : [2];
      const src = isObj(r.source)
        ? r.source
        : {
            user_input: plc.includes(1),
            ai_output: plc.includes(2),
            slash_command: plc.includes(3),
            world_info: plc.includes(5),
            reasoning: plc.includes(6),
          };
      const dst = isObj(r.destination)
        ? r.destination
        : {
            display: isNative ? r.markdownOnly !== false : false,
            prompt: isNative ? !!r.promptOnly : false,
          };
      const depth = (v) => (v == null || v === '' ? null : intClamp(v, -1, 1000000, null));
      const trims = Array.isArray(r.trim_strings) ? r.trim_strings : (Array.isArray(r.trimStrings) ? r.trimStrings : []);
      return {
        id: typeof r.id === 'string' && r.id.trim() ? oneLine(r.id, 100) : null,
        script_name: oneLine(r.script_name ?? r.scriptName, LIMITS.name) || 'Regex chưa đặt tên',
        enabled: r.enabled !== undefined ? r.enabled !== false : r.disabled !== true,
        find_regex: cleanText(r.find_regex ?? r.findRegex ?? '', LIMITS.regexFind, 'Regex tìm kiếm'),
        replace_string: cleanText(r.replace_string ?? r.replaceString ?? '', LIMITS.regexReplace, 'Nội dung thay thế'),
        trim_strings: trims.map(String).filter(Boolean).slice(0, 100),
        source: {
          user_input: !!src.user_input,
          ai_output: !!src.ai_output,
          slash_command: !!src.slash_command,
          world_info: !!src.world_info,
          reasoning: !!src.reasoning,
        },
        destination: { display: !!dst.display, prompt: !!dst.prompt },
        run_on_edit: !!(r.run_on_edit ?? r.runOnEdit),
        min_depth: depth(r.min_depth ?? r.minDepth),
        max_depth: depth(r.max_depth ?? r.maxDepth),
      };
    }

    function normalizeScript(s) {
      if (!isObj(s)) throw new WorkshopError('Định dạng kịch bản không đúng', 'bad-payload');
      const button = isObj(s.button) ? s.button : {};
      const data = isObj(s.data) ? s.data : {};
      if (JSON.stringify(data).length > LIMITS.scriptData) throw new WorkshopError('Dữ liệu đi kèm kịch bản quá lớn', 'bad-payload');
      return {
        type: 'script',
        enabled: s.enabled !== false,
        name: oneLine(s.name, LIMITS.name) || 'Kịch bản chưa đặt tên',
        id: typeof s.id === 'string' && s.id.trim() ? oneLine(s.id, 100) : null,
        content: cleanText(s.content ?? '', LIMITS.scriptContent, 'Nội dung kịch bản'),
        info: cleanText(s.info ?? '', 50000, 'Mô tả kịch bản'),
        button: {
          enabled: button.enabled !== false,
          buttons: (Array.isArray(button.buttons) ? button.buttons : [])
            .filter(isObj)
            .map((b) => ({ name: oneLine(b.name, 100), visible: b.visible !== false }))
            .filter((b) => b.name)
            .slice(0, 50),
        },
        data,
        export_with: { data: s.export_with?.data !== false, button: s.export_with?.button !== false },
      };
    }

    function normalizeTalentItem(raw, idx = 0) {
      if (!isObj(raw)) throw new WorkshopError(`Thiên phú thứ ${idx + 1} sai định dạng`, 'bad-payload');
      const name = oneLine(raw.name ?? raw['Tên gọi'] ?? raw['Tên'], 80);
      if (!name) throw new WorkshopError(`Thiên phú thứ ${idx + 1} thiếu tên`, 'bad-payload');
      const description = cleanText(raw.description ?? raw['Mô tả'] ?? raw['Hiệu quả'] ?? '', 12000, `Mô tả thiên phú "${name}"`).trim();
      if (!description) throw new WorkshopError(`Thiên phú "${name}" thiếu mô tả`, 'bad-payload');
      const summary = oneLine(raw.summary ?? raw['Tóm tắt'] ?? description, 200);
      const tier = oneLine(raw.tier ?? raw['Phẩm cấp'] ?? '', 30);
      const category = oneLine(raw.category ?? raw['Phân loại'] ?? 'Cộng Đồng', 40) || 'Cộng Đồng';
      return { name, tier, category, summary, description };
    }

    function normalizeTalentPack(raw) {
      if (!isObj(raw)) throw new WorkshopError('Gói Thiên Phú sai định dạng', 'bad-payload');
      const packName = oneLine(raw.packName ?? raw['Tên gói'] ?? raw.name, 60);
      if (!packName) throw new WorkshopError('Gói Thiên Phú thiếu "packName"', 'bad-payload');
      const list = Array.isArray(raw.items) ? raw.items : (Array.isArray(raw['Danh sách']) ? raw['Danh sách'] : null);
      if (!Array.isArray(list) || !list.length) throw new WorkshopError(`Gói Thiên Phú "${packName}" phải có ít nhất 1 thiên phú`, 'bad-payload');
      if (list.length > TALENT_PACK_LIMIT) throw new WorkshopError(`Gói Thiên Phú "${packName}" tối đa ${TALENT_PACK_LIMIT} mục (hiện ${list.length})`, 'bad-payload');
      const seen = new Set();
      const items = list.map((it, idx) => {
        const norm = normalizeTalentItem(it, idx);
        if (seen.has(norm.name)) throw new WorkshopError(`Thiên phú "${norm.name}" bị lặp trong gói "${packName}"`, 'bad-payload');
        seen.add(norm.name);
        return norm;
      });
      return { packName, items };
    }

    function normalizeDraft(d) {
      if (!isObj(d)) throw new WorkshopError('Nội dung bản lưu không phải đối tượng hợp lệ', 'bad-payload');
      const serialized = JSON.stringify(d);
      if (serialized.length > SAVE_DRAFT_MAX) throw new WorkshopError('Bản lưu vượt quá giới hạn 64 KB', 'bad-payload');
      const attrs = isObj(d.attrs) ? d.attrs : {};
      return {
        park: oneLine(d.park, 60),
        customParkName: oneLine(d.customParkName, 60),
        customParkTraits: cleanText(d.customParkTraits ?? '', 4000, 'Đặc điểm Lạc Viên'),
        race: oneLine(d.race, 60),
        beast: oneLine(d.beast, 40),
        customRace: oneLine(d.customRace, 60),
        talent: oneLine(d.talent, 160),
        customTalent: oneLine(d.customTalent, 80),
        talentDesc: cleanText(d.talentDesc ?? '', 12000, 'Mô tả thiên phú bản lưu'),
        job: oneLine(d.job, 80),
        contractId: oneLine(d.contractId, 32),
        difficulty: oneLine(d.difficulty || '30', 16),
        attrs: {
          con: intClamp(attrs.con, 0, 20, 0),
          int: intClamp(attrs.int, 0, 20, 0),
          cha: intClamp(attrs.cha, 0, 20, 0),
          str: intClamp(attrs.str, 0, 20, 0),
          agi: intClamp(attrs.agi, 0, 20, 0),
          luk: intClamp(attrs.luk, 0, 20, 0),
        },
      };
    }

    function normalizeSave(s) {
      if (!isObj(s)) throw new WorkshopError('Định dạng bản lưu không đúng', 'bad-payload');
      const name = oneLine(s.name ?? s['Tên'], 50) || 'Build Mở Đầu';
      const draft = normalizeDraft(s.draft ?? s['Bản nháp']);
      return { name, draft };
    }

    function normalizePartData(kind, data) {
      if (kind === 'talent') return normalizeTalentPack(data);
      if (isWbKind(kind)) return normalizeEntry(data);
      if (kind === 'save') return normalizeSave(data);
      if (kind === 'script') return normalizeScript(data);
      if (kind === 'regex') return normalizeRegex(data);
      throw new WorkshopError(`Loại thành phần không hỗ trợ: ${kind}`, 'bad-payload');
    }

    function contentOf(kind, data) {
      if (isWbKind(kind)) {
        const { enabled, addMemo, uid, extra, recursion, ...rest } = data;
        return rest;
      }
      if (kind === 'regex') {
        const { id, enabled, ...rest } = data;
        return rest;
      }
      if (kind === 'script') {
        const { id, enabled, data: _d, export_with, info, ...rest } = data;
        return rest;
      }
      return data;
    }

    function stableStringify(val) {
      if (val === null || typeof val !== 'object') return JSON.stringify(val) ?? 'null';
      if (Array.isArray(val)) return `[${val.map(stableStringify).join(',')}]`;
      const keys = Object.keys(val).filter((k) => val[k] !== undefined).sort();
      return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(val[k])}`).join(',')}}`;
    }

    async function hashOf(kind, obj) {
      try {
        const norm = normalizePartData(kind, obj);
        return await sha256.hex(`${kind}:${stableStringify(contentOf(kind, norm))}`);
      } catch {
        return null;
      }
    }

    function partDisplayName(kind, data, fallback = '') {
      if (kind === 'talent') return data.packName || fallback || 'Gói Thiên Phú';
      if (kind === 'character') return data.name || fallback || 'Nhân Vật';
      if (kind === 'entry') return data.name || fallback || 'Mục Worldbook';
      if (kind === 'save') return data.name || fallback || 'Bản Lưu Mở Đầu';
      if (kind === 'script') return data.name || fallback || 'Kịch Bản';
      if (kind === 'regex') return data.script_name || fallback || 'Regex';
      return fallback || KIND_LABEL[kind] || kind;
    }

    function wrapWorldbookObj(obj, fileName = '') {
      const arr = Array.isArray(obj.entries) ? obj.entries : Object.values(obj.entries || {});
      if (!arr.length) throw new WorkshopError('Tệp Worldbook này không có mục nào', 'bad-payload');
      const rawTitle = oneLine(obj.name || fileName.replace(/\.json$/i, ''), 70) || 'Worldbook Nhập Cục Bộ';
      const id = `wb-${slugify(rawTitle)}-${sha256.hexSync(stableStringify(arr.slice(0, 5))).slice(0, 6)}`;
      return {
        format: 'lhnv-workshop-pack',
        schema: 1,
        autoWrapped: 'Sổ Thế Giới gốc SillyTavern',
        work: {
          id,
          title: rawTitle,
          version: 1,
          author: { name: 'Nhập từ tệp Worldbook SillyTavern' },
          summary: `Tự động chuyển đổi ${arr.length} mục từ tệp Worldbook gốc SillyTavern.`,
          tags: ['Thế Giới Phái Sinh', 'Worldbook'],
          wbMode: 'separate',
          bookName: `LHNV · ${rawTitle}`.slice(0, 60),
        },
        parts: arr.map((e) => ({ kind: 'entry', op: 'add', data: normalizeEntry(e) })),
      };
    }

    function wrapRegexList(list, fileName = '') {
      const items = list.filter((r) => isObj(r) && (r.findRegex !== undefined || r.find_regex !== undefined));
      if (!items.length) throw new WorkshopError('Không tìm thấy mục Regex hợp lệ trong tệp', 'bad-payload');
      const rawTitle = oneLine((items.length === 1 ? (items[0].scriptName ?? items[0].script_name) : '') || fileName.replace(/\.json$/i, ''), 70) || 'Regex Nhập Cục Bộ';
      const id = `rx-${slugify(rawTitle)}-${sha256.hexSync(stableStringify(items)).slice(0, 6)}`;
      return {
        format: 'lhnv-workshop-pack',
        schema: 1,
        autoWrapped: 'Regex gốc SillyTavern',
        work: {
          id,
          title: rawTitle,
          version: 1,
          author: { name: 'Nhập từ tệp Regex SillyTavern' },
          summary: `Tự động chuyển đổi ${items.length} Regex từ tệp SillyTavern.`,
          tags: ['Regex'],
        },
        parts: items.map((r) => ({ kind: 'regex', op: 'add', data: normalizeRegex(r) })),
      };
    }

    function wrapCharacterCard(obj, fileName = '') {
      const cd = isObj(obj.data) ? obj.data : obj;
      const charName = oneLine(cd.name || fileName.replace(/\.json$/i, ''), 70) || 'Nhân Vật Mới';
      const sections = [
        cd.description ? `### Mô tả\n${String(cd.description).trim()}` : '',
        cd.personality ? `### Tính cách\n${String(cd.personality).trim()}` : '',
        cd.scenario ? `### Bối cảnh\n${String(cd.scenario).trim()}` : '',
        cd.first_mes ? `### Lời mở đầu\n${String(cd.first_mes).trim()}` : '',
      ].filter(Boolean);
      const content = (sections.join('\n\n') || charName).slice(0, 120000);
      const parts = [
        {
          kind: 'character',
          op: 'add',
          data: normalizeEntry({
            name: `[mvu_plot]Nhân Vật: ${charName}`,
            enabled: true,
            strategy: { type: 'selective', keys: [charName] },
            position: { type: 'before_character_definition', role: 'system', depth: 4, order: 201 },
            content,
          }),
        },
      ];
      const bookEntries = isObj(cd.character_book)
        ? (Array.isArray(cd.character_book.entries) ? cd.character_book.entries : isObj(cd.character_book.entries) ? Object.values(cd.character_book.entries) : [])
        : [];
      for (const e of bookEntries.slice(0, 200)) {
        parts.push({ kind: 'entry', op: 'add', data: normalizeEntry(e) });
      }
      const id = `char-${slugify(charName)}-${sha256.hexSync(charName + content.slice(0, 200)).slice(0, 6)}`;
      return {
        format: 'lhnv-workshop-pack',
        schema: 1,
        autoWrapped: 'Thẻ Nhân Vật gốc SillyTavern',
        work: {
          id,
          title: charName,
          version: 1,
          author: { name: oneLine(cd.creator, 60) || 'Nhập từ Thẻ Nhân Vật ST' },
          summary: oneLine(cd.creator_notes || `Hồ sơ nhân vật "${charName}" nhập từ Thẻ Nhân Vật SillyTavern.`, 200),
          tags: ['Nhân Vật'],
          wbMode: 'separate',
          bookName: `LHNV · Nhân Vật · ${charName}`.slice(0, 60),
        },
        parts,
      };
    }

    function parseIncoming(rawInput, opts = {}) {
      let obj = rawInput;
      if (typeof rawInput === 'string') {
        const cleaned = rawInput.replace(/^\uFEFF/u, '').trim();
        if (!cleaned) throw new WorkshopError('Nội dung gói trống', 'bad-payload');
        try {
          obj = JSON.parse(cleaned);
        } catch (err) {
          throw new WorkshopError(`JSON không hợp lệ: ${err.message}`, 'bad-json');
        }
      }
      if (Array.isArray(obj) && obj.length && (obj[0]?.findRegex !== undefined || obj[0]?.find_regex !== undefined)) {
        obj = wrapRegexList(obj, opts.fileName || '');
      } else if (isObj(obj) && !obj.format) {
        const cd = isObj(obj.data) ? obj.data : obj;
        const isCard =
          (typeof obj.spec === 'string' && obj.spec.startsWith('chara_card')) ||
          (isObj(cd) && typeof cd.name === 'string' && cd.name.trim() && (typeof cd.description === 'string' || typeof cd.personality === 'string') && (cd.first_mes !== undefined || cd.scenario !== undefined || cd.creator !== undefined));
        if (isCard) {
          obj = wrapCharacterCard(obj, opts.fileName || '');
        } else if (isObj(obj.entries) || Array.isArray(obj.entries)) {
          obj = wrapWorldbookObj(obj, opts.fileName || '');
        } else if (obj.findRegex !== undefined || obj.find_regex !== undefined) {
          obj = wrapRegexList([obj], opts.fileName || '');
        }
      }
      if (!isObj(obj) || obj.format !== 'lhnv-workshop-pack') {
        throw new WorkshopError('Tệp không đúng chuẩn "lhnv-workshop-pack" (hoặc Thẻ Nhân Vật/Worldbook/Regex SillyTavern)', 'bad-format');
      }
      if (Number(obj.schema || 1) > 1) {
        throw new WorkshopError('Gói này thuộc schema phiên bản mới hơn, vui lòng cập nhật card LHNV trước', 'unsupported-schema');
      }
      const w = obj.work;
      if (!isObj(w)) throw new WorkshopError('Gói thiếu thông tin "work"', 'bad-payload');
      const id = String(w.id ?? '').trim();
      if (!/^[A-Za-z0-9_-]{2,64}$/.test(id)) {
        throw new WorkshopError('Mã gói work.id phải dài 2-64 ký tự (chỉ gồm A-Z, a-z, 0-9, _, -)', 'bad-payload');
      }
      const version = Number(w.version ?? 1);
      if (!Number.isInteger(version) || version < 1) throw new WorkshopError('Phiên bản work.version phải là số nguyên >= 1', 'bad-payload');
      if (!Array.isArray(obj.parts) || !obj.parts.length) throw new WorkshopError('Gói phải có ít nhất 1 thành phần trong parts', 'bad-payload');
      if (obj.parts.length > MAX_PARTS) throw new WorkshopError(`Gói vượt quá giới hạn ${MAX_PARTS} thành phần`, 'bad-payload');

      const work = {
        id,
        title: oneLine(w.title, 80) || id,
        version,
        author: {
          name: oneLine(w.author?.name ?? w.author, 60) || 'Ẩn danh',
          discordId: oneLine(w.author?.discordId, 40),
        },
        summary: oneLine(w.summary, 300),
        tags: (Array.isArray(w.tags) ? w.tags : []).map((t) => oneLine(t, 24)).filter(Boolean).slice(0, 8),
        wbMode: (opts.wbModeOverride ?? w.wbMode) === 'merge' ? 'merge' : 'separate',
        bookName: oneLine(opts.bookNameOverride ?? w.bookName, 60) || null,
      };

      const seenPartIds = new Set();
      const parts = obj.parts.map((rawPart, idx) => {
        if (!isObj(rawPart) || !KINDS.includes(rawPart.kind)) {
          throw new WorkshopError(`Thành phần #${idx + 1} có loại không hợp lệ (${rawPart?.kind})`, 'bad-payload');
        }
        const op = rawPart.op || 'add';
        if (!KIND_OPS[rawPart.kind].includes(op)) {
          throw new WorkshopError(`Thành phần #${idx + 1} (${rawPart.kind}) không hỗ trợ thao tác "${op}"`, 'bad-payload');
        }
        const rawPartId = rawPart.id != null ? String(rawPart.id) : String(idx + 1);
        let partId = rawPartId;
        if (seenPartIds.has(partId)) {
          let n = 2;
          while (seenPartIds.has(`${rawPartId}#${n}`)) n++;
          partId = `${rawPartId}#${n}`;
        }
        seenPartIds.add(partId);
        let target = null;
        if (op !== 'add') {
          const t = isObj(rawPart.target) ? rawPart.target : {};
          const tName = oneLine(t.name ?? t.key ?? rawPart.name, LIMITS.name);
          const tKey = oneLine(t.key ?? t.id ?? tName, LIMITS.name);
          if (!tKey && !tName) throw new WorkshopError(`Thành phần #${idx + 1} (${op}) thiếu "target.name" hoặc "target.id"`, 'bad-payload');
          target = { key: tKey || tName, name: tName || tKey, alt: t.alt != null ? String(t.alt) : null, hash: t.hash || null };
        }
        const data = op === 'disable' ? null : normalizePartData(rawPart.kind, rawPart.data);
        const name = data ? partDisplayName(rawPart.kind, data, oneLine(rawPart.name, LIMITS.name)) : (target?.name || KIND_LABEL[rawPart.kind]);
        return {
          id: partId,
          index: idx,
          kind: rawPart.kind,
          op,
          name,
          target,
          data,
        };
      });

      return { work, parts, autoWrapped: obj.autoWrapped || null };
    }

    return {
      normalizeEntry,
      normalizeRegex,
      normalizeScript,
      normalizeTalentPack,
      normalizeSave,
      normalizeDraft,
      normalizePartData,
      stableStringify,
      hashOf,
      partDisplayName,
      parseIncoming,
      wrapWorldbookObj,
    };
  })();

  // ── Module 4: Kết nối host SillyTavern & Tavern Helper ──────────────────
  function resolveHostWindow(scriptWindow) {
    try {
      const p = scriptWindow.parent;
      if (p && p !== scriptWindow && p.document?.documentElement) return p;
    } catch {
      // ignore cross-origin
    }
    return scriptWindow;
  }

  function helperApi(scriptWindow, hostWindow) {
    return (name) => {
      try {
        const local = scriptWindow?.[name];
        if (typeof local === 'function') return local.bind(scriptWindow);
      } catch { /* ignore */ }
      try {
        const glob = globalThis?.[name];
        if (typeof glob === 'function') return glob.bind(globalThis);
      } catch { /* ignore */ }
      try {
        const helper = hostWindow?.TavernHelper?.[name];
        if (typeof helper === 'function') return helper.bind(hostWindow.TavernHelper);
      } catch { /* ignore */ }
      try {
        const onHost = hostWindow?.[name];
        if (typeof onHost === 'function') return onHost.bind(hostWindow);
      } catch { /* ignore */ }
      return null;
    };
  }

  function createTavern(scriptWindow) {
    const win = resolveHostWindow(scriptWindow);
    const api = helperApi(scriptWindow, win);
    const stCtx = () => {
      try { return win.SillyTavern?.getContext?.() ?? null; } catch { return null; }
    };
    const safe = (fn) => { try { return fn(); } catch { return null; } };
    const need = (name) => {
      const fn = api(name);
      if (!fn) throw new WorkshopError(`Trợ lý Tửu Quán thiếu hàm "${name}" (hãy cập nhật Tavern Helper >= 4.11)`, 'missing-api');
      return fn;
    };
    const saveSettings = async () => {
      for (const get of [() => scriptWindow?.builtin, () => win.TavernHelper?.builtin]) {
        try {
          const fn = get()?.saveSettings;
          if (typeof fn === 'function') { await fn(); return; }
        } catch { /* ignore */ }
      }
    };
    const saveChar = () => {
      try {
        const ctx = stCtx();
        if (typeof ctx?.saveCharacterDebounced === 'function') ctx.saveCharacterDebounced();
        else if (typeof ctx?.saveSettingsDebounced === 'function') ctx.saveSettingsDebounced();
      } catch { /* ignore */ }
    };
    const persisted = async (name, result) => {
      const ctx = stCtx();
      if (typeof ctx?.loadWorldInfo === 'function' && typeof ctx?.saveWorldInfo === 'function') {
        const data = await ctx.loadWorldInfo(name);
        if (!data) throw new WorkshopError(`Không đọc được Sổ Thế Giới "${name}" để lưu đĩa`, 'save-failed');
        await ctx.saveWorldInfo(name, data, true);
      }
      return result;
    };
    const CHAR = { type: 'character' };

    const caps = () => ({
      globalVars: !!(api('getVariables') && api('updateVariablesWith')),
      worldbook: !!(api('getWorldbookNames') && api('getWorldbook') && api('createWorldbook') && api('deleteWorldbook') && api('updateWorldbookWith') && api('createWorldbookEntries') && api('deleteWorldbookEntries') && api('getCharWorldbookNames') && api('rebindCharWorldbooks')),
      scripts: !!(api('getScriptTrees') && api('updateScriptTreesWith')),
      regexes: !!(api('getTavernRegexes') && api('updateTavernRegexesWith')),
    });

    let storage = null;
    try { storage = win.localStorage; } catch { try { storage = scriptWindow.localStorage; } catch { storage = null; } }

    return {
      win,
      doc: win.document || scriptWindow.document,
      storage,
      api,
      caps,
      version: () => ({
        st: safe(() => api('getTavernVersion')?.()) || safe(() => stCtx()?.version) || null,
        th: safe(() => api('getTavernHelperVersion')?.()) || null,
      }),
      charId: () => {
        const v = safe(() => api('getCurrentCharacterId')?.());
        return (v === undefined || v === null || v === '' || v === -1 || v === '-1') ? null : String(v);
      },
      charName: () => safe(() => api('getCurrentCharacterName')?.()) ?? '',
      scriptId: () => safe(() => api('getScriptId')?.()) ?? null,
      charBooks: () => need('getCharWorldbookNames')('current'),
      rebindBooks: async (books) => {
        const out = await need('rebindCharWorldbooks')('current', books);
        saveChar();
        return out;
      },
      bookNames: () => need('getWorldbookNames')(),
      saveChar,
      getBook: (name) => need('getWorldbook')(name),
      createBook: (name) => need('createWorldbook')(name),
      deleteBook: (name) => need('deleteWorldbook')(name),
      updateBook: async (name, updater) => persisted(name, await need('updateWorldbookWith')(name, updater, { render: 'debounced' })),
      addEntries: async (name, entries) => persisted(name, await need('createWorldbookEntries')(name, entries, { render: 'debounced' })),
      deleteEntries: async (name, pred) => persisted(name, await need('deleteWorldbookEntries')(name, pred, { render: 'debounced' })),
      canVerifyDisk: () => typeof stCtx()?.getRequestHeaders === 'function' && typeof win.fetch === 'function',
      savedEntries: async (name) => {
        const getHeaders = stCtx()?.getRequestHeaders;
        if (typeof getHeaders !== 'function' || typeof win.fetch !== 'function') return null;
        const res = await win.fetch(new URL('/api/worldinfo/get', win.location.href), {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({ name }),
          cache: 'no-cache',
        });
        if (!res.ok) throw new WorkshopError(`Không xác minh được dữ liệu Sổ Thế Giới "${name}" trên đĩa (${res.status})`, 'save-failed');
        const data = await res.json();
        return Object.values(data?.entries ?? {}).map((e) => ({ name: String(e?.comment ?? e?.name ?? ''), content: String(e?.content ?? '') }));
      },
      regexes: () => need('getTavernRegexes')(CHAR),
      updateRegexes: async (updater) => {
        const out = await need('updateTavernRegexesWith')(updater, CHAR);
        saveChar();
        return out;
      },
      scripts: () => need('getScriptTrees')(CHAR),
      updateScripts: async (updater) => {
        const out = await need('updateScriptTreesWith')(updater, CHAR);
        saveChar();
        return out;
      },
      getGlobal: () => {
        const fn = api('getVariables');
        return fn ? fn({ type: 'global' }) : null;
      },
      updateGlobal: async (updater) => {
        const fn = api('updateVariablesWith');
        if (!fn) return null;
        const out = await fn(updater, { type: 'global' });
        await saveSettings();
        return out;
      },
      saveSettings,
    };
  }

  // ── Module 5: Kho lưu trữ (State, Talents, Saves, Backups) ───────────────
  function createStores(tv) {
    // 5a. State
    const blankState = () => ({ v: 1, records: [], lastCheck: 0 });
    function readState() {
      let raw = null;
      try { raw = tv.getGlobal()?.[STATE_KEY] ?? null; } catch { raw = null; }
      if (!raw && tv.storage) {
        try { raw = JSON.parse(tv.storage.getItem(STATE_LS) || 'null'); } catch { raw = null; }
      }
      if (!isObj(raw) || raw.v !== 1 || !Array.isArray(raw.records)) return blankState();
      const copy = cloneJson(raw);
      return {
        v: 1,
        records: copy.records.filter((r) => isObj(r) && typeof r.workId === 'string' && Array.isArray(r.items)),
        lastCheck: Number(copy.lastCheck) || 0,
      };
    }
    async function writeState(state) {
      const value = cloneJson(state);
      try {
        if (tv.storage) tv.storage.setItem(STATE_LS, JSON.stringify(value));
      } catch { /* ignore */ }
      await tv.updateGlobal((vars) => ({ ...(isObj(vars) ? vars : {}), [STATE_KEY]: value }));
    }
    async function touchLastCheck(time) {
      try {
        await tv.updateGlobal((vars) => {
          const cur = vars?.[STATE_KEY];
          return isObj(cur) ? { ...vars, [STATE_KEY]: { ...cur, lastCheck: time } } : vars;
        });
      } catch { /* ignore */ }
    }

    // 5b. Talents store (Global + localStorage mirror, shared across card versions!)
    const talents = (() => {
      function cleanRow(r) {
        if (!isObj(r) || typeof r.key !== 'string') return null;
        const items = Array.isArray(r.items) ? r.items : [];
        if (!items.length) return null;
        return {
          key: r.key,
          workId: String(r.workId || ''),
          workTitle: String(r.workTitle || ''),
          version: Number(r.version) || 1,
          packName: oneLine(r.packName, 60) || 'Gói Thiên Phú',
          enabled: r.enabled !== false,
          items: cloneJson(items),
        };
      }
      function readRows() {
        let rows = null;
        try {
          const g = tv.getGlobal();
          const entry = g?.[TALENT_KEY];
          if (isObj(entry) && Array.isArray(entry.packs)) rows = entry.packs;
        } catch { /* ignore */ }
        if (!rows && tv.storage) {
          try {
            const ls = JSON.parse(tv.storage.getItem(TALENT_LS) || 'null');
            if (isObj(ls) && Array.isArray(ls.packs)) rows = ls.packs;
          } catch { /* ignore */ }
        }
        return Array.isArray(rows) ? rows.map(cleanRow).filter(Boolean) : [];
      }
      async function writeRows(updater) {
        const current = readRows();
        const next = updater(cloneJson(current)).map(cleanRow).filter(Boolean);
        const payload = { v: 1, packs: next };
        try {
          if (tv.storage) tv.storage.setItem(TALENT_LS, JSON.stringify(payload));
        } catch { /* ignore */ }
        await tv.updateGlobal((vars) => ({ ...(isObj(vars) ? vars : {}), [TALENT_KEY]: payload }));
        return next;
      }
      return {
        list: () => readRows(),
        activePacks: () => readRows().filter((p) => p.enabled !== false),
        activeItems: () => readRows().filter((p) => p.enabled !== false).flatMap((p) => p.items.map((it) => ({ ...it, packKey: p.key, packName: p.packName, workId: p.workId }))),
        async setWorkEnabled(workId, enabled) {
          let changedCount = 0;
          await writeRows((rows) => rows.map((r) => {
            if (r.workId !== workId) return r;
            changedCount++;
            return { ...r, enabled: !!enabled };
          }));
          return changedCount;
        },
        async addFromWork(work, packs) {
          const newRows = packs.map((p, ord) => ({
            key: `${work.id}:${ord}`,
            workId: work.id,
            workTitle: work.title,
            version: work.version,
            packName: p.packName,
            enabled: true,
            items: cloneJson(p.items),
          }));
          await writeRows((rows) => rows.filter((r) => r.workId !== work.id).concat(newRows));
          return newRows.map((r) => r.key);
        },
        async removeByWork(workId) {
          let removed = 0;
          await writeRows((rows) => {
            const out = rows.filter((r) => r.workId !== workId);
            removed = rows.length - out.length;
            return out;
          });
          return removed;
        },
        inspectClashes(packName, items, ignoreWorkId) {
          const others = readRows().filter((r) => r.workId !== ignoreWorkId);
          const samePackOwner = others.find((r) => r.packName === packName) || null;
          const otherNames = new Set();
          for (const r of others) for (const it of r.items) otherNames.add(it.name);
          const dupBuiltin = [];
          const dupWorkshop = [];
          for (const it of items || []) {
            if (BUILTIN_TALENT_NAMES.has(it.name)) dupBuiltin.push(it.name);
            if (otherNames.has(it.name)) dupWorkshop.push(it.name);
          }
          return { samePackOwner, dupBuiltin, dupWorkshop };
        },
      };
    })();

    // 5c. Saves store (Bản lưu Mở đầu [kscg])
    const saves = (() => {
      function cleanSave(x) {
        if (!isObj(x) || !isObj(x.draft)) return null;
        try {
          const norm = normalizer.normalizeSave(x);
          const out = {
            id: String(x.id || `s_${Date.now().toString(36)}_${randomHex(2)}`),
            name: norm.name,
            createdAt: String(x.createdAt || new Date().toISOString()),
            draft: norm.draft,
          };
          if (isObj(x.source) && x.source.workId) {
            out.source = {
              workId: String(x.source.workId),
              title: oneLine(x.source.title, 60),
              version: Number(x.source.version) || 1,
            };
          }
          return out;
        } catch {
          return null;
        }
      }
      function readList() {
        let rows = null;
        try {
          const g = tv.getGlobal();
          const entry = g?.[SAVE_KEY];
          if (isObj(entry) && Array.isArray(entry.list)) rows = entry.list;
        } catch { /* ignore */ }
        if (!rows && tv.storage) {
          try {
            const ls = JSON.parse(tv.storage.getItem(SAVE_LS) || 'null');
            if (isObj(ls) && Array.isArray(ls.list)) rows = ls.list;
          } catch { /* ignore */ }
        }
        return (Array.isArray(rows) ? rows.map(cleanSave).filter(Boolean) : [])
          .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
      }
      async function writeList(updater) {
        let meta = { ok: true };
        const cur = readList();
        const nextRaw = updater(cloneJson(cur));
        let nextList;
        if (isObj(nextRaw) && nextRaw.error) return { ok: false, ...nextRaw };
        if (isObj(nextRaw) && Array.isArray(nextRaw.list)) {
          nextList = nextRaw.list;
          meta = { ...nextRaw };
          delete meta.list;
        } else {
          nextList = nextRaw;
        }
        const cleaned = nextList.map(cleanSave).filter(Boolean);
        const payload = { v: 1, list: cleaned };
        try {
          if (tv.storage) tv.storage.setItem(SAVE_LS, JSON.stringify(payload));
        } catch { /* ignore */ }
        await tv.updateGlobal((vars) => ({ ...(isObj(vars) ? vars : {}), [SAVE_KEY]: payload }));
        return { ok: true, ...meta };
      }
      return {
        LIMIT: SAVE_LIMIT,
        list: () => readList(),
        get: (id) => readList().find((x) => x.id === id) || null,
        put(name, draft, opts = {}) {
          const cleanName = oneLine(name, 50);
          if (!cleanName) return Promise.resolve({ ok: false, error: 'Tên build không được để trống' });
          let normDraft;
          try { normDraft = normalizer.normalizeDraft(draft); } catch (err) { return Promise.resolve({ ok: false, error: err.message }); }
          return writeList((cur) => {
            const existing = cur.find((x) => !x.source && x.name === cleanName);
            if (existing && !opts.overwrite) {
              return { error: `Đã có bản lưu tên "${cleanName}"`, conflict: existing.id };
            }
            if (!existing && cur.length >= SAVE_LIMIT) {
              return { error: `Kho bản lưu đã đầy (${SAVE_LIMIT}/${SAVE_LIMIT}). Hãy xóa bớt bản lưu cũ.` };
            }
            const item = {
              id: existing ? existing.id : `s_${Date.now().toString(36)}_${randomHex(2)}`,
              name: cleanName,
              createdAt: new Date().toISOString(),
              draft: normDraft,
            };
            const list = existing ? cur.map((x) => (x === existing ? item : x)) : cur.concat(item);
            return { list, id: item.id, item };
          });
        },
        remove(id) {
          return writeList((cur) => ({ list: cur.filter((x) => x.id !== id) }));
        },
        addFromWork(work, items) {
          const src = { workId: work.id, title: work.title, version: work.version };
          return writeList((cur) => {
            const rest = cur.filter((x) => x.source?.workId !== work.id);
            if (rest.length + items.length > SAVE_LIMIT) {
              return { error: `Sẽ vượt quá giới hạn ${SAVE_LIMIT} bản lưu (hiện có ${rest.length})` };
            }
            const addedIds = [];
            const takenNames = new Set(rest.map((x) => x.name));
            const out = rest.slice();
            items.forEach((it, idx) => {
              let nm = oneLine(it.name, 46) || 'Build Mở Đầu';
              if (takenNames.has(nm)) {
                let n = 2;
                while (takenNames.has(`${nm} (${n})`)) n++;
                nm = `${nm} (${n})`;
              }
              takenNames.add(nm);
              const id = `sw_${Date.now().toString(36)}_${idx}_${randomHex(2)}`;
              out.push({ id, name: nm, createdAt: new Date().toISOString(), draft: cloneJson(it.draft), source: src });
              addedIds.push(id);
            });
            return { list: out, ids: addedIds };
          });
        },
        removeByWork(workId) {
          return writeList((cur) => {
            const out = cur.filter((x) => x.source?.workId !== workId);
            return { list: out, removed: cur.length - out.length };
          });
        },
      };
    })();

    // 5d. Backup store (Sổ phụ ẩn không kích hoạt)
    const BACKUP_RE = /^bk-([a-z0-9]+)/;
    const backupIdOf = (name) => BACKUP_RE.exec(String(name ?? ''))?.[1] ?? null;

    async function writeBackups(list) {
      if (!list.length) return;
      if (!tv.bookNames().includes(BACKUP_BOOK)) await tv.createBook(BACKUP_BOOK);
      const rows = list.map((b) => ({
        name: `bk-${b.id}｜${KIND_LABEL[b.kind] ?? b.kind}｜${b.name}`.slice(0, 200),
        enabled: false,
        strategy: { type: 'constant', keys: [], keys_secondary: { logic: 'and_any', keys: [] }, scan_depth: 'same_as_global' },
        position: { type: 'before_character_definition', role: 'system', depth: 4, order: 100 },
        content: JSON.stringify({ v: 1, kind: b.kind, data: b.data }),
      }));
      await tv.addEntries(BACKUP_BOOK, rows);
      let verifyEntries = null;
      try {
        if (tv.canVerifyDisk()) verifyEntries = await tv.savedEntries(BACKUP_BOOK);
      } catch {
        verifyEntries = null;
      }
      if (!verifyEntries) verifyEntries = await tv.getBook(BACKUP_BOOK);
      const normLf = (s) => String(s ?? '').replace(/\r\n/g, '\n');
      const map = new Map((verifyEntries || []).map((e) => [e.name, normLf(e.content)]));
      if (rows.some((r) => map.get(r.name) !== normLf(r.content))) {
        const ids = new Set(list.map((b) => b.id));
        try { await tv.deleteEntries(BACKUP_BOOK, (e) => ids.has(backupIdOf(e.name))); } catch { /* ignore */ }
        throw new WorkshopError('Không thể ghi bản sao lưu gốc trước khi sửa đổi, đã dừng nhập để bảo toàn dữ liệu', 'backup-failed');
      }
    }

    async function readBackups(ids) {
      const out = new Map();
      if (!ids.size || !tv.bookNames().includes(BACKUP_BOOK)) return out;
      for (const e of await tv.getBook(BACKUP_BOOK)) {
        const id = backupIdOf(e.name);
        if (!id || !ids.has(id)) continue;
        try {
          const parsed = JSON.parse(e.content);
          if (parsed?.v === 1) out.set(id, { kind: parsed.kind, data: parsed.data });
        } catch { /* ignore */ }
      }
      return out;
    }

    async function deleteBackups(ids) {
      if (!ids.size || !tv.bookNames().includes(BACKUP_BOOK)) return;
      const res = await tv.deleteEntries(BACKUP_BOOK, (e) => ids.has(backupIdOf(e.name)));
      const remaining = Array.isArray(res?.worldbook) ? res.worldbook : await tv.getBook(BACKUP_BOOK);
      if (!remaining.length) await tv.deleteBook(BACKUP_BOOK);
    }

    function parseLsJson(lsKey) {
      if (!tv.storage) return null;
      try { return JSON.parse(tv.storage.getItem(lsKey) || 'null'); } catch { return null; }
    }

    function cleanRecordFromRaw(raw, workId) {
      if (!isObj(raw) || !Array.isArray(raw.records)) return null;
      const hit = raw.records.find((r) => isObj(r) && r.workId === workId && Array.isArray(r.items));
      return hit ? cloneJson(hit) : null;
    }

    function readRawRecordFromAnyStore(workId) {
      let gRaw = null;
      try { gRaw = tv.getGlobal()?.[STATE_KEY] ?? null; } catch { gRaw = null; }
      const lRaw = parseLsJson(STATE_LS);
      const globalRec = cleanRecordFromRaw(gRaw, workId);
      const localRec = cleanRecordFromRaw(lRaw, workId);
      return { globalRec, localRec, merged: globalRec || localRec };
    }

    async function purgeWorkStorage(workId) {
      const id = String(workId || '');
      const res = {
        globalRecordsRemoved: 0,
        localRecordsRemoved: 0,
        globalTalentsRemoved: 0,
        localTalentsRemoved: 0,
        globalSavesRemoved: 0,
        localSavesRemoved: 0,
      };
      if (!id) return res;

      const dropIds = new Set();
      const collectDropIds = (rec) => {
        if (!rec || !Array.isArray(rec.items)) return;
        for (const it of rec.items) {
          if (it?.backup) dropIds.add(it.backup);
          if (it?.snap) dropIds.add(it.snap);
        }
      };
      const found = readRawRecordFromAnyStore(id);
      collectDropIds(found.globalRec);
      collectDropIds(found.localRec);

      // 1) Dọn Local Storage độc lập
      if (tv.storage) {
        const lsState = parseLsJson(STATE_LS);
        if (isObj(lsState) && Array.isArray(lsState.records)) {
          const nextRecs = lsState.records.filter((r) => !isObj(r) || r.workId !== id);
          res.localRecordsRemoved = lsState.records.length - nextRecs.length;
          if (res.localRecordsRemoved > 0) {
            try { tv.storage.setItem(STATE_LS, JSON.stringify({ ...lsState, records: nextRecs })); } catch { /* ignore */ }
          }
        }
        const lsTalents = parseLsJson(TALENT_LS);
        if (isObj(lsTalents) && Array.isArray(lsTalents.packs)) {
          const nextPacks = lsTalents.packs.filter((p) => !isObj(p) || p.workId !== id);
          res.localTalentsRemoved = lsTalents.packs.length - nextPacks.length;
          if (res.localTalentsRemoved > 0) {
            try { tv.storage.setItem(TALENT_LS, JSON.stringify({ ...lsTalents, packs: nextPacks })); } catch { /* ignore */ }
          }
        }
        const lsSaves = parseLsJson(SAVE_LS);
        if (isObj(lsSaves) && Array.isArray(lsSaves.list)) {
          const nextList = lsSaves.list.filter((s) => !isObj(s) || s.source?.workId !== id);
          res.localSavesRemoved = lsSaves.list.length - nextList.length;
          if (res.localSavesRemoved > 0) {
            try { tv.storage.setItem(SAVE_LS, JSON.stringify({ ...lsSaves, list: nextList })); } catch { /* ignore */ }
          }
        }
      }

      // 2) Dọn Global Var độc lập
      try {
        await tv.updateGlobal((vars) => {
          const next = isObj(vars) ? { ...vars } : {};
          let touched = false;
          const gState = next[STATE_KEY];
          if (isObj(gState) && Array.isArray(gState.records)) {
            const recs = gState.records.filter((r) => !isObj(r) || r.workId !== id);
            const diff = gState.records.length - recs.length;
            if (diff > 0) {
              res.globalRecordsRemoved = diff;
              next[STATE_KEY] = { ...gState, records: recs };
              touched = true;
            }
          }
          const gTalents = next[TALENT_KEY];
          if (isObj(gTalents) && Array.isArray(gTalents.packs)) {
            const packs = gTalents.packs.filter((p) => !isObj(p) || p.workId !== id);
            const diff = gTalents.packs.length - packs.length;
            if (diff > 0) {
              res.globalTalentsRemoved = diff;
              next[TALENT_KEY] = { ...gTalents, packs };
              touched = true;
            }
          }
          const gSaves = next[SAVE_KEY];
          if (isObj(gSaves) && Array.isArray(gSaves.list)) {
            const list = gSaves.list.filter((s) => !isObj(s) || s.source?.workId !== id);
            const diff = gSaves.list.length - list.length;
            if (diff > 0) {
              res.globalSavesRemoved = diff;
              next[SAVE_KEY] = { ...gSaves, list };
              touched = true;
            }
          }
          return touched ? next : vars;
        });
      } catch { /* ignore */ }

      // 3) Dọn các backup entries nếu còn
      if (dropIds.size) {
        try { await deleteBackups(dropIds); } catch { /* ignore */ }
      }
      return res;
    }

    return {
      readState,
      writeState,
      touchLastCheck,
      talents,
      saves,
      writeBackups,
      readBackups,
      deleteBackups,
      readRawRecordFromAnyStore,
      purgeWorkStorage,
    };
  }

  // ── Module 6: Lõi cài đặt / nâng cấp / bật-tắt / gỡ sạch SHA-256 ─────────
  function createCore({ tv, stores, confirm, changed, getSiteUrl }) {
    let busy = false;
    async function exclusive(fn) {
      if (busy) throw new WorkshopError('Thao tác trước chưa hoàn tất, vui lòng đợi một lát', 'busy');
      busy = true;
      try { return await fn(); } finally { busy = false; }
    }

    const flatScripts = (trees) =>
      (Array.isArray(trees) ? trees : [])
        .flatMap((t) => (t?.type === 'folder' && Array.isArray(t.scripts) ? t.scripts : [t]))
        .filter((s) => s && typeof s === 'object');

    function scriptSlot(trees, id) {
      for (let idx = 0; idx < trees.length; idx++) {
        const t = trees[idx];
        if (t?.type === 'folder' && Array.isArray(t.scripts)) {
          const i = t.scripts.findIndex((s) => s?.id === id);
          if (i >= 0) return { list: t.scripts, i };
        } else if (t?.id === id) {
          return { list: trees, i: idx };
        }
      }
      return null;
    }

    const entryKey = (book, uid) => `entry:${book}#${uid}`;
    const charKey = (charId, kind, id) => `${charId || 'global'}|${kind}:${id}`;
    const nameOf = (kind, obj) => String(kind === 'regex' ? obj?.script_name : obj?.name ?? '');
    const sameName = (kind, obj, name) => oneLine(nameOf(kind, obj), 200) === name;
    const retireName = (name) => `${KEEP_PREFIX}${name}`.slice(0, 200);
    const keepSwitch = (data, from) => (from && typeof from.enabled === 'boolean' ? { ...data, enabled: from.enabled } : data);

    function topOwner(records, locKey) {
      for (let i = records.length - 1; i >= 0; i--) {
        const it = records[i].items.find((x) => x.locKey === locKey);
        if (it) return { record: records[i], item: it };
      }
      return null;
    }

    async function locateTarget(kind, target, primaryBook) {
      if (isWbKind(kind)) {
        if (!primaryBook) return null;
        const entries = await tv.getBook(primaryBook);
        const named = entries.filter((e) => sameName('entry', e, target.name));
        let hit = named[0] || null;
        let how = 'name';
        if (named.length > 1 && target.hash) {
          for (const e of named) {
            if ((await normalizer.hashOf('entry', e)) === target.hash) { hit = e; break; }
          }
        }
        if (!hit && target.alt != null) {
          hit = entries.find((e) => String(e.uid) === String(target.alt)) || null;
          how = 'uid';
        }
        if (!hit) return null;
        return { obj: hit, how, loc: { book: primaryBook, uid: hit.uid }, locKey: entryKey(primaryBook, hit.uid), hash: await normalizer.hashOf('entry', hit) };
      }
      if (kind === 'script' || kind === 'regex') {
        const list = kind === 'regex' ? tv.regexes() : flatScripts(tv.scripts());
        let hit = list.find((x) => x.id === target.key) || null;
        let how = 'id';
        if (!hit) {
          const named = list.filter((x) => sameName(kind, x, target.name));
          if (named.length >= 1) [hit, how] = [named[0], 'name'];
        }
        if (!hit) return null;
        const charId = tv.charId() || 'global';
        return { obj: hit, how, loc: { id: hit.id }, locKey: charKey(charId, kind, hit.id), hash: await normalizer.hashOf(kind, hit) };
      }
      return null;
    }

    function uniqueBookName(existing, base) {
      const clean = oneLine(base, 60).replace(/[\\/:*?"<>|]/g, '_') || 'LHNV · Gói Mở Rộng';
      const taken = new Set([...existing, BACKUP_BOOK]);
      if (!taken.has(clean)) return clean;
      for (let i = 2; i < 1000; i++) {
        const candidate = `${clean} (${i})`;
        if (!taken.has(candidate)) return candidate;
      }
      return `${clean} ${randomHex(3)}`;
    }

    async function dropBookIfEmpty(name) {
      if (!name) return true;
      const cb = tv.charBooks() ?? {};
      if ((cb.additional ?? []).includes(name)) {
        await tv.rebindBooks({ primary: cb.primary ?? null, additional: cb.additional.filter((n) => n !== name) });
      }
      if (!tv.bookNames().includes(name)) return true;
      if ((await tv.getBook(name)).length > 0) return false;
      await tv.deleteBook(name);
      return true;
    }

    async function analyzeParsed(parsed) {
      const { work, parts } = parsed;
      const c = tv.caps();
      const charId = tv.charId();
      const charName = tv.charName() || '';
      const primaryBook = c.worldbook && charId ? (tv.charBooks()?.primary || null) : null;
      const state = stores.readState();
      const existingRec = state.records.find((r) => r.workId === work.id) || null;
      const ownScriptId = tv.scriptId();

      const missingCaps = [];
      if (parts.some((p) => p.kind === 'talent' || p.kind === 'save') && !c.globalVars) missingCaps.push('Biến toàn cục (getVariables/updateVariablesWith)');
      if (parts.some((p) => isWbKind(p.kind)) && !c.worldbook) missingCaps.push('Quản lý Sổ Thế Giới (Tavern Helper >= 4.11)');
      if (parts.some((p) => p.kind === 'script') && !c.scripts) missingCaps.push('Quản lý Kịch bản (getScriptTrees/updateScriptTreesWith)');
      if (parts.some((p) => p.kind === 'regex') && !c.regexes) missingCaps.push('Quản lý Regex (getTavernRegexes/updateTavernRegexesWith)');

      const blockedReasons = [];
      const warnings = [];
      const itemsReport = [];
      let primaryEntries = null;
      const getPrimaryEntries = async () => (primaryEntries ??= primaryBook && tv.bookNames().includes(primaryBook) ? await tv.getBook(primaryBook) : []);

      for (const p of parts) {
        const codeInfo = p.data ? security.analyzeCode(p.kind, p.data) : { flag: 'none', urls: [], hiddenChars: false };
        const hash = p.data ? await normalizer.hashOf(p.kind, p.data) : null;
        let stateCode = 'ready';
        let note = '';
        let hit = null;
        let blocked = false;

        if (codeInfo.hiddenChars) warnings.push(`"${p.name}" có chứa ký tự điều hướng BiDi ẩn.`);
        if (codeInfo.flag === 'remote') warnings.push(`"${p.name}" có tham chiếu URL ngoài: ${codeInfo.urls.join(', ')}`);

        if (p.kind === 'script') {
          if (p.op !== 'add') {
            hit = c.scripts && charId ? await locateTarget('script', p.target, primaryBook) : null;
            if (security.isCoreScript(p.target?.key, ownScriptId) || security.isCoreScript(p.target?.name, ownScriptId) || (hit && security.isCoreScript(hit.obj, ownScriptId))) {
              blocked = true;
              stateCode = 'blocked';
              note = `Từ chối: "${p.target?.name || p.name}" là Script lõi được bảo vệ của Luân Hồi Lạc Viên.`;
              blockedReasons.push(note);
            } else if (!hit) {
              stateCode = 'missing';
              note = 'Không tìm thấy kịch bản mục tiêu trên thẻ nhân vật này, sẽ bỏ qua.';
            }
          } else if (security.isCoreScript(p.data, ownScriptId)) {
            blocked = true;
            stateCode = 'blocked';
            note = `Từ chối: Không được đặt tên/ID trùng Script lõi "${p.name}".`;
            blockedReasons.push(note);
          }
        } else if (p.kind === 'regex') {
          if (p.op !== 'add') {
            hit = c.regexes && charId ? await locateTarget('regex', p.target, primaryBook) : null;
            if (security.isCoreRegex(p.target?.key) || security.isCoreRegex(p.target?.name) || (hit && security.isCoreRegex(hit.obj))) {
              blocked = true;
              stateCode = 'blocked';
              note = `Từ chối: "${p.target?.name || p.name}" là Regex lõi được bảo vệ của Luân Hồi Lạc Viên.`;
              blockedReasons.push(note);
            } else if (!hit) {
              stateCode = 'missing';
              note = 'Không tìm thấy Regex mục tiêu trên thẻ nhân vật này, sẽ bỏ qua.';
            }
          } else if (security.isCoreRegex(p.data)) {
            blocked = true;
            stateCode = 'blocked';
            note = `Từ chối: Không được đặt tên/ID trùng Regex lõi "${p.name}".`;
            blockedReasons.push(note);
          }
        } else if (isWbKind(p.kind)) {
          if (p.op !== 'add') {
            if (!c.worldbook || !charId || !primaryBook) {
              stateCode = 'missing';
              note = 'Chưa gắn Sổ Thế Giới chính trên nhân vật nên không thể thay thế/tắt mục.';
            } else {
              hit = await locateTarget('entry', p.target, primaryBook);
              if (!hit) {
                stateCode = 'missing';
                note = `Không tìm thấy mục "${p.target?.name}" trong Sổ Thế Giới chính.`;
              } else {
                const owner = topOwner(state.records, hit.locKey);
                if (owner && owner.record.workId !== work.id) {
                  stateCode = 'taken';
                  note = `Đang bị gói "${owner.record.title}" chỉnh sửa trước; cài mới sẽ ghi đè chồng lên.`;
                } else if (p.op === 'replace' && hit.hash === hash) {
                  stateCode = 'same';
                  note = 'Trùng khớp hoàn toàn với bản hiện có.';
                }
              }
            }
          } else if (work.wbMode === 'merge') {
            if (!c.worldbook || !charId || !primaryBook) {
              stateCode = 'missing';
              note = 'Chế độ Gộp yêu cầu nhân vật có Sổ Thế Giới chính.';
            } else {
              const curEntries = await getPrimaryEntries();
              for (const ce of curEntries) {
                if (sameName('entry', ce, p.name) && (await normalizer.hashOf('entry', ce)) === hash) {
                  stateCode = 'same';
                  note = 'Trong Sổ Thế Giới chính đã có mục giống hệt.';
                  break;
                }
              }
            }
          } else {
            note = 'Tạo Sổ Thế Giới phụ riêng và tự động gắn vào nhân vật.';
          }
        } else if (p.kind === 'talent') {
          const cl = stores.talents.inspectClashes(p.data.packName, p.data.items, work.id);
          if (cl.samePackOwner) note = `Trùng tên gói "${p.data.packName}" với "${cl.samePackOwner.workTitle}".`;
          if (cl.dupBuiltin.length) warnings.push(`Có ${cl.dupBuiltin.length} thiên phú trùng tên bản gốc (${cl.dupBuiltin.slice(0, 3).join(', ')}).`);
          if (cl.dupWorkshop.length) warnings.push(`Có ${cl.dupWorkshop.length} thiên phú trùng tên gói khác (${cl.dupWorkshop.slice(0, 3).join(', ')}).`);
          if (!note) note = `Thêm ${p.data.items.length} thiên phú vào Biến toàn cục & [kscg].`;
        } else if (p.kind === 'save') {
          const restCount = stores.saves.list().filter((x) => x.source?.workId !== work.id).length;
          const totalSaves = parts.filter((x) => x.kind === 'save').length;
          if (restCount + totalSaves > stores.saves.LIMIT) {
            stateCode = 'missing';
            note = `Kho bản lưu đầy (${restCount}/${stores.saves.LIMIT}), hãy xóa bớt trước.`;
          } else {
            note = 'Thêm vào danh sách Nạp Build ở màn hình mở đầu [kscg].';
          }
        }

        itemsReport.push({
          part: p,
          hash,
          code: codeInfo,
          state: stateCode,
          note,
          hit,
          blocked,
        });
      }

      if (parts.some((p) => ['script', 'regex'].includes(p.kind) || (isWbKind(p.kind) && work.wbMode === 'merge')) && !charId) {
        missingCaps.push('Hãy mở thẻ nhân vật Luân Hồi Lạc Viên trước');
      }
      if (c.worldbook && charId && parts.some((p) => isWbKind(p.kind))) {
        const primaryList = await getPrimaryEntries();
        const hasCoreWb = primaryList.length >= 100 && primaryList.some((e) => /\[mvu_plot\]Chuỗi Tư Duy|\[mvu_plot\]Thiết Lập Thế Giới Quan/i.test(String(e?.name || e?.comment || '')));
        const touchesPrimaryWb = parts.some((p) => isWbKind(p.kind) && (p.op !== 'add' || work.wbMode === 'merge'));
        if (!hasCoreWb) {
          if (touchesPrimaryWb) {
            blockedReasons.push(`Worldbook chính chưa được tải đầy đủ (hiện có ${primaryList.length} mục). Hãy quay lại màn hình Mở Đầu → bấm「Tải Worldbook Chính」rồi mới cài gói này.`);
          } else {
            warnings.push(`Lưu ý: Worldbook chính chưa được tải (${primaryList.length} mục) — hãy bấm「Tải Worldbook Chính」ở Mở Đầu trước khi bắt đầu chơi.`);
          }
        }
      }

      return {
        work,
        autoWrapped: parsed.autoWrapped,
        charId,
        charName,
        primaryBook,
        existingRecord: existingRec ? { version: existingRec.version, title: existingRec.title } : null,
        missingCaps,
        blockedReasons,
        warnings: [...new Set(warnings)],
        items: itemsReport,
        ok: blockedReasons.length === 0 && missingCaps.length === 0,
      };
    }

    async function preflight(rawInput, opts = {}) {
      const parsed = normalizer.parseIncoming(rawInput, opts);
      const report = await analyzeParsed(parsed);
      return {
        ok: report.ok,
        work: report.work,
        autoWrapped: report.autoWrapped,
        existingRecord: report.existingRecord,
        missingCaps: report.missingCaps,
        blockedReasons: report.blockedReasons,
        warnings: report.warnings,
        items: report.items.map((r) => ({
          id: r.part.id,
          kind: r.part.kind,
          op: r.part.op,
          name: r.part.name,
          state: r.state,
          note: r.note,
          code: r.code,
          blocked: r.blocked,
        })),
      };
    }

    function mergeRestore(lower, upper) {
      if (lower === 'remove') return 'remove';
      const content = [lower, upper].some((r) => r === 'content' || r === 'all');
      const sw = [lower, upper].some((r) => r === 'enabled' || r === 'all');
      return content && sw ? 'all' : content ? 'content' : 'enabled';
    }

    async function decideUninstall(kind, it, cur, bk) {
      const curHash = cur == null ? null : await normalizer.hashOf(kind, cur);
      const label = it.target?.name ?? it.name;
      if (it.restore === 'remove') {
        if (cur == null) return { act: 'keep' };
        if (curHash === it.hash) return { act: 'remove' };
        return { act: 'retire', note: `“${it.name}” đã được bạn chỉnh tay nên giữ lại với tên "${retireName(it.name)}" (đã tắt).` };
      }
      if (!bk) return { act: 'keep', note: `Thiếu bản sao lưu gốc cho “${label}”, giữ nguyên hiện trạng.` };
      const switchBack = () => ({ ...cur, enabled: bk.data?.enabled !== false });
      if (it.restore === 'enabled') {
        if (cur == null) return { act: 'keep' };
        return { act: 'set', value: switchBack() };
      }
      const all = it.restore === 'all';
      if (cur == null) return { act: 'add', value: bk.data, note: `Bản gốc “${label}” trước đó bị xóa, đã khôi phục lại.` };
      if (curHash === (await normalizer.hashOf(kind, bk.data))) return all ? { act: 'set', value: switchBack() } : { act: 'keep' };
      const value = all ? bk.data : keepSwitch(bk.data, cur);
      if (curHash === it.hash) return { act: 'set', value };
      return {
        act: 'set',
        value,
        copy: true,
        note: `“${label}” đã được bạn sửa sau khi cài: bản bạn sửa được lưu dự phòng thành "${retireName(nameOf(kind, cur))}" (đã tắt) và bản gốc đã khôi phục.`,
      };
    }

    const normCharName = (s) => String(s || '').trim().toLowerCase();
    const hasCharScopedItems = (rec) => rec.items.some((it) => it.kind === 'script' || it.kind === 'regex');
    const isSameCharacter = (rec) => {
      const curId = tv.charId();
      const recId = (rec.charId === undefined || rec.charId === null || rec.charId === '' || rec.charId === -1 || rec.charId === '-1') ? null : String(rec.charId);
      if (recId && curId && recId === curId) return true;
      const curName = normCharName(tv.charName());
      const recName = normCharName(rec.charName);
      if (recName && recName !== 'toàn cục' && curName && recName === curName) return true;
      return false;
    };

    async function uninstallRecordInternal(workId, opts = {}) {
      const forgiving = opts.forgiving === true;
      const state = stores.readState();
      const idx = state.records.findIndex((r) => r.workId === workId);
      const rec = idx >= 0 ? state.records[idx] : (opts.recordOverride || null);
      if (!rec) return { problems: [], kinds: [] };
      const needsChar = hasCharScopedItems(rec);
      const sameChar = isSameCharacter(rec);
      if (needsChar && !sameChar && opts.force !== true) {
        throw new WorkshopError(`Gói này cài mục sửa đổi trên nhân vật "${rec.charName}", hãy mở lại nhân vật đó trước khi gỡ`, 'other-character');
      }
      const skipCharItems = !forgiving && needsChar && !sameChar && opts.force === true;

      const later = idx >= 0 ? state.records.slice(idx + 1) : [];
      const problems = [];
      const dropBackups = new Set();
      const own = [];
      const touchedKinds = new Set();

      for (const it of rec.items) {
        touchedKinds.add(it.kind);
        if (it.snap) dropBackups.add(it.snap);
        let upper = null;
        if (it.locKey) {
          for (const r of later) {
            upper = r.items.find((x) => x.locKey === it.locKey) || null;
            if (upper) break;
          }
        }
        if (upper) {
          if (upper.backup) dropBackups.add(upper.backup);
          upper.backup = it.backup;
          upper.restore = mergeRestore(it.restore, upper.restore);
          continue;
        }
        own.push(it);
        if (it.backup) dropBackups.add(it.backup);
      }

      let backups = new Map();
      try {
        if (tv.caps().worldbook) backups = await stores.readBackups(new Set(own.map((it) => it.backup).filter(Boolean)));
      } catch {
        if (!forgiving) throw new WorkshopError('Không đọc được bản sao lưu gốc khi gỡ cài đặt', 'backup-failed');
      }

      if (rec.items.some((it) => it.kind === 'talent')) {
        try { await stores.talents.removeByWork(rec.workId); } catch { /* ignore in forgiving */ }
      }
      if (rec.items.some((it) => it.kind === 'save')) {
        try {
          const rs = await stores.saves.removeByWork(rec.workId);
          if (!rs.ok && !forgiving) problems.push(`Chưa xóa được bản lưu mở đầu: ${rs.error}`);
        } catch { /* ignore in forgiving */ }
      }

      const entryByBook = new Map();
      for (const it of own) {
        if (isWbKind(it.kind) && it.loc?.book) {
          if (!entryByBook.has(it.loc.book)) entryByBook.set(it.loc.book, []);
          entryByBook.get(it.loc.book).push(it);
        }
      }
      if (entryByBook.size && tv.caps().worldbook) {
        let booksNow = [];
        try { booksNow = tv.bookNames(); } catch { booksNow = []; }
        for (const [book, items] of entryByBook) {
          if (!booksNow.includes(book)) {
            if (!forgiving) problems.push(`Sổ Thế Giới "${book}" không còn tồn tại.`);
            continue;
          }
          try {
            await tv.updateBook(book, async (entries) => {
              const drop = new Set();
              const extra = [];
              for (const it of items) {
                const i = entries.findIndex((e) => e.uid === it.loc.uid);
                const cur = i >= 0 ? entries[i] : null;
                if (forgiving && !cur) continue;
                const d = await decideUninstall('entry', it, cur, backups.get(it.backup));
                if (d.note) problems.push(d.note);
                if (d.act === 'remove') drop.add(cur);
                else if (d.act === 'retire') entries[i] = { ...cur, name: retireName(cur.name), enabled: false };
                else if (d.act === 'add') extra.push({ ...d.value });
                else if (d.act === 'set') {
                  if (d.copy) {
                    const copyObj = { ...cur, name: retireName(cur.name), enabled: false };
                    delete copyObj.uid;
                    extra.push(copyObj);
                  }
                  entries[i] = { ...d.value, uid: cur.uid };
                }
              }
              return entries.filter((e) => !drop.has(e)).concat(extra);
            });
          } catch (err) {
            if (!forgiving) throw err;
          }
        }
      }

      if (rec.createdBook && rec.book && tv.caps().worldbook) {
        try {
          if (!(await dropBookIfEmpty(rec.book)) && !forgiving) {
            problems.push(`Sổ Thế Giới phụ "${rec.book}" còn mục do bạn tự sửa nên được giữ lại (đã tháo hoặc bảo toàn sửa đổi).`);
          }
        } catch { /* ignore */ }
      }

      const regexItems = own.filter((it) => it.kind === 'regex' && it.loc?.id);
      const scriptItems = own.filter((it) => it.kind === 'script' && it.loc?.id);
      if (skipCharItems) {
        if (regexItems.length || scriptItems.length) {
          problems.push(`Đã bỏ qua phần Script/Regex gắn trên nhân vật "${rec.charName}" vì bạn đang mở nhân vật khác.`);
        }
      } else {
        if (regexItems.length && tv.caps().regexes && tv.charId()) {
          try {
            const liveIds = new Set((tv.regexes() || []).map((r) => r?.id).filter(Boolean));
            const shouldTouchRegex = !forgiving || regexItems.some((it) => liveIds.has(it.loc.id));
            if (shouldTouchRegex) {
              await tv.updateRegexes(async (list) => {
                const drop = new Set();
                const extra = [];
                const ids = new Set(list.map((r) => r.id));
                for (const it of regexItems) {
                  const i = list.findIndex((r) => r.id === it.loc.id);
                  const cur = i >= 0 ? list[i] : null;
                  if (forgiving && !cur) continue;
                  const d = await decideUninstall('regex', it, cur, backups.get(it.backup));
                  if (d.note) problems.push(d.note);
                  if (d.act === 'remove') drop.add(cur);
                  else if (d.act === 'retire') list[i] = { ...cur, script_name: retireName(cur.script_name), enabled: false };
                  else if (d.act === 'add') extra.push({ ...d.value, id: ids.has(d.value.id) ? uuid() : d.value.id });
                  else if (d.act === 'set') {
                    if (d.copy) extra.push({ ...cur, id: uuid(), script_name: retireName(cur.script_name), enabled: false });
                    list[i] = { ...d.value, id: cur.id };
                  }
                }
                return list.filter((r) => !drop.has(r)).concat(extra);
              });
            }
          } catch (err) {
            if (!forgiving) throw err;
          }
        }

        if (scriptItems.length && tv.caps().scripts && tv.charId()) {
          try {
            const liveIds = new Set(flatScripts(tv.scripts() || []).map((s) => s?.id).filter(Boolean));
            const shouldTouchScript = !forgiving || scriptItems.some((it) => liveIds.has(it.loc.id));
            if (shouldTouchScript) {
              await tv.updateScripts(async (trees) => {
                const drop = new Set();
                const extra = [];
                const ids = new Set(flatScripts(trees).map((s) => s.id));
                for (const it of scriptItems) {
                  const slot = scriptSlot(trees, it.loc.id);
                  const cur = slot ? slot.list[slot.i] : null;
                  if (forgiving && !cur) continue;
                  const d = await decideUninstall('script', it, cur, backups.get(it.backup));
                  if (d.note) problems.push(d.note);
                  if (d.act === 'remove') drop.add(cur);
                  else if (d.act === 'retire') slot.list[slot.i] = { ...cur, name: retireName(cur.name), enabled: false };
                  else if (d.act === 'add') extra.push({ ...d.value, id: ids.has(d.value.id) ? uuid() : d.value.id });
                  else if (d.act === 'set') {
                    if (d.copy) extra.push({ ...cur, id: uuid(), name: retireName(cur.name), enabled: false });
                    slot.list[slot.i] = { ...d.value, id: cur.id };
                  }
                }
                const prune = (arr) => arr.filter((x) => !drop.has(x)).map((t) => (t?.type === 'folder' && Array.isArray(t.scripts) ? { ...t, scripts: prune(t.scripts) } : t));
                return prune(trees).concat(extra);
              });
            }
          } catch (err) {
            if (!forgiving) throw err;
          }
        }
      }

      if (idx >= 0) {
        state.records.splice(idx, 1);
        try { await stores.writeState(state); } catch (err) { if (!forgiving) throw err; }
      }
      try { await stores.deleteBackups(dropBackups); } catch { /* ignore */ }
      return { problems, kinds: [...touchedKinds] };
    }

    async function importPack(rawInput, opts = {}, progress = () => {}) {
      return exclusive(async () => {
        const parsed = normalizer.parseIncoming(rawInput, opts);
        if (Array.isArray(opts.selectedIds)) {
          const pickSet = new Set(opts.selectedIds.map(String));
          parsed.parts = parsed.parts.filter((p) => pickSet.has(String(p.id)));
          if (!parsed.parts.length) throw new WorkshopError('Chưa chọn thành phần nào để cài đặt', 'empty');
        }
        let report = await analyzeParsed(parsed);
        if (report.blockedReasons.length) {
          throw new WorkshopError(report.blockedReasons[0], 'core-protected');
        }
        if (report.missingCaps.length) {
          throw new WorkshopError(`Thiếu điều kiện thực thi: ${report.missingCaps.join('; ')}`, 'missing-api');
        }

        const hasRiskyCode = report.items.some((r) => r.code.flag === 'remote' || r.part.kind === 'script' || r.part.kind === 'regex');
        if (opts.skipConfirm !== true) {
          const ok = await confirm({
            type: 'import',
            report,
            requireDelay: hasRiskyCode,
          });
          if (!ok) throw new WorkshopError('Người dùng đã hủy cài đặt', 'cancelled');
        }
        progress('writing');

        const problems = [];
        if (report.existingRecord) {
          const un = await uninstallRecordInternal(report.work.id, { force: true });
          problems.push(...un.problems);
          report = await analyzeParsed(parsed);
        }

        const steps = [];
        let skipped = 0;
        for (const r of report.items) {
          if (r.state === 'missing' || r.state === 'same') skipped++;
          else steps.push({ p: r.part, hash: r.hash, hit: r.hit, it: null, ok: false });
        }
        if (!steps.length) {
          if (report.existingRecord) changed([]);
          return { applied: 0, skipped, failed: [], record: null, problems };
        }

        const backups = [];
        const snaps = [];
        const record = {
          workId: report.work.id,
          title: report.work.title,
          author: report.work.author,
          version: report.work.version,
          summary: report.work.summary,
          tags: report.work.tags,
          importedAt: Date.now(),
          charId: report.charId,
          charName: report.charName || 'Toàn cục',
          wbMode: report.work.wbMode,
          book: null,
          createdBook: false,
          enabled: true,
          status: 'applying',
          items: [],
          failed: [],
        };

        for (const s of steps) {
          const bkId = s.hit ? randomHex(6) : null;
          if (bkId) backups.push({ id: bkId, kind: s.p.kind, name: s.p.target.name, data: plainJson(s.hit.obj) });
          const snapId = (s.p.kind === 'script' || s.p.kind === 'regex') && s.p.op !== 'disable' && s.p.data ? randomHex(6) : null;
          if (snapId) snaps.push({ id: snapId, kind: s.p.kind, name: `snap:${s.p.name}`, data: plainJson(s.p.data) });
          s.it = {
            partId: s.p.id,
            kind: s.p.kind,
            op: s.p.op,
            name: s.p.name,
            target: s.p.target ? { key: s.p.target.key, name: s.p.target.name } : null,
            loc: s.hit ? s.hit.loc : null,
            locKey: s.hit ? s.hit.locKey : null,
            hash: s.p.op === 'disable' ? s.hit.hash : s.hash,
            backup: bkId,
            snap: snapId,
            restore: s.p.op === 'add' ? 'remove' : s.p.op === 'replace' ? 'content' : 'enabled',
            done: false,
          };
          record.items.push(s.it);
        }

        if (backups.length) await stores.writeBackups(backups);
        if (snaps.length) {
          try {
            await stores.writeBackups(snaps);
          } catch {
            for (const s of steps) { if (s.it) s.it.snap = null; }
          }
        }
        const state = stores.readState();
        state.records.push(record);
        await stores.writeState(state);

        const guard = async (groupSteps, fn) => {
          try { await fn(); } catch (err) {
            for (const s of groupSteps) { s.ok = false; s.it.fail = err?.message || String(err); }
          }
        };

        // 1) Talents
        const talentSteps = steps.filter((s) => s.p.kind === 'talent');
        if (talentSteps.length) {
          await guard(talentSteps, async () => {
            const keys = await stores.talents.addFromWork(report.work, talentSteps.map((s) => s.p.data));
            talentSteps.forEach((s, idx) => {
              s.it.loc = { key: keys[idx] };
              s.ok = true;
            });
          });
        }

        // 2) Saves
        const saveSteps = steps.filter((s) => s.p.kind === 'save');
        if (saveSteps.length) {
          await guard(saveSteps, async () => {
            const r = await stores.saves.addFromWork(report.work, saveSteps.map((s) => s.p.data));
            if (!r.ok) throw new Error(r.error);
            saveSteps.forEach((s, idx) => {
              s.it.loc = { id: r.ids[idx] };
              s.ok = true;
            });
          });
        }

        // 3) Entries & Characters (replace/disable in primary)
        const entryMods = steps.filter((s) => isWbKind(s.p.kind) && s.p.op !== 'add');
        if (entryMods.length) {
          await guard(entryMods, () =>
            tv.updateBook(report.primaryBook, async (entries) => {
              for (const s of entryMods) {
                const i = entries.findIndex((e) => e.uid === s.hit.loc.uid);
                if (i < 0 || (await normalizer.hashOf('entry', entries[i])) !== s.hit.hash) {
                  s.it.fail = 'Mục đã bị thay đổi trong lúc cài';
                  continue;
                }
                const cur = entries[i];
                entries[i] = s.p.op === 'replace'
                  ? keepSwitch({ ...s.p.data, uid: cur.uid, ...(cur.extra ? { extra: cur.extra } : {}) }, cur)
                  : { ...cur, enabled: false };
                s.ok = true;
              }
              return entries;
            }),
          );
        }

        // 4) Entries & Characters (add — separate or merge)
        const entryAdds = steps.filter((s) => isWbKind(s.p.kind) && s.p.op === 'add');
        if (entryAdds.length) {
          await guard(entryAdds, async () => {
            let book = report.primaryBook;
            if (report.work.wbMode === 'separate') {
              book = uniqueBookName(tv.bookNames(), report.work.bookName || report.work.title);
              await tv.createBook(book);
              record.createdBook = true;
            }
            record.book = book;
            await stores.writeState(state);
            const res = await tv.addEntries(book, entryAdds.map((s) => s.p.data));
            const added = res?.new_entries || [];
            entryAdds.forEach((s, idx) => {
              const uid = added[idx]?.uid;
              if (uid == null) return;
              s.it.loc = { book, uid };
              s.it.locKey = entryKey(book, uid);
              s.ok = true;
            });
            if (record.createdBook && entryAdds.some((s) => s.ok)) {
              try {
                const cb = tv.charBooks() ?? {};
                await tv.rebindBooks({
                  primary: cb.primary ?? null,
                  additional: [...(cb.additional ?? []).filter((n) => n !== book), book],
                });
              } catch (err) {
                problems.push(`Đã tạo Sổ "${book}" nhưng chưa gắn tự động được (${err?.message || err}).`);
              }
            } else if (record.createdBook) {
              await dropBookIfEmpty(book);
              record.createdBook = false;
            }
          });
        }

        // 5) Regexes
        const regexSteps = steps.filter((s) => s.p.kind === 'regex');
        if (regexSteps.length) {
          await guard(regexSteps, () =>
            tv.updateRegexes(async (list) => {
              const ids = new Set(list.map((r) => r.id));
              for (const s of regexSteps) {
                if (s.p.op === 'add') {
                  const id = !s.p.data.id || ids.has(s.p.data.id) ? uuid() : s.p.data.id;
                  ids.add(id);
                  list.push({ ...s.p.data, id });
                  s.it.loc = { id };
                  s.it.locKey = charKey(report.charId, 'regex', id);
                  s.ok = true;
                  continue;
                }
                const i = list.findIndex((r) => r.id === s.hit.loc.id);
                if (i < 0 || (await normalizer.hashOf('regex', list[i])) !== s.hit.hash) {
                  s.it.fail = 'Regex đã thay đổi trong lúc cài';
                  continue;
                }
                list[i] = s.p.op === 'replace' ? keepSwitch({ ...s.p.data, id: list[i].id }, list[i]) : { ...list[i], enabled: false };
                s.ok = true;
              }
              return list;
            }),
          );
        }

        // 6) Scripts
        const scriptSteps = steps.filter((s) => s.p.kind === 'script');
        if (scriptSteps.length) {
          await guard(scriptSteps, () =>
            tv.updateScripts(async (trees) => {
              const ids = new Set(flatScripts(trees).map((x) => x.id));
              for (const s of scriptSteps) {
                if (s.p.op === 'add') {
                  const id = !s.p.data.id || ids.has(s.p.data.id) ? uuid() : s.p.data.id;
                  const isExtUpgrade = report.work.id === 'sc-mo-rong-lac-an' || /^Mở Rộng Lạc Ấn\b/i.test(String(s.p.data.name || ''));
                  const isForumUpgrade = report.work.id === 'sc-luan-hoi-nhac-vien-luan-dan-lac-vien-v1-0';
                  const isHudUpgrade = report.work.id === 'sc-giao-dien-khoi-lac-vien-rpg-hud-pro-v2-1';
                  if (isExtUpgrade || isForumUpgrade || isHudUpgrade) {
                    const disableOld = (arr) => {
                      for (let k = 0; k < arr.length; k++) {
                        const x = arr[k];
                        if (!x || typeof x !== 'object') continue;
                        if (x.type === 'folder' && Array.isArray(x.scripts)) { disableOld(x.scripts); continue; }
                        if (x.id === id) continue;
                        const matchExt = isExtUpgrade && (x.id === 'e7b42d91-6c3a-4f18-9d2e-5a8b7c4e1029' || x.id === '1ea3a3d4-9199-444c-948a-986cef654b49' || /^Mở Rộng Lạc Ấn\b/i.test(String(x.name || '')));
                        const matchForum = isForumUpgrade && x.id === '7d1f6c3e-4b2a-4c55-9a51-1e0b7a9c4f21';
                        const matchHud = isHudUpgrade && x.id === 'a9e4c1d2-7f3b-4c8e-b219-6e5f0a8c3d11';
                        if (matchExt || matchForum || matchHud) arr[k] = { ...x, enabled: false };
                      }
                    };
                    disableOld(trees);
                  }
                  ids.add(id);
                  trees.push({ ...s.p.data, id });
                  s.it.loc = { id };
                  s.it.locKey = charKey(report.charId, 'script', id);
                  s.ok = true;
                  continue;
                }
                const slot = scriptSlot(trees, s.hit.loc.id);
                if (!slot || (await normalizer.hashOf('script', slot.list[slot.i])) !== s.hit.hash) {
                  s.it.fail = 'Kịch bản đã thay đổi trong lúc cài';
                  continue;
                }
                const cur = slot.list[slot.i];
                slot.list[slot.i] = s.p.op === 'replace' ? keepSwitch({ ...s.p.data, id: cur.id }, cur) : { ...cur, enabled: false };
                s.ok = true;
              }
              return trees;
            }),
          );
        }

        // Verify post-write
        for (const s of steps) {
          if (!s.ok || s.it.fail) continue;
          if (s.p.kind === 'talent') {
            if (stores.talents.list().some((p) => p.key === s.it.loc.key)) s.it.done = true;
            else s.it.fail = 'Không xác nhận được dữ liệu Thiên Phú sau khi ghi';
          } else if (s.p.kind === 'save') {
            if (stores.saves.get(s.it.loc.id)) s.it.done = true;
            else s.it.fail = 'Không xác nhận được Bản Lưu sau khi ghi';
          } else if (isWbKind(s.p.kind)) {
            const bookList = await tv.getBook(s.it.loc.book);
            const live = bookList.find((e) => e.uid === s.it.loc.uid);
            if (live) {
              s.it.hash = (await normalizer.hashOf('entry', live)) || s.it.hash;
              s.it.done = true;
            } else s.it.fail = 'Không tìm thấy mục trong Worldbook sau khi ghi';
          } else if (s.p.kind === 'regex') {
            const live = tv.regexes().find((r) => r.id === s.it.loc.id);
            if (live) {
              s.it.hash = (await normalizer.hashOf('regex', live)) || s.it.hash;
              s.it.done = true;
            } else s.it.fail = 'Không tìm thấy Regex sau khi ghi';
          } else if (s.p.kind === 'script') {
            const live = flatScripts(tv.scripts()).find((x) => x.id === s.it.loc.id);
            if (live) {
              s.it.hash = (await normalizer.hashOf('script', live)) || s.it.hash;
              s.it.done = true;
            } else s.it.fail = 'Không tìm thấy Kịch bản sau khi ghi';
          }
        }

        const failed = record.items.filter((it) => !it.done).map((it) => ({ name: it.name, reason: it.fail || 'Ghi thất bại' }));
        const unusedBk = new Set();
        for (const it of record.items) {
          if (it.done) continue;
          if (it.backup) unusedBk.add(it.backup);
          if (it.snap) unusedBk.add(it.snap);
        }
        record.items = record.items.filter((it) => it.done);
        for (const it of record.items) delete it.fail;
        record.failed = failed;
        if (record.items.length) {
          record.status = 'ok';
        } else {
          state.records = state.records.filter((r) => r !== record);
          if (record.createdBook) await dropBookIfEmpty(record.book);
        }
        await stores.writeState(state);
        try { await stores.deleteBackups(unusedBk); } catch { /* ignore */ }
        changed(record.items.map((it) => it.kind));
        return { applied: record.items.length, skipped, failed, record: record.items.length ? record : null, problems };
      });
    }

    async function toggleWork(workId, desiredEnabled) {
      return exclusive(async () => {
        const state = stores.readState();
        const rec = state.records.find((r) => r.workId === workId);
        if (!rec) throw new WorkshopError('Không tìm thấy gói đã cài', 'no-record');
        const next = desiredEnabled === undefined ? rec.enabled === false : !!desiredEnabled;
        const kinds = new Set();

        if (rec.items.some((it) => it.kind === 'talent')) {
          await stores.talents.setWorkEnabled(workId, next);
          kinds.add('talent');
        }
        if (rec.createdBook && rec.book && tv.caps().worldbook) {
          const cb = tv.charBooks() ?? {};
          const curAdd = cb.additional ?? [];
          const updatedAdd = next
            ? (curAdd.includes(rec.book) ? curAdd : [...curAdd, rec.book])
            : curAdd.filter((n) => n !== rec.book);
          await tv.rebindBooks({ primary: cb.primary ?? null, additional: updatedAdd });
          kinds.add('entry');
        }
        const addedEntries = rec.items.filter((it) => isWbKind(it.kind) && it.op === 'add' && !rec.createdBook && it.loc?.book);
        if (addedEntries.length && tv.caps().worldbook) {
          const byBook = new Map();
          for (const it of addedEntries) {
            if (!byBook.has(it.loc.book)) byBook.set(it.loc.book, new Set());
            byBook.get(it.loc.book).add(it.loc.uid);
          }
          for (const [book, uidSet] of byBook) {
            if (!tv.bookNames().includes(book)) continue;
            await tv.updateBook(book, (entries) => entries.map((e) => (uidSet.has(e.uid) ? { ...e, enabled: next } : e)));
          }
          kinds.add('entry');
        }
        const addedScripts = new Set(rec.items.filter((it) => it.kind === 'script' && it.op === 'add' && it.loc?.id).map((it) => it.loc.id));
        if (addedScripts.size && tv.caps().scripts) {
          await tv.updateScripts((trees) => {
            const walk = (arr) => arr.map((x) => {
              if (x?.type === 'folder' && Array.isArray(x.scripts)) return { ...x, scripts: walk(x.scripts) };
              if (x && addedScripts.has(x.id)) return { ...x, enabled: next };
              return x;
            });
            return walk(trees);
          });
          kinds.add('script');
        }
        const addedRegexes = new Set(rec.items.filter((it) => it.kind === 'regex' && it.op === 'add' && it.loc?.id).map((it) => it.loc.id));
        if (addedRegexes.size && tv.caps().regexes) {
          await tv.updateRegexes((list) => list.map((r) => (addedRegexes.has(r.id) ? { ...r, enabled: next } : r)));
          kinds.add('regex');
        }

        rec.enabled = next;
        await stores.writeState(state);
        changed([...kinds]);
        return { ok: true, enabled: next, kinds: [...kinds] };
      });
    }

    async function uninstall(input, opts = {}, progress = () => {}) {
      return exclusive(async () => {
        const workId = String(input?.workId ?? input ?? '');
        const state = stores.readState();
        const rec = state.records.find((r) => r.workId === workId);
        if (!rec) throw new WorkshopError('Không tìm thấy bản ghi gói này', 'no-record');
        const charMismatch = hasCharScopedItems(rec) && !isSameCharacter(rec);
        if (opts.skipConfirm !== true) {
          const ok = await confirm({
            type: 'uninstall',
            record: rec,
            charMismatch: charMismatch ? { expected: rec.charName || 'nhân vật cũ', current: tv.charName() || 'không rõ' } : null,
          });
          if (!ok) throw new WorkshopError('Người dùng đã hủy gỡ cài đặt', 'cancelled');
        }
        progress('writing');
        const out = await uninstallRecordInternal(workId, { force: charMismatch || opts.force === true });
        changed(out.kinds);
        return { ok: true, problems: out.problems };
      });
    }

    async function cleanup(input, opts = {}, progress = () => {}) {
      return exclusive(async () => {
        const workId = String(input?.workId ?? input ?? '').trim();
        const rawTitle = oneLine(input?.title ?? '', 120);
        if (!workId) throw new WorkshopError('Thiếu mã gói để dọn dẹp', 'bad-payload');
        const found = stores.readRawRecordFromAnyStore(workId);
        const rec = found.merged;
        const displayTitle = rec?.title || rawTitle || workId;
        if (opts.skipConfirm !== true) {
          const ok = await confirm({
            type: 'cleanup',
            workId,
            title: displayTitle,
            record: rec,
          });
          if (!ok) throw new WorkshopError('Người dùng đã hủy dọn dẹp', 'cancelled');
        }
        progress('writing');
        let problems = [];
        let kinds = [];
        if (rec) {
          try {
            const out = await uninstallRecordInternal(workId, { force: true, forgiving: true, recordOverride: rec });
            problems = out.problems || [];
            kinds = out.kinds || [];
          } catch { /* bỏ qua lỗi gỡ cài đặt khi dọn dẹp cưỡng bức */ }
        }
        const purged = await stores.purgeWorkStorage(workId);
        lastAuditMap.delete(workId);
        changed(kinds.length ? kinds : ['entry', 'script', 'regex', 'talent', 'save']);
        return { ok: true, hadRecord: !!rec, problems, purged };
      });
    }

    async function batchUninstall(input, opts = {}, progress = () => {}) {
      const rawIds = Array.isArray(input) ? input : (Array.isArray(input?.workIds) ? input.workIds : []);
      const workIds = [...new Set(rawIds.map((x) => String(x ?? '').trim()).filter(Boolean))];
      if (!workIds.length) throw new WorkshopError('Chưa chọn gói nào để gỡ', 'empty');
      const forgiving = !!(input?.forgiving ?? opts.forgiving);
      const titles = isObj(input?.titles) ? input.titles : {};
      const stateRecs = stores.readState().records;
      const byId = new Map(stateRecs.map((r) => [r.workId, r]));
      const entries = [];
      for (const workId of workIds) {
        if (forgiving) {
          const found = stores.readRawRecordFromAnyStore(workId);
          const rec = found.merged || byId.get(workId) || null;
          entries.push({ workId, rec, title: rec?.title || oneLine(titles[workId] ?? '', 120) || workId });
        } else {
          const rec = byId.get(workId);
          if (rec) entries.push({ workId, rec, title: rec.title || workId });
        }
      }
      if (!entries.length) throw new WorkshopError('Không tìm thấy gói nào trong danh sách đã chọn', 'no-record');

      const hasCharMismatch = !forgiving && entries.some((e) => e.rec && hasCharScopedItems(e.rec) && !isSameCharacter(e.rec));
      if (opts.skipConfirm !== true) {
        const ok = await confirm({
          type: forgiving ? 'batch-cleanup' : 'batch-uninstall',
          items: entries.map((e) => ({ workId: e.workId, title: e.title, parts: e.rec?.items?.length || 0 })),
          hasCharMismatch,
        });
        if (!ok) throw new WorkshopError('Người dùng đã hủy thao tác hàng loạt', 'cancelled');
      }

      return exclusive(async () => {
        const problems = [];
        const failed = [];
        const touchedKinds = new Set();
        let done = 0;
        for (let idx = 0; idx < entries.length; idx++) {
          const e = entries[idx];
          progress({ phase: 'writing', current: idx + 1, total: entries.length, workId: e.workId, title: e.title });
          try {
            if (e.rec) {
              const out = await uninstallRecordInternal(e.workId, {
                force: true,
                forgiving,
                recordOverride: forgiving ? e.rec : undefined,
              });
              for (const k of out.kinds || []) touchedKinds.add(k);
              for (const p of out.problems || []) problems.push(`[${e.title}] ${p}`);
            }
            if (forgiving) await stores.purgeWorkStorage(e.workId);
            lastAuditMap.delete(e.workId);
            done++;
          } catch (err) {
            failed.push({ workId: e.workId, title: e.title, error: err?.message || String(err) });
          }
        }
        changed(touchedKinds.size ? [...touchedKinds] : ['entry', 'script', 'regex', 'talent', 'save']);
        return { ok: true, total: entries.length, done, failed, problems };
      });
    }

    async function batchInstall(input, opts = {}, progress = () => {}) {
      if (busy) throw new WorkshopError('Thao tác trước chưa hoàn tất, vui lòng đợi một lát', 'busy');
      const payloads = Array.isArray(input) ? input : (Array.isArray(input?.payloads) ? input.payloads : []);
      if (!payloads.length) throw new WorkshopError('Chưa chọn gói nào để cài đặt', 'empty');

      const reports = [];
      for (const raw of payloads) {
        const parsed = normalizer.parseIncoming(raw);
        const report = await analyzeParsed(parsed);
        if (report.blockedReasons.length) {
          throw new WorkshopError(`[${report.work.title}] ${report.blockedReasons[0]}`, 'core-protected');
        }
        if (report.missingCaps.length) {
          throw new WorkshopError(`[${report.work.title}] Thiếu điều kiện thực thi: ${report.missingCaps.join('; ')}`, 'missing-api');
        }
        reports.push(report);
      }

      const anyRiskyCode = reports.some((r) => r.items.some((x) => x.code.flag === 'remote' || x.part.kind === 'script' || x.part.kind === 'regex'));
      if (anyRiskyCode && opts.skipConfirm !== true) {
        const ok = await confirm({
          type: 'batch-import',
          reports,
          requireDelay: true,
        });
        if (!ok) throw new WorkshopError('Người dùng đã hủy cài đặt hàng loạt', 'cancelled');
      }

      let done = 0;
      let applied = 0;
      const problems = [];
      const failed = [];
      for (let idx = 0; idx < payloads.length; idx++) {
        const rep = reports[idx];
        progress({ phase: 'writing', current: idx + 1, total: payloads.length, workId: rep.work.id, title: rep.work.title });
        try {
          const res = await importPack(payloads[idx], { skipConfirm: true });
          done++;
          applied += res.applied || 0;
          for (const p of res.problems || []) problems.push(`[${rep.work.title}] ${p}`);
        } catch (err) {
          failed.push({ workId: rep.work.id, title: rep.work.title, error: err?.message || String(err) });
        }
      }
      return { ok: true, total: payloads.length, done, failed, applied, problems };
    }

    const lastAuditMap = new Map();

    function records() {
      return {
        items: stores.readState().records.map((r) => ({
          workId: r.workId,
          title: r.title,
          author: r.author?.name ?? '',
          version: r.version,
          summary: r.summary || '',
          tags: r.tags || [],
          importedAt: r.importedAt,
          character: r.charName,
          wbMode: r.wbMode,
          book: r.book,
          createdBook: !!r.createdBook,
          enabled: r.enabled !== false,
          toggleable: !!(r.createdBook || r.items.some((it) => ['talent', 'script', 'regex'].includes(it.kind) || (isWbKind(it.kind) && it.op === 'add'))),
          parts: r.items.length,
          kinds: [...new Set(r.items.map((it) => it.kind))],
          items: r.items.map((it) => ({ name: it.name, kind: it.kind, op: it.op })),
          failed: r.failed?.length ?? 0,
          status: r.status,
          syncIssues: lastAuditMap.get(r.workId) || [],
        })),
      };
    }

    async function resyncCurrentCard({ silent = false } = {}) {
      return exclusive(async () => {
        const state = stores.readState();
        const caps = tv.caps();
        if (!caps.worldbook) {
          if (silent) return { total: state.records.length, rebound: 0, reboundBooks: [], failedRebind: [], migrated: 0, verifiedOk: 0, needsReinstall: [] };
          throw new WorkshopError('TavernHelper chưa sẵn sàng API Worldbook', 'missing-cap');
        }
        const cb = (await Promise.resolve(tv.charBooks())) ?? {};
        const allBooks = new Set((await Promise.resolve(tv.bookNames())) || []);
        const primaryBook = cb.primary ?? null;
        const additional = [...(cb.additional ?? [])];
        const curId = tv.charId();
        const curName = tv.charName() || '';
        const toBind = [];
        const bindOwners = new Map();
        const auditByWork = new Map();
        const touchedKinds = new Set();
        let migrated = 0;
        let stateDirty = false;
        let primaryEntries = null;
        const getPrimary = async () => (primaryEntries ??= primaryBook && allBooks.has(primaryBook) ? ((await tv.getBook(primaryBook)) || []) : []);
        const liveScripts = caps.scripts ? flatScripts((await Promise.resolve(tv.scripts())) || []) : [];
        const liveRegexes = caps.regexes ? ((await Promise.resolve(tv.regexes())) || []) : [];
        const liveTalents = new Set(stores.talents.list().map((p) => p.key));
        const recoverQueue = [];

        for (const rec of state.records) {
          if (rec.enabled === false) {
            lastAuditMap.delete(rec.workId);
            continue;
          }
          const issues = [];

          // 1) Kiểm tra Worldbook của gói
          const wbItems = rec.items.filter((it) => isWbKind(it.kind));
          if (rec.createdBook && rec.book) {
            if (allBooks.has(rec.book)) {
              if (!additional.includes(rec.book)) {
                if (!toBind.includes(rec.book)) toBind.push(rec.book);
                const arr = bindOwners.get(rec.book) || [];
                arr.push(rec);
                bindOwners.set(rec.book, arr);
              }
            } else {
              issues.push(`Thiếu Sổ Thế Giới phụ "${rec.book}"`);
            }
          } else if (wbItems.length) {
            if (!primaryBook || !allBooks.has(primaryBook)) {
              issues.push('Card hiện tại chưa gắn Sổ Thế Giới chính');
            } else {
              const curEntries = await getPrimary();
              const wbAdds = wbItems.filter((it) => it.op === 'add');
              const needMigrateFromOld = !!(rec.book && rec.book !== primaryBook && allBooks.has(rec.book));
              let oldEntries = null;
              if (needMigrateFromOld && wbAdds.length) {
                try { oldEntries = (await tv.getBook(rec.book)) || []; } catch { oldEntries = null; }
              }
              const toCreate = [];
              const itemLinks = [];
              for (const it of wbAdds) {
                const found = curEntries.find((e) => (it.loc?.book === primaryBook && it.loc?.uid != null && e.uid === it.loc.uid) || sameName('entry', e, it.name));
                if (found) {
                  if (it.loc?.book !== primaryBook || it.loc?.uid !== found.uid) {
                    it.loc = { book: primaryBook, uid: found.uid };
                    it.locKey = entryKey(primaryBook, found.uid);
                    stateDirty = true;
                  }
                  continue;
                }
                if (oldEntries) {
                  const src = oldEntries.find((e) => (it.loc?.uid != null && e.uid === it.loc.uid) || sameName('entry', e, it.name));
                  if (src) {
                    const copy = { ...src };
                    delete copy.uid;
                    toCreate.push(copy);
                    itemLinks.push(it);
                    continue;
                  }
                }
                issues.push(`Thiếu mục WB "${it.name}"`);
              }
              if (toCreate.length) {
                try {
                  const res = await tv.addEntries(primaryBook, toCreate);
                  const added = res?.new_entries || [];
                  itemLinks.forEach((it, idx) => {
                    const uid = added[idx]?.uid;
                    if (uid != null) {
                      it.loc = { book: primaryBook, uid };
                      it.locKey = entryKey(primaryBook, uid);
                    }
                  });
                  primaryEntries = null;
                  rec.book = primaryBook;
                  migrated += toCreate.length;
                  stateDirty = true;
                  touchedKinds.add('entry');
                } catch {
                  issues.push(`Không thể chép ${toCreate.length} mục WB sang Sổ chính mới`);
                }
              } else if (needMigrateFromOld && itemLinks.length === 0 && wbAdds.length && !issues.length) {
                rec.book = primaryBook;
                stateDirty = true;
              }
              const refreshedEntries = await getPrimary();
              for (const it of wbItems.filter((x) => x.op === 'replace')) {
                const tName = it.target?.name || it.name;
                const found = refreshedEntries.find((e) => (it.loc?.book === primaryBook && it.loc?.uid != null && e.uid === it.loc.uid) || sameName('entry', e, tName));
                if (!found) {
                  issues.push(`Thiếu mục WB thay thế "${tName}"`);
                } else if (it.hash && (await normalizer.hashOf('entry', found)) !== it.hash) {
                  issues.push(`Mục WB "${tName}" đã bị ghi đè lại trên card mới`);
                }
              }
              const disableTargets = wbItems.filter((x) => x.op === 'disable');
              if (disableTargets.length) {
                const toDisable = new Set();
                for (const it of disableTargets) {
                  const tName = it.target?.name || it.name;
                  const found = refreshedEntries.find((e) => (it.loc?.book === primaryBook && it.loc?.uid != null && e.uid === it.loc.uid) || sameName('entry', e, tName));
                  if (found && found.enabled !== false) toDisable.add(found.uid);
                }
                if (toDisable.size) {
                  await tv.updateBook(primaryBook, (entries) => entries.map((e) => (toDisable.has(e.uid) ? { ...e, enabled: false } : e)));
                  primaryEntries = null;
                  migrated += toDisable.size;
                  touchedKinds.add('entry');
                }
              }
            }
          }

          // 2) Kiểm tra & tự khôi phục Script & Regex gắn theo card (không phụ thuộc tên card trùng)
          for (const it of rec.items.filter((x) => x.kind === 'script')) {
            if (!caps.scripts) continue;
            const tName = it.target?.name || it.name;
            const found = liveScripts.find((s) => it.loc?.id && s.id === it.loc.id) || liveScripts.find((s) => sameName('script', s, tName)) || null;
            if (it.op === 'disable') {
              if (found && found.enabled !== false) {
                await tv.updateScripts((trees) => {
                  const walk = (arr) => arr.map((x) => (x?.type === 'folder' && Array.isArray(x.scripts) ? { ...x, scripts: walk(x.scripts) } : x?.id === found.id ? { ...x, enabled: false } : x));
                  return walk(trees);
                });
                migrated++;
                touchedKinds.add('script');
              }
              continue;
            }
            if (!found) {
              if (it.op === 'replace') issues.push(`Thiếu Script gốc "${tName}"`);
              else recoverQueue.push({ kind: 'script', rec, it, found: null, tName, issues, reason: `Thiếu Script "${tName}"` });
            } else if (it.op === 'replace' && it.hash && (await normalizer.hashOf('script', found)) !== it.hash) {
              recoverQueue.push({ kind: 'script', rec, it, found, tName, issues, reason: `Script "${tName}" đã bị ghi đè lại trên card mới` });
            } else if (found.id !== it.loc?.id) {
              it.loc = { id: found.id };
              it.locKey = charKey(curId, 'script', found.id);
              stateDirty = true;
            }
          }

          for (const it of rec.items.filter((x) => x.kind === 'regex')) {
            if (!caps.regexes) continue;
            const tName = it.target?.name || it.name;
            const found = liveRegexes.find((r) => it.loc?.id && r.id === it.loc.id) || liveRegexes.find((r) => sameName('regex', r, tName)) || null;
            if (it.op === 'disable') {
              if (found && found.enabled !== false) {
                await tv.updateRegexes((list) => list.map((r) => (r.id === found.id ? { ...r, enabled: false } : r)));
                migrated++;
                touchedKinds.add('regex');
              }
              continue;
            }
            if (!found) {
              if (it.op === 'replace') issues.push(`Thiếu Regex gốc "${tName}"`);
              else recoverQueue.push({ kind: 'regex', rec, it, found: null, tName, issues, reason: `Thiếu Regex "${tName}"` });
            } else if (it.op === 'replace' && it.hash && (await normalizer.hashOf('regex', found)) !== it.hash) {
              recoverQueue.push({ kind: 'regex', rec, it, found, tName, issues, reason: `Regex "${tName}" đã bị ghi đè lại trên card mới` });
            } else if (found.id !== it.loc?.id) {
              it.loc = { id: found.id };
              it.locKey = charKey(curId, 'regex', found.id);
              stateDirty = true;
            }
          }

          // 3) Kiểm tra Thiên Phú & Bản lưu toàn cục
          for (const it of rec.items.filter((x) => x.kind === 'talent')) {
            if (it.loc?.key && !liveTalents.has(it.loc.key)) issues.push(`Thiếu gói Thiên Phú "${it.name}"`);
          }
          for (const it of rec.items.filter((x) => x.kind === 'save')) {
            if (it.loc?.id && !stores.saves.get(it.loc.id)) issues.push(`Thiếu Bản lưu "${it.name}"`);
          }

          auditByWork.set(rec.workId, { rec, issues });
        }

        const reboundBooks = [];
        const failedRebind = [];
        if (toBind.length) {
          try {
            await tv.rebindBooks({
              primary: primaryBook,
              additional: [...new Set([...additional, ...toBind])],
            });
            const afterCb = (await Promise.resolve(tv.charBooks())) ?? {};
            const afterSet = new Set(afterCb.additional ?? []);
            for (const bk of toBind) {
              if (afterSet.has(bk)) {
                reboundBooks.push(bk);
                touchedKinds.add('entry');
              } else {
                failedRebind.push(bk);
                for (const owner of (bindOwners.get(bk) || [])) {
                  const entry = auditByWork.get(owner.workId);
                  if (entry) entry.issues.push(`Không gắn được Sổ phụ "${bk}" vào card`);
                }
              }
            }
          } catch (err) {
            for (const bk of toBind) {
              failedRebind.push(bk);
              for (const owner of (bindOwners.get(bk) || [])) {
                const entry = auditByWork.get(owner.workId);
                if (entry) entry.issues.push(`Lỗi gắn Sổ phụ "${bk}": ${err?.message || err}`);
              }
            }
          }
        }

        // Tự khôi phục Script/Regex bị mất khi sang card mới (từ snapshot cục bộ hoặc tải lại từ Web Workshop)
        if (recoverQueue.length) {
          const snapIds = new Set(recoverQueue.map((q) => q.it.snap).filter(Boolean));
          let snapMap = new Map();
          try { if (snapIds.size) snapMap = await stores.readBackups(snapIds); } catch { snapMap = new Map(); }
          const remoteCache = new Map();
          const newSnaps = [];
          const fetchOnlinePart = async (rec, it, tName) => {
            const site = typeof getSiteUrl === 'function' ? getSiteUrl() : '';
            if (!site || typeof tv.win?.fetch !== 'function') return null;
            let parsed = remoteCache.get(rec.workId);
            if (parsed === undefined) {
              try {
                const res = await tv.win.fetch(`${site}/api/works/${encodeURIComponent(rec.workId)}`);
                if (!res.ok) { remoteCache.set(rec.workId, null); return null; }
                const json = await res.json();
                parsed = json?.payload ? normalizer.parseIncoming(json.payload) : null;
                remoteCache.set(rec.workId, parsed);
              } catch {
                remoteCache.set(rec.workId, null);
                return null;
              }
            }
            if (!parsed?.parts?.length) return null;
            return parsed.parts.find((p) => p.kind === it.kind && ((it.partId && p.id === it.partId) || sameName(it.kind, p.data, tName) || sameName(it.kind, p.data, it.name)))?.data || null;
          };

          const scriptRecs = [];
          const regexRecs = [];
          for (const q of recoverQueue) {
            let dataObj = q.it.snap ? snapMap.get(q.it.snap)?.data : null;
            if (!dataObj) {
              dataObj = await fetchOnlinePart(q.rec, q.it, q.tName);
              if (dataObj) {
                const snapId = randomHex(6);
                newSnaps.push({ id: snapId, kind: q.kind, name: `snap:${q.it.name}`, data: plainJson(dataObj) });
                q.it.snap = snapId;
                stateDirty = true;
              }
            }
            if (!dataObj) {
              q.issues.push(q.reason);
              continue;
            }
            q.dataObj = plainJson(dataObj);
            if (q.kind === 'script') scriptRecs.push(q);
            else regexRecs.push(q);
          }

          if (newSnaps.length) {
            try { await stores.writeBackups(newSnaps); } catch { /* ignore snapshot cache failure */ }
          }

          if (scriptRecs.length && caps.scripts) {
            try {
              await tv.updateScripts(async (trees) => {
                const ids = new Set(flatScripts(trees).map((x) => x.id));
                for (const q of scriptRecs) {
                  if (q.it.op === 'replace' && q.found) {
                    const slot = scriptSlot(trees, q.found.id);
                    if (!slot) { q.issues.push(q.reason); continue; }
                    const cur = slot.list[slot.i];
                    const nextObj = keepSwitch({ ...q.dataObj, id: cur.id }, cur);
                    slot.list[slot.i] = nextObj;
                    q.it.loc = { id: cur.id };
                    q.it.locKey = charKey(curId, 'script', cur.id);
                    q.it.hash = await normalizer.hashOf('script', nextObj);
                  } else {
                    const desiredId = q.it.loc?.id || q.dataObj.id;
                    const id = !desiredId || ids.has(desiredId) ? uuid() : desiredId;
                    ids.add(id);
                    const nextObj = { ...q.dataObj, id, enabled: q.rec.enabled !== false && q.dataObj.enabled !== false };
                    trees.push(nextObj);
                    q.it.loc = { id };
                    q.it.locKey = charKey(curId, 'script', id);
                    q.it.hash = await normalizer.hashOf('script', nextObj);
                  }
                  migrated++;
                  stateDirty = true;
                  touchedKinds.add('script');
                }
                return trees;
              });
            } catch {
              for (const q of scriptRecs) q.issues.push(q.reason);
            }
          }

          if (regexRecs.length && caps.regexes) {
            try {
              await tv.updateRegexes(async (list) => {
                const ids = new Set(list.map((r) => r.id));
                for (const q of regexRecs) {
                  if (q.it.op === 'replace' && q.found) {
                    const idx = list.findIndex((r) => r.id === q.found.id);
                    if (idx < 0) { q.issues.push(q.reason); continue; }
                    const cur = list[idx];
                    const nextObj = keepSwitch({ ...q.dataObj, id: cur.id }, cur);
                    list[idx] = nextObj;
                    q.it.loc = { id: cur.id };
                    q.it.locKey = charKey(curId, 'regex', cur.id);
                    q.it.hash = await normalizer.hashOf('regex', nextObj);
                  } else {
                    const desiredId = q.it.loc?.id || q.dataObj.id;
                    const id = !desiredId || ids.has(desiredId) ? uuid() : desiredId;
                    ids.add(id);
                    const nextObj = { ...q.dataObj, id, enabled: q.rec.enabled !== false && q.dataObj.enabled !== false };
                    list.push(nextObj);
                    q.it.loc = { id };
                    q.it.locKey = charKey(curId, 'regex', id);
                    q.it.hash = await normalizer.hashOf('regex', nextObj);
                  }
                  migrated++;
                  stateDirty = true;
                  touchedKinds.add('regex');
                }
                return list;
              });
            } catch {
              for (const q of regexRecs) q.issues.push(q.reason);
            }
          }
        }

        const needsReinstall = [];
        let verifiedOk = 0;
        for (const [workId, { rec, issues }] of auditByWork) {
          if (issues.length) {
            lastAuditMap.set(workId, issues);
            needsReinstall.push({ workId, title: rec.title, reasons: issues });
          } else {
            lastAuditMap.delete(workId);
            verifiedOk++;
            if (curId && (rec.charId !== curId || rec.charName !== curName)) {
              rec.charId = curId;
              rec.charName = curName;
              stateDirty = true;
            }
          }
        }

        if (stateDirty) {
          await stores.writeState(state);
        }
        if (reboundBooks.length || migrated || stateDirty) {
          changed([...touchedKinds, 'records']);
        }
        return { total: auditByWork.size, rebound: reboundBooks.length, reboundBooks, failedRebind, migrated, verifiedOk, needsReinstall };
      });
    }

    async function hello() {
      const v = tv.version();
      return {
        entryVersion: ENTRY_VERSION,
        protocol: PROTOCOL_VER,
        st: v.st,
        th: v.th,
        character: tv.charId() ? { id: tv.charId(), name: tv.charName() } : null,
        caps: tv.caps(),
        records: stores.readState().records.length,
      };
    }

    async function repairWork(workId, progress = () => {}) {
      const state0 = stores.readState();
      const rec = state0.records.find((r) => r.workId === workId);
      if (!rec) throw new WorkshopError('Không tìm thấy gói đã cài để sửa.', 'not-found');
      await resyncCurrentCard({ silent: true });
      const curIssues = lastAuditMap.get(workId) || [];
      if (!curIssues.length) {
        changed(['records']);
        return { repaired: true, method: 'resync', message: 'Đã tự động đồng bộ lại toàn bộ mục của gói.' };
      }
      const site = typeof getSiteUrl === 'function' ? String(getSiteUrl() || '').replace(/\/+$/, '') : '';
      if (site && typeof tv.win?.fetch === 'function') {
        try {
          const res = await tv.win.fetch(`${site}/api/works/${encodeURIComponent(workId)}`, {
            credentials: 'omit',
            referrerPolicy: 'no-referrer',
            cache: 'no-store',
          });
          if (res.ok) {
            const json = await res.json();
            if (json?.payload) {
              await importPack(json.payload, { skipConfirm: true, wbModeOverride: rec.createdBook ? 'separate' : 'merge' }, progress);
              return { repaired: true, method: 'online', message: 'Đã tải lại và khôi phục trọn vẹn gói từ Xưởng trực tuyến.' };
            }
          }
        } catch { /* fallback to message below */ }
      }
      return {
        repaired: false,
        issues: curIssues,
        message: 'Gói cài cục bộ thiếu mục gốc — hãy nhập lại file gói hoặc bấm Dọn Dẹp.',
      };
    }

    return { hello, preflight, importPack, toggleWork, uninstall, cleanup, batchUninstall, batchInstall, records, resyncCurrentCard, repairWork };
  }

  // ── Module 7: Cầu nối Web Bridge (postMessage RPC sẵn sàng Phần 2) ──────
  function createBridge({ win, getSiteOrigin, frameWindow, handlers }) {
    const onMessage = async (e) => {
      const w = frameWindow();
      const siteOrigin = getSiteOrigin();
      if (!w || !siteOrigin || e.source !== w || e.origin !== siteOrigin) return;
      const d = e.data;
      if (!isObj(d) || d[PROTOCOL_KEY] !== PROTOCOL_VER || typeof d.action !== 'string' || !Number.isSafeInteger(d.id)) return;
      const reply = (msg) => {
        try { w.postMessage({ [PROTOCOL_KEY]: PROTOCOL_VER, re: d.id, ...msg }, siteOrigin); } catch { /* ignore */ }
      };
      const progress = (stage) => {
        try { w.postMessage({ [PROTOCOL_KEY]: PROTOCOL_VER, event: 'progress', data: { re: d.id, stage } }, siteOrigin); } catch { /* ignore */ }
      };
      const handler = Object.prototype.hasOwnProperty.call(handlers, d.action) ? handlers[d.action] : null;
      if (!handler) {
        reply({ ok: false, error: `Lệnh bridge không hợp lệ: ${d.action}`, code: 'unknown-action' });
        return;
      }
      try {
        reply({ ok: true, result: (await handler(d.payload ?? {}, progress)) ?? null });
      } catch (err) {
        reply({ ok: false, error: err?.message || String(err), code: err?.code || 'error' });
      }
    };
    win.addEventListener('message', onMessage);
    return { destroy: () => win.removeEventListener('message', onMessage) };
  }

  function resolveAuthUrl(payload, site) {
    const rawUrl = String(payload?.path ?? payload?.url ?? '').trim();
    if (!rawUrl) throw new WorkshopError('Thiếu URL đăng nhập', 'bad-url');
    let base, resolved;
    try {
      base = new URL(site);
      resolved = new URL(rawUrl, base.origin);
    } catch {
      throw new WorkshopError('Định dạng URL đăng nhập không hợp lệ', 'bad-url');
    }
    if (resolved.origin !== base.origin || resolved.username || resolved.password || !resolved.pathname.startsWith('/auth/')) {
      throw new WorkshopError('Chỉ cho phép mở URL /auth/ thuộc chính trang Xưởng đã cấu hình', 'forbidden-url');
    }
    return resolved.href;
  }

  // ── Module 8: Giao diện Shadow DOM Editorial Toàn Màn Hình ──────────────
  function createOverlay({ tv, stores, core, getSiteUrl, setSiteUrl, onFrameChanged }) {
    const doc = tv.doc;
    const win = tv.win;
    const esc = (s) =>
      String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    const old = doc.getElementById('lhnv-workshop-host');
    if (old) old.remove();

    const host = doc.createElement('div');
    host.id = 'lhnv-workshop-host';
    host.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:none;pointer-events:auto;';
    const shadow = host.attachShadow({ mode: 'open' });

    const CSS = `
:host{all:initial}
*{box-sizing:border-box;margin:0;padding:0}
button,input,select,textarea{font:inherit;color:inherit}
button{background:none;border:0;cursor:pointer}
button:disabled{opacity:.45;cursor:not-allowed}
:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
.ws-ov{--bg:#0c0b0f;--sf:#14131a;--sf2:#1c1a24;--in:#09080c;--ink:#efe7d5;--ink2:#b9ae97;--ink3:#807664;
  --gold:#d8b55d;--gold2:#ebd083;--seal:#a8322a;--rule:rgba(216,181,93,.56);--rule2:rgba(216,181,93,.24);--rule3:rgba(216,181,93,.12);
  --ok:#39a86b;--okbg:rgba(57,168,107,.12);--warn:#d98a2b;--warnbg:rgba(217,138,43,.14);--bad:#d9534f;--badbg:rgba(217,83,79,.15);
  --serif:"Noto Serif","Cambria","Georgia","Times New Roman",serif;
  --sans:"Segoe UI",system-ui,-apple-system,sans-serif;
  --mono:ui-monospace,"SFMono-Regular",Consolas,monospace;--ease:cubic-bezier(.2,.7,.2,1);
  position:fixed;inset:0;height:100dvh;background:var(--bg);color:var(--ink);font:14.5px/1.65 var(--sans);-webkit-font-smoothing:antialiased;
  overflow:hidden}
#ws-live-frame{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;background:var(--bg);opacity:0;pointer-events:none;transition:opacity .42s var(--ease)}
.ws-ov.live #ws-live-frame{opacity:1;pointer-events:auto}
.ws-ov.local-mode #ws-live-frame{display:none}
.ws-x{position:absolute;top:14px;right:16px;z-index:7;width:38px;height:38px;display:grid;place-items:center;
  border:1px solid var(--rule);background:var(--sf);color:var(--ink2);font:400 22px/1 var(--serif);transition:color .2s,background-color .2s,border-color .2s,transform .3s var(--ease)}
.ws-x:hover{background:var(--seal);border-color:var(--seal);color:#fff;transform:rotate(90deg)}
.ws-ov.live .ws-x,.ws-ov.local-mode .ws-x{display:none}
.ws-refresh-fab{position:absolute;right:18px;bottom:18px;z-index:8;height:36px;padding:0 13px;display:none;align-items:center;gap:6px;
  border:1px solid var(--rule);background:rgba(20,19,26,.92);color:var(--gold2);font:600 12.5px/1 var(--serif);letter-spacing:.05em;
  box-shadow:0 6px 18px rgba(0,0,0,.55);backdrop-filter:blur(6px);transition:all .16s var(--ease)}
.ws-refresh-fab:hover{background:var(--gold);border-color:var(--gold2);color:#120f08;transform:translateY(-1px)}
.ws-ov.live .ws-refresh-fab{display:inline-flex}

/* Boot orbital ring animation */
.ws-boot{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:24px;
  background:radial-gradient(circle at 50% 42%,rgba(216,181,93,.08),transparent 58%),var(--bg);transition:opacity .35s var(--ease)}
.ws-ov.live .ws-boot,.ws-ov.local-mode .ws-boot{opacity:0;pointer-events:none}
.ws-boot-core{display:grid;justify-items:center;gap:14px}
.ws-ring{width:112px;height:112px;position:relative}
.ws-ring i{position:absolute;border-radius:50%;border:1px solid var(--rule2)}
.ws-ring i:nth-child(1){inset:0}
.ws-ring i:nth-child(2){inset:12px;border-color:var(--rule3)}
.ws-ring i:nth-child(3){inset:0;border:2px solid transparent;border-top-color:var(--gold);animation:wsSpin 1.35s linear infinite}
.ws-ring i:nth-child(4){inset:12px;border:1.5px solid transparent;border-bottom-color:var(--seal);animation:wsSpin 2.1s linear infinite reverse}
.ws-ring b{position:absolute;inset:38px;display:grid;place-items:center;background:var(--gold);color:#120f08;font:900 18px/1 var(--serif);
  border:1px solid var(--gold2);box-shadow:3px 3px 0 rgba(0,0,0,.45)}
@keyframes wsSpin{to{transform:rotate(360deg)}}
.ws-eyebrow{font:600 11.5px/1 var(--mono);letter-spacing:.34em;color:var(--gold);text-transform:uppercase}
.ws-boot p{color:var(--ink2);font:15px/1.6 var(--serif);letter-spacing:.05em}
.ws-caret::after{content:"...";animation:wsBlink 1.2s steps(1) infinite;color:var(--gold)}
@keyframes wsBlink{50%{opacity:0}}
.ws-bar{width:210px;height:2px;background:var(--rule3);overflow:hidden}
.ws-bar span{display:block;height:100%;width:42%;background:var(--gold);animation:wsSlide 1.35s var(--ease) infinite}
@keyframes wsSlide{from{transform:translateX(-110%)}to{transform:translateX(270%)}}
.ws-boot-actions{display:flex;gap:10px;margin-top:6px;flex-wrap:wrap;justify-content:center}

/* Editorial local sheet */
.ws-local{position:absolute;inset:0;overflow:auto;display:none;background:var(--bg)}
.ws-ov.local-mode .ws-local{display:block}
.ws-top{position:sticky;top:0;z-index:5;background:rgba(12,11,15,.95);backdrop-filter:blur(6px);
  border-top:3px solid var(--gold);border-bottom:1px solid var(--rule);box-shadow:0 4px 0 -3px var(--rule2)}
.ws-top-in{width:min(980px,100%);margin:0 auto;padding:12px 18px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.ws-brand{display:flex;align-items:center;gap:11px;min-width:0}
.ws-seal{width:34px;height:34px;display:grid;place-items:center;background:var(--gold);color:#120f08;font:900 18px/1 var(--serif);
  border:1px solid var(--gold2);box-shadow:2px 2px 0 rgba(216,181,93,.22);flex-shrink:0}
.ws-title h2{font:700 17px/1.25 var(--serif);color:var(--gold2);letter-spacing:.04em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ws-title p{font-size:12px;color:var(--ink3)}
.ws-top-act{display:flex;align-items:center;gap:8px;flex-wrap:wrap}

.ws-sheet{width:min(980px,100%);margin:0 auto;padding:20px 18px 40px;display:flex;flex-direction:column;gap:18px}
.ws-tabs{display:flex;align-items:center;gap:22px;border-bottom:3px double var(--rule);padding-bottom:0;overflow-x:auto}
.ws-tab{padding:9px 2px 11px;font:600 14.5px/1 var(--serif);letter-spacing:.06em;color:var(--ink3);position:relative;white-space:nowrap;transition:color .15s}
.ws-tab:hover{color:var(--ink)}
.ws-tab.active{color:var(--gold2)}
.ws-tab.active::after{content:"";position:absolute;left:0;right:0;bottom:-3px;height:3px;background:var(--gold)}

.ws-btn{min-height:36px;padding:0 15px;border:1px solid var(--rule);background:var(--sf);color:var(--ink);
  font:600 13.5px/1 var(--serif);letter-spacing:.06em;display:inline-flex;align-items:center;justify-content:center;gap:6px;transition:all .16s var(--ease)}
.ws-btn:hover:not(:disabled){background:var(--sf2);border-color:var(--gold2);color:var(--gold2)}
.ws-btn.primary{background:var(--gold);border-color:var(--gold2);color:#120f08;box-shadow:3px 3px 0 var(--rule2)}
.ws-btn.primary:hover:not(:disabled){background:var(--gold2);color:#0b0905;transform:translate(-1px,-1px)}
.ws-btn.danger{border-color:var(--bad);color:#ff9c97;background:var(--sf)}
.ws-btn.danger:hover:not(:disabled){background:var(--bad);color:#fff}
.ws-btn.ghost{border-color:var(--rule2);color:var(--ink2);background:transparent}
.ws-btn.ghost:hover:not(:disabled){border-color:var(--rule);color:var(--ink);background:var(--sf)}

.ws-body{display:flex;flex-direction:column;gap:14px}
.ws-card{background:var(--sf);border:1px solid var(--rule2);padding:15px 16px;display:flex;flex-direction:column;gap:10px}
.ws-card.highlight{border:1px solid var(--rule);outline:1px solid var(--rule3);outline-offset:3px;background:var(--sf2)}
.ws-recs{border-top:3px double var(--rule)}
.ws-rec{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:15px 10px;border-bottom:1px solid var(--rule2);
  position:relative;flex-wrap:wrap;transition:background .15s}
.ws-rec::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--gold);transform:scaleY(0);transform-origin:top;transition:transform .2s var(--ease)}
.ws-rec:hover{background:var(--sf)}
.ws-rec:hover::before{transform:scaleY(1)}
.ws-rec.selected{background:rgba(216,181,93,.08);box-shadow:inset 2px 0 0 var(--gold)}
.ws-batch-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:10px 12px;background:var(--sf);border:1px solid var(--rule2)}
.ws-batch-left,.ws-batch-right{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ws-chk-wrap{display:inline-flex;align-items:center;justify-content:center;padding:4px 6px 4px 2px;cursor:pointer;flex-shrink:0}
.ws-chk{width:17px;height:17px;accent-color:var(--gold);cursor:pointer}
.ws-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ws-badges{display:flex;gap:6px;flex-wrap:wrap}
.ws-badge{font:500 11.5px/1 var(--mono);padding:4px 8px;border:1px solid var(--rule2);color:var(--ink2);background:var(--in)}
.ws-badge.warn{border-color:var(--warn);color:#f7c583;background:var(--warnbg)}
.ws-badge.bad{border-color:var(--bad);color:#ff9e93;background:var(--badbg)}
.ws-badge.ok{border-color:var(--ok);color:#8ef0b5;background:var(--okbg)}
.ws-input,.ws-select,.ws-textarea{width:100%;background:var(--in);border:1px solid var(--rule2);padding:8px 10px;color:var(--ink);font-size:13.5px;outline:none}
.ws-input:focus,.ws-select:focus,.ws-textarea:focus{border-color:var(--gold)}
.ws-textarea{min-height:125px;resize:vertical;font-family:var(--mono);font-size:12.5px}
.ws-drop{border:1.5px dashed var(--rule);padding:20px;text-align:center;background:rgba(216,181,93,.04);cursor:pointer;transition:background .15s}
.ws-drop.drag,.ws-drop:hover{background:rgba(216,181,93,.1)}
.ws-grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ws-muted{color:var(--ink3);font-size:12.5px}
.ws-note{padding:10px 13px;border-left:3px solid var(--rule);background:var(--sf);font-size:13.5px;color:var(--ink2)}
.ws-note.ok{border-color:var(--ok);background:var(--okbg);color:#aef5c8}
.ws-note.warn{border-color:var(--warn);background:var(--warnbg);color:#fad09b}
.ws-note.bad{border-color:var(--bad);background:var(--badbg);color:#ffb3aa}
.ws-list{border:1px solid var(--rule2);background:var(--in);max-height:260px;overflow:auto}
.ws-item-line{padding:9px 12px;border-bottom:1px solid var(--rule3);display:flex;justify-content:space-between;gap:10px;align-items:flex-start}
.ws-item-line:last-child{border-bottom:0}
.ws-srv-cfg{border-top:1px solid var(--rule2);padding-top:12px;margin-top:4px}
.ws-srv-cfg summary{cursor:pointer;color:var(--ink3);font:600 12.5px/1.4 var(--mono);letter-spacing:.06em;user-select:none}
.ws-srv-cfg summary:hover{color:var(--gold2)}

/* Double-ruled confirm dialog */
.ws-layer{position:absolute;inset:0;z-index:20;display:grid;place-items:center;padding:14px;background:rgba(6,5,9,.72);backdrop-filter:blur(4px)}
.ws-dlg{width:min(640px,100%);max-height:calc(100dvh - 28px);display:flex;flex-direction:column;background:var(--sf);
  border:1px solid var(--rule);outline:1px solid var(--rule);outline-offset:3px;box-shadow:8px 8px 0 rgba(0,0,0,.55)}
.ws-dlg header{padding:16px 20px 12px;border-bottom:3px double var(--rule)}
.ws-dlg h3{font:700 20px/1.3 var(--serif);color:var(--gold2);margin-top:4px}
.ws-dlg-body{padding:14px 20px;overflow:auto;display:grid;gap:10px}
.ws-dlg footer{display:flex;justify-content:flex-end;gap:10px;padding:12px 20px;border-top:1px solid var(--rule2)}
.ws-arm{position:relative;overflow:hidden}
.ws-arm::after{content:"";position:absolute;left:0;bottom:0;height:2px;width:100%;background:rgba(18,15,8,.55);transform-origin:left;animation:wsArm var(--arm,900ms) linear both}
@keyframes wsArm{from{transform:scaleX(1)}to{transform:scaleX(0)}}

@media (max-width:768px){
  .ws-ov,.ws-top,.ws-layer{backdrop-filter:none;-webkit-backdrop-filter:none}
}
@media (max-width:640px){
  .ws-top-in,.ws-sheet{padding-left:12px;padding-right:12px}
  .ws-grid2{grid-template-columns:1fr}
  .ws-dlg header,.ws-dlg-body,.ws-dlg footer{padding-left:14px;padding-right:14px}
}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
`;

    const styleEl = doc.createElement('style');
    styleEl.textContent = CSS;
    shadow.appendChild(styleEl);

    const wrap = doc.createElement('div');
    wrap.className = 'ws-ov';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', 'Xưởng Sáng Tạo Lạc Viên');
    wrap.innerHTML = `
      <button class="ws-x" type="button" title="Đóng (ESC)" id="ws-boot-close">✕</button>
      <div class="ws-boot">
        <div class="ws-boot-core">
          <div class="ws-ring"><i></i><i></i><i></i><i></i><b>L</b></div>
          <span class="ws-eyebrow">REINCARNATION PARADISE WORKSHOP</span>
          <p class="ws-caret" id="ws-boot-text">Đang kết nối</p>
          <div class="ws-bar"><span></span></div>
          <div class="ws-boot-actions">
            <button class="ws-btn ghost" type="button" id="ws-boot-local">Chế độ cục bộ (.json)</button>
            <button class="ws-btn ghost" type="button" id="ws-boot-cancel">Đóng</button>
          </div>
        </div>
      </div>
      <div class="ws-frame-mount" id="ws-frame-mount"></div>
      <button class="ws-refresh-fab" type="button" id="ws-live-refresh" title="Tải lại danh sách mới nhất từ Xưởng">↻ Làm mới</button>
      <div class="ws-local" id="ws-local">
        <header class="ws-top">
          <div class="ws-top-in">
            <div class="ws-brand">
              <div class="ws-seal">L</div>
              <div class="ws-title">
                <h2>Xưởng Sáng Tạo Luân Hồi Lạc Viên</h2>
                <p id="ws-sub">Kho cục bộ (.json) · Cầu nối Web Workshop</p>
              </div>
            </div>
            <div class="ws-top-act">
              <button class="ws-btn primary" type="button" id="ws-go-online">🌐 Mở Xưởng Trực Tuyến</button>
              <button class="ws-btn ghost" type="button" id="ws-close-btn">✕ Đóng</button>
            </div>
          </div>
        </header>
        <main class="ws-sheet">
          <nav class="ws-tabs" id="ws-tabs">
            <button class="ws-tab active" type="button" data-tab="installed">Đã Cài</button>
            <button class="ws-tab" type="button" data-tab="import">Nhập Gói (.json)</button>
            <button class="ws-tab" type="button" data-tab="builder">Đóng Gói</button>
          </nav>
          <div class="ws-body" id="ws-body"></div>
          <details class="ws-srv-cfg">
            <summary>⚙ Cấu hình địa chỉ máy chủ Web Workshop</summary>
            <div class="ws-card" style="margin-top:10px">
              <div class="ws-row">
                <div style="flex:1;min-width:220px">
                  <label class="ws-muted">Địa chỉ Web Workshop:</label>
                  <input class="ws-input" id="ws-site-input" placeholder="Mặc định: Xưởng Lạc Viên (nhập URL riêng nếu muốn đổi)" />
                </div>
                <div style="display:flex;gap:8px;align-self:flex-end">
                  <button class="ws-btn primary" type="button" id="ws-site-save">Lưu & Kết nối</button>
                  <button class="ws-btn ghost" type="button" id="ws-site-clear">Ngắt kết nối</button>
                </div>
              </div>
            </div>
          </details>
        </main>
      </div>`;
    shadow.appendChild(wrap);
    doc.documentElement.appendChild(host);

    const frameMount = shadow.getElementById('ws-frame-mount');
    const bodyEl = shadow.getElementById('ws-body');
    const subEl = shadow.getElementById('ws-sub');
    const tabsEl = shadow.getElementById('ws-tabs');
    const siteInp = shadow.getElementById('ws-site-input');
    const siteClearBtn = shadow.getElementById('ws-site-clear');
    const goOnlineBtn = shadow.getElementById('ws-go-online');

    let currentTab = 'installed';
    let notice = null;
    let draftRawText = '';
    let draftFileName = '';
    let draftWbMode = '';
    let previewData = null;
    let frameEl = null;
    let watchdog = null;
    let frameLive = false;
    let lastFrameAt = 0;
    let pendingConfirm = null;
    const selectedIds = new Set();
    let batchBusy = false;

    function showNotice(tone, text) {
      notice = { tone, text };
      renderLocal();
    }

    function downloadJson(filename, obj) {
      const text = JSON.stringify(obj, null, 2) + '\n';
      try {
        const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = doc.createElement('a');
        a.href = url;
        a.download = filename;
        doc.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch {
        try { win.navigator?.clipboard?.writeText?.(text); } catch { /* ignore */ }
      }
    }

    function openConfirm(spec) {
      if (pendingConfirm) pendingConfirm.finish(false);
      if (host.style.display === 'none') open('installed');
      const layer = doc.createElement('div');
      layer.className = 'ws-layer';
      if (spec.type === 'import') {
        const { report, requireDelay } = spec;
        const sumKinds = {};
        for (const it of report.items) sumKinds[it.part.kind] = (sumKinds[it.part.kind] || 0) + 1;
        const kindBadges = Object.entries(sumKinds).map(([k, n]) => `<span class="ws-badge">${esc(KIND_LABEL[k] || k)}: ${n}</span>`).join('');
        const warnHtml = report.warnings.length
          ? `<div class="ws-note warn">${report.warnings.map((w) => `• ${esc(w)}`).join('<br>')}</div>`
          : '';
        layer.innerHTML = `<div class="ws-dlg">
          <header>
            <span class="ws-eyebrow">XÁC NHẬN GHI VÀO THẺ</span>
            <h3>«${esc(report.work.title)}»</h3>
            <p class="ws-muted">Tác giả: ${esc(report.work.author.name)} · v${report.work.version}${report.work.wbMode === 'separate' ? ' · Tạo Sổ Thế Giới phụ riêng' : ''}</p>
          </header>
          <div class="ws-dlg-body">
            <div class="ws-badges">${kindBadges}</div>
            ${warnHtml}
            <div class="ws-list">${report.items.slice(0, 40).map((it) => `<div class="ws-item-line"><span><b>${esc(OP_LABEL[it.part.op])}</b> [${esc(KIND_LABEL[it.part.kind])}] ${esc(it.part.name)}</span><span class="ws-muted">${esc(it.note || it.state)}</span></div>`).join('')}${report.items.length > 40 ? `<p class="ws-muted" style="padding:8px 12px">... và ${report.items.length - 40} mục khác</p>` : ''}</div>
          </div>
          <footer>
            <button class="ws-btn ghost" type="button" data-no>Hủy</button>
            <button class="ws-btn primary ${requireDelay ? 'ws-arm' : ''}" type="button" data-yes style="--arm:${ARM_MS}ms" ${requireDelay ? 'disabled' : ''}>${requireDelay ? 'Đợi kiểm tra...' : 'Xác nhận cài'}</button>
          </footer>
        </div>`;
      } else if (spec.type === 'batch-import') {
        const list = spec.reports || [];
        const totalParts = list.reduce((a, r) => a + r.items.length, 0);
        const allWarns = [];
        for (const r of list) for (const w of r.warnings || []) allWarns.push(`[${r.work.title}] ${w}`);
        const warnHtml = allWarns.length
          ? `<div class="ws-note warn">${allWarns.slice(0, 12).map((w) => `• ${esc(w)}`).join('<br>')}${allWarns.length > 12 ? `<br>... và ${allWarns.length - 12} cảnh báo khác` : ''}</div>`
          : '';
        layer.innerHTML = `<div class="ws-dlg">
          <header>
            <span class="ws-eyebrow">XÁC NHẬN CÀI HÀNG LOẠT</span>
            <h3>Cài đặt ${list.length} gói đã chọn (${totalParts} thành phần)</h3>
          </header>
          <div class="ws-dlg-body">
            ${warnHtml}
            <div class="ws-list">${list.slice(0, 40).map((r) => `<div class="ws-item-line"><span><b>${esc(r.work.title)}</b> <span class="ws-muted">v${r.work.version}</span></span><span class="ws-muted">${r.items.length} thành phần</span></div>`).join('')}${list.length > 40 ? `<p class="ws-muted" style="padding:8px 12px">... và ${list.length - 40} gói khác</p>` : ''}</div>
          </div>
          <footer>
            <button class="ws-btn ghost" type="button" data-no>Hủy</button>
            <button class="ws-btn primary ${spec.requireDelay ? 'ws-arm' : ''}" type="button" data-yes style="--arm:${ARM_MS}ms" ${spec.requireDelay ? 'disabled' : ''}>${spec.requireDelay ? 'Đợi kiểm tra...' : `Xác nhận cài ${list.length} gói`}</button>
          </footer>
        </div>`;
      } else if (spec.type === 'batch-uninstall' || spec.type === 'batch-cleanup') {
        const isClean = spec.type === 'batch-cleanup';
        const list = spec.items || [];
        const mmHtml = spec.hasCharMismatch
          ? `<div class="ws-note warn" style="margin-top:8px">Một số gói từng cài Script/Regex trên nhân vật khác — thao tác sẽ gỡ cưỡng bức phần Sổ Thế Giới / Thiên Phú / Bản lưu hiện có.</div>`
          : '';
        layer.innerHTML = `<div class="ws-dlg">
          <header>
            <span class="ws-eyebrow" style="color:${isClean ? 'var(--gold2)' : 'var(--bad)'}">${isClean ? 'DỌN DẸP SẠCH HÀNG LOẠT' : 'GỠ CÀI ĐẶT HÀNG LOẠT'}</span>
            <h3 style="color:${isClean ? 'var(--gold2)' : '#ff9c97'}">${isClean ? `Dọn dẹp ${list.length} gói đã chọn` : `Gỡ ${list.length} gói đã chọn`}</h3>
          </header>
          <div class="ws-dlg-body">
            <p class="ws-muted">${isClean ? 'Xưởng sẽ gỡ từng gói (bỏ qua mục không tìm thấy) và dọn sạch bản lưu còn sót trong Global Var + Local Storage.' : 'Xưởng sẽ hoàn tác các mục đã thêm/sửa, gỡ Sổ phụ và Thiên Phú / Bản lưu của từng gói bên dưới.'}</p>
            ${mmHtml}
            <div class="ws-list">${list.slice(0, 40).map((it) => `<div class="ws-item-line"><span><b>${esc(it.title)}</b> <span class="ws-muted">(${esc(it.workId)})</span></span><span class="ws-muted">${it.parts} thành phần</span></div>`).join('')}${list.length > 40 ? `<p class="ws-muted" style="padding:8px 12px">... và ${list.length - 40} gói khác</p>` : ''}</div>
          </div>
          <footer>
            <button class="ws-btn ghost" type="button" data-no>Giữ lại</button>
            <button class="ws-btn danger" type="button" data-yes>${isClean ? `Dọn dẹp ${list.length} gói` : `Gỡ ${list.length} gói`}</button>
          </footer>
        </div>`;
      } else if (spec.type === 'cleanup') {
        layer.innerHTML = `<div class="ws-dlg">
          <header>
            <span class="ws-eyebrow" style="color:var(--gold2)">DỌN DẸP SẠCH GÓI</span>
            <h3 style="color:var(--gold2)">«${esc(spec.title)}»</h3>
          </header>
          <div class="ws-dlg-body">
            <p class="ws-muted">Xưởng sẽ chạy quy trình gỡ cài đặt hiện có (tự động bỏ qua nếu mục Worldbook / Script / Regex không tìm thấy để gỡ), đồng thời <b>dọn sạch toàn bộ bản lưu còn sót</b> của gói <code>${esc(spec.workId)}</code> trong <b>Global Var</b> và <b>Local Storage</b>.</p>
          </div>
          <footer>
            <button class="ws-btn ghost" type="button" data-no>Hủy</button>
            <button class="ws-btn danger" type="button" data-yes>Dọn dẹp ngay</button>
          </footer>
        </div>`;
      } else {
        const rec = spec.record;
        const mm = spec.charMismatch;
        const mmHtml = mm
          ? `<div class="ws-note warn" style="margin-top:10px">Gói này từng cài Script/Regex trên nhân vật <b>"${esc(mm.expected)}"</b> (bạn đang mở <b>"${esc(mm.current)}"</b>). Nếu muốn hoàn tác cả Script/Regex trên nhân vật đó hãy mở lại đúng nhân vật trước; hoặc bấm <b>Gỡ cưỡng bức</b> để xóa bản ghi khỏi Xưởng và dọn phần Sổ Thế Giới / Thiên Phú / Bản lưu.</div>`
          : '';
        layer.innerHTML = `<div class="ws-dlg">
          <header>
            <span class="ws-eyebrow" style="color:var(--bad)">GỠ CÀI ĐẶT GÓI</span>
            <h3 style="color:#ff9c97">«${esc(rec.title)}»</h3>
          </header>
          <div class="ws-dlg-body">
            <p class="ws-muted">Xưởng sẽ dọn các mục thêm mới chưa sửa tay, khôi phục bản sao lưu gốc (nếu gói từng sửa đổi mục cũ) và gỡ Thiên Phú / Bản lưu thuộc gói này.</p>
            ${mmHtml}
          </div>
          <footer>
            <button class="ws-btn ghost" type="button" data-no>Giữ lại</button>
            <button class="ws-btn danger" type="button" data-yes>${mm ? 'Gỡ cưỡng bức' : 'Gỡ sạch'}</button>
          </footer>
        </div>`;
      }
      wrap.appendChild(layer);
      const yes = layer.querySelector('[data-yes]');
      const no = layer.querySelector('[data-no]');
      let armTimer = null;
      const origLabel = yes.textContent;
      const doneLabel = spec.requireDelay
        ? (spec.type === 'batch-import' ? `Xác nhận cài ${(spec.reports || []).length} gói` : 'Xác nhận cài')
        : origLabel;
      yes.classList.add('ws-arm');
      yes.style.setProperty('--arm', ARM_MS + 'ms');
      yes.disabled = true;
      armTimer = setTimeout(() => {
        yes.disabled = false;
        yes.classList.remove('ws-arm');
        yes.textContent = doneLabel;
      }, ARM_MS);
      return new Promise((resolve) => {
        const finish = (ok) => {
          if (armTimer) clearTimeout(armTimer);
          pendingConfirm = null;
          layer.remove();
          resolve(ok);
        };
        pendingConfirm = { finish };
        yes.onclick = () => finish(true);
        no.onclick = () => finish(false);
      });
    }

    function renderInstalled() {
      const { items } = core.records();
      const totalTalents = stores.talents.activeItems().length;
      const totalSaves = stores.saves.list().length;
      let cb = { primary: null, additional: [] };
      let allBooks = new Set();
      let liveScriptIds = new Set();
      let liveRegexIds = new Set();
      let checkScripts = false;
      let checkRegexes = false;
      const rawRecs = stores.readState().records;
      const rawById = new Map(rawRecs.map((x) => [x.workId, x]));
      try {
        if (tv.caps().worldbook) {
          const cbRes = tv.charBooks();
          if (cbRes && typeof cbRes.then !== 'function') cb = cbRes;
          const bnRes = tv.bookNames();
          if (Array.isArray(bnRes)) allBooks = new Set(bnRes);
        }
        if (tv.caps().scripts) {
          const scRes = tv.scripts();
          if (Array.isArray(scRes)) {
            checkScripts = true;
            liveScriptIds = new Set(scRes.flatMap((t) => (t?.type === 'folder' && Array.isArray(t.scripts) ? t.scripts : [t])).map((s) => s?.id).filter(Boolean));
          }
        }
        if (tv.caps().regexes) {
          const rxRes = tv.regexes();
          if (Array.isArray(rxRes)) {
            checkRegexes = true;
            liveRegexIds = new Set(rxRes.map((r) => r?.id).filter(Boolean));
          }
        }
      } catch { /* ignore */ }
      const addSet = new Set(cb.additional ?? []);
      const headInfo = `<div class="ws-card highlight">
        <div class="ws-row">
          <div>
            <b style="font-family:var(--serif);color:var(--gold2);font-size:15.5px">Tổng quan cục bộ</b>
            <p class="ws-muted">Đang kích hoạt: <b>${totalTalents}</b> Thiên Phú mở rộng · <b>${totalSaves}</b> Bản lưu Mở đầu · <b>${items.length}</b> gói đã cài</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${items.length ? '<button class="ws-btn ghost" type="button" id="ws-resync-btn">🔄 Đồng bộ vào card này</button>' : ''}
            <button class="ws-btn primary" type="button" data-go="import">+ Nhập file .json</button>
          </div>
        </div>
      </div>`;

      if (!items.length) {
        selectedIds.clear();
        return headInfo + `<div class="ws-card"><p class="ws-muted">Chưa có gói mở rộng nào được cài. Hãy mở tab <b>Nhập Gói (.json)</b> hoặc bấm <b>Mở Xưởng Trực Tuyến</b> để tải từ kho cộng đồng.</p></div>`;
      }

      const validIds = new Set(items.map((r) => r.workId));
      for (const sid of [...selectedIds]) {
        if (!validIds.has(sid)) selectedIds.delete(sid);
      }
      const issueIds = [];
      const rowHtmls = items.map((r) => {
        const badges = r.kinds.map((k) => `<span class="ws-badge">${esc(KIND_LABEL[k] || k)}</span>`).join('');
        const stateBadge = r.enabled ? '<span class="ws-badge ok">Đang bật</span>' : '<span class="ws-badge warn">Đang tắt</span>';
        const rawRec = rawById.get(r.workId);
        const issueList = [...(r.syncIssues || [])];
        let syncBadge = '';
        let hasIssue = issueList.length > 0;
        if (r.enabled) {
          if (r.createdBook && r.book && allBooks.size) {
            if (allBooks.has(r.book) && !addSet.has(r.book)) { syncBadge += '<span class="ws-badge warn">Chưa gắn vào card này</span>'; hasIssue = true; }
            else if (!allBooks.has(r.book)) { syncBadge += '<span class="ws-badge bad">Thiếu Sổ trên đĩa</span>'; hasIssue = true; }
          } else if (!r.createdBook && r.book && cb.primary && r.book !== cb.primary && r.kinds.some((k) => isWbKind(k))) {
            syncBadge += `<span class="ws-badge warn">Đang ở WB cũ (${esc(r.book)})</span>`;
            hasIssue = true;
          }
          if (rawRec) {
            const missScripts = checkScripts ? rawRec.items.filter((it) => it.kind === 'script' && it.op !== 'disable' && it.loc?.id && !liveScriptIds.has(it.loc.id)).length : 0;
            const missRegexes = checkRegexes ? rawRec.items.filter((it) => it.kind === 'regex' && it.op !== 'disable' && it.loc?.id && !liveRegexIds.has(it.loc.id)).length : 0;
            if (missScripts || missRegexes) { syncBadge += '<span class="ws-badge bad">Thiếu Script/Regex trên card này</span>'; hasIssue = true; }
            else if (issueList.length) syncBadge += `<span class="ws-badge bad">Thiếu ${issueList.length} mục — cần đồng bộ/nhập lại</span>`;
          }
        }
        if (hasIssue) issueIds.push(r.workId);
        else if (r.enabled) syncBadge += '<span class="ws-badge ok">✓ Khỏe</span>';
        const isPicked = selectedIds.has(r.workId);
        const wbInfo = r.book ? ` · Sổ: ${esc(r.book)}${r.createdBook ? ' (Sổ phụ)' : ''}` : '';
        const issueNote = issueList.length ? `<p class="ws-muted" style="color:#ff9e93">⚠ ${esc(issueList.slice(0, 3).join(' · '))}${issueList.length > 3 ? ` (+${issueList.length - 3})` : ''}</p>` : '';
        return `<div class="ws-rec ${isPicked ? 'selected' : ''}">
          <label class="ws-chk-wrap" title="Tick chọn gói này"><input type="checkbox" class="ws-chk" data-pick="${esc(r.workId)}" ${isPicked ? 'checked' : ''} /></label>
          <div style="flex:1;min-width:220px;display:flex;flex-direction:column;gap:5px">
            <div><b style="font:600 16px/1.4 var(--serif);color:var(--gold2)">${esc(r.title)}</b> <span class="ws-muted">v${r.version} · ${esc(r.author || 'Ẩn danh')}</span></div>
            <p class="ws-muted">${r.parts} thành phần · ${esc(new Date(r.importedAt).toLocaleString('vi-VN'))}${wbInfo}</p>
            ${r.summary ? `<p class="ws-muted">${esc(r.summary)}</p>` : ''}
            ${issueNote}
            <div class="ws-badges">${stateBadge}${syncBadge}${badges}</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            ${hasIssue ? `<button class="ws-btn primary" type="button" data-repair="${esc(r.workId)}" title="Tự kiểm tra & tải khôi phục các mục thiếu/lệch">🔧 Sửa 1 chạm</button>` : ''}
            ${r.toggleable ? `<button class="ws-btn ghost" type="button" data-toggle="${esc(r.workId)}">${r.enabled ? 'Tạm tắt' : 'Bật lại'}</button>` : ''}
            <button class="ws-btn ghost" type="button" data-cleanup="${esc(r.workId)}" data-title="${esc(r.title)}" title="Gỡ cài đặt (bỏ qua mục thiếu) và dọn sạch bản lưu ở Global Var + Local Storage">Dọn Dẹp</button>
            <button class="ws-btn danger" type="button" data-uninstall="${esc(r.workId)}">Gỡ cài đặt</button>
          </div>
        </div>`;
      });

      const batchBar = `<div class="ws-batch-bar">
        <div class="ws-batch-left">
          <button class="ws-btn ghost" type="button" id="ws-pick-all">Chọn tất cả (${items.length})</button>
          ${issueIds.length ? `<button class="ws-btn ghost" type="button" id="ws-pick-issues" data-issue-ids="${esc(issueIds.join(','))}">Chọn gói lỗi (${issueIds.length})</button>` : ''}
          ${selectedIds.size ? `<button class="ws-btn ghost" type="button" id="ws-pick-clear">Bỏ chọn (${selectedIds.size})</button>` : ''}
        </div>
        <div class="ws-batch-right">
          <button class="ws-btn ghost" type="button" id="ws-batch-cleanup" ${!selectedIds.size || batchBusy ? 'disabled' : ''} title="Gỡ bỏ qua mục thiếu + dọn sạch bản lưu các gói đã chọn">Dọn dẹp đã chọn (${selectedIds.size})</button>
          <button class="ws-btn danger" type="button" id="ws-batch-uninstall" ${!selectedIds.size || batchBusy ? 'disabled' : ''}>Gỡ đã chọn (${selectedIds.size})</button>
        </div>
      </div>`;

      return headInfo + batchBar + '<div class="ws-recs">' + rowHtmls.join('') + '</div>';
    }

    function renderImport() {
      const dropHtml = `<div class="ws-card">
        <div class="ws-drop" id="ws-drop-zone">
          <b style="color:var(--gold2);font-family:var(--serif)">Kéo thả tệp .json vào đây hoặc bấm để chọn tệp</b>
          <p class="ws-muted">Hỗ trợ chuẩn <code>lhnv-workshop-pack</code>, tệp Worldbook SillyTavern gốc và tệp Regex SillyTavern gốc</p>
          <input type="file" id="ws-file-input" accept=".json,application/json" style="display:none" />
        </div>
        <label class="ws-muted">Hoặc dán trực tiếp nội dung JSON:${draftFileName ? ` (Đã nạp: <b>${esc(draftFileName)}</b>)` : ''}</label>
        <textarea class="ws-textarea" id="ws-json-input" placeholder='{"format":"lhnv-workshop-pack", ...}'>${esc(draftRawText)}</textarea>
        <div class="ws-row">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <label class="ws-muted">Chế độ Worldbook:</label>
            <select class="ws-select" id="ws-wb-mode" style="width:auto">
              <option value="" ${draftWbMode === '' ? 'selected' : ''}>Theo cấu hình gói</option>
              <option value="separate" ${draftWbMode === 'separate' ? 'selected' : ''}>Tạo Sổ Thế Giới phụ riêng (An toàn)</option>
              <option value="merge" ${draftWbMode === 'merge' ? 'selected' : ''}>Gộp vào Sổ Thế Giới chính</option>
            </select>
          </div>
          <div style="display:flex;gap:8px">
            <button class="ws-btn ghost" type="button" id="ws-clear-btn">Xóa trắng</button>
            <button class="ws-btn primary" type="button" id="ws-check-btn">Kiểm tra gói</button>
          </div>
        </div>
      </div>`;

      if (!previewData) return dropHtml;

      const p = previewData;
      const errBlock = (!p.ok ? `<div class="ws-note bad">${[...p.blockedReasons, ...p.missingCaps].map((x) => `• ${esc(x)}`).join('<br>')}</div>` : '');
      const warnBlock = (p.warnings.length ? `<div class="ws-note warn">${p.warnings.map((x) => `• ${esc(x)}`).join('<br>')}</div>` : '');
      const listHtml = p.items.slice(0, 60).map((it) => {
        const flagBadge = it.code.flag === 'remote' ? '<span class="ws-badge bad">URL ngoài</span>' : it.code.flag === 'code' ? '<span class="ws-badge warn">Có mã</span>' : '';
        return `<div class="ws-item-line">
          <span><b>${esc(OP_LABEL[it.op])}</b> [${esc(KIND_LABEL[it.kind])}] ${esc(it.name)} ${flagBadge}</span>
          <span class="ws-muted">${esc(it.note || it.state)}</span>
        </div>`;
      }).join('');

      return dropHtml + `<div class="ws-card highlight">
        <div class="ws-row">
          <div>
            <b style="color:var(--gold2);font-family:var(--serif)">${esc(p.work.title)}</b> <span class="ws-muted">v${p.work.version} · ID: ${esc(p.work.id)}</span>
            ${p.autoWrapped ? `<p class="ws-muted">Tự động nhận diện từ: <b>${esc(p.autoWrapped)}</b></p>` : ''}
            ${p.existingRecord ? `<p class="ws-muted" style="color:var(--warn)">Đã cài v${p.existingRecord.version} trước đó — cài mới sẽ tự nâng cấp sạch.</p>` : ''}
          </div>
          <button class="ws-btn primary" type="button" id="ws-install-btn" ${p.ok ? '' : 'disabled'}>Cài đặt gói này</button>
        </div>
        ${errBlock}${warnBlock}
        <div class="ws-list">${listHtml}${p.items.length > 60 ? `<p class="ws-muted" style="padding:8px 12px">... và ${p.items.length - 60} mục khác</p>` : ''}</div>
      </div>`;
    }

    function renderBuilder() {
      const bookNames = tv.caps().worldbook ? tv.bookNames().filter((n) => n !== BACKUP_BOOK) : [];
      const saveList = stores.saves.list();
      const nonCoreScripts = tv.caps().scripts
        ? (tv.scripts() || []).flatMap((t) => (t?.type === 'folder' ? t.scripts || [] : [t])).filter((s) => s && !security.isCoreScript(s, tv.scriptId()))
        : [];
      const nonCoreRegexes = tv.caps().regexes ? (tv.regexes() || []).filter((r) => r && !security.isCoreRegex(r)) : [];

      return `<div class="ws-card">
        <b style="color:var(--gold2);font-family:var(--serif)">Tạo nhanh tệp gói mở rộng (.json) để chia sẻ Discord / Web Workshop</b>
        <div class="ws-grid2">
          <div><label class="ws-muted">Mã gói (chữ thường không dấu, dấu gạch ngang):</label><input class="ws-input" id="wb-id" value="goi-mo-rong-cua-toi" /></div>
          <div><label class="ws-muted">Tên gói:</label><input class="ws-input" id="wb-title" value="Gói Mở Rộng LHNV" /></div>
          <div><label class="ws-muted">Tên tác giả:</label><input class="ws-input" id="wb-author" value="Khế Ước Giả" /></div>
          <div><label class="ws-muted">Loại nội dung đóng gói:</label>
            <select class="ws-select" id="wb-kind">
              <option value="talent">Gói Thiên Phú mới</option>
              <option value="character">Tạo Nhân Vật / NPC mới</option>
              <option value="worldbook">Xuất từ Worldbook có sẵn</option>
              <option value="entry">Tạo 1 mục Thế Giới Phái Sinh mới</option>
              <option value="save">Xuất từ Bản Lưu Mở Đầu</option>
              <option value="script_regex">Gói Kịch bản / Regex phụ</option>
            </select>
          </div>
        </div>
        <div id="wb-dynamic"></div>
        <div class="ws-row" style="justify-content:flex-end;margin-top:6px">
          <button class="ws-btn ghost" type="button" id="wb-test-btn">Kiểm tra & Nạp thử ngay</button>
          <button class="ws-btn primary" type="button" id="wb-export-btn">Tải xuống file .json</button>
        </div>
      </div>` + `<script-data hidden data-books="${esc(JSON.stringify(bookNames))}" data-saves="${esc(JSON.stringify(saveList.map((s) => ({ id: s.id, name: s.name }))))}" data-scripts="${esc(JSON.stringify(nonCoreScripts.map((s) => ({ id: s.id, name: s.name }))))}" data-regexes="${esc(JSON.stringify(nonCoreRegexes.map((r) => ({ id: r.id, name: r.script_name }))))}"></script-data>`;
    }

    function attachOnlineFrame() {
      const curUrl = getSiteUrl();
      if (!curUrl) return;
      clearTimeout(watchdog);
      frameLive = false;
      wrap.classList.remove('live', 'local-mode');
      const bootTxt = shadow.getElementById('ws-boot-text');
      if (bootTxt) bootTxt.textContent = 'Đang kết nối';

      lastFrameAt = Date.now();
      const u = new URL('/', curUrl);
      u.searchParams.set('embed', '1');
      u.searchParams.set('_r', String(lastFrameAt));
      if (win.location?.origin && win.location.origin !== 'null') u.searchParams.set('st', win.location.origin);

      const ifr = doc.createElement('iframe');
      ifr.id = 'ws-live-frame';
      ifr.title = 'Kho Trực Tuyến LHNV';
      ifr.referrerPolicy = 'no-referrer';
      ifr.allow = 'clipboard-write';
      ifr.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads');
      ifr.src = u.href;
      frameEl = ifr;
      frameMount.innerHTML = '';
      frameMount.appendChild(ifr);
      onFrameChanged();

      watchdog = setTimeout(() => {
        if (!frameLive && host.style.display !== 'none' && !wrap.classList.contains('local-mode')) {
          currentTab = 'installed';
          notice = { tone: 'warn', text: 'Không thấy phản hồi từ Web Workshop sau 15 giây. Đã chuyển sang Kho Cục Bộ (.json).' };
          wrap.classList.add('local-mode');
          renderLocal();
        }
      }, LINK_TIMEOUT);
    }

    function bindBuilderDom() {
      const kindSel = shadow.getElementById('wb-kind');
      const dyn = shadow.getElementById('wb-dynamic');
      const dataEl = shadow.querySelector('script-data');
      if (!kindSel || !dyn || !dataEl) return;

      const books = JSON.parse(dataEl.getAttribute('data-books') || '[]');
      const saveItems = JSON.parse(dataEl.getAttribute('data-saves') || '[]');
      const scriptItems = JSON.parse(dataEl.getAttribute('data-scripts') || '[]');
      const regexItems = JSON.parse(dataEl.getAttribute('data-regexes') || '[]');

      const renderDyn = () => {
        const k = kindSel.value;
        if (k === 'talent') {
          dyn.innerHTML = `<div class="ws-grid2" style="margin-top:8px">
            <div><label class="ws-muted">Tên bộ Thiên Phú:</label><input class="ws-input" id="wb-t-pack" value="Bộ Thiên Phú Tự Tạo" /></div>
            <div><label class="ws-muted">Tên Thiên Phú:</label><input class="ws-input" id="wb-t-name" placeholder="Ví dụ: Lưỡi Hái Đếm Ngược" /></div>
          </div>
          <label class="ws-muted" style="margin-top:6px;display:block">Mô tả chi tiết cơ chế (hoặc dán nhiều mục phân cách bằng dòng <code>---</code>):</label>
          <textarea class="ws-textarea" id="wb-t-desc" placeholder="Mô tả thiên phú sẽ hiển thị khi người chơi chọn ở [kscg]..."></textarea>`;
        } else if (k === 'character') {
          dyn.innerHTML = `<div class="ws-grid2" style="margin-top:8px">
            <div><label class="ws-muted">Tên Nhân Vật:</label><input class="ws-input" id="wb-c-name" placeholder="Ví dụ: Morey / Tô Hiểu" /></div>
            <div><label class="ws-muted">Phe Phái / Danh Hiệu:</label><input class="ws-input" id="wb-c-role" placeholder="Thiên Khải · Chiến Đấu Thiên Sứ" /></div>
          </div>
          <label class="ws-muted" style="margin-top:6px;display:block">Từ khóa kích hoạt thêm (tự kèm Tên Nhân Vật, cách dấu phẩy):</label>
          <input class="ws-input" id="wb-c-keys" placeholder="bí danh, tên gọi tắt..." />
          <label class="ws-muted" style="margin-top:6px;display:block">Hồ sơ nhân vật (Ngoại hình, Tính cách, Kỹ năng, Cốt truyện):</label>
          <textarea class="ws-textarea" id="wb-c-content" placeholder="Mô tả nhân vật theo phong cách Worldbook / MVU..."></textarea>`;
        } else if (k === 'worldbook') {
          dyn.innerHTML = `<label class="ws-muted" style="margin-top:8px;display:block">Chọn Sổ Thế Giới hiện có để đóng gói:</label>
            <select class="ws-select" id="wb-src-book">${books.length ? books.map((b) => `<option value="${esc(b)}">${esc(b)}</option>`).join('') : '<option value="">(Không có Worldbook nào)</option>'}</select>`;
        } else if (k === 'entry') {
          dyn.innerHTML = `<div class="ws-grid2" style="margin-top:8px">
            <div><label class="ws-muted">Tên mục Worldbook:</label><input class="ws-input" id="wb-e-name" value="[Thế Giới Phái Sinh] Thế Giới Mới" /></div>
            <div><label class="ws-muted">Từ khóa kích hoạt (cách nhau dấu phẩy):</label><input class="ws-input" id="wb-e-keys" placeholder="thế giới mới, bí cảnh..." /></div>
          </div>
          <label class="ws-muted" style="margin-top:6px;display:block">Nội dung mục Worldbook:</label>
          <textarea class="ws-textarea" id="wb-e-content" placeholder="<World_Lore>...</World_Lore>"></textarea>`;
        } else if (k === 'save') {
          dyn.innerHTML = `<label class="ws-muted" style="margin-top:8px;display:block">Chọn Bản Lưu Mở Đầu đã lưu:</label>
            <select class="ws-select" id="wb-src-save">${saveItems.length ? saveItems.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('') : '<option value="">(Chưa có bản lưu nào)</option>'}</select>`;
        } else if (k === 'script_regex') {
          dyn.innerHTML = `<div class="ws-grid2" style="margin-top:8px">
            <div><label class="ws-muted">Script phụ (đã loại trừ script lõi):</label>
              <select class="ws-select" id="wb-src-script"><option value="">-- Không chọn --</option>${scriptItems.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}</select>
            </div>
            <div><label class="ws-muted">Regex phụ (đã loại trừ regex lõi):</label>
              <select class="ws-select" id="wb-src-regex"><option value="">-- Không chọn --</option>${regexItems.map((r) => `<option value="${esc(r.id)}">${esc(r.name)}</option>`).join('')}</select>
            </div>
          </div>`;
        }
      };

      const buildPackObject = async () => {
        const id = oneLine(shadow.getElementById('wb-id')?.value, 64).replace(/[^A-Za-z0-9_-]/g, '-') || `pack-${randomHex(3)}`;
        const title = oneLine(shadow.getElementById('wb-title')?.value, 80) || 'Gói Mở Rộng LHNV';
        const author = oneLine(shadow.getElementById('wb-author')?.value, 60) || 'Khế Ước Giả';
        const kind = kindSel.value;
        const parts = [];
        let wbMode = 'separate';
        let bookName = `LHNV · ${title}`.slice(0, 60);

        if (kind === 'talent') {
          const packName = oneLine(shadow.getElementById('wb-t-pack')?.value, 60) || title;
          const tName = oneLine(shadow.getElementById('wb-t-name')?.value, 80);
          const tDesc = String(shadow.getElementById('wb-t-desc')?.value || '').trim();
          const blocks = tDesc.split(/\n-{3,}\n/).map((b) => b.trim()).filter(Boolean);
          let items = [];
          if (blocks.length > 1) {
            items = blocks.map((blk, i) => {
              const lines = blk.split('\n');
              const nm = oneLine(lines[0], 80) || `Thiên Phú ${i + 1}`;
              const ds = lines.slice(1).join('\n').trim() || blk;
              return { name: nm, tier: '', category: 'Cộng Đồng', summary: oneLine(ds, 135), description: ds };
            });
          } else {
            if (!tName || !tDesc) throw new WorkshopError('Hãy nhập đủ Tên Thiên Phú và Mô tả', 'bad-payload');
            items = [{ name: tName, tier: '', category: 'Cộng Đồng', summary: oneLine(tDesc, 135), description: tDesc }];
          }
          parts.push({ kind: 'talent', op: 'add', data: { packName, items } });
        } else if (kind === 'character') {
          const nm = oneLine(shadow.getElementById('wb-c-name')?.value, 80);
          const role = oneLine(shadow.getElementById('wb-c-role')?.value, 100);
          const extraKeys = String(shadow.getElementById('wb-c-keys')?.value || '').split(',').map((s) => s.trim()).filter(Boolean);
          const body = String(shadow.getElementById('wb-c-content')?.value || '').trim();
          if (!nm || !body) throw new WorkshopError('Hãy nhập Tên Nhân Vật và Hồ sơ nhân vật', 'bad-payload');
          const keys = [...new Set([nm, ...extraKeys])];
          const content = (role ? `# ${nm} (${role})\n\n` : `# ${nm}\n\n`) + body;
          parts.push({
            kind: 'character',
            op: 'add',
            data: normalizer.normalizeEntry({
              name: `[mvu_plot]Nhân Vật: ${nm}`,
              enabled: true,
              strategy: { type: 'selective', keys },
              position: { type: 'before_character_definition', role: 'system', depth: 4, order: 201 },
              content,
            }),
          });
        } else if (kind === 'worldbook') {
          const bk = shadow.getElementById('wb-src-book')?.value;
          if (!bk) throw new WorkshopError('Chưa có Worldbook nào được chọn', 'bad-payload');
          const entries = await tv.getBook(bk);
          if (!entries.length) throw new WorkshopError(`Worldbook "${bk}" đang trống`, 'bad-payload');
          bookName = bk;
          for (const e of entries) parts.push({ kind: 'entry', op: 'add', data: normalizer.normalizeEntry(e) });
        } else if (kind === 'entry') {
          const nm = oneLine(shadow.getElementById('wb-e-name')?.value, 160);
          const keys = String(shadow.getElementById('wb-e-keys')?.value || '').split(',').map((s) => s.trim()).filter(Boolean);
          const content = String(shadow.getElementById('wb-e-content')?.value || '').trim();
          if (!nm || !content) throw new WorkshopError('Hãy nhập tên và nội dung mục Worldbook', 'bad-payload');
          parts.push({
            kind: 'entry',
            op: 'add',
            data: normalizer.normalizeEntry({
              name: nm,
              enabled: true,
              strategy: { type: keys.length ? 'selective' : 'constant', keys },
              position: { type: 'after_character_definition', role: 'system', depth: 4, order: 180 },
              content,
            }),
          });
        } else if (kind === 'save') {
          const sid = shadow.getElementById('wb-src-save')?.value;
          const sv = stores.saves.get(sid);
          if (!sv) throw new WorkshopError('Hãy chọn 1 Bản Lưu hợp lệ', 'bad-payload');
          parts.push({ kind: 'save', op: 'add', data: { name: sv.name, draft: sv.draft } });
        } else if (kind === 'script_regex') {
          const scId = shadow.getElementById('wb-src-script')?.value;
          const rxId = shadow.getElementById('wb-src-regex')?.value;
          if (!scId && !rxId) throw new WorkshopError('Hãy chọn ít nhất 1 Script phụ hoặc Regex phụ', 'bad-payload');
          if (scId) {
            const allSc = (tv.scripts() || []).flatMap((t) => (t?.type === 'folder' ? t.scripts || [] : [t]));
            const found = allSc.find((x) => x?.id === scId);
            if (found) parts.push({ kind: 'script', op: 'add', data: normalizer.normalizeScript(found) });
          }
          if (rxId) {
            const found = (tv.regexes() || []).find((x) => x?.id === rxId);
            if (found) parts.push({ kind: 'regex', op: 'add', data: normalizer.normalizeRegex(found) });
          }
        }

        return {
          format: 'lhnv-workshop-pack',
          schema: 1,
          work: { id, title, version: 1, author: { name: author }, summary: `Đóng gói bằng Xưởng Sáng Tạo LHNV.`, tags: [KIND_LABEL[parts[0].kind] || 'Mở Rộng'], wbMode, bookName },
          parts,
        };
      };

      kindSel.onchange = renderDyn;
      renderDyn();

      shadow.getElementById('wb-export-btn').onclick = async () => {
        try {
          const obj = await buildPackObject();
          downloadJson(`${obj.work.id}.json`, obj);
          showNotice('ok', `Đã tạo và tải xuống tệp "${obj.work.id}.json".`);
        } catch (err) {
          showNotice('bad', err?.message || String(err));
        }
      };

      shadow.getElementById('wb-test-btn').onclick = async () => {
        try {
          const obj = await buildPackObject();
          draftRawText = JSON.stringify(obj, null, 2);
          draftFileName = `${obj.work.id}.json`;
          previewData = await core.preflight(obj);
          currentTab = 'import';
          notice = { tone: 'ok', text: 'Đã chuyển gói vừa đóng sang tab Nhập Gói để kiểm tra & cài thử.' };
          renderLocal();
        } catch (err) {
          showNotice('bad', err?.message || String(err));
        }
      };
    }

    function renderLocal() {
      for (const btn of tabsEl.querySelectorAll('.ws-tab')) {
        btn.classList.toggle('active', btn.dataset.tab === currentTab);
      }
      const ch = tv.charName();
      subEl.textContent = ch ? `Nhân vật: ${ch} · Kho Cục Bộ v${ENTRY_VERSION}` : `Chế độ toàn cục · Kho Cục Bộ v${ENTRY_VERSION}`;
      const curUrl = getSiteUrl();
      if (siteInp) siteInp.value = (curUrl && curUrl !== DEFAULT_SITE) ? curUrl : '';
      if (siteClearBtn) siteClearBtn.style.display = curUrl ? 'inline-flex' : 'none';
      if (goOnlineBtn) goOnlineBtn.style.display = curUrl ? 'inline-flex' : 'none';

      const noticeHtml = notice
        ? `<div class="ws-note ${esc(notice.tone || '')}" style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span>${esc(notice.text)}</span><button class="ws-btn ghost" type="button" id="ws-dismiss-note" style="min-height:26px;padding:0 8px">✕</button></div>`
        : '';

      let content = '';
      if (currentTab === 'installed') content = renderInstalled();
      else if (currentTab === 'import') content = renderImport();
      else content = renderBuilder();

      bodyEl.innerHTML = noticeHtml + content;

      const dismiss = shadow.getElementById('ws-dismiss-note');
      if (dismiss) dismiss.onclick = () => { notice = null; renderLocal(); };

      const resyncBtn = shadow.getElementById('ws-resync-btn');
      if (resyncBtn) {
        resyncBtn.onclick = async () => {
          try {
            const r = await core.resyncCurrentCard();
            const parts = [];
            if (r.rebound) parts.push(`đã gắn lại ${r.rebound} Sổ phụ (${r.reboundBooks.join(', ')})`);
            if (r.migrated) parts.push(`đã đồng bộ/chép ${r.migrated} mục sang card hiện tại`);
            if (r.failedRebind?.length || r.needsReinstall?.length) {
              const list = (r.needsReinstall || []).map((x) => typeof x === 'string' ? x : `${x.title} (${x.reasons.slice(0, 2).join('; ')})`).join(' | ');
              showNotice('warn', `${parts.length ? 'Đã xử lý: ' + parts.join(', ') + '. ' : ''}Phát hiện mục bị thiếu/ghi đè trên card mới (do cập nhật card xóa Script/Regex hoặc ghi đè Sổ chính): ${list}. Hãy nhập lại tệp .json của gói đó ở tab Nhập Gói.`);
            } else if (parts.length) {
              showNotice('ok', `Đồng bộ xong: ${parts.join(', ')} vào card hiện tại (đã xác minh đủ ${r.verifiedOk} gói).`);
            } else if (!r.total) {
              showNotice('warn', 'Không có gói đang bật nào để đồng bộ vào card hiện tại.');
            } else {
              showNotice('ok', `Đã kiểm tra trực tiếp ${r.verifiedOk} gói đang bật: tất cả Sổ phụ, mục Worldbook, Script và Regex đều đang gắn đầy đủ trên card hiện tại.`);
            }
          } catch (err) {
            showNotice('bad', err?.message || String(err));
          }
        };
      }
      for (const b of bodyEl.querySelectorAll('[data-pick]')) {
        b.onchange = () => {
          if (b.checked) selectedIds.add(b.dataset.pick);
          else selectedIds.delete(b.dataset.pick);
          renderLocal();
        };
      }
      const pickAllBtn = shadow.getElementById('ws-pick-all');
      if (pickAllBtn) {
        pickAllBtn.onclick = () => {
          for (const it of core.records().items) selectedIds.add(it.workId);
          renderLocal();
        };
      }
      const pickIssBtn = shadow.getElementById('ws-pick-issues');
      if (pickIssBtn) {
        pickIssBtn.onclick = () => {
          selectedIds.clear();
          for (const id of String(pickIssBtn.dataset.issueIds || '').split(',').filter(Boolean)) selectedIds.add(id);
          renderLocal();
        };
      }
      const pickClrBtn = shadow.getElementById('ws-pick-clear');
      if (pickClrBtn) {
        pickClrBtn.onclick = () => { selectedIds.clear(); renderLocal(); };
      }
      const runBatchLocal = async (forgiving) => {
        if (batchBusy || !selectedIds.size) return;
        const targetIds = [...selectedIds];
        batchBusy = true;
        renderLocal();
        try {
          const res = await core.batchUninstall({ workIds: targetIds, forgiving });
          const failedSet = new Set((res.failed || []).map((f) => f.workId));
          for (const id of targetIds) if (!failedSet.has(id)) selectedIds.delete(id);
          if (res.failed?.length) {
            showNotice('warn', `Đã xử lý ${res.done}/${res.total} gói. Lỗi (${res.failed.length}): ${res.failed.map((f) => f.title).join(', ')}`);
          } else if (res.problems?.length) {
            showNotice('warn', `Đã ${forgiving ? 'dọn dẹp' : 'gỡ'} ${res.done} gói. Lưu ý: ${res.problems.slice(0, 3).join(' | ')}`);
          } else {
            showNotice('ok', `Đã ${forgiving ? 'dọn dẹp' : 'gỡ cài đặt'} sạch ${res.done} gói đã chọn.`);
          }
        } catch (err) {
          if (err?.code !== 'cancelled') showNotice('bad', err?.message || String(err));
        } finally {
          batchBusy = false;
          renderLocal();
        }
      };
      const bCleanBtn = shadow.getElementById('ws-batch-cleanup');
      if (bCleanBtn) bCleanBtn.onclick = () => runBatchLocal(true);
      const bUninstBtn = shadow.getElementById('ws-batch-uninstall');
      if (bUninstBtn) bUninstBtn.onclick = () => runBatchLocal(false);

      for (const b of bodyEl.querySelectorAll('[data-go]')) {
        b.onclick = () => { currentTab = b.dataset.go; renderLocal(); };
      }
      for (const b of bodyEl.querySelectorAll('[data-toggle]')) {
        b.onclick = async () => {
          try {
            const res = await core.toggleWork(b.dataset.toggle);
            showNotice('ok', res.enabled ? 'Đã bật lại gói.' : 'Đã tạm tắt gói.');
          } catch (err) {
            showNotice('bad', err?.message || String(err));
          }
        };
      }
      for (const b of bodyEl.querySelectorAll('[data-uninstall]')) {
        b.onclick = async () => {
          try {
            const res = await core.uninstall({ workId: b.dataset.uninstall });
            const msg = res.problems?.length ? `Đã gỡ gói. Lưu ý: ${res.problems.join(' | ')}` : 'Đã gỡ cài đặt gói sạch sẽ.';
            showNotice(res.problems?.length ? 'warn' : 'ok', msg);
          } catch (err) {
            if (err?.code !== 'cancelled') showNotice('bad', err?.message || String(err));
          }
        };
      }
      for (const b of bodyEl.querySelectorAll('[data-repair]')) {
        b.onclick = async () => {
          b.disabled = true;
          try {
            const res = await core.repairWork(b.dataset.repair);
            showNotice(res.repaired ? 'ok' : 'warn', res.message || (res.repaired ? 'Đã khôi phục gói.' : 'Không thể tự sửa gói.'));
            renderLocal();
          } catch (err) {
            showNotice('bad', err?.message || String(err));
          } finally {
            b.disabled = false;
          }
        };
      }
      for (const b of bodyEl.querySelectorAll('[data-cleanup]')) {
        b.onclick = async () => {
          try {
            const res = await core.cleanup({ workId: b.dataset.cleanup, title: b.dataset.title || '' });
            const msg = res.problems?.length ? `Đã dọn dẹp sạch bản lưu. Lưu ý: ${res.problems.join(' | ')}` : 'Đã dọn dẹp sạch gói khỏi thẻ, Global Var và Local Storage.';
            showNotice(res.problems?.length ? 'warn' : 'ok', msg);
          } catch (err) {
            if (err?.code !== 'cancelled') showNotice('bad', err?.message || String(err));
          }
        };
      }

      if (currentTab === 'import') {
        const dropZone = shadow.getElementById('ws-drop-zone');
        const fileInp = shadow.getElementById('ws-file-input');
        const txtArea = shadow.getElementById('ws-json-input');
        const modeSel = shadow.getElementById('ws-wb-mode');
        const handleFile = async (file) => {
          if (!file) return;
          draftFileName = file.name || '';
          draftRawText = await file.text();
          if (txtArea) txtArea.value = draftRawText;
          try {
            previewData = await core.preflight(draftRawText, { fileName: draftFileName, wbModeOverride: modeSel?.value || null });
            notice = null;
            renderLocal();
          } catch (err) {
            previewData = null;
            showNotice('bad', err?.message || String(err));
          }
        };
        dropZone.onclick = () => fileInp.click();
        fileInp.onchange = () => handleFile(fileInp.files?.[0]);
        dropZone.ondragover = (e) => { e.preventDefault(); dropZone.classList.add('drag'); };
        dropZone.ondragleave = () => dropZone.classList.remove('drag');
        dropZone.ondrop = (e) => { e.preventDefault(); dropZone.classList.remove('drag'); handleFile(e.dataTransfer?.files?.[0]); };
        txtArea.oninput = () => { draftRawText = txtArea.value; };
        modeSel.onchange = () => { draftWbMode = modeSel.value; };

        shadow.getElementById('ws-clear-btn').onclick = () => {
          draftRawText = ''; draftFileName = ''; draftWbMode = ''; previewData = null; notice = null; renderLocal();
        };
        shadow.getElementById('ws-check-btn').onclick = async () => {
          draftRawText = txtArea.value;
          try {
            previewData = await core.preflight(draftRawText, { fileName: draftFileName, wbModeOverride: draftWbMode || null });
            notice = null;
            renderLocal();
          } catch (err) {
            previewData = null;
            showNotice('bad', err?.message || String(err));
          }
        };
        const instBtn = shadow.getElementById('ws-install-btn');
        if (instBtn) {
          instBtn.onclick = async () => {
            try {
              const res = await core.importPack(draftRawText, { fileName: draftFileName, wbModeOverride: draftWbMode || null });
              previewData = null;
              draftRawText = '';
              draftFileName = '';
              currentTab = 'installed';
              const tail = res.problems?.length ? ` Lưu ý: ${res.problems.join(' | ')}` : '';
              notice = { tone: res.problems?.length ? 'warn' : 'ok', text: `Đã cài xong ${res.applied} mục (bỏ qua ${res.skipped}).${tail}` };
              renderLocal();
            } catch (err) {
              if (err?.code !== 'cancelled') showNotice('bad', err?.message || String(err));
            }
          };
        }
      } else if (currentTab === 'builder') {
        bindBuilderDom();
      }
    }

    shadow.getElementById('ws-site-save').onclick = () => {
      try {
        setSiteUrl(siteInp.value.trim() || DEFAULT_SITE);
        frameEl = null;
        frameLive = false;
        notice = null;
        if (getSiteUrl()) open('online');
        else renderLocal();
      } catch (err) {
        showNotice('bad', err?.message || String(err));
      }
    };
    siteClearBtn.onclick = () => {
      setSiteUrl('');
      clearTimeout(watchdog);
      frameEl = null;
      frameLive = false;
      frameMount.innerHTML = '';
      onFrameChanged();
      renderLocal();
    };
    goOnlineBtn.onclick = () => open('online', { forceReload: true });
    shadow.getElementById('ws-live-refresh').onclick = () => open('online', { forceReload: true });

    for (const tabBtn of tabsEl.querySelectorAll('.ws-tab')) {
      tabBtn.onclick = () => {
        currentTab = tabBtn.dataset.tab;
        notice = null;
        renderLocal();
      };
    }

    function open(tab = 'installed', opts = {}) {
      const wasHidden = host.style.display === 'none';
      host.style.display = 'block';
      if (tab === 'online' && getSiteUrl()) {
        wrap.classList.remove('local-mode');
        const stale = wasHidden && Date.now() - lastFrameAt > 3000;
        if (opts.forceReload === true || !frameEl || !frameLive || stale) {
          attachOnlineFrame();
        } else {
          wrap.classList.add('live');
        }
        return;
      }
      if (['installed', 'import', 'builder'].includes(tab)) currentTab = tab;
      wrap.classList.remove('live');
      wrap.classList.add('local-mode');
      renderLocal();
    }

    function close() {
      if (pendingConfirm) pendingConfirm.finish(false);
      clearTimeout(watchdog);
      host.style.display = 'none';
    }

    shadow.getElementById('ws-close-btn').onclick = close;
    shadow.getElementById('ws-boot-close').onclick = close;
    shadow.getElementById('ws-boot-cancel').onclick = close;
    shadow.getElementById('ws-boot-local').onclick = () => {
      clearTimeout(watchdog);
      open('installed');
    };

    const onKey = (e) => {
      if (host.style.display === 'none' || e.key !== 'Escape') return;
      e.stopPropagation();
      if (pendingConfirm) pendingConfirm.finish(false);
      else close();
    };
    doc.addEventListener('keydown', onKey, true);

    return {
      open,
      close,
      confirm: openConfirm,
      frameWindow: () => frameEl?.contentWindow ?? null,
      connected() {
        frameLive = true;
        clearTimeout(watchdog);
        if (!wrap.classList.contains('local-mode')) wrap.classList.add('live');
      },
      destroy() {
        clearTimeout(watchdog);
        if (pendingConfirm) pendingConfirm.finish(false);
        doc.removeEventListener('keydown', onKey, true);
        host.remove();
      },
    };
  }

  // ── Module 9: Điểm khởi chạy & Public API ────────────────────────────────
  function startWorkshop(scriptWindow) {
    const tv = createTavern(scriptWindow);
    const stores = createStores(tv);
    let overlay = null;
    let bridge = null;
    let checkTimer = null;
    let pendingSave = null;
    const eventStops = [];

    try { tv.win[GLOBAL_KEY]?.destroy?.(); } catch { /* ignore */ }

    function getSiteUrl() {
      let raw = null;
      try { raw = tv.storage?.getItem(SITE_URL_LS); } catch { raw = null; }
      if (raw === '__OFF__') return '';
      return String(raw || DEFAULT_SITE).trim();
    }

    function setSiteUrl(url) {
      const clean = String(url ?? '').trim();
      if (!clean) {
        try { tv.storage?.setItem(SITE_URL_LS, '__OFF__'); } catch { /* ignore */ }
        rebuildBridge();
        return '';
      }
      let u;
      try { u = new URL(clean); } catch { throw new WorkshopError('Địa chỉ URL không hợp lệ', 'bad-url'); }
      if (!['https:', 'http:'].includes(u.protocol)) throw new WorkshopError('Chỉ chấp nhận địa chỉ https:// hoặc http://', 'bad-url');
      if (u.protocol === 'http:' && !['localhost', '127.0.0.1'].includes(u.hostname)) {
        throw new WorkshopError('Web Workshop trực tuyến bắt buộc dùng HTTPS (ngoại trừ localhost)', 'bad-url');
      }
      const normalized = u.origin + u.pathname.replace(/\/+$/, '');
      try { tv.storage?.setItem(SITE_URL_LS, normalized); } catch { /* ignore */ }
      rebuildBridge();
      return u.origin;
    }

    function changed(kinds) {
      try {
        const Ev = tv.win.CustomEvent || CustomEvent;
        tv.win.dispatchEvent(new Ev('lhnv-workshop-changed', { detail: { kinds: [...kinds] } }));
      } catch { /* ignore */ }
    }

    const core = createCore({
      tv,
      stores,
      confirm: (spec) => ensureOverlay().confirm(spec),
      changed,
      getSiteUrl,
    });

    function rebuildBridge() {
      bridge?.destroy?.();
      const site = getSiteUrl();
      if (!site || !overlay) { bridge = null; return; }
      const siteOrigin = new URL(site).origin;
      bridge = createBridge({
        win: tv.win,
        getSiteOrigin: () => {
          const cur = getSiteUrl();
          return cur ? new URL(cur).origin : '';
        },
        frameWindow: () => overlay?.frameWindow() ?? null,
        handlers: {
          hello: async () => {
            overlay.connected();
            return await core.hello();
          },
          records: () => core.records(),
          preflight: (p) => core.preflight(p),
          import: (p, progress) => core.importPack(p?.payload ?? p, { skipConfirm: false, selectedIds: p?.selected }, progress),
          toggle: (p) => core.toggleWork(p?.workId, p?.enabled),
          uninstall: (p, progress) => core.uninstall(p, {}, progress),
          cleanup: (p, progress) => core.cleanup(p, {}, progress),
          batchUninstall: (p, progress) => core.batchUninstall(p, {}, progress),
          batchInstall: (p, progress) => core.batchInstall(p, {}, progress),
          resync: () => core.resyncCurrentCard(),
          repair: (p, progress) => core.repairWork(p?.workId ?? p, progress),
          pendingSave: () => {
            const out = pendingSave;
            pendingSave = null;
            return out;
          },
          openAuth: (p) => {
            const href = resolveAuthUrl(p, getSiteUrl() || siteOrigin);
            tv.win.open?.(href, '_blank', 'noopener');
            return { opened: true, url: href };
          },
          openLocal: (p) => {
            overlay.open(p?.tab || 'installed');
            return { ok: true };
          },
          close: () => { overlay.close(); return null; },
        },
      });
    }

    function ensureOverlay() {
      if (!overlay) {
        overlay = createOverlay({
          tv,
          stores,
          core,
          getSiteUrl,
          setSiteUrl,
          onFrameChanged: rebuildBridge,
        });
        rebuildBridge();
      }
      return overlay;
    }

    async function checkUpdates() {
      const site = getSiteUrl();
      if (!site || typeof tv.win.fetch !== 'function') return;
      const state = stores.readState();
      if (Date.now() - state.lastCheck < CHECK_EVERY) return;
      const pairs = state.records.map((r) => `${r.workId}.${r.version}`).slice(0, 100);
      if (!pairs.length) return;
      await stores.touchLastCheck(Date.now());
      const res = await tv.win.fetch(`${site}/api/updates/check?w=${encodeURIComponent(pairs.join(','))}`, {
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        cache: 'no-store',
      });
      if (!res.ok) return;
      const items = ((await res.json())?.items ?? []).filter((x) => x?.status === 'update');
      if (items.length) {
        tv.win.toastr?.info?.(`Có ${items.length} gói Workshop đã có phiên bản mới`, 'Xưởng Sáng Tạo Lạc Viên');
      }
    }

    const eventOn = tv.api('eventOn');
    const getButtonEvent = tv.api('getButtonEvent');
    if (eventOn && getButtonEvent) {
      try {
        const res = eventOn(getButtonEvent(BUTTON_NAME), () => ensureOverlay().open(getSiteUrl() ? 'online' : 'installed'));
        if (typeof res === 'function') eventStops.push(res);
        else if (typeof res?.stop === 'function') eventStops.push(() => res.stop());
      } catch { /* ignore */ }
    }

    checkTimer = setTimeout(() => { checkUpdates().catch(() => {}); }, 5000);
    setTimeout(() => { core.resyncCurrentCard({ silent: true }).catch(() => {}); }, 900);
    const onWbUpdated = () => { core.resyncCurrentCard({ silent: true }).catch(() => {}); };
    try { tv.win.addEventListener?.('lhnv-wb-updated', onWbUpdated); eventStops.push(() => tv.win.removeEventListener?.('lhnv-wb-updated', onWbUpdated)); } catch { /* ignore */ }

    const publicApi = Object.freeze({
      version: ENTRY_VERSION,
      open: (tab) => ensureOverlay().open(tab),
      close: () => overlay?.close?.(),
      openWithSaveDraft(draftObj) {
        pendingSave = cloneJson(draftObj);
        ensureOverlay().open('online', { forceReload: true });
      },
      records: () => core.records(),
      resyncCurrentCard: (opts) => core.resyncCurrentCard(opts),
      repairWork: (workId, progress) => core.repairWork(workId, progress),
      preflight: (raw, opts) => core.preflight(raw, opts),
      importPack: (raw, opts, progress) => core.importPack(raw, opts, progress),
      toggleWork: (workId, en) => core.toggleWork(workId, en),
      uninstall: (workId, opts, progress) => core.uninstall(workId, opts, progress),
      cleanup: (workId, opts, progress) => core.cleanup(workId, opts, progress),
      batchUninstall: (workIds, opts, progress) => core.batchUninstall(workIds, opts, progress),
      batchInstall: (payloads, opts, progress) => core.batchInstall(payloads, opts, progress),
      talents: Object.freeze({
        list: () => stores.talents.list(),
        activePacks: () => stores.talents.activePacks(),
        activeItems: () => stores.talents.activeItems(),
      }),
      saves: Object.freeze({
        list: () => stores.saves.list(),
        get: (id) => stores.saves.get(id),
        put: (name, draft, opts) => stores.saves.put(name, draft, opts),
        remove: (id) => stores.saves.remove(id),
      }),
      getSiteUrl,
      setSiteUrl,
      _internals: { sha256, security, normalizer, createBridge },
    });

    const handle = {
      destroy() {
        clearTimeout(checkTimer);
        for (const stop of eventStops.splice(0)) { try { stop(); } catch { /* ignore */ } }
        bridge?.destroy?.();
        overlay?.destroy?.();
      },
    };

    tv.win[GLOBAL_KEY] = handle;
    tv.win[PUBLIC_KEY] = publicApi;
    changed(['init']);

    const stop = () => {
      handle.destroy();
      try {
        if (tv.win[GLOBAL_KEY] === handle) delete tv.win[GLOBAL_KEY];
        if (tv.win[PUBLIC_KEY] === publicApi) delete tv.win[PUBLIC_KEY];
      } catch { /* ignore */ }
    };
    scriptWindow?.addEventListener?.('pagehide', stop, { once: true });
    scriptWindow?.addEventListener?.('unload', stop, { once: true });

    return publicApi;
  }

  try {
    startWorkshop(typeof window !== 'undefined' ? window : globalThis);
  } catch (err) {
    console.error('[Xưởng Sáng Tạo Lạc Viên] Khởi động thất bại:', err);
  }
})();

// LHNV-REMOTE-END
