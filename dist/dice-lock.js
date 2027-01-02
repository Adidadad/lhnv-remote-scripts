// LHNV-REMOTE dice-lock.js 7.11.55
// ═══════════════════════════════════════════════════════════════
// Khóa Xúc Xắc d100 v4 — Luân Hồi Lạc Viên
// - Gieo 12 viên/kho (P: Người chơi / N: Trung lập & Thế giới / E: Địch) bằng crypto.getRandomValues
// - Gieo lại kho xúc xắc mới mỗi lượt sinh (kể cả swipe / regenerate; chỉ giữ nguyên khi continue)
// - Tự đọc stat_data để khóa sẵn Mod thuộc tính (×2, −20→+30) & Tỷ lệ Bạo kích
//   + cảnh báo Bất Lợi khi trọng thương (< 20% HP)
// - Trọng tài 5 tầng sau khi AI trả lời:
//   (1) Khớp kho thật  (2) Không nhảy cóc  (3) Chống dùng lại viên đẹp
//   (4) Kiểm Bất Lợi / Lợi Thế  (5) Kiểm toán cộng, trần Mod ±30 & Thắng/Thua vs DC
// Prompt dùng: {{getvar::lhlv_dice}}
// ═══════════════════════════════════════════════════════════════

const DEFAULT_DICE_PER_SIDE = 12;
const MIN_DICE_PER_SIDE = 6;
const MAX_DICE_PER_SIDE = 30;
const DICE_CFG_LS_KEY = 'lhlv_dice_config_v1';
const EVENT_STORE_KEY = 'lhlv_event_seed_store';
const PLAYER_ROLL_PENALTY = 0; // Tùy chọn độ khó: đổi thành -5 hoặc -10 nếu muốn bật Hardcore (giảm mọi Roll phe Người chơi / Đồng minh)
const STORE_KEY = 'lhlv_dice_store';
const OUT_KEY = 'lhlv_dice';

function getDiceHost() {
  try {
    if (typeof window !== 'undefined' && window.parent && window.parent !== window && window.parent.document) {
      void window.parent.location.href;
      return { win: window.parent, doc: window.parent.document };
    }
  } catch {}
  return {
    win: typeof window !== 'undefined' ? window : globalThis,
    doc: typeof document !== 'undefined' ? document : null,
  };
}

function readDiceConfig() {
  const def = { dicePerSide: DEFAULT_DICE_PER_SIDE, eventMode: 'manual' };
  try {
    const h = getDiceHost();
    const ls = (h.win && h.win.localStorage) || (typeof localStorage !== 'undefined' ? localStorage : null);
    const rawCfg = ls ? ls.getItem(DICE_CFG_LS_KEY) : null;
    if (rawCfg) {
      const p = JSON.parse(rawCfg);
      if (p && typeof p === 'object') {
        const n = Math.floor(Number(p.dicePerSide));
        if (Number.isFinite(n)) def.dicePerSide = clamp(MIN_DICE_PER_SIDE, MAX_DICE_PER_SIDE, n);
        if (p.eventMode === 'off' || p.eventMode === 'manual' || p.eventMode === 'auto_peace') {
          def.eventMode = p.eventMode;
        }
      }
    }
  } catch {}
  return def;
}

function saveDiceConfig(patch) {
  const cur = readDiceConfig();
  const next = Object.assign({}, cur, patch || {});
  const n = Math.floor(Number(next.dicePerSide));
  next.dicePerSide = Number.isFinite(n) ? clamp(MIN_DICE_PER_SIDE, MAX_DICE_PER_SIDE, n) : DEFAULT_DICE_PER_SIDE;
  if (next.eventMode !== 'off' && next.eventMode !== 'manual' && next.eventMode !== 'auto_peace') {
    next.eventMode = 'manual';
  }
  try {
    const h = getDiceHost();
    const ls = (h.win && h.win.localStorage) || (typeof localStorage !== 'undefined' ? localStorage : null);
    if (ls) ls.setItem(DICE_CFG_LS_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

function getDicePerSide() {
  return readDiceConfig().dicePerSide;
}

const BASE_STATS = ['Sức mạnh', 'Mẫn tiệp', 'Thể chất', 'Trí tuệ', 'Mị lực', 'May mắn'];
const FIVE_STATS = ['Sức mạnh', 'Mẫn tiệp', 'Thể chất', 'Trí tuệ', 'Mị lực'];
const STAT_SHORT = {
  'Sức mạnh': 'STR',
  'Mẫn tiệp': 'AGI',
  'Thể chất': 'CON',
  'Trí tuệ': 'INT',
  'Mị lực': 'CHA',
  'May mắn': 'LUK',
};

function clamp(lo, hi, v) {
  return Math.max(lo, Math.min(hi, v));
}

function fmtSigned(v) {
  return v >= 0 ? `+${v}` : `${v}`;
}

function d100() {
  if (typeof crypto === 'undefined' || !crypto || typeof crypto.getRandomValues !== 'function') {
    return Math.floor(Math.random() * 100) + 1;
  }
  const buf = new Uint32Array(1);
  const limit = 4294967200;
  do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
  return (buf[0] % 100) + 1;
}

function rollPool(pCount, sideCount) {
  const pad = (n) => String(n).padStart(2, '0');
  const baseSide = clamp(MIN_DICE_PER_SIDE, MAX_DICE_PER_SIDE, Math.floor(Number(sideCount) || getDicePerSide()));
  const countP = Math.max(baseSide, Math.floor(Number(pCount) || baseSide));
  const p = Array.from({ length: countP }, (_, i) => `P${i + 1}=${pad(d100())}`);
  const n = Array.from({ length: baseSide }, (_, i) => `N${i + 1}=${pad(d100())}`);
  const e = Array.from({ length: baseSide }, (_, i) => `E${i + 1}=${pad(d100())}`);
  return `[Người chơi] ${p.join(' ')} | [Trung lập/Thế giới] ${n.join(' ')} | [Địch] ${e.join(' ')}`;
}

function canonicalStat(raw) {
  const s = String(raw || '').trim().toLowerCase().normalize('NFC');
  if (!s) return '';
  if (/sức\s*mạnh|\bstr\b/.test(s)) return 'Sức mạnh';
  if (/mẫn\s*tiệp|\bagi\b/.test(s)) return 'Mẫn tiệp';
  if (/thể\s*chất|\bcon\b/.test(s)) return 'Thể chất';
  if (/trí\s*tuệ|trí\s*lực|\bint\b|\bper\b/.test(s)) return 'Trí tuệ';
  if (/mị\s*lực|\bcha\b/.test(s)) return 'Mị lực';
  if (/may\s*mắn|\bluk\b/.test(s)) return 'May mắn';
  return '';
}

function collectBonus(bonusMap, data, mult) {
  if (!data) return;
  if (Array.isArray(data)) {
    for (const item of data) collectBonus(bonusMap, item, mult);
    return;
  }
  if (typeof data === 'string') {
    for (const part of data.split(/,(?!\d)|[;、\/|]/)) {
      const m = part.match(/([^+\-\d:：]+)[:：]?\s*([+\-]?\d+(?:\.\d+)?)(?![\d.]|\s*%)/);
      if (m) {
        const key = canonicalStat(m[1]);
        const val = Number(m[2]);
        if (key && Number.isFinite(val)) {
          bonusMap[key] = (bonusMap[key] || 0) + Math.floor(val * mult);
        }
      }
    }
    return;
  }
  if (typeof data === 'object') {
    if ('Thuộc tính' in data || 'Thuộc Tính' in data || 'thuộc tính' in data) {
      const key = canonicalStat(data['Thuộc tính'] ?? data['Thuộc Tính'] ?? data['thuộc tính']);
      const rawVal = data['Giá trị'] ?? data['Giá Trị'] ?? data['giá trị'] ?? data['value'] ?? 0;
      const val = Number(rawVal);
      if (key && Number.isFinite(val)) {
        bonusMap[key] = (bonusMap[key] || 0) + Math.floor(val * mult);
      }
      return;
    }
    for (const [k, v] of Object.entries(data)) {
      const key = canonicalStat(k);
      const val = Number(v);
      if (key && Number.isFinite(val)) {
        bonusMap[key] = (bonusMap[key] || 0) + Math.floor(val * mult);
      }
    }
  }
}

function collectProfBonus(bonusMap, profObj, mult) {
  if (!profObj || typeof profObj !== 'object') return;
  collectBonus(bonusMap, profObj['Cộng thuộc tính chính'], mult);
  collectBonus(bonusMap, profObj['Cộng thuộc tính phụ'], mult);
  collectBonus(bonusMap, profObj['Cộng thuộc tính'], mult);
}

function collectStatText(bonusMap, text) {
  if (!text) return false;
  let matched = false;
  const parts = String(text).split(/,(?!\d)|[;、\n|·]/);
  const allStatsRe = /(?:Toàn\s*(?:bộ\s*)?(?:Thuộc\s*Tính|Lục\s*Vi)|Tất\s*cả\s*(?:Thuộc\s*Tính|Lục\s*Vi))\s*(?:[:：]\s*([+\-]?\d+)|([+\-]\d+))(?![\d.]|,\d|\s*%)|([+\-]\d+)(?![\d.]|,\d|\s*%)\s*(?:điểm\s*)?(?:Toàn\s*(?:bộ\s*)?(?:Thuộc\s*Tính|Lục\s*Vi)|Tất\s*cả\s*(?:Thuộc\s*Tính|Lục\s*Vi))/gi;
  const statFirstRe = /(Sức\s*Mạnh|Mẫn\s*Tiệp|Thể\s*Chất|Trí\s*Tuệ|Trí\s*Lực|Mị\s*Lực|May\s*Mắn|\bSTR\b|\bAGI\b|\bCON\b|\bINT\b|\bPER\b|\bCHA\b|\bLUK\b)\s*(?:[:：]\s*([+\-]?\d+)|([+\-]\d+))(?![\d.]|,\d|\s*%)/gi;
  const numFirstRe = /([+\-]\d+)(?![\d.]|,\d|\s*%)\s*(?:điểm\s*)?(Sức\s*Mạnh|Mẫn\s*Tiệp|Thể\s*Chất|Trí\s*Tuệ|Trí\s*Lực|Mị\s*Lực|May\s*Mắn|\bSTR\b|\bAGI\b|\bCON\b|\bINT\b|\bPER\b|\bCHA\b|\bLUK\b)(?=[\s,;.)\]】]|$)/gi;
  for (const rawPart of parts) {
    let seg = String(rawPart || '').trim();
    if (!seg || /Yêu\s*cầu|Đòi\s*hỏi|Điều\s*kiện/i.test(seg)) continue;
    seg = seg.replace(allStatsRe, (_, v1, v2, v3) => {
      const val = Number(v1 ?? v2 ?? v3);
      if (Number.isFinite(val) && val !== 0) {
        for (const bk of BASE_STATS) bonusMap[bk] = (bonusMap[bk] || 0) + Math.trunc(val);
        matched = true;
      }
      return ' ';
    });
    seg = seg.replace(statFirstRe, (_, rawKey, v1, v2) => {
      const key = canonicalStat(rawKey);
      const val = Number(v1 ?? v2);
      if (key && Number.isFinite(val) && val !== 0) {
        bonusMap[key] = (bonusMap[key] || 0) + Math.trunc(val);
        matched = true;
      }
      return ' ';
    });
    seg.replace(numFirstRe, (_, rawVal, rawKey) => {
      const key = canonicalStat(rawKey);
      const val = Number(rawVal);
      if (key && Number.isFinite(val) && val !== 0) {
        bonusMap[key] = (bonusMap[key] || 0) + Math.trunc(val);
        matched = true;
      }
      return ' ';
    });
  }
  return matched;
}

function collectAffixEntry(loc, entry) {
  if (!entry) return;
  if (typeof entry !== 'object') {
    collectStatText(loc, String(entry));
    return;
  }
  if ('Thuộc tính' in entry || 'Thuộc Tính' in entry || 'thuộc tính' in entry) {
    collectBonus(loc, entry, 1);
    return;
  }
  let addedFromEntry = false;
  for (const [ek, ev] of Object.entries(entry)) {
    const sk = canonicalStat(ek);
    const nv = Number(ev);
    if (sk && Number.isFinite(nv) && nv !== 0) {
      loc[sk] = (loc[sk] || 0) + Math.trunc(nv);
      addedFromEntry = true;
    }
  }
  const statField = entry['Chỉ số'] ?? entry.stat;
  if (statField !== undefined && statField !== null && statField !== '') {
    const sub = {};
    if (typeof statField === 'object') collectBonus(sub, statField, 1);
    else collectStatText(sub, statField);
    if (Object.keys(sub).length > 0) {
      for (const [k, v] of Object.entries(sub)) loc[k] = (loc[k] || 0) + v;
      return;
    }
  }
  const effField = entry['Hiệu ứng'] ?? entry.effect;
  if (effField !== undefined && effField !== null && effField !== '') {
    if (typeof effField === 'object') collectBonus(loc, effField, 1);
    else collectStatText(loc, effField);
    return;
  }
  if (!addedFromEntry) {
    const nameTxt = [entry['Danh xưng'], entry['Họ tên'], entry.name].filter(Boolean).join(', ');
    if (nameTxt && collectStatText(loc, nameTxt)) return;
    const descTxt = [entry['Mô tả'], entry.desc].filter(Boolean).join(', ');
    if (descTxt) collectStatText(loc, descTxt);
  }
}

function collectEquipStatBonus(bonusMap, item) {
  if (!item || typeof item !== 'object') return;
  if (!String(item['Danh xưng'] || '').trim()) return;

  const loc = {};
  for (const f of ['Cộng thuộc tính', 'Cộng thêm thuộc tính']) {
    const v = item[f];
    if (typeof v === 'string') collectStatText(loc, v);
    else if (v) collectBonus(loc, v, 1);
  }

  for (const [rawK, rawV] of Object.entries(item)) {
    const statKey = canonicalStat(rawK);
    if (!statKey) continue;
    const val = Number(rawV);
    if (Number.isFinite(val) && val !== 0) {
      loc[statKey] = (loc[statKey] || 0) + Math.trunc(val);
    }
  }

  for (const f of ['Phụ tố', 'Bảo thạch']) {
    const affixes = item[f];
    if (!affixes) continue;
    if (Array.isArray(affixes)) {
      for (const entry of affixes) collectAffixEntry(loc, entry);
    } else if (typeof affixes === 'string') {
      collectStatText(loc, affixes);
    } else if (typeof affixes === 'object') {
      for (const [ak, av] of Object.entries(affixes)) {
        const sk = canonicalStat(ak);
        const nv = Number(av);
        if (sk && Number.isFinite(nv) && nv !== 0) {
          loc[sk] = (loc[sk] || 0) + Math.trunc(nv);
        } else {
          collectAffixEntry(loc, av);
        }
      }
    }
  }

  if (Object.keys(loc).length === 0) {
    collectStatText(loc, item['Hiệu ứng']);
  }

  for (const [k, v] of Object.entries(loc)) {
    if (v) bonusMap[k] = (bonusMap[k] || 0) + v;
  }
}

function collectBuffStatBonus(bonusMap, buffMap) {
  if (!buffMap || typeof buffMap !== 'object' || Array.isArray(buffMap)) return;
  const offRe = /^(?:tắt|vô\s*hiệu|hết\s*hạn|tạm\s*dừng|đã\s*kết\s*thúc|không\s*hiệu\s*lực|inactive|disabled|expired)$/i;
  const expRe = /^(?:0|hết\s*hạn|đã\s*hết|expired)$/i;
  for (const b of Object.values(buffMap)) {
    if (!b || typeof b !== 'object' || Array.isArray(b)) continue;
    if (offRe.test(String(b['Trạng thái'] || '').trim())) continue;
    if (expRe.test(String(b['Thời gian còn lại'] == null ? '' : b['Thời gian còn lại']).trim())) continue;
    let raw = b['Cộng thêm thuộc tính'];
    if (raw == null || raw === '') raw = b['Cộng thuộc tính'];
    if (raw == null || raw === '') continue;
    if (typeof raw === 'string') collectStatText(bonusMap, raw);
    else if (typeof raw === 'object') collectBonus(bonusMap, raw, 1);
  }
}

function resolveBaseline(viGiai, baseFive) {
  const t = String(viGiai || '').normalize('NFC');
  if (/Nhất\s*Giai|\bG1\b/i.test(t)) return 5;
  if (/Nhị\s*Giai|\bG2\b/i.test(t)) return 10;
  if (/Tam\s*Giai|\bG3\b/i.test(t)) return 18;
  if (/Tứ\s*Giai|\bG4\b/i.test(t)) return 25;
  if (/Ngũ\s*Giai|Lục\s*Giai|Thất\s*Giai|Bát\s*Giai|Cửu\s*Giai|Bán\s*Thần|Thần|Vương|Đế|Chí\s*Cường|Tuyệt\s*Cường|Vô\s*Thượng|\bG(?:[5-9]|1[0-3])\b/i.test(t)) {
    const sum = FIVE_STATS.reduce((acc, k) => acc + baseFive[k], 0);
    return Math.floor(sum / 5);
  }
  return 5;
}

function parseViGiaiNum(viGiai) {
  const t = String(viGiai || '').normalize('NFC');
  const gm = /\bG(\d{1,2})\b/i.exec(t);
  if (gm) return clamp(1, 13, Number(gm[1]));
  if (/Nhất\s*Giai/i.test(t)) return 1;
  if (/Nhị\s*Giai/i.test(t)) return 2;
  if (/Tam\s*Giai/i.test(t)) return 3;
  if (/Tứ\s*Giai/i.test(t)) return 4;
  if (/Ngũ\s*Giai/i.test(t)) return 5;
  if (/Lục\s*Giai/i.test(t)) return 6;
  if (/Thất\s*Giai/i.test(t)) return 7;
  if (/Bát\s*Giai/i.test(t)) return 8;
  if (/Cửu\s*Giai/i.test(t)) return 9;
  if (/Tuyệt\s*Cường/i.test(t)) return 10;
  if (/Đỉnh\s*Phong\s*Chí\s*Cường/i.test(t)) return 12;
  if (/Chí\s*Cường/i.test(t)) return 11;
  if (/Vô\s*Thượng/i.test(t)) return 13;
  return 1;
}

function parseBioTier(bioStr) {
  const m = /\bT(\d{1,2})\b/i.exec(String(bioStr || ''));
  return m ? clamp(0, 13, Number(m[1])) : null;
}

function getCtx() {
  try {
    if (typeof SillyTavern !== 'undefined') {
      return typeof SillyTavern.getContext === 'function' ? SillyTavern.getContext() : SillyTavern;
    }
  } catch {}
  return null;
}

function readChatVars() {
  try { if (typeof getVariables === 'function') return getVariables({ type: 'chat' }) || {}; } catch {}
  return getCtx()?.chatMetadata?.variables || {};
}

function readStatData() {
  const isValidStat = (sd) => !!(sd && typeof sd === 'object' && !Array.isArray(sd) && ['Nhân vật chính', 'Thế giới', 'Túi đồ', 'Hồ sơ nhân vật'].some((k) => sd[k] && typeof sd[k] === 'object'));
  const extract = (v) => {
    if (!v || typeof v !== 'object') return null;
    const sd = (v.stat_data && typeof v.stat_data === 'object') ? v.stat_data : v;
    return isValidStat(sd) ? sd : null;
  };
  const win = (typeof window !== 'undefined' && window.parent) ? window.parent : (typeof window !== 'undefined' ? window : null);
  const gv = (typeof getVariables === 'function') ? getVariables : (win && typeof win.getVariables === 'function' ? win.getVariables : null);
  const mvu = (typeof Mvu !== 'undefined' && Mvu) ? Mvu : (win && win.Mvu ? win.Mvu : null);
  const readOpt = (opt) => {
    try { if (gv) { const r = extract(gv(opt)); if (r) return r; } } catch {}
    try { if (mvu && typeof mvu.getMvuData === 'function') { const r = extract(mvu.getMvuData(opt)); if (r) return r; } } catch {}
    return null;
  };
  let last = -1;
  try {
    const getLast = (typeof getLastMessageId === 'function') ? getLastMessageId : (win && typeof win.getLastMessageId === 'function' ? win.getLastMessageId : null);
    if (getLast) last = getLast();
  } catch {}
  const ctx = getCtx();
  if (!Number.isInteger(last) || last < 0) last = (ctx && Array.isArray(ctx.chat)) ? ctx.chat.length - 1 : -1;
  if (last >= 0) {
    for (let id = last; id >= 0; id--) {
      const r = readOpt({ type: 'message', message_id: id });
      if (r) return r;
      try {
        const msg = ctx && ctx.chat && ctx.chat[id];
        const sw = (msg && Number.isInteger(msg.swipe_id)) ? msg.swipe_id : 0;
        const mv = msg && Array.isArray(msg.variables) ? (msg.variables[sw] || msg.variables[0]) : null;
        const r2 = extract(mv);
        if (r2) return r2;
      } catch {}
    }
  } else {
    const latest = readOpt({ type: 'message', message_id: 'latest' });
    if (latest) return latest;
  }
  try {
    const cv = readChatVars();
    const r = extract(cv);
    if (r) return r;
  } catch {}
  try {
    if (typeof getAllVariables === 'function') {
      const r = extract(getAllVariables());
      if (r) return r;
    }
  } catch {}
  try {
    const r = extract(ctx?.chatMetadata?.variables);
    if (r) return r;
  } catch {}
  return null;
}

function readOpeningBaseStats() {
  try {
    if (typeof getLastMessageId !== 'function' || typeof getChatMessages !== 'function') return null;
    const last = getLastMessageId();
    if (last < 0) return null;
    const msgs = getChatMessages(`0-${Math.min(last, 6)}`);
    for (let i = msgs.length - 1; i >= 0; i--) {
      const line = String(msgs[i]?.message || '')
        .split('\n')
        .find((l) => l.includes('Thuộc Tính Lục Vi'));
      if (!line) continue;
      const out = {};
      for (const k of BASE_STATS) {
        const mm = line.match(new RegExp(k + '\\s*[:：]?\\s*(\\d+)', 'i'));
        if (mm) out[k] = Number(mm[1]);
      }
      if (Object.keys(out).length === BASE_STATS.length) return out;
    }
  } catch {}
  return null;
}

let lastComputedPlayerLuck = null;

function getChestLuckThresholds(luck) {
  const L = Number(luck);
  if (!Number.isFinite(L)) return { code: 'normal', flashRate: 10, flashThresh: 91, mutateRate: 0, mutateThresh: 101, autoFlash: false };
  if (L < 0) return { code: 'cursed', flashRate: 0, flashThresh: 101, mutateRate: 0, mutateThresh: 101, autoFlash: false };
  if (L <= 4) return { code: 'phitu', flashRate: 1, flashThresh: 100, mutateRate: 0, mutateThresh: 101, autoFlash: false };
  if (L <= 10) return { code: 'normal', flashRate: 10, flashThresh: 91, mutateRate: 0, mutateThresh: 101, autoFlash: false };
  if (L <= 25) return { code: 'auhoang', flashRate: 25, flashThresh: 76, mutateRate: 0, mutateThresh: 101, autoFlash: false };
  if (L <= 50) return { code: 'duacon', flashRate: 45, flashThresh: 56, mutateRate: 10, mutateThresh: 91, autoFlash: false };
  if (L <= 149) return { code: 'chuate', flashRate: 75, flashThresh: 26, mutateRate: 20, mutateThresh: 81, autoFlash: false };
  return { code: 'chantruc', flashRate: 100, flashThresh: 1, mutateRate: 50, mutateThresh: 51, autoFlash: true };
}

function readEffectivePlayerLuck() {
  if (Number.isFinite(lastComputedPlayerLuck)) return lastComputedPlayerLuck;
  try {
    const sd = readStatData();
    const lv = sd?.['Nhân vật chính']?.['Bảng chỉ số']?.['Lục vi']?.['May mắn'];
    const n = Number(lv);
    return Number.isFinite(n) ? n : 5;
  } catch {
    return 5;
  }
}

function computePlayerLockLine() {
  try {
    const sd = readStatData();
    const mc = sd?.['Nhân vật chính'];
    const stats = mc?.['Bảng chỉ số'];
    const lv = stats?.['Lục vi'];
    const realLv = stats?.['Lục vi chân thực'];
    if (!mc || !stats || !lv || typeof lv !== 'object') return '';

    const base = {};
    for (const k of BASE_STATS) {
      const n = Number(lv[k]);
      const realN = Number(realLv?.[k]);
      base[k] = (Number.isFinite(realN) && realN > 0) ? realN : (Number.isFinite(n) ? n : 5);
    }

    const syncedOpening = sd?.['Cờ cột mốc']?.['Đã đồng bộ mở đầu'] === true;
    const isDefaultFive = BASE_STATS.every((k) => base[k] === 5);
    if (!syncedOpening && isDefaultFive) {
      const openingStats = readOpeningBaseStats();
      if (openingStats) {
        for (const k of BASE_STATS) base[k] = openingStats[k];
      }
    }

    const bonuses = {};
    const nc = mc['Nghề chính'];
    if (nc && typeof nc === 'object') {
      if ('Cộng thuộc tính chính' in nc || 'Cộng thuộc tính phụ' in nc || 'Danh xưng' in nc) {
        collectProfBonus(bonuses, nc, 1);
      } else {
        for (const job of Object.values(nc)) collectProfBonus(bonuses, job, 1);
      }
    }

    const nkn = mc['Nghề kiêm nhiệm'];
    if (nkn && typeof nkn === 'object' && !Array.isArray(nkn)) {
      for (const job of Object.values(nkn)) collectProfBonus(bonuses, job, 0.5);
    }

    const ht = mc['Huyết thống'];
    if (ht && typeof ht === 'object' && !Array.isArray(ht)) {
      for (const bl of Object.values(ht)) {
        if (!bl || typeof bl !== 'object') continue;
        collectBonus(bonuses, bl['Cộng thuộc tính'], 1);
      }
    }

    const isWepEquipped = (it, cVal) => {
      const nm = String(it['Danh xưng'] || it['Danh Xưng'] || '').trim();
      const atk = Number(it['Sức tấn công']);
      return (!!nm && !/^(?:trống|không|none|chưa trang bị|-)$/i.test(nm)) || cVal > 0 || (Number.isFinite(atk) && atk > 0);
    };
    const calcCritStats = (baseBase, lukVal, agiVal, equipCrit) => {
      const statCrit = Math.min(35, Math.floor((Number(lukVal) || 0) / 2) + Math.floor((Number(agiVal) || 0) / 5));
      const rawRate = Math.max(1, Math.round(baseBase + statCrit + (Number(equipCrit) || 0)));
      const rate = Math.min(75, rawRate);
      const excess = Math.max(0, rawRate - 75);
      const mult = Math.min(2.0, Number((1.5 + Math.floor(excess / 5) * 0.05).toFixed(2)));
      return { rate, threshold: 101 - rate, mult };
    };
    let armorAccCrit = 0;
    let mainWeaponCrit = 0;
    let offWeaponCrit = 0;
    let armorAccAcc = 0;
    let mainWeaponAcc = 0;
    let offWeaponAcc = 0;
    let totalMove = 0;
    let hasMainWeapon = false;
    let hasOffWeapon = false;
    const equip = mc['Trang bị'];
    if (equip && typeof equip === 'object') {
      for (const [slot, item] of Object.entries(equip)) {
        if (!item || typeof item !== 'object') continue;
        collectEquipStatBonus(bonuses, item);
        const c = Number(item['Bạo kích']);
        const critVal = (Number.isFinite(c) && c > 0) ? c : 0;
        const a = Number(item['Chính xác']);
        const accVal = (Number.isFinite(a) && a > 0) ? Math.round(a) : 0;
        const mv = Number(item['Di chuyển']);
        if (Number.isFinite(mv) && mv > 0) totalMove += Math.round(mv);
        if (slot === 'Vũ khí chính') {
          mainWeaponCrit = critVal;
          mainWeaponAcc = accVal;
          if (isWepEquipped(item, critVal)) hasMainWeapon = true;
        } else if (slot === 'Vũ khí phụ') {
          offWeaponCrit = critVal;
          offWeaponAcc = accVal;
          if (isWepEquipped(item, critVal)) hasOffWeapon = true;
        } else {
          armorAccCrit += critVal;
          armorAccAcc += accVal;
        }
      }
    }

    collectBuffStatBonus(bonuses, mc['Buff đặc tính']);

    const eff = {};
    for (const k of BASE_STATS) {
      eff[k] = base[k] + (bonuses[k] || 0);
    }

    const viGiai = mc?.['Thông tin cơ bản']?.['Vị giai'];
    const baseline = resolveBaseline(viGiai, base);

    const modParts = FIVE_STATS.map((k) => {
      const m = clamp(-20, 30, Math.round((eff[k] - baseline) * 2));
      return `${STAT_SHORT[k]}:${fmtSigned(m)}`;
    });

    const mainCritInfo = calcCritStats(5, eff['May mắn'], eff['Mẫn tiệp'], armorAccCrit + mainWeaponCrit);
    const offCritInfo = calcCritStats(5, eff['May mắn'], eff['Mẫn tiệp'], armorAccCrit + offWeaponCrit);
    const critSegment = (!hasMainWeapon && hasOffWeapon)
      ? `Bạo kích VK Phụ:${offCritInfo.rate}% (≥${offCritInfo.threshold}·nền ×${offCritInfo.mult}, +ST bạo TP/đồ/KN nếu có)`
      : ((hasOffWeapon && (offCritInfo.rate !== mainCritInfo.rate || offCritInfo.mult !== mainCritInfo.mult))
        ? `Bạo kích VK Chính:${mainCritInfo.rate}% (≥${mainCritInfo.threshold}·nền ×${mainCritInfo.mult}) | VK Phụ:${offCritInfo.rate}% (≥${offCritInfo.threshold}·nền ×${offCritInfo.mult}) (+ST bạo TP/đồ/KN nếu có)`
        : `Bạo kích:${mainCritInfo.rate}% (≥${mainCritInfo.threshold}·nền ×${mainCritInfo.mult}, +ST bạo TP/đồ/KN nếu có)`);
    const mainAcc = armorAccAcc + mainWeaponAcc;
    const offAcc = armorAccAcc + offWeaponAcc;
    const accSegment = (mainAcc > 0 || offAcc > 0)
      ? ((!hasMainWeapon && hasOffWeapon)
        ? ` | Chính xác VK Phụ:+${offAcc}`
        : ((hasOffWeapon && offAcc !== mainAcc)
          ? ` | Chính xác VK Chính:+${mainAcc}/VKP:+${offAcc}`
          : ` | Chính xác:+${mainAcc}`))
      : '';
    const moveMod = Math.min(10, Math.floor(totalMove / 2));
    const moveSegment = totalMove > 0 ? ` | Di chuyển:+${totalMove}(Né/Chạy:+${moveMod})` : '';
    const lukVal = Number(eff['May mắn']) || 0;
    lastComputedPlayerLuck = lukVal;
    const flashLabel = lukVal < 0 ? '0% (Nguyền)' : lukVal <= 4 ? '1% (≥100)' : lukVal <= 10 ? '10% (≥91)' : lukVal <= 25 ? '25% (≥76)' : lukVal <= 50 ? '45% (≥56)' : lukVal <= 149 ? '75% (≥26)' : '100%';
    const baseNote = baseline === 5 ? ' (mốc G1=5 · chuẩn người thường)' : '';
    let out = `[Mod ĐÃ KHÓA từ Bảng Lạc Ấn${baseNote} — AI CẤM tự đổi] ${modParts.join(' | ')} | ${critSegment}${accSegment}${moveSegment} | LUK:${lukVal} (Chớp rương ${flashLabel}) | Trần Mod tổng: ±30 cùng Giai (+10 trần mỗi bậc hơn Giai)`;
    if (Number.isFinite(PLAYER_ROLL_PENALTY) && PLAYER_ROLL_PENALTY !== 0) {
      out += `\n[Chế Độ Độ Khó] Mọi kết quả Roll phe Người chơi / Đồng minh (kho P) áp dụng điều chỉnh ${fmtSigned(PLAYER_ROLL_PENALTY)} (đã đồng bộ Trọng tài).`;
    }

    const hpCur = Number(stats['HP']?.['Hiện tại']);
    const hpMax = Number(stats['HP']?.['Tối đa']);
    if (Number.isFinite(hpMax) && hpMax > 0 && Number.isFinite(hpCur) && hpCur >= 0 && (hpCur / hpMax) < 0.20) {
      out += `\n[Cảnh báo Bất Lợi] Trọng thương (HP ${hpCur}/${hpMax} < 20%) → BẮT BUỘC áp dụng BẤT LỢI (2 viên P chọn số NHỎ hơn) cho phán định chiến đấu/vận động!`;
    }

    const collectBarrierTags = (buffMap) => {
      if (!buffMap || typeof buffMap !== 'object') return [];
      const tags = [];
      for (const [bk, bv] of Object.entries(buffMap)) {
        if (!bv || typeof bv !== 'object') continue;
        const kind = String(bv['Loại hình'] || bv['Loại Hình'] || '').toLowerCase();
        if (kind.includes('bích chướng')) {
          const bName = String(bv['Danh xưng'] || bk).trim();
          const bGrade = String(bv['Phẩm cấp'] || bv['Phẩm Cấp'] || '').trim();
          tags.push(bGrade ? `${bName}(${bGrade})` : bName);
        }
      }
      return tags;
    };
    const mcBarriers = collectBarrierTags(mc['Buff đặc tính']);
    if (mcBarriers.length) {
      out += `\n[Bích chướng Main — cộng Mod chuyên biệt khi đúng hành động] ${mcBarriers.slice(0, 16).join(', ')}`;
    }
    const bFlags = (sd?.['Cờ cột mốc'] && typeof sd['Cờ cột mốc']['Bích chướng đã nhận'] === 'object' && sd['Cờ cột mốc']['Bích chướng đã nhận']) || {};
    const BARRIER_MS = [20, 50, 80, 150];
    const BARRIER_GRADE = { 20: 'C', 50: 'B', 80: 'A', 150: 'S' };
    const lockedNotes = [];
    const pendingBarriers = [];
    for (const st of BASE_STATS) {
      const curBase = Number(base[st]) || 0;
      const lockedMs = BARRIER_MS.filter((m) => bFlags[`${st}_${m}`] === true);
      const claimedCount = lockedMs.length;
      if (claimedCount >= 4) {
        lockedNotes.push(`${st} (4/4 — hết toàn bộ ô)`);
      } else {
        if (claimedCount > 0) {
          const burnedAhead = lockedMs.filter((m) => m > curBase);
          if (burnedAhead.length > 0) {
            lockedNotes.push(`${st} đã đốt trước ô: ${burnedAhead.join('/')}`);
          }
        }
        const avail = BARRIER_MS.filter((m) => curBase >= m && bFlags[`${st}_${m}`] !== true);
        if (avail.length > 0) {
          const topM = avail[avail.length - 1];
          pendingBarriers.push(`${st} (gốc ${curBase} · mốc ${avail.join('/')} · Phẩm ${BARRIER_GRADE[topM]} · còn ${4 - claimedCount} ô)`);
        }
      }
    }
    if (lockedNotes.length) {
      out += `\n[Cảnh báo Bích chướng ĐÃ KHÓA Ô — CẤM xuất thưởng mới cho mốc/thuộc tính đã khóa] ${lockedNotes.join(' | ')}`;
    }
    if (pendingBarriers.length) {
      out += `\n[Kích hoạt Bích Chướng ĐÃ KHÓA — XUẤT BẢNG CHỌN NGAY] ${pendingBarriers.join(' ; ')} | Bắt buộc xuất 【Thưởng Bích Chướng Thuộc Tính】 4 hướng ngang sức (1–2 hiệu quả rõ số; CẤM báo trước trần 4 ô). Nếu Main đòi lấy >1/hết → cấp tối đa số ô còn trống, đốt trước các ô mốc kế (20→50→80→150), chỉ cảnh báo lạnh khóa ô tương lai SAU KHI chọn, nêu rõ tên & hiệu quả định lượng của Buff đặc tính (Vĩnh viễn · C/B/A/S) trong chính văn để MVU cập nhật.`;
    }

    const charDb = sd?.['Hồ sơ nhân vật'];
    const teamMembers = sd?.['Mạo hiểm đoàn']?.['Thành viên'] || {};
    const HOSTILE_HARD_RE = /Tử địch|Kẻ thù|Kẻ phản bội|Kẻ địch|Vi phạm giả|Thù địch|Đang giao tranh/i;
    const ALLY_REL_RE = /(?<![\p{L}\p{N}_])(?:Tùy tùng|Đồng minh|Đồng đội|Bạn bè|Tri kỷ|Người thân|Người yêu|Tình nhân|Vị hôn thê|Vị hôn phu|Vợ|Chồng|Bạn đời|Thuộc hạ|Nô lệ|Đồ đệ|Sư phụ)(?![\p{L}\p{N}_])/iu;
    const NEUTRAL_REL_RE = /Trung lập|Xa lạ|Quen biết|Khách hàng|Đối tác|Cấp trên|Chủ nhân|Thương nhân|Dân thường|Bản địa/i;
    const npcCandidates = [];
    const hostiles = [];
    if (charDb && typeof charDb === 'object') {
      let ord = 0;
      for (const [key, npc] of Object.entries(charDb)) {
        if (!npc || typeof npc !== 'object') continue;
        const st = String(npc['Tình trạng'] || npc['Trạng thái'] || '');
        if (/chết|tử vong|đã rời đi|bị tiêu diệt/i.test(st) || npc['Hiện diện'] === 'Đã rời đi') continue;
        const nhpCur = Number(npc['HP']?.['Hiện tại'] ?? npc['HP_Cur'] ?? npc['Bảng chỉ số']?.['HP']?.['Hiện tại']);
        const nhpMax = Number(npc['HP']?.['Tối đa'] ?? npc['HP_Max'] ?? npc['Bảng chỉ số']?.['HP']?.['Tối đa']);
        if (Number.isFinite(nhpMax) && nhpMax > 0 && Number.isFinite(nhpCur) && nhpCur <= 0) continue;

        const npcName = String(npc['Danh xưng'] || key);
        const loai = String(npc['Loại nhân vật'] || '').trim();
        const qh = String(npc['Quan hệ chính thức'] || '').trim();
        const roleText = `${loai} ${qh} ${st}`;
        const isBossKey = /^\[BOSS\]/i.test(key);
        const isTeamMember = !!(teamMembers[key] || (npc['Danh xưng'] && teamMembers[npc['Danh xưng']]));
        const isFollower = isTeamMember || /Tùy tùng/i.test(loai);
        const isBetrayer = /Kẻ phản bội/i.test(roleText);
        let side;
        if (isBetrayer || isBossKey || (!isFollower && HOSTILE_HARD_RE.test(roleText))) {
          side = 'E';
        } else if (isFollower || ALLY_REL_RE.test(roleText)) {
          side = 'P';
        } else if (/Đối thủ/i.test(roleText)) {
          side = 'E';
        } else if (NEUTRAL_REL_RE.test(roleText) || (/^(?:NPC|Khế\s*Ước\s*Giả)$/i.test(loai) && !qh)) {
          side = 'N';
        } else {
          side = 'E';
        }
        const sideLabel = side === 'P' ? 'Đồng Minh' : (side === 'N' ? 'Trung Lập' : 'Địch/NPC');

        const nlv = npc['Lục vi'] || npc['Bảng chỉ số']?.['Lục vi'];
        const nRealLv = npc['Lục vi chân thực'] || npc['Bảng chỉ số']?.['Lục vi chân thực'];
        if (nlv || nRealLv) {
          const nBase = {};
          const realTags = [];
          for (const k of BASE_STATS) {
            const rn = Number(nRealLv?.[k]);
            const bn = Number(nlv?.[k]);
            if (Number.isFinite(rn) && rn > 0) {
              nBase[k] = rn;
              realTags.push(`${STAT_SHORT[k] || k}=${rn}`);
            } else {
              nBase[k] = Number.isFinite(bn) ? bn : 5;
            }
          }
          const nBon = {};
          const nMainP = npc['Nghề chính'];
          if (nMainP && typeof nMainP === 'object') collectProfBonus(nBon, nMainP, 1);
          const nSecP = npc['Nghề kiêm nhiệm'];
          if (nSecP && typeof nSecP === 'object' && !Array.isArray(nSecP)) {
            for (const job of Object.values(nSecP)) collectProfBonus(nBon, job, 0.5);
          }
          const nHt = npc['Huyết thống'];
          if (nHt && typeof nHt === 'object' && !Array.isArray(nHt)) {
            for (const bl of Object.values(nHt)) {
              if (bl && typeof bl === 'object') collectBonus(nBon, bl['Cộng thuộc tính'], 1);
            }
          }
          let nArmCrit = 0, nMainCrit = 0, nOffCrit = 0;
          let nArmAcc = 0, nMainAcc = 0, nOffAcc = 0;
          let nMove = 0;
          let nHasMain = false, nHasOff = false;
          const nEq = npc['Trang bị'];
          if (nEq && typeof nEq === 'object') {
            for (const [slot, item] of Object.entries(nEq)) {
              if (!item || typeof item !== 'object') continue;
              collectEquipStatBonus(nBon, item);
              const cv = Number(item['Bạo kích']);
              const cVal = (Number.isFinite(cv) && cv > 0) ? cv : 0;
              const av = Number(item['Chính xác']);
              const aVal = (Number.isFinite(av) && av > 0) ? Math.round(av) : 0;
              const nmv = Number(item['Di chuyển']);
              if (Number.isFinite(nmv) && nmv > 0) nMove += Math.round(nmv);
              if (slot === 'Vũ khí chính') {
                nMainCrit = cVal;
                nMainAcc = aVal;
                if (isWepEquipped(item, cVal)) nHasMain = true;
              } else if (slot === 'Vũ khí phụ') {
                nOffCrit = cVal;
                nOffAcc = aVal;
                if (isWepEquipped(item, cVal)) nHasOff = true;
              } else {
                nArmCrit += cVal;
                nArmAcc += aVal;
              }
            }
          }
          collectBuffStatBonus(nBon, npc['Buff đặc tính']);
          const nEff = {};
          for (const k of BASE_STATS) nEff[k] = nBase[k] + (nBon[k] || 0);
          const nGiai = npc['Vị giai'] || 'Nhất giai';
          const nBaseline = resolveBaseline(nGiai, nBase);
          const nParts = FIVE_STATS.map((k) => `${STAT_SHORT[k]}:${fmtSigned(clamp(-20, 30, Math.round((nEff[k] - nBaseline) * 2)))}`);
          const isBossOrEnemyKug = isBossKey || (side === 'E' && (/Khế Ước Giả/i.test(loai) || /T([3-9]|1[0-3])\b/.test(String(npc['Cường độ sinh học'] || ''))));
          const nCritBase = isBossOrEnemyKug ? 10 : 5;
          const nActiveCritEq = (!nHasMain && nHasOff) ? nOffCrit : nMainCrit;
          const nMainCritInfo = calcCritStats(nCritBase, nEff['May mắn'], nEff['Mẫn tiệp'], nArmCrit + nActiveCritEq);
          const nOffCritInfo = calcCritStats(nCritBase, nEff['May mắn'], nEff['Mẫn tiệp'], nArmCrit + nOffCrit);
          const nCritStr = (nHasMain && nHasOff && (nOffCritInfo.rate !== nMainCritInfo.rate || nOffCritInfo.mult !== nMainCritInfo.mult))
            ? `Crit:${nMainCritInfo.rate}%(≥${nMainCritInfo.threshold}·×${nMainCritInfo.mult})/VKP:${nOffCritInfo.rate}%(≥${nOffCritInfo.threshold}·×${nOffCritInfo.mult})`
            : `Crit:${nMainCritInfo.rate}%(≥${nMainCritInfo.threshold}·×${nMainCritInfo.mult})`;
          const nBarriers = collectBarrierTags(npc['Buff đặc tính']);
          const nMainTotalAcc = nArmAcc + nMainAcc;
          const nOffTotalAcc = nArmAcc + nOffAcc;
          const nAccStr = (nMainTotalAcc > 0 || nOffTotalAcc > 0)
            ? ((!nHasMain && nHasOff)
              ? ` | Acc VKP:+${nOffTotalAcc}`
              : ((nHasMain && nHasOff && nOffTotalAcc !== nMainTotalAcc)
                ? ` | Acc:+${nMainTotalAcc}/VKP:+${nOffTotalAcc}`
                : ` | Acc:+${nMainTotalAcc}`))
            : '';
          const nMoveMod = Math.min(10, Math.floor(nMove / 2));
          const nMoveStr = nMove > 0 ? ` | Move:+${nMove}(+${nMoveMod})` : '';
          let seg = `${npcName} (${nGiai}·kho ${side}): ${nParts.join(' ')} | ${nCritStr}${nAccStr}${nMoveStr}`;
          if (realTags.length) seg += ` | ★Chân thực:${realTags.join(',')}`;
          if (nBarriers.length) seg += ` | 💎BC:${nBarriers.slice(0, 4).join(',')}`;
          const prio = isBossKey ? 0 : (side === 'E' ? 1 : (isFollower ? 2 : (side === 'P' ? 3 : 4)));
          const myOrd = ord++;
          npcCandidates.push({ prio, ord: myOrd, seg });
          if (side === 'E') {
            const nAgiMod = clamp(-20, 30, Math.round((nEff['Mẫn tiệp'] - nBaseline) * 2));
            const nGiaiNum = parseViGiaiNum(nGiai);
            const nTierT = parseBioTier(npc['Cường độ sinh học']);
            const isBossOrElite = isBossKey || isBossOrEnemyKug || /Thủ\s*lĩnh|Boss|Tinh\s*anh/i.test(roleText) || (nTierT !== null && nTierT >= 2);
            hostiles.push({ prio, ord: myOrd, npcName, nGiaiNum, nTierT, nAgi: nEff['Mẫn tiệp'], nAgiMod, isBossKey, isBossOrElite });
          }
        }

        if (Number.isFinite(nhpMax) && nhpMax > 0 && Number.isFinite(nhpCur) && nhpCur > 0 && (nhpCur / nhpMax) < 0.20) {
          out += `\n[Cảnh báo Bất Lợi ${sideLabel}] ${npcName} trọng thương (HP ${nhpCur}/${nhpMax} < 20%) → BẮT BUỘC áp dụng BẤT LỢI (2 viên ${side} chọn số NHỎ hơn) cho phán định chiến đấu/vận động!`;
        }
      }
    }
    if (npcCandidates.length) {
      npcCandidates.sort((a, b) => (a.prio - b.prio) || (a.ord - b.ord));
      const npcModLines = npcCandidates.slice(0, 8).map((c) => c.seg);
      out += `\n[Mod NPC Tại Tràng — đã tính Nghề/Huyết thống/Trang bị/Chân thực] ${npcModLines.join(' ; ')}`;
    }
    if (hostiles.length) {
      hostiles.sort((a, b) => (a.prio - b.prio) || (a.ord - b.ord));
      const mcGiaiNum = parseViGiaiNum(viGiai);
      const mcTierT = parseBioTier(mc?.['Thông tin cơ bản']?.['Cường độ sinh học']);
      const mcAgi = eff['Mẫn tiệp'];
      const sumParts = hostiles.slice(0, 5).map((h) => {
        const gDiff = h.nGiaiNum - mcGiaiNum;
        let gStr;
        if (gDiff === 0) gStr = 'Cùng Giai ×1.0';
        else if (gDiff === 1) gStr = 'Địch +1 Giai (Ta ×0.5/Chịu ×1.5)';
        else if (gDiff === 2) gStr = 'Địch +2 Giai (Ta ×0.1)';
        else if (gDiff >= 3) gStr = `Địch +${gDiff} Giai (Miễn nhiễm đòn thường)`;
        else if (gDiff === -1) gStr = 'Ta +1 Giai (Ta ×1.5/Địch ×0.5, trần Mod ta +40)';
        else gStr = `Ta +${-gDiff} Giai (Áp chế, trần Mod ta +${30 + 10 * (-gDiff)})`;

        let spdStr;
        if (h.nAgi > 0 ? mcAgi >= h.nAgi * 1.5 : mcAgi > 0) spdStr = 'Ta đi trước (+1 liên kích, trần 2 đòn)';
        else if (mcAgi > h.nAgi) spdStr = 'Ta đi trước';
        else if (mcAgi > 0 ? h.nAgi >= mcAgi * 1.5 : h.nAgi > 0) spdStr = 'Địch đi trước (+1 liên kích, trần 2 đòn)';
        else if (h.nAgi > mcAgi) spdStr = 'Địch đi trước';
        else spdStr = 'Tốc ngang';

        let dodgeStr;
        const speedOverwhelm = h.nAgi <= 5 || (mcAgi >= h.nAgi * 2 && mcAgi >= h.nAgi + 10);
        const speedAdvantage = !h.isBossOrElite && h.nAgi < mcAgi;
        if (speedOverwhelm) {
          if (h.isBossOrElite) {
            dodgeStr = `Địch quá chậm (AGI ${h.nAgi} vs ${mcAgi}) → KHÔNG THỂ NÉ SẠCH (nếu có VK/khiên chỉ roll Đỡ cứng giảm 50% DMG; không thì DC chuẩn 20)`;
          } else {
            dodgeStr = `Địch quá chậm (AGI ${h.nAgi} vs ${mcAgi}) → KHÔNG THỂ NÉ (DC chuẩn 20, chỉ hụt nếu 01–05)`;
          }
        } else if (speedAdvantage) {
          const mobDc = clamp(25, 55, 35 + h.nAgiMod);
          dodgeStr = `Tạp ngư → DC né cố định ${mobDc} (không roll E né)`;
        } else {
          dodgeStr = 'Đối kháng d100';
        }
        const enemySpeedOverwhelm = mcAgi <= 5 || (h.nAgi >= mcAgi * 2 && h.nAgi >= mcAgi + 10);
        if (enemySpeedOverwhelm) {
          dodgeStr += `·Địch quá nhanh (AGI ${h.nAgi} vs ${mcAgi} → Ta không né tay không nổi, roll Đỡ cứng/Khiên giảm 50% DMG)`;
        }
        const tDiff = (h.nTierT !== null && mcTierT !== null) ? (h.nTierT - mcTierT) : null;
        if (h.isBossKey || (h.nTierT !== null && h.nTierT >= 3)) {
          const tTag = h.nTierT !== null ? `T${h.nTierT}` : 'T3+';
          if (tDiff !== null && tDiff >= 2) dodgeStr += `·Boss ${tTag} (Bá thể ΔT+${tDiff})`;
          else if (tDiff !== null && tDiff <= -2) dodgeStr += `·Boss ${tTag} (Ta Bá thể ΔT${tDiff})`;
          else dodgeStr += `·Boss ${tTag} (HP khuôn mẫu)`;
        } else if (tDiff !== null && tDiff >= 2) {
          dodgeStr += `·Địch Bá thể ΔT+${tDiff}`;
        } else if (tDiff !== null && tDiff <= -2) {
          dodgeStr += `·Ta Bá thể ΔT${tDiff}`;
        }
        return `${h.npcName}: ${gStr} | ${spdStr} | ${dodgeStr}`;
      });
      out += `\n[Tóm tắt Thực Chiến — số đã khóa] ${sumParts.join(' ; ')}`;
    }
    return out;
  } catch {
    return '';
  }
}

function lastUserMessageId() {
  const last = getLastMessageId();
  if (last < 0) return -1;
  const msgs = getChatMessages(`0-${last}`, { role: 'user' });
  return msgs.length ? msgs[msgs.length - 1].message_id : -1;
}

function writeChatVars(obj) {
  let ok = false;
  try {
    const ctx = getCtx();
    if (ctx?.chatMetadata) {
      ctx.chatMetadata.variables ??= {};
      Object.assign(ctx.chatMetadata.variables, obj);
      ctx.saveMetadataDebounced?.();
      ok = true;
    }
  } catch (e) { console.warn('[Khóa Xúc Xắc] ghi chatMetadata lỗi:', e); }
  try {
    if (typeof insertOrAssignVariables === 'function') {
      insertOrAssignVariables(obj, { type: 'chat' });
      ok = true;
    }
  } catch (e) { console.warn('[Khóa Xúc Xắc] insertOrAssignVariables lỗi:', e); }
  return ok;
}

function computeRequiredPDice(uid) {
  try {
    let userText = '';
    if (uid >= 0 && typeof getChatMessages === 'function') {
      const m = getChatMessages(uid)?.[0];
      if (m && m.role === 'user') userText = String(m.message || '');
    }
    if (!userText && typeof document !== 'undefined') {
      // Fallback nếu chưa commit vào chat history
    }
    const baseSide = getDicePerSide();
    if (/【\s*(?:Mở\s*Rương\s*Báu\s*·\s*Đã\s*Khóa\s*Kết\s*Quả|Bán\s*Rương\s*Báu)\s*】/i.test(userText)) {
      return baseSide;
    }
    if (/【\s*Mở\s*(?:Tất\s*Cả\s*)?Rương\s*Báu\s*】|mở\s*(?:tất\s*cả|hết|toàn\s*bộ)\s*rương/i.test(userText)) {
      const sd = readStatData();
      const box = sd?.['Kho rương báu'] || sd?.['Kho Rương Báu'];
      let totalChests = 0;
      if (box && typeof box === 'object') {
        for (const [k, v] of Object.entries(box)) {
          if (k === '$meta' || !v || typeof v !== 'object') continue;
          const q = Number(v['Số lượng'] !== undefined ? v['Số lượng'] : v['Số Lượng']);
          totalChests += (Number.isFinite(q) && q > 0) ? Math.floor(q) : 1;
        }
      }
      return clamp(baseSide, 60, Math.max(baseSide, totalChests * 2));
    }
  } catch {}
  return getDicePerSide();
}

function expandPoolPDice(existingPool, reqP) {
  const existingMatches = existingPool.match(/\bP\d+=/g) || [];
  const existingP = existingMatches.length;
  if (existingP >= reqP) return existingPool;
  const pad = (n) => String(n).padStart(2, '0');
  const extra = [];
  for (let i = existingP + 1; i <= reqP; i++) extra.push(`P${i}=${pad(d100())}`);
  const splitToken = ' | [Trung lập/Thế giới]';
  const idx = existingPool.indexOf(splitToken);
  if (idx !== -1) {
    return existingPool.slice(0, idx) + ' ' + extra.join(' ') + existingPool.slice(idx);
  }
  return existingPool + ' ' + extra.join(' ');
}


const LHNV_EVENT_TABLES = {
  mission: {
    tonesByType: {
      'Phái sinh': [
        'Cơ duyên bất ngờ ẩn ngoài kịch bản gốc',
        'Xích mích nhẹ giữa các phe bản địa (có thể đàm phán hoặc né)',
        'Tin tình báo hoặc manh mối dẫn tới Nguồn Gốc Thế Giới',
        'Gặp gỡ Khế Ước Giả khác đang dò xét cục diện',
        'Tình huống đời thường bản địa lộ góc khuất thế giới quan',
      ],
      'Ma cải': [
        'Dị biến pháp tắc không khớp nguyên tác (cần cảnh giác)',
        'Cạm bẫy lợi ích hai mặt từ thế lực bị ma cải',
        'Cơ duyên dị biệt sinh ra từ vết nứt cốt truyện',
        'Dấu vết Vi Phạm Giả hoặc thế lực ngoài vị diện nhúng tay',
      ],
      'Chiến tranh': [
        'Biến động tiền tuyến và cơ hội vớt chiến lợi phẩm giữa hai làn đạn',
        'Đụng độ trinh sát Khế Ước Giả phe đối địch (có dấu hiệu báo trước)',
        'Nhiệm vụ hộ tống / tiếp tế khẩn cấp của phe sở tại',
        'Tình huống phản gián / đàm phán ngầm sau hậu phương',
      ],
      'Thí luyện': [
        'Áp lực sinh tồn & cơ hội rèn luyện kỹ năng trong môi trường khắc nghiệt',
        'Phát hiện di tích thử thách nhỏ hoặc rương ẩn thưởng thêm',
        'Cuộc chạm trán sinh vật đột biến địa phương (có dấu hiệu nhận biết trước)',
      ],
    },
    hooks: [
      'Trong góc khuất khu vực hiện tại chợt loé lên vệt dao động không gian mờ nhạt khó nhận ra',
      'Kênh liên lạc hoặc trực giác Lạc Ấn bắt được tín hiệu cầu viện / rao đổi vật tư cắt quãng ở gần đây',
      'Một NPC bản địa ăn mặc kín mít đang lén trao đổi thứ gì đó dưới bóng tối rồi vội vã tản ra',
      'Trên xác sinh vật hoặc phế tích ven đường còn sót lại dấu vết vũ khí không thuộc thế giới này',
      'Hai nhóm người bản địa đang ghìm vũ khí gầm ghè nhau ở ngã rẽ, ở giữa là một hòm hàng niêm phong lạ',
      'Mặt đất hoặc bức tường gần đó nứt ra khe hở dẫn xuống mật thất / đường ngầm chưa từng ghi trong tài liệu',
      'Một sinh vật linh dị / thú hoang mang theo vết thương kỳ quái chợt dừng lại quan sát từ xa thay vì tấn công ngay',
      'Trong quán trọ / trạm nghỉ / khu chợ lân cận truyền ra tin đồn mới về bảo vật hoặc dị tượng vừa xuất hiện',
      'Thương nhân du hành đẩy theo xe hàng phủ bạt kín mít vừa dừng bánh cạnh lối đi, ánh mắt sắc lẻm dò xét người qua lại',
      'Một tờ bố cáo hoặc ký hiệu mật mã mới vẽ vội bằng phấn còn chưa khô trên cột mốc ven đường',
      'Dưới lớp tro tàn / bùn đất hoặc kệ hàng cũ lộ ra một món đồ vật rỉ sét nhưng tỏa khí tức dị thường',
      'Từ hướng ngoại ô / tầng sâu vang lên tiếng nổ trầm đục kèm luồng khí chấn động rồi đột ngột im bặt',
      'Một đồng đội / người quen cũ của thân phận cấy ghép bất ngờ nhắn tin hẹn gặp gấp vì phát hiện điều khả nghi',
      'Khí hậu hoặc linh khí xung quanh bỗng biến đổi nhẹ trong vài phút, kéo theo những sinh vật hiếm lộ diện',
      'Một tên trộm hoặc tiểu tốt bị truy đuổi lao ngang qua, vô tình đánh rơi thứ vật phẩm phát sáng yếu ớt',
      'Trên bàn hoặc bệ đá bỏ hoang đặt sẵn một lá thư không ký tên cùng chiếc chìa khóa đồng cũ kỹ',
    ],
    actors: [
      'Khế Ước Giả cùng Lạc Viên (đang hành động đơn lẻ hoặc thiếu thông tin)',
      'Khế Ước Giả thuộc Lạc Viên khác (thái độ dè chừng, chưa rõ địch bạn)',
      'Vi Phạm Giả đang cải trang ẩn mình trong đám đông bản địa',
      'Thương nhân chợ đen / kẻ môi giới tin tức bản địa',
      'Nhân vật phụ có tên trong thế giới gốc (đang đứng trước bước ngoặt nhỏ)',
      'Đội tuần tra / chấp pháp của thế lực sở tại',
      'Quái vật tinh anh / dị chủng lạc đàn mang dấu hiệu bảo vệ lãnh địa',
      'Tàn dư bảo hộ / Rương báu ẩn chưa mở của khu vực',
      'Kẻ mang huyết mạch hoặc nghề nghiệp hiếm đang ẩn cư lánh đời',
      'Tổ chức ngầm địa phương đang lén thu thập dị bảo',
      'Người sống sót / dân thường địa phương nắm giữ bí mật truyền thuyết',
      'Dị thường Hư Không cỡ nhỏ vừa rò rỉ vào vị diện',
    ],
    twists: [
      'Lật kèo thông tin: vẻ ngoài tưởng là phục kích nhưng thực chất là hiểu nhầm hoặc đang bị phe thứ ba gài bẫy',
      'Giải bằng Trí tuệ / Mị lực / Kỹ năng nghề: đánh thẳng rất tốn HP/EP, dùng đàm phán, quan sát hoặc tay nghề lại ăn trọn lợi ích',
      'Thời hạn ngắn ép lựa chọn: chỉ đủ thời gian xử lý 1 trong 2 mục tiêu (cứu người/giữ danh vọng hay vơ vét chiến lợi phẩm)',
      'Gài khách quen lâu dài: giúp đỡ nhỏ lúc này sẽ mở khóa tin tình báo hiếm hoặc giảm giá ở lượt sau',
      'Hàng giả lẫn bảo vật: giữa đống phế liệu / lời đồn nhảm giấu một manh mối hoặc vật phẩm vượt khung nếu Trí tuệ đủ cao nhận ra',
      'Hợp tác tạm thời: một mình khó ăn trọn, bắt tay ngắn hạn với NPC hoặc Khế Ước Giả kia chia 50/50 lại nhẹ nhàng qua ải',
      'Thuận theo tập tính dị chủng: không động vũ lực, lợi dụng mồi nhử/môi trường có thể điều hướng quái đi để nhặt đồ êm xuôi',
      'Lựa chọn Tham hay Ổn: dừng tay sớm thì bỏ túi lợi nhỏ an toàn, ráng thọc sâu thêm dễ chạm Rương báu nhưng kéo Bài Xích/địch tới',
      'Phe thứ ba chen ngang: vừa chốt thỏa thuận thì kẻ hớt tay trên xuất hiện khiến cục diện xoay chiều',
      'Manh mối liên hoàn: vật thu được không phải đồ dùng ngay mà là mật mã/tọa độ trỏ tới cơ duyên lớn hơn trong thế giới này',
      'Đòi hỏi giao dịch đổi ngang: đối phương không cần tiền Lạc Viên, chỉ cần 1 thông tin hoặc vật phẩm cụ thể từ thế giới này',
      'Dấu vết cốt truyện lệch trục: sự kiện này tiết lộ một nhánh cốt truyện đã bị tác động hiệu ứng cánh bướm từ trước',
    ],
  },
  hub: {
    tones: [
      'Giao dịch hời & săn đồ độc lạ tại Chợ Giao Dịch Lạc Viên',
      'Tin đồn hậu trường giữa các Lạc Viên & biến động bảng Đấu Trường',
      'Cơ duyên cường hóa / giám định / mở rương tại khu chuyên trách',
      'Đời thường náo nhiệt pha chút kỳ quái tại Quảng trường & Quán rượu Hư Không',
      'Lời mời hợp tác / tuyển mộ ngắn hạn từ Mạo Hiểm Đoàn hoặc Chức Công Giả',
    ],
    hooks: [
      'Trước một sạp hàng không biển hiệu cuối Chợ Giao Dịch bày vài món trang bị phủ bụi có ánh sáng lập lòe kỳ lạ',
      'Bảng thông báo Đấu Trường vừa nhảy lên một kèo thách đấu hoặc tin đồn về kẻ giữ hạng cao vừa đổi lối đánh',
      'Trong quán rượu Hư Không, hai Khế Ước Giả cựu binh đang hạ giọng tranh luận về một thế giới sắp mở cổng',
      'Cạnh Sảnh Cường Hóa có tiếng kêu ai oán sau một pha đập đồ xịt kèm lời rao bán gấp vật liệu hồi vốn',
      'Tín hiệu từ Mạo Hiểm Đoàn hoặc Thương Minh gửi tới một đơn ủy thác ngắn cần người có nghề hoặc chỉ số phù hợp',
      'Một Chức Công Giả mặt mũi bơ phờ vì thiếu 1 nguyên liệu lẻ đang rao đổi công thức / dịch vụ giám định giá hời',
      'Đám đông đang xúm quanh một quầy "Hộp mù / Rương vô chủ" mới được trục vớt từ Hư Không Chi Thụ',
      'Ở góc sảnh nghỉ ngơi, một tùy tùng hoặc thương nhân dị tộc đang tò mò quan sát trang bị trên người bạn',
      'Trên kênh giao dịch nội bộ Lạc Viên chợt nổi lên một tin rao khẩn với mức giá thấp bất thường trong 10 phút',
      'Trước lối vào khu Phòng Tập Luyện có người treo bảng tìm đối thủ đấu tập thử chiêu thức mới không tính thắng thua',
    ],
    actors: [
      'Thương nhân lưu động của Thương Minh / Hư Không Thương Hội',
      'Khế Ước Giả vừa sống sót trở về từ Thế Giới Chiến Tranh, đang xả bớt đồ thừa',
      'Chức Công Giả chuyên rèn / pha chế dược tễ đang tìm nguyên liệu lạ',
      'Đại diện Mạo Hiểm Đoàn đang dò tìm nhân tài mới nổi',
      'Đối thủ tiềm năng trên Bảng Xếp Hạng Đấu Trường',
      'Kẻ buôn tin tức nắm giữ hồ sơ thế giới phái sinh hiếm',
      'Cựu binh Lạc Viên kỳ quặc thích đánh cược hoặc đố vui đổi quà',
      'NPC công chứng đang làm quen với nhịp sống tại Trung Tâm Lạc Viên',
    ],
    twists: [
      'Ép giá bằng Mị lực / Trí tuệ: nhận ra khuyết điểm món hàng để mua lại với giá rẻ hơn nhiều',
      'Đổi hàng thay tiền: đối phương thiếu Lạc Viên Tệ/đồ tiêu hao đặc thù chứ không muốn bán đứt',
      'Kèm điều kiện đấu tập / thử tay nghề trước khi chịu bán bí kíp hoặc nhận lời hợp tác',
      'Món đồ tưởng phế phẩm lại ghép bộ vừa khít với kỹ năng hoặc huyết thống bạn đang có',
      'Khách quen đường dài: giúp dọn sạch hàng tồn hoặc chỉ điểm đúng thứ họ cần sẽ được giảm giá ở kỳ nghỉ sau',
      'Cạnh tranh mua hàng: một Khế Ước Giả khác cũng nhắm trúng món đó, buộc phải đấu giá hoặc thỏa thuận chia sẻ',
      'Tin tình báo miễn phí kèm theo món hàng vô tình hé lộ mẹo sinh tồn cho thế giới kế tiếp',
      'Cơ hội dùng tạm chip/tiền lẻ thử vận may hoặc ký hợp đồng gia công nhanh trước giờ truyền tống',
    ],
  },
};

function rollUnbiasedIdx(len) {
  if (!len || len <= 1) return 0;
  if (typeof crypto !== 'undefined' && crypto && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    const limit = Math.floor(4294967296 / len) * len;
    do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
    return buf[0] % len;
  }
  return Math.floor(Math.random() * len);
}

function pickSeedItem(arr) {
  return arr[rollUnbiasedIdx(arr.length)];
}

function isInActiveCombat(sd) {
  try {
    if (!sd || typeof sd !== 'object') return false;
    const mc = sd['Nhân vật chính'] || {};
    const st = mc['Trạng thái'] || {};
    const target = String(st['Mục tiêu giao tranh'] || '').trim();
    if (target && !/^(không|trống|none|-)$/i.test(target)) return true;
    const npcs = sd['Hồ sơ nhân vật'];
    if (npcs && typeof npcs === 'object') {
      for (const k of Object.keys(npcs)) {
        const c = npcs[k];
        if (!c || typeof c !== 'object') continue;
        if (c['Hiện diện'] === 'Tại tràng' && c['Tình trạng'] !== 'Tử vong') {
          if (/^(tử địch|kẻ thù|kẻ phản bội|đối thủ)$/i.test(String(c['Quan hệ chính thức'] || '').trim())) return true;
        }
      }
    }
  } catch {}
  return false;
}

function detectEventScope(sd) {
  const w = (sd && sd['Thế giới']) || {};
  const wName = String(w['Tên thế giới'] || 'Trung tâm Lạc Viên').trim();
  const wType = String(w['Loại thế giới'] || 'Trung tâm').trim();
  const loc = String(w['Vị trí hiện tại'] || '').trim();
  const isHub = /^trung\s*tâm$/i.test(wType) || /trung\s*tâm\s*lạc\s*viên|phòng\s*chuyên\s*thuộc|chợ\s*giao\s*dịch|đấu\s*trường/i.test(wName + ' ' + loc);
  return { isHub, worldName: wName, worldType: wType };
}

function rollLhnvEventSeed(sd) {
  const scope = detectEventScope(sd);
  if (scope.isHub) {
    const tbl = LHNV_EVENT_TABLES.hub;
    return {
      scopeLabel: 'Trung Tâm Lạc Viên',
      worldName: scope.worldName,
      tone: pickSeedItem(tbl.tones),
      hook: pickSeedItem(tbl.hooks),
      actor: pickSeedItem(tbl.actors),
      twist: pickSeedItem(tbl.twists),
    };
  }
  const tbl = LHNV_EVENT_TABLES.mission;
  const tones = tbl.tonesByType[scope.worldType] || tbl.tonesByType['Phái sinh'];
  return {
    scopeLabel: `Thế Giới Nhiệm Vụ (${scope.worldType})`,
    worldName: scope.worldName,
    tone: pickSeedItem(tones),
    hook: pickSeedItem(tbl.hooks),
    actor: pickSeedItem(tbl.actors),
    twist: pickSeedItem(tbl.twists),
  };
}

function formatEventSeedBlock(seed) {
  if (!seed) return '';
  return [
    '<LạcViênEventSeed>',
    `[Hạt giống Kỳ Ngộ 4 Ô dự phòng (${seed.scopeLabel} · ${seed.worldName}) — CHỈ kích hoạt khi người chơi khám phá/mở cảnh mới hoặc vừa quay /event; đang giao tranh hoặc mạch chính tuyến gấp thì BỎ QUA]`,
    `Ô 1 · Tông điệu: ${seed.tone}`,
    `Ô 2 · Dẫn nhập: ${seed.hook}`,
    `Ô 3 · Đối tượng: ${seed.actor}`,
    `Ô 4 · Bước ngoặt: ${seed.twist}`,
    '</LạcViênEventSeed>',
  ].join('\n');
}

function readEventSeedStore() {
  try {
    const raw = readChatVars()[EVENT_STORE_KEY];
    if (raw) {
      const p = JSON.parse(raw);
      if (p && typeof p === 'object') return p;
    }
  } catch {}
  return {};
}

function writeEventSeedStore(storeObj) {
  writeChatVars({ [EVENT_STORE_KEY]: JSON.stringify(storeObj || {}) });
}

function resolveTurnEventSeed(uid, forceRoll = false, clearOnly = false) {
  const cfg = readDiceConfig();
  const key = String(uid);
  let evStore = readEventSeedStore();
  if (clearOnly) {
    if (evStore[key]) {
      delete evStore[key];
      writeEventSeedStore(evStore);
    }
    return null;
  }
  const sd = readStatData();
  if (forceRoll) {
    const seed = rollLhnvEventSeed(sd);
    const nextStore = { [key]: seed };
    writeEventSeedStore(nextStore);
    return seed;
  }
  if (cfg.eventMode === 'off') return null;
  if (cfg.eventMode === 'manual') {
    return evStore[key] || null;
  }
  if (cfg.eventMode === 'auto_peace') {
    if (isInActiveCombat(sd)) return null;
    if (evStore[key]) return evStore[key];
    const seed = rollLhnvEventSeed(sd);
    const nextStore = { [key]: seed };
    writeEventSeedStore(nextStore);
    return seed;
  }
  return null;
}

function prepareDice(opts = {}) {
  const uid = lastUserMessageId();
  let store = {};
  try { store = JSON.parse(readChatVars()[STORE_KEY] || '{}'); } catch { store = {}; }

  const sideCount = getDicePerSide();
  const reqP = computeRequiredPDice(uid);
  let pool = (store[uid] && !opts.forceRerollPool) ? expandPoolPDice(store[uid], reqP) : rollPool(reqP, sideCount);
  const nextStore = { [uid]: pool };
  const lockLine = computePlayerLockLine();
  const evSeed = resolveTurnEventSeed(uid, !!opts.forceRollEvent, !!opts.clearEvent);
  const evBlock = evSeed ? formatEventSeedBlock(evSeed) : '';
  const parts = [pool];
  if (lockLine) parts.push(lockLine);
  if (evBlock) parts.push(evBlock);
  const fullOut = parts.join('\n');
  const ok = writeChatVars({ [STORE_KEY]: JSON.stringify(nextStore), [OUT_KEY]: fullOut });
  if (!ok) toastr.error('Không ghi được biến chat lhlv_dice', '🎲 Khóa Xúc Xắc');
  return fullOut;
}


function parseChosenFromSegment(seg) {
  const pairM = seg.match(/🎲\s*\[?([PEN]\d+)\]?\s*[=:]\s*(\d+)\s*(?:[,，;\/]|\bvà\b)\s*(?:🎲)?\s*\[?([PEN]\d+)\]?\s*[=:]\s*(\d+)\s*\(\s*(Bất\s*lợi|Lợi\s*thế)[^)\n]*?(?:chọn\s*[:：]?|→|->|:)\s*(?:(?:🎲)?\s*\[?[PEN]\d+\]?\s*[=:]\s*)?(\d+)[^)\n]*\)/i);
  if (pairM) {
    return { key: `${pairM[1]}/${pairM[3]}`, chosen: Number(pairM[6]), isPair: true };
  }
  const singleM = seg.match(/🎲\s*\[?([PEN]\d+)\]?\s*[=:]\s*(\d+)/);
  if (singleM) {
    return { key: singleM[1], chosen: Number(singleM[2]), isPair: false };
  }
  return null;
}

function evaluateVerdict(errors, label, key, chosen, total, dcOrOpp, isOpposed, verdict, oppChosen = null, lhsIsDefender = false, allowGraze = false) {
  const v = String(verdict || '').trim();
  const headV = v.replace(/\([^()\n]*\)/g, ' ').replace(/\[[^\[\]\n]*\]/g, ' ').trim();
  const defenderClearlyWon = /(?:phòng\s*thủ|đỡ|chặn|né(?:\s*tránh)?|kháng(?:\s*cự)?)\s*(?:thắng(?:\s*áp\s*đảo)?|thành\s*công|thoát|trọn|được|áp\s*đảo)/iu.test(headV);
  const isGraze = allowGraze && !lhsIsDefender && !defenderClearlyWon
    && /(?:trúng\s*sượt|đánh\s*sượt|sượt\s*(?:nhẹ|50%|sát\s*thương)|nổ\s*lan\s*sượt)/iu.test(headV);
  if (isGraze) {
    const attNatFail = chosen <= 5;
    const attNatCrit = chosen >= 96;
    const oppNatFail = oppChosen !== null && oppChosen <= 5;
    const oppNatCrit = oppChosen !== null && oppChosen >= 96;
    if (attNatFail && !oppNatFail) {
      errors.push(`${label}: ${key}=${chosen} (01–05 tự nhiên thảm hại) không thể ghi Trúng sượt`);
      return;
    }
    if (oppNatCrit && !attNatCrit) {
      errors.push(`${label}: đối thủ tung ${oppChosen} (96–100 tự nhiên vượt mức) không thể ghi Trúng sượt`);
      return;
    }
    const diff = dcOrOpp - total;
    if (diff > 10) {
      errors.push(`${label}: Tổng ${total} vs Né ${dcOrOpp} (chênh ${diff} > 10) không thể ghi Trúng sượt`);
    }
    return;
  }
  const classifySeg = (seg) => {
    const s = String(seg || '').trim();
    if (!s) return { isSuccess: false, isFail: false };
    const oppDefended = isOpposed && !lhsIsDefender && (
      (!/không\s*(?:thể\s*|kịp\s*)?(?:né|đỡ|chặn|kháng|phòng\s*thủ)/i.test(s)
        && /(?:né(?:\s*tránh)?|đỡ|chặn|kháng(?:\s*cự)?|phản(?:\s*đòn)?|phòng\s*thủ)\s*(?:thành\s*công|thoát|trọn|được|thắng(?:\s*áp\s*đảo)?|áp\s*đảo)/i.test(s))
      || /bị\s*(?:né|đỡ|chặn|kháng|phản\s*đòn)/i.test(s)
      || /hòa[^\n]{0,20}(?:thủ|phòng\s*thủ|đối\s*thủ)\s*thắng/i.test(s)
    );
    const selfHit = /bị\s*trúng|trúng\s*(?:độc|bẫy)/i.test(s);
    const sNoSelfHit = s.replace(/bị\s*trúng|trúng\s*(?:độc|bẫy)/gi, '');
    const negatedSuccess = /không\s*(?:thành\s*công|trúng|đạt|vượt|thể\s*(?:né|đỡ|chặn|che\s*chắn))|bất\s*thành/i.test(s);
    const rawFail = oppDefended || negatedSuccess || selfHit || /(?<![\p{L}\p{N}_])(?:Thất\s*bại|Thảm\s*hại|Thảm\s*họa|Trượt|Hụt)(?![\p{L}\p{N}_])/iu.test(s);
    const rawSuccess = !oppDefended && !negatedSuccess && /(?<![\p{L}\p{N}_])(?:Thành\s*công|Vượt\s*mức|Xuất\s*sắc|Trúng)(?![\p{L}\p{N}_])/iu.test(sNoSelfHit);
    return { isSuccess: rawSuccess && !rawFail, isFail: rawFail && !rawSuccess };
  };
  const head = v.split(/[(\[—–,;]/)[0].trim();
  let cls = classifySeg(head);
  if (!cls.isSuccess && !cls.isFail && head !== v) {
    const noParens = v.replace(/\([^()\n]*\)|\[[^\[\]\n]*\]/g, ' ').trim();
    cls = classifySeg(noParens);
    if (!cls.isSuccess && !cls.isFail && noParens !== v) cls = classifySeg(v);
  }
  const { isSuccess, isFail } = cls;
  if (!isSuccess && !isFail) return;

  const attNatFail = chosen <= 5;
  const attNatCrit = chosen >= 96;
  const oppNatFail = isOpposed && oppChosen !== null && oppChosen <= 5;
  const oppNatCrit = isOpposed && oppChosen !== null && oppChosen >= 96;

  if (attNatFail && !oppNatFail) {
    if (isSuccess) errors.push(`${label}: ${key}=${chosen} (01–05 tự nhiên thảm hại) nhưng lại ghi Thành công/Trúng`);
    return;
  }
  if (attNatCrit && !oppNatCrit) {
    if (isFail) errors.push(`${label}: ${key}=${chosen} (96–100 tự nhiên vượt mức) nhưng lại ghi Thất bại/Trượt`);
    return;
  }
  if (oppNatCrit && !attNatCrit) {
    if (isSuccess) errors.push(`${label}: đối thủ tung ${oppChosen} (96–100 tự nhiên vượt mức) nhưng lại ghi Thành công/Trúng`);
    return;
  }
  if (oppNatFail && !attNatFail) {
    if (isFail) errors.push(`${label}: đối thủ tung ${oppChosen} (01–05 tự nhiên thảm hại) nhưng lại ghi Thất bại/Trượt`);
    return;
  }

  const wins = isOpposed ? (lhsIsDefender ? total >= dcOrOpp : total > dcOrOpp) : (total >= dcOrOpp);
  const cmpLabel = isOpposed
    ? (lhsIsDefender ? `Tổng ${total} vs Công ${dcOrOpp} (hòa thủ thắng)` : `Tổng ${total} vs Né ${dcOrOpp} (hòa thủ thắng)`)
    : `Tổng ${total} vs DC ${dcOrOpp}`;
  if (!wins && isSuccess) {
    errors.push(`${label}: ${cmpLabel} không đạt nhưng AI ghi Thành công/Trúng`);
  } else if (wins && isFail) {
    errors.push(`${label}: ${cmpLabel} đã đạt nhưng AI ghi Thất bại/Trượt`);
  }
}

// Chỉ đọc phần chính văn: (1) thẻ bọc chính văn (<content>, <story>...) hoặc (2) từ "【Khối kết toán thời gian" trở đi (cắt bỏ <state_note>)
function extractStoryBody(text) {
  const CONTENT_TAG_RE = /<(content|story|story_scene|main_text|narrative)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  const blocks = [...text.matchAll(CONTENT_TAG_RE)].map((m) => m[2]);
  let raw = '';
  if (blocks.length) {
    for (let i = blocks.length - 1; i >= 0; i--) {
      if (/【Khối kết toán thời gian|🎲/i.test(blocks[i])) {
        raw = blocks[i];
        break;
      }
    }
    if (!raw) raw = blocks[blocks.length - 1];
  } else {
    const markerIdx = text.lastIndexOf('【Khối kết toán thời gian');
    if (markerIdx !== -1) {
      raw = text.slice(markerIdx);
    } else {
      const stripped = text
        .replace(/<(cot|thinking|think|thought|reasoning|analysis|state_note|UpdateVariable)\b[^>]*>[\s\S]*?(?:<\/\1>|$)/gi, '');
      if (!stripped.includes('🎲')) return '';
      raw = stripped;
    }
  }
  return raw.replace(/<(state_note|UpdateVariable)\b[^>]*>[\s\S]*?(?:<\/\1>|$)/gi, '');
}

// Kiểm toán 5 tầng sau khi AI trả lời
function auditReply(messageId) {
  const msg = getChatMessages(messageId)?.[0];
  if (!msg || msg.role !== 'assistant') return;
  const fullPool = String(promptSnap.pool || readChatVars()[OUT_KEY] || '');
  const diceLine = fullPool.split('\n')[0] || '';
  if (!diceLine) return;

  const real = {};
  for (const m of diceLine.matchAll(/([PEN])(\d+)=(\d+)/g)) real[m[1] + m[2]] = Number(m[3]);
  if (!Object.keys(real).length) return;

  const text = String(msg.message || '');
  const bodyRaw = extractStoryBody(text);
  if (!bodyRaw) return;
  const bodyClean = bodyRaw
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\*\*/g, '');

  const POOL_ECHO_LINE_RE = /^\s*(?:[-*•>]\s*)?(?:Kho xúc xắc|\[(?:Mod ĐÃ KHÓA|Mod NPC Tại Tràng|Bích chướng Main|Cảnh báo Bích chướng[^\]]*|Kích hoạt Bích Chướng[^\]]*|Tóm tắt Thực Chiến[^\]]*|Cảnh báo Bất Lợi|Chế Độ Độ Khó))|Kho xúc xắc\s*(?:đã khóa|lượt|thật|khóa)\s*[:：]|\[(?:Người chơi|Trung lập[^\]]*|Địch[^\]]*)\]\s*(?:[PEN]\d+\s*=\s*\d+[\s,|｜;]*){2,}/i;
  const DICE_BODY_RE = /🎲\s*\[?([PEN])(\d+)\]?\s*[=:]\s*(\d+)/g;
  const bodyUse = [];
  const bodyCounts = {};
  const recentByLine = [];
  for (const rawLine of bodyClean.split('\n')) {
    const bareNoEmoji = rawLine.replace(DICE_BODY_RE, '');
    const barePoolHits = bareNoEmoji.match(/(?<![\p{L}\p{N}_])[PEN]\d+\s*=\s*\d+(?![\p{L}\p{N}_])/gu);
    if (POOL_ECHO_LINE_RE.test(rawLine) || (barePoolHits && barePoolHits.length >= 3)) continue;
    const lineForDice = rawLine.replace(
      /(🎲\s*\[?[PEN]\d+\]?\s*[=:]\s*\d+(?:\s*(?:[,，;\/]|\bvà\b)\s*(?:🎲)?\s*\[?[PEN]\d+\]?\s*[=:]\s*\d+)+)/gi,
      (grp) => grp.replace(/((?:[,，;\/]|\bvà\b)\s*)(?!🎲)(\[?[PEN]\d+\]?\s*[=:]\s*\d+)/gi, '$1🎲$2')
    );
    const lineKeys = new Set();
    for (const m of lineForDice.matchAll(DICE_BODY_RE)) {
      const side = m[1], idx = Number(m[2]), val = Number(m[3]);
      bodyUse.push({ side, idx, val });
      lineKeys.add(side + idx);
    }
    const lineForCounts = lineForDice.replace(/\(\s*(?:Bất\s*lợi|Lợi\s*thế)[^)\n]*\)/gi, '()');
    const lineKeyCounts = {};
    for (const m of lineForCounts.matchAll(DICE_BODY_RE)) {
      const k = m[1] + Number(m[2]);
      lineKeyCounts[k] = (lineKeyCounts[k] || 0) + 1;
    }
    const isSummaryLine = /^\s*(?:Kết toán|Kết quả|Tổng kết)\s*[:：]/i.test(rawLine);
    const prevKeys = new Set(recentByLine.flat());
    for (const [k, lcnt] of Object.entries(lineKeyCounts)) {
      if (isSummaryLine && prevKeys.has(k)) continue;
      bodyCounts[k] = (bodyCounts[k] || 0) + lcnt;
    }
    if (rawLine.trim()) {
      recentByLine.push([...lineKeys]);
      if (recentByLine.length > 2) recentByLine.shift();
    }
  }

  if (!bodyUse.length) return;

  const errors = [];

  // Tầng 1: Khớp kho thật
  for (const u of bodyUse) {
    const key = u.side + u.idx;
    if (!(key in real)) errors.push(`${key} không tồn tại trong kho`);
    else if (real[key] !== u.val) errors.push(`${key} ghi ${u.val}, thực tế là ${real[key]}`);
  }

  // Tầng 2: Không nhảy cóc (liệt kê đúng các viên bị bỏ qua, không lặp dây chuyền)
  for (const side of ['P', 'N', 'E']) {
    const usedSet = new Set(bodyUse.filter((u) => u.side === side).map((u) => u.idx));
    if (!usedSet.size) continue;
    const maxIdx = Math.max(...usedSet);
    const missing = [];
    for (let k = 1; k < maxIdx; k++) {
      if (!usedSet.has(k)) missing.push(`${side}${k}`);
    }
    if (missing.length) {
      errors.push(`Nhảy cóc kho ${side}: bỏ qua ${missing.join(', ')} (đã dùng tới ${side}${maxIdx})`);
    }
  }

  // Tầng 3: Chống dùng lại cùng 1 viên trong chính văn
  for (const [k, cnt] of Object.entries(bodyCounts)) {
    if (cnt > 1) errors.push(`Dùng lại viên ${k} (${cnt} lần trong chính văn)`);
  }

  // Tầng 4: Kiểm toán Bất lợi / Lợi thế
  const pairRx = /🎲\s*\[?([PEN])(\d+)\]?\s*[=:]\s*(\d+)\s*(?:[,，;\/]|\bvà\b)\s*(?:🎲)?\s*\[?([PEN])(\d+)\]?\s*[=:]\s*(\d+)\s*\(\s*(Bất\s*lợi|Lợi\s*thế)[^)\n]*?(?:chọn\s*[:：]?|→|->|:)\s*(?:(?:🎲)?\s*\[?[PEN]\d+\]?\s*[=:]\s*)?(\d+)[^)\n]*\)/gi;
  for (const pm of bodyClean.matchAll(pairRx)) {
    const s1 = pm[1], i1 = Number(pm[2]), v1 = Number(pm[3]);
    const s2 = pm[4], i2 = Number(pm[5]), v2 = Number(pm[6]);
    const kind = pm[7];
    const chosen = Number(pm[8]);
    if (s1 !== s2 || i2 !== i1 + 1) {
      errors.push(`Cặp ${kind} sai thứ tự: ${s1}${i1}, ${s2}${i2}`);
    } else if (/Bất/i.test(kind)) {
      const minV = Math.min(v1, v2);
      if (chosen !== minV) errors.push(`Bất lợi phải chọn số nhỏ hơn (${minV}), AI chọn ${chosen}`);
    } else {
      const maxV = Math.max(v1, v2);
      if (chosen !== maxV) errors.push(`Lợi thế phải chọn số lớn hơn (${maxV}), AI chọn ${chosen}`);
    }
  }

  // Helper đọc cụm "🎲... (±) [Mod] (±N) [(ghi chú)] ... = T" hỗ trợ nhiều hạng tử & bỏ qua '=' trong ngoặc
  const parseRollModTotal = (seg) => {
    const roll = parseChosenFromSegment(seg);
    if (!roll) return null;
    const rawS = String(seg);
    const dPos = rawS.lastIndexOf('🎲');
    const normSeg = (dPos >= 0 ? rawS.slice(dPos) : rawS).replace(/−/g, '-');
    const headM = normSeg.match(/^🎲\s*\[?[PEN]\d+\]?\s*[=:]\s*\d+(?:\s*\(\s*(?:Bất\s*lợi|Lợi\s*thế)[^)\n]*\))?/i);
    const afterDie = headM ? normSeg.slice(headM[0].length) : normSeg;
    let depth = 0;
    let eqIdx = -1;
    for (let ci = 0; ci < afterDie.length; ci++) {
      const ch = afterDie[ci];
      if (ch === '(' || ch === '[') depth++;
      else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
      else if (ch === '=' && depth === 0) { eqIdx = ci; break; }
    }
    if (eqIdx === -1) return { roll, hasMod: false, mod: 0, total: null, terms: [] };
    const rhsTotM = afterDie.slice(eqIdx + 1).match(/^\s*([+\-]?\d+)/);
    if (!rhsTotM) return { roll, hasMod: false, mod: 0, total: null, terms: [] };
    const total = Number(rhsTotM[1]);
    const exprBeforeEq = afterDie.slice(0, eqIdx);
    const termRe = /([+\-])\s*(?:(Mod(?:\s+thuộc\s+tính)?|Kỹ\s*năng|Trang\s*bị|Môi\s*trường|Địa\s*hình|Phạt|Thưởng)\s*[:：]?\s*)?(?:\(\s*([+\-]?\d+)\s*\)|([+\-]?\d+))((?:\s*(?:\([^()\n]{0,300}\)|\[[^\[\]\n]{0,300}\]))*)/gi;
    const terms = [];
    let sum = 0;
    let tm;
    while ((tm = termRe.exec(exprBeforeEq)) !== null) {
      const opSign = tm[1] === '-' ? -1 : 1;
      const rawNum = tm[3] !== undefined ? tm[3] : tm[4];
      const val = /^[+\-]/.test(rawNum) ? (opSign * Number(rawNum)) : (opSign * Math.abs(Number(rawNum)));
      terms.push({ label: (tm[2] || '').trim(), val, note: (tm[5] || '').trim() });
      sum += val;
    }
    if (!terms.length) return { roll, hasMod: false, mod: 0, total: null, terms: [] };
    return { roll, hasMod: true, mod: sum, total, terms };
  };

  // Tầng 5A: Kiểm toán 【Khối phán định】 (hỗ trợ ghi chú ngoặc, dấu trừ Unicode, đối kháng vs 🎲...)
  const lines = bodyClean.split('\n');
  const optNote = '(?:\\s*(?:\\([^()\\n]{0,240}\\)|\\[[^\\[\\]\\n]{0,240}\\]))*';
  const modRe5A = new RegExp(
    `Mod thuộc tính\\s*[:：]?\\s*([+\\-]?\\d+)${optNote}\\s*[｜|]\\s*Kỹ năng\\s*[:：]?\\s*([+\\-]?\\d+)${optNote}\\s*[｜|]\\s*Trang bị\\s*[:：]?\\s*([+\\-]?\\d+)${optNote}\\s*[｜|]\\s*Môi trường\\s*[:：]?\\s*([+\\-]?\\d+)${optNote}`,
    'i'
  );
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (!l.includes('🎲') || !/Mod thuộc tính/i.test(l)) continue;
    const normL = l.replace(/−/g, '-');
    const vsSplit = normL.split(/\bvs\b/i);
    const lhsL = vsSplit[0];
    const rhsL = vsSplit.length > 1 ? vsSplit.slice(1).join('vs') : '';
    const modM = lhsL.match(modRe5A);
    const roll = parseChosenFromSegment(lhsL);
    if (!modM || !roll) continue;

    const mAttr = Number(modM[1]);
    const mSkill = Number(modM[2]);
    const mGear = Number(modM[3]);
    const mEnv = Number(modM[4]);
    const sumMods = mAttr + mSkill + mGear + mEnv;
    const cappedMods = clamp(-30, 30, sumMods);

    if (mAttr < -20 || mAttr > 30) errors.push(`Khối phán định (${roll.key}): Mod thuộc tính ${mAttr} vượt ngưỡng −20..+30`);
    if (mSkill < -10 || mSkill > 10) errors.push(`Khối phán định (${roll.key}): Mod kỹ năng ${mSkill} vượt ngưỡng ±10`);
    if (mEnv < -10 || mEnv > 10) errors.push(`Khối phán định (${roll.key}): Mod môi trường ${mEnv} vượt ngưỡng ±10`);

    let oppTotal = null;
    let oppChosen = null;
    if (rhsL && /🎲/.test(rhsL)) {
      const opp = parseRollModTotal(rhsL);
      if (opp && opp.hasMod) {
        const oppPen = /^P/i.test(opp.roll.key) && Number.isFinite(PLAYER_ROLL_PENALTY) ? PLAYER_ROLL_PENALTY : 0;
        if (oppPen === 0 && (opp.mod < -30 || opp.mod > 150)) {
          errors.push(`Khối phán định — đối kháng (${opp.roll.key}): Tổng Mod ${opp.mod} vượt ngưỡng −30..+150`);
        }
        if (opp.roll.chosen + opp.mod + oppPen !== opp.total && (oppPen === 0 || opp.roll.chosen + opp.mod !== opp.total)) {
          errors.push(`Khối phán định — đối kháng (${opp.roll.key}) cộng sai: ${opp.roll.chosen} + (${opp.mod})${oppPen ? ` ${fmtSigned(oppPen)}` : ''} = ${opp.roll.chosen + opp.mod + oppPen}, AI ghi ${opp.total}`);
        }
        let oppEnvSum = 0;
        opp.terms.forEach((t) => {
          const isEnvOnly = /môi\s*trường|địa\s*hình/i.test(t.label)
            || /môi\s*trường|vật\s*chắn|che\s*chắn|khuất|bóng\s*tối|sương|địa\s*hình|tầm\s*nhìn|góc\s*bắn|mưa|bão|bê\s*tông|tường/i.test(t.note);
          const isEnvOrSkill = isEnvOnly || /kỹ\s*năng/i.test(t.label);
          if (isEnvOnly) oppEnvSum += t.val;
          if (isEnvOrSkill && (t.val < -10 || t.val > 10)) {
            errors.push(`Khối phán định — đối kháng (${opp.roll.key}): Mod môi trường/phụ ${t.val} vượt ngưỡng ±10`);
          }
        });
        if (mEnv !== 0 && oppEnvSum !== 0 && (mEnv * oppEnvSum < 0) && Math.abs(mEnv - oppEnvSum) > 10) {
          errors.push(`Khối phán định (${roll.key} vs ${opp.roll.key}): Tính đúp Mod môi trường/che chắn 2 vế (ta ${fmtSigned(mEnv)} & địch ${fmtSigned(oppEnvSum)}, tổng chênh ${Math.abs(mEnv - oppEnvSum)} > 10 — phạm X3)`);
        }
        oppTotal = opp.total;
        oppChosen = opp.roll.chosen;
      } else {
        const oppClean = rhsL.replace(/\([^()\n]*\)/g, ' ');
        const om = oppClean.match(/=\s*([+\-]?\d+)/);
        const oRoll = parseChosenFromSegment(rhsL);
        if (om) { oppTotal = Number(om[1]); oppChosen = oRoll ? oRoll.chosen : null; }
      }
    }

    const prevCtx = [lines[i - 2] || '', lines[i - 1] || ''].join(' ');
    const headerM = prevCtx.match(/Phán\s*định\s*[:：]\s*([^|\n]+)/i);
    const actHead = (headerM ? headerM[1] : prevCtx).split(/\b(?:kẻ\s*địch|địch|mục\s*tiêu|đối\s*thủ|của\s+gã|của\s+hắn|của\s+tên|của\s+địch|lên\s+|vào\s+)\b/i)[0] || '';
    const isOffenseAct = /^\s*(?:bắn|chém|đâm|đánh|tấn\s*công|tung\s*đòn|phóng|oanh\s*tạc|xuyên|kích|trảm|quất|lao\s*tới\s*(?:chém|đâm|đánh)|áp\s*sát\s*(?:chém|đâm|đánh))/i.test(actHead);
    const lhsIsDefender = !isOffenseAct && /(?:né(?:\s*tránh)?|che\s*chắn|ẩn\s*nấp|lùi\s*sau|đỡ\s*đòn|phòng\s*thủ|gạt\s*đòn|chống\s*đỡ|kháng\s*cự|che\s*góc\s*bắn|bảo\s*vệ)/i.test(actHead);

    let nextRes = null;
    for (let j = i + 1; j <= Math.min(lines.length - 1, i + 2); j++) {
      const rm = lines[j].replace(/−/g, '-').match(/Kết toán\s*[:：]\s*([+\-]?\d+)(?:\s*\([^()\n]{0,200}\))?(?:\s*vs\s*(?:(DC)\s*)?([+\-]?\d+)(?:\s*\([^()\n]{0,200}\))?)?\s*(?:→|->)\s*([^\n]+)/i);
      if (rm) { nextRes = rm; break; }
    }
    if (nextRes) {
      const total = Number(nextRes[1]);
      const isDcKw = !!nextRes[2];
      const statedTarget = nextRes[3] !== undefined ? Number(nextRes[3]) : null;
      const verdict = nextRes[4];
      const pen = /^P/i.test(roll.key) && Number.isFinite(PLAYER_ROLL_PENALTY) ? PLAYER_ROLL_PENALTY : 0;
      const expectedTotal = roll.chosen + cappedMods + pen;
      const expectedTotalAlt = roll.chosen + clamp(-30, 30, sumMods + pen);
      const actualModWithoutPen = total - roll.chosen - pen;
      const isValidMod = (eff, rawSum) => {
        if (eff < -30) return false;
        if (rawSum <= 30) return eff === clamp(-30, 30, rawSum);
        return eff <= rawSum && (eff === rawSum || (eff >= 30 && eff % 10 === 0));
      };
      const validDirect = isValidMod(actualModWithoutPen, sumMods);
      const validAlt = pen !== 0 && isValidMod(total - roll.chosen, sumMods + pen);
      if (pen === 0 && actualModWithoutPen < -30) {
        errors.push(`Khối phán định (${roll.key}): Tổng Mod thực cộng (${actualModWithoutPen}) vượt sàn −30`);
      } else if (!validDirect && !validAlt && total !== expectedTotal && total !== expectedTotalAlt) {
        const expLabel = sumMods > 30 ? `${cappedMods}..${sumMods} theo trần X3` : `${cappedMods}`;
        errors.push(`Khối phán định (${roll.key}) cộng sai: ${roll.chosen} + (${expLabel})${pen ? ` ${fmtSigned(pen)}` : ''}, AI ghi ${total}`);
      }
      if (isDcKw && statedTarget !== null) {
        evaluateVerdict(errors, `Khối phán định (${roll.key})`, roll.key, roll.chosen, total, statedTarget, false, verdict);
      } else if (statedTarget !== null) {
        if (oppTotal !== null && statedTarget !== oppTotal) {
          errors.push(`Khối phán định (${roll.key}): Kết toán ghi vs ${statedTarget}, nhưng vế đối kháng tính ra ${oppTotal}`);
        }
        evaluateVerdict(errors, `Khối phán định (${roll.key})`, roll.key, roll.chosen, total, oppTotal !== null ? oppTotal : statedTarget, true, verdict, oppChosen, lhsIsDefender);
      } else if (oppTotal !== null) {
        errors.push(`Khối phán định (${roll.key}): phán định đối kháng nhưng dòng Kết toán bỏ sót "vs ${oppTotal}"`);
        evaluateVerdict(errors, `Khối phán định (${roll.key})`, roll.key, roll.chosen, total, oppTotal, true, verdict, oppChosen, lhsIsDefender);
      }
    }
  }

  // Tầng 5B: Kiểm toán dòng Trúng đích trong 【Nhật ký hành động】 (cả vế công & vế thủ, hỗ trợ ±Mod / (-N) / ghi chú)
  for (const l of lines) {
    const tdM = l.match(/^\s*(?:🎯\s*)?Trúng đích\s*[:：]\s*(.+?)\s*(?:→|->)\s*([^\n]+)$/i);
    if (!tdM) continue;
    const expr = tdM[1];
    const verdict = tdM[2];
    const vsParts = expr.split(/\bvs\b/i);
    if (vsParts.length >= 2) {
      const lhs = parseRollModTotal(vsParts[0]);
      if (!lhs || !lhs.hasMod) continue;
      const rhsRaw = vsParts.slice(1).join('vs');
      const { roll, mod, total: attTotal } = lhs;
      const pen = /^P/i.test(roll.key) && Number.isFinite(PLAYER_ROLL_PENALTY) ? PLAYER_ROLL_PENALTY : 0;
      if (pen === 0 && (mod < -30 || mod > 150)) {
        errors.push(`Trúng đích (${roll.key}): Mod ${mod} vượt ngưỡng −30..+150 (trần vượt Giai)`);
      }
      if (roll.chosen + mod + pen !== attTotal && (pen === 0 || roll.chosen + mod !== attTotal)) {
        errors.push(`Trúng đích (${roll.key}) cộng sai: ${roll.chosen} + (${mod})${pen ? ` ${fmtSigned(pen)}` : ''} = ${roll.chosen + mod + pen}, AI ghi ${attTotal}`);
      }

      const dcM = rhsRaw.match(/\bDC\s*(\d+)/i);
      if (dcM) {
        evaluateVerdict(errors, `Trúng đích (${roll.key})`, roll.key, roll.chosen, attTotal, Number(dcM[1]), false, verdict, null, false, true);
      } else if (/🎲/.test(rhsRaw)) {
        const opp = parseRollModTotal(rhsRaw);
        if (opp && opp.hasMod) {
          const oppPen = /^P/i.test(opp.roll.key) && Number.isFinite(PLAYER_ROLL_PENALTY) ? PLAYER_ROLL_PENALTY : 0;
          if (oppPen === 0 && (opp.mod < -30 || opp.mod > 150)) {
            errors.push(`Trúng đích — vế thủ (${opp.roll.key}): Mod ${opp.mod} vượt ngưỡng −30..+150`);
          }
          if (opp.roll.chosen + opp.mod + oppPen !== opp.total && (oppPen === 0 || opp.roll.chosen + opp.mod !== opp.total)) {
            errors.push(`Trúng đích — vế thủ (${opp.roll.key}) cộng sai: ${opp.roll.chosen} + (${opp.mod})${oppPen ? ` ${fmtSigned(oppPen)}` : ''} = ${opp.roll.chosen + opp.mod + oppPen}, AI ghi ${opp.total}`);
          }
          evaluateVerdict(errors, `Trúng đích (${roll.key})`, roll.key, roll.chosen, attTotal, opp.total, true, verdict, opp.roll.chosen, false, true);
        } else {
          const oppM = rhsRaw.match(/=\s*([+\-−]?\d+)(?:\s*(?:\([^)]*\)|\[[^\]]*\]|[—–-]\s*[^=]*))*\s*$/);
          if (oppM) {
            const oppRoll = parseChosenFromSegment(rhsRaw);
            evaluateVerdict(errors, `Trúng đích (${roll.key})`, roll.key, roll.chosen, attTotal, Number(oppM[1].replace(/−/g, '-')), true, verdict, oppRoll ? oppRoll.chosen : null, false, true);
          }
        }
      }
    } else if (/🎲/.test(expr)) {
      // Dòng Trúng đích 1 vế (vd chỉ ghi tổng né của mục tiêu): chỉ kiểm toán phép cộng
      const solo = parseRollModTotal(expr);
      if (solo && solo.hasMod) {
        const sPen = /^P/i.test(solo.roll.key) && Number.isFinite(PLAYER_ROLL_PENALTY) ? PLAYER_ROLL_PENALTY : 0;
        if (sPen === 0 && (solo.mod < -30 || solo.mod > 150)) {
          errors.push(`Trúng đích (${solo.roll.key}): Mod ${solo.mod} vượt ngưỡng −30..+150`);
        }
        if (solo.roll.chosen + solo.mod + sPen !== solo.total && (sPen === 0 || solo.roll.chosen + solo.mod !== solo.total)) {
          errors.push(`Trúng đích (${solo.roll.key}) cộng sai: ${solo.roll.chosen} + (${solo.mod})${sPen ? ` ${fmtSigned(sPen)}` : ''} = ${solo.roll.chosen + solo.mod + sPen}, AI ghi ${solo.total}`);
        }
      }
    }
  }

  // Tầng 5C: Kiểm toán dòng Bạo kích (X6: ngưỡng = 101 − Tỷ lệ, KHÔNG xét X5 01–05/96–100)
  for (const l of lines) {
    if (!/^\s*(?:💥\s*)?Bạo kích(?:\s*\([^()\n]{0,60}\))?\s*[:：]/i.test(l) || !l.includes('🎲')) continue;
    const roll = parseChosenFromSegment(l);
    if (!roll) continue;
    const rateM = l.match(/(?:Tỷ\s*lệ\s*[:：]?\s*|Bạo kích\s*(?:\([^()\n]{0,20})?[:：\s]\s*)(\d{1,3})\s*%/i);
    const threshM = l.match(/(?:ngưỡng\s*)?(?:≥|>=)\s*(\d{1,3})/i);
    const rate = rateM ? Number(rateM[1]) : null;
    const statedThresh = threshM ? Number(threshM[1]) : null;
    let expectedThresh = statedThresh;
    if (rate !== null && Number.isFinite(rate)) {
      const clampedRate = clamp(0, 100, rate);
      expectedThresh = clampedRate <= 0 ? 101 : (101 - clampedRate);
      if (statedThresh !== null && statedThresh !== expectedThresh) {
        errors.push(`Bạo kích (${roll.key}): Tỷ lệ ${clampedRate}% phải có ngưỡng ≥${expectedThresh}, AI ghi ≥${statedThresh}`);
      }
    }
    if (expectedThresh === null) continue;
    const diceIdx = l.lastIndexOf('🎲');
    const afterParenFree = l.slice(diceIdx).replace(/\([^()\n]*\)/g, '');
    const tailM = afterParenFree.match(/(?:[|｜]|→|->)\s*([^\n]+)$/);
    if (!tailM) continue;
    const tailAfterDice = tailM[1];
    const isNoCrit = /không\s*bạo(?:\s*kích)?|trượt\s*bạo|thường\s*\(?(?:×|x)1(?:\.0)?\)?|(?:×|x)1(?:\.0)?(?![\d.,])/i.test(tailAfterDice);
    const isCrit = !isNoCrit && /(?:bạo\s*kích|chí\s*mạng|\bcrit\b|(?:×|x)(?:1\.[1-9]\d*|[2-9](?:\.\d+)?))/i.test(tailAfterDice);
    if (!isNoCrit && !isCrit) continue;
    const shouldCrit = roll.chosen >= expectedThresh;
    if (shouldCrit && isNoCrit) {
      errors.push(`Bạo kích (${roll.key}): roll ${roll.chosen} ≥ ${expectedThresh} đã bạo kích nhưng AI ghi Không bạo kích`);
    } else if (!shouldCrit && isCrit) {
      errors.push(`Bạo kích (${roll.key}): roll ${roll.chosen} < ${expectedThresh} chưa đạt nhưng AI ghi Bạo kích`);
    }
  }

  // Tầng 5D: Kiểm toán dòng Rớt rương (id=74: 🎲P[n] = [x] (Ngưỡng ≥ [y]) → [Rớt/Không rớt], không xét X5)
  for (const l of lines) {
    if (!/^\s*(?:🎁\s*|📦\s*|[-*•]\s*)?Rớt\s*rương\b/i.test(l) || !l.includes('🎲')) continue;
    const step1 = l.split(/[|｜]/)[0];
    const dm = step1.match(/🎲\s*\[?([PEN]\d+)\]?\s*[=:]\s*(\d+)[^\n]*?(?:ngưỡng\s*)?(?:≥|>=)\s*(\d{1,3})[^\n]*?(?:→|->)\s*([^\n|｜]+)/i);
    if (!dm) continue;
    const dKey = dm[1], dVal = Number(dm[2]), thresh = Number(dm[3]), vTxt = dm[4].trim();
    const isNoDrop = /không\s*rớt|trượt|0\s*rương/i.test(vTxt);
    const isDrop = !isNoDrop && /(?<![\p{L}\p{N}_])rớt(?![\p{L}\p{N}_])|rơi\s*rương|có\s*rương/iu.test(vTxt);
    if (!isNoDrop && !isDrop) continue;
    if (dVal >= thresh && isNoDrop) {
      errors.push(`Rớt rương (${dKey}): roll ${dVal} ≥ ${thresh} đã trúng nhưng AI ghi Không rớt`);
    } else if (dVal < thresh && isDrop) {
      errors.push(`Rớt rương (${dKey}): roll ${dVal} < ${thresh} chưa đạt nhưng AI ghi Rớt`);
    }
  }

  // Tầng 5E: Kiểm toán dòng Phán định May Mắn lúc mở rương (id=146; tự bỏ qua dòng UI 🎰 UI d100 vì không chứa 🎲)
  for (const l of lines) {
    if (!/Phán\s*định\s*May\s*Mắn/i.test(l) || !l.includes('🎲')) continue;
    const luckM = l.match(/Phán\s*định\s*May\s*Mắn\s*[:：]\s*(-?\d+)/i);
    const effLuck = luckM ? Number(luckM[1]) : readEffectivePlayerLuck();
    const tier = getChestLuckThresholds(effLuck);

    const diceMatches = [...l.matchAll(/🎲\s*\[?([PEN]\d+)\]?\s*[=:]\s*(\d+)/g)].map((m) => ({
      key: m[1],
      val: Number(m[2]),
      index: m.index,
    }));
    if (!diceMatches.length) continue;

    // Tách phần Chớp Sáng (trước phần Đột Biến nếu có)
    const mutIdx = l.search(/(?:[|｜+,;]|\bvà\b)\s*Đột\s*Biến\b/i);
    const flashPart = mutIdx !== -1 ? l.slice(0, mutIdx) : l;
    const mutPart = mutIdx !== -1 ? l.slice(mutIdx) : '';

    const flashVerdictM = flashPart.match(/(?:→|->)\s*([^\n|｜]+)$/);
    if (flashVerdictM) {
      const fTxt = flashVerdictM[1].replace(/Đột\s*Biến[^\n]*/i, '').trim();
      const isNoFlash = /không\s*(?:có\s*)?(?:chớp\s*sáng|thiểm\s*quang|ánh\s*sáng|tỏa\s*sáng)|ánh\s*sáng\s*nhạt|bình\s*thường|phi\s*tù|rác|lời\s*nguyền|xịt/i.test(fTxt);
      const isFlash = !isNoFlash && /chớp\s*sáng|thiểm\s*quang|chói\s*lóa|tỏa\s*sáng|cực\s*phẩm|vàng\s*rực|tâm\s*tưởng\s*sự\s*thành/i.test(fTxt);

      if (tier.code === 'cursed') {
        if (isFlash) errors.push(`Mở rương (${diceMatches[0].key}): May Mắn ${effLuck} < 0 (Lời Nguyền) không được phép có Chớp Sáng`);
      } else if (!tier.autoFlash) {
        const rFlash = diceMatches[0];
        if (rFlash.val >= tier.flashThresh && isNoFlash) {
          errors.push(`Mở rương (${rFlash.key}): roll ${rFlash.val} ≥ ${tier.flashThresh} (LUK ${effLuck}) đã trúng Chớp Sáng nhưng AI ghi trượt`);
        } else if (rFlash.val < tier.flashThresh && isFlash) {
          errors.push(`Mở rương (${rFlash.key}): roll ${rFlash.val} < ${tier.flashThresh} (LUK ${effLuck}) chưa đạt nhưng AI ghi Chớp Sáng`);
        }
      } else {
        if (isNoFlash) errors.push(`Mở rương: May Mắn ${effLuck} ≥ 150 (Chớp Sáng 100%) nhưng AI ghi Không chớp sáng`);
      }
    }

    // Kiểm toán Đột Biến (May Mắn 26..149)
    if (tier.mutateThresh <= 100 && tier.mutateThresh > 1) {
      let mutRoll = null;
      if (mutPart && mutPart.includes('🎲')) {
        const mm = mutPart.match(/🎲\s*\[?([PEN]\d+)\]?\s*[=:]\s*(\d+)/);
        if (mm) mutRoll = { key: mm[1], val: Number(mm[2]) };
      } else if (tier.autoFlash && /đột\s*biến/i.test(l)) {
        mutRoll = { key: diceMatches[0].key, val: diceMatches[0].val };
      } else if (!tier.autoFlash && diceMatches.length >= 2) {
        mutRoll = { key: diceMatches[1].key, val: diceMatches[1].val };
      }

      if (mutRoll) {
        const mutSeg = (mutPart && mutPart.includes('→')) ? mutPart : l;
        const mvM = mutSeg.match(/(?:→|->)\s*([^\n|｜]+)$/);
        if (mvM) {
          const mTxt = mvM[1].trim();
          const isNoMut = /không\s*đột\s*biến|trượt\s*đột\s*biến|giữ\s*nguyên/i.test(mTxt);
          const isMut = !isNoMut && /đột\s*biến|thăng\s*phẩm/i.test(mTxt);
          if (mutRoll.val >= tier.mutateThresh && isNoMut) {
            errors.push(`Đột biến rương (${mutRoll.key}): roll ${mutRoll.val} ≥ ${tier.mutateThresh} đã Đột Biến nhưng AI ghi trượt`);
          } else if (mutRoll.val < tier.mutateThresh && isMut) {
            errors.push(`Đột biến rương (${mutRoll.key}): roll ${mutRoll.val} < ${tier.mutateThresh} chưa đạt nhưng AI ghi Đột Biến`);
          }
        }
      }
    }
  }

  let uniq = [...new Set(errors)];
  const wrongVals = uniq.filter((x) => /ghi \d+, thực tế/.test(x)).length;
  if (wrongVals >= 4) {
    const why = promptSnap.checked && !promptSnap.inPrompt
      ? 'Prompt lượt này KHÔNG chứa kho xúc xắc → AI tự bịa số.<br>Kiểm tra entry <b>[mvu_plot]Chuỗi Tư Duy</b> đang bật (hoặc CoT trong preset) và có dòng {{getvar::lhlv_dice}}.'
      : 'Prompt có kho đúng, nhưng AI chép số khác (lấy từ lượt cũ hoặc tự bịa).';
    uniq = [`${wrongVals} viên lệch so với kho thật.`, why, 'Kho thật: ' + diceLine];
  }

  if (uniq.length) {
    console.warn('[Khóa Xúc Xắc v4] tin nhắn', messageId, uniq, 'kho gốc:', diceLine);
  } else {
    console.info(`[Khóa Xúc Xắc v4] tin nhắn ${messageId}: chính văn ${bodyUse.length} lần dùng, 5 tầng khớp 100%`);
  }
}

let promptSnap = { pool: '', diceLine: '', inPrompt: false, checked: false };
let lastGenIsQuiet = false;
let lastGenAt = 0;
const AUX_PROMPT_RE = /<mvu_settlement>|<lhlv_remake_zod_contract>|<mvu_delivery>|Bàn giao công việc · Chuyên trách|chuyên trách phân tích cốt truyện và xuất JSONPatch|Hệ Thống Danh Sách Tổng|hệ thống backend của 「Luận Đàn Lạc Viên」|Hệ Thống Quản Lý Bảng Xếp Hạng Đấu Trường|Hệ Thống Diễn Hóa Sảnh Cường Hóa Trang Bị|<enhance_result>|Hệ Thống Sinh Vật Phẩm Rương Báu|<chest_gacha_result>/i;
function snapPrompt(data) {
  try {
    if (!data || data.dryRun || data.isQuiet || data.quiet_prompt || data.type === 'quiet') return;
    if (lastGenIsQuiet && (Date.now() - lastGenAt) < 15000) return;
    const full = String(readChatVars()[OUT_KEY] || '');
    const diceLine = full.split('\n')[0] || '';
    const text = JSON.stringify(data.chat || data.prompt || data.finalMesSend || data);
    if (AUX_PROMPT_RE.test(text)) return; // Bỏ qua lượt gọi mô hình phụ (MVU Extra Model / Shop / Luận Đàn)
    const inPrompt = !!diceLine && text.includes(diceLine.slice(0, 40));
    if (!inPrompt && promptSnap.inPrompt && promptSnap.diceLine === diceLine) return;
    promptSnap = { pool: full, diceLine, inPrompt, checked: true };
    if (!promptSnap.inPrompt) console.warn('[Khóa Xúc Xắc] prompt lượt này không chứa kho xúc xắc');
  } catch (e) { console.warn('[Khóa Xúc Xắc] chụp prompt lỗi:', e); }
}

['CHAT_COMPLETION_PROMPT_READY', 'GENERATE_AFTER_COMBINE_PROMPTS'].forEach((k) => {
  try { if (tavern_events[k]) eventOn(tavern_events[k], snapPrompt); } catch {}
});

eventOn(tavern_events.MESSAGE_RECEIVED, (messageId) => {
  try { auditReply(messageId); } catch (e) { console.error('[Khóa Xúc Xắc] lỗi kiểm toán:', e); }
});

try {
  if (tavern_events.MESSAGE_SENT) {
    eventOn(tavern_events.MESSAGE_SENT, () => {
      try { prepareDice(); } catch (e) { console.error('[Khóa Xúc Xắc] lỗi:', e); }
    });
  }
} catch {}

eventOn(tavern_events.GENERATION_STARTED, (type, _opts, dryRun) => {
  if (dryRun) return;
  lastGenIsQuiet = (type === 'quiet' || type === 'quiet_prompt' || !!(_opts && _opts.quiet_prompt));
  lastGenAt = Date.now();
  if (lastGenIsQuiet) return;
  if (type === 'impersonate') return;
  const shouldReroll = (type !== 'continue');
  if (shouldReroll) {
    promptSnap = { pool: '', diceLine: '', inPrompt: false, checked: false };
  }
  try { prepareDice({ forceRerollPool: shouldReroll }); } catch (e) { console.error('[Khóa Xúc Xắc] lỗi:', e); }
});

eventOn(tavern_events.CHAT_CHANGED, () => {
  promptSnap = { pool: '', diceLine: '', inPrompt: false, checked: false };
  try { prepareDice(); } catch (e) { console.error('[Khóa Xúc Xắc] lỗi:', e); }
});

try {
  const pool = prepareDice();
  console.info('[Khóa Xúc Xắc v4] đã hoạt động:', pool);
} catch (e) {
  console.error('[Khóa Xúc Xắc v4] lỗi khởi động:', e);
  toastr.error(String(e), '🎲 Khóa Xúc Xắc v4 lỗi khởi động');
}

// ═══════════════════════════════════════════════════════════════
// Giao diện tùy chỉnh Số Xúc Xắc (6–30) + Quay Kỳ Ngộ 4 Ô (Mở Rộng Lạc Ấn)
// ═══════════════════════════════════════════════════════════════
const DICE_CTL_OVERLAY_ID = 'lhlv-dice-ctl-overlay';
const DICE_CTL_STYLE_ID = 'lhlv-dice-ctl-style';
const DICE_CTL_HUB_ID = 'dice_event_ctl';

(function initDiceControlUi() {
  const h = getDiceHost();
  const W = h.win;
  const doc = h.doc;

  try {
    if (W && W.__LHLV_DICE_CTL__ && typeof W.__LHLV_DICE_CTL__.destroy === 'function') {
      W.__LHLV_DICE_CTL__.destroy();
    }
  } catch {}

  let overlayEl = null;
  let styleEl = null;
  let hubPollTimer = 0;
  let dead = false;

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function getExtraHub() {
    try { if (W && W.__LHLV_EXTRA_HUB__ && typeof W.__LHLV_EXTRA_HUB__.registerTool === 'function') return W.__LHLV_EXTRA_HUB__; } catch {}
    try { if (typeof __LHLV_EXTRA_HUB__ !== 'undefined' && __LHLV_EXTRA_HUB__ && typeof __LHLV_EXTRA_HUB__.registerTool === 'function') return __LHLV_EXTRA_HUB__; } catch {}
    return null;
  }

  function refreshHubBadge() {
    try {
      const hub = getExtraHub();
      if (hub && typeof hub.refreshGrid === 'function') hub.refreshGrid();
    } catch {}
  }

  function ensureStyles() {
    if (!doc || !doc.head) return;
    if (doc.getElementById(DICE_CTL_STYLE_ID)) return;
    styleEl = doc.createElement('style');
    styleEl.id = DICE_CTL_STYLE_ID;
    styleEl.textContent = `
      #${DICE_CTL_OVERLAY_ID} { position: fixed; inset: 0; z-index: 2147483050; background: rgba(6, 5, 10, 0.76); backdrop-filter: blur(4px); display: none; align-items: center; justify-content: center; padding: 14px; font-family: "Segoe UI", system-ui, sans-serif; color: #f6efe9; }
      #${DICE_CTL_OVERLAY_ID}.open { display: flex; }
      #${DICE_CTL_OVERLAY_ID} * { box-sizing: border-box; }
      .ldc-win { width: min(560px, 100%); max-height: 90vh; overflow: auto; border-radius: 14px; border: 1px solid rgba(230, 108, 122, 0.45); background: radial-gradient(ellipse at 50% 0%, rgba(222, 73, 86, 0.2), transparent 65%), linear-gradient(180deg, #1b0b10 0%, #0d0609 100%); box-shadow: 0 24px 60px rgba(0, 0, 0, 0.85); padding: 16px; display: flex; flex-direction: column; gap: 14px; }
      .ldc-hd { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding-bottom: 10px; border-bottom: 1px solid rgba(230, 108, 122, 0.28); }
      .ldc-title { font-size: 16px; font-weight: 800; color: #ffe8eb; margin: 0; }
      .ldc-close { border: 1px solid rgba(255,255,255,.18); background: rgba(255,255,255,.06); color: #f6efe9; border-radius: 8px; padding: 5px 10px; cursor: pointer; font-weight: 700; }
      .ldc-card { border: 1px solid rgba(230, 108, 122, 0.28); background: rgba(24, 11, 16, 0.86); border-radius: 10px; padding: 12px; display: flex; flex-direction: column; gap: 9px; }
      .ldc-sec-ttl { font-size: 12.5px; font-weight: 700; color: #efb0b8; text-transform: uppercase; letter-spacing: .04em; }
      .ldc-sub { font-size: 12px; color: #bfa4a8; line-height: 1.45; }
      .ldc-row { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
      .ldc-btn { border: 1px solid rgba(230, 108, 122, 0.38); background: rgba(39, 17, 23, 0.9); color: #faeff0; font-size: 12px; font-weight: 600; padding: 6px 11px; border-radius: 8px; cursor: pointer; }
      .ldc-btn:hover { border-color: #f46676; background: rgba(222, 73, 86, 0.22); }
      .ldc-btn[data-on="1"], .ldc-btn-primary { border-color: #f46676; background: linear-gradient(135deg, #c93446, #64131f); color: #ffe8eb; }
      .ldc-input { width: 84px; border: 1px solid rgba(230, 108, 122, 0.45); background: #0b0608; color: #ffe8eb; border-radius: 8px; padding: 6px 9px; font-size: 13px; }
      .ldc-seed-box { border: 1px dashed rgba(230, 108, 122, 0.4); background: rgba(10, 5, 8, 0.8); border-radius: 8px; padding: 10px; font-size: 12px; line-height: 1.55; color: #f4e6e8; display: flex; flex-direction: column; gap: 4px; }
    `;
    doc.head.appendChild(styleEl);
  }

  function renderModal() {
    if (!overlayEl || dead) return;
    const cfg = readDiceConfig();
    const uid = lastUserMessageId();
    const curSeed = resolveTurnEventSeed(uid, false, false);
    const presets = [6, 8, 12, 18, 24, 30];

    overlayEl.innerHTML = `
      <div class="ldc-win">
        <div class="ldc-hd">
          <h3 class="ldc-title">🎲 Xúc Xắc & Hạt Giống Kỳ Ngộ</h3>
          <button type="button" class="ldc-close" data-act="close">✕</button>
        </div>

        <div class="ldc-card">
          <div class="ldc-sec-ttl">1. Số lượng Xúc Xắc mỗi kho (P / N / E)</div>
          <div class="ldc-sub">Hiện tại: <b>${cfg.dicePerSide}d100</b> mỗi kho (mặc định 12, khung an toàn 6–30). Áp dụng từ lượt mới / reroll; khi mở nhiều rương kho P vẫn tự mở rộng đủ dùng. Lệnh nhanh: <code>/dice-count 18</code></div>
          <div class="ldc-row">
            ${presets.map(n => `<button type="button" class="ldc-btn" data-act="set-dice" data-val="${n}" data-on="${cfg.dicePerSide === n ? '1' : '0'}">${n} viên</button>`).join('')}
          </div>
          <div class="ldc-row">
            <span class="ldc-sub">Tùy chỉnh (6–30):</span>
            <input type="number" class="ldc-input" min="${MIN_DICE_PER_SIDE}" max="${MAX_DICE_PER_SIDE}" value="${cfg.dicePerSide}" data-role="dice-input"/>
            <button type="button" class="ldc-btn" data-act="apply-input">Lưu</button>
          </div>
        </div>

        <div class="ldc-card">
          <div class="ldc-sec-ttl">2. Hạt Giống Kỳ Ngộ 4 Ô (Chống lặp mô-típ)</div>
          <div class="ldc-sub">Quay ngẫu nhiên 4 mảnh (Tông điệu · Dẫn nhập · Đối tượng · Bước ngoặt) tách riêng Thế Giới Nhiệm Vụ & Trung Tâm Lạc Viên. Lệnh nhanh: <code>/event</code></div>
          <div class="ldc-row">
            <button type="button" class="ldc-btn" data-act="set-evmode" data-val="off" data-on="${cfg.eventMode === 'off' ? '1' : '0'}">Tắt</button>
            <button type="button" class="ldc-btn" data-act="set-evmode" data-val="manual" data-on="${cfg.eventMode === 'manual' ? '1' : '0'}">Thủ công (/event)</button>
            <button type="button" class="ldc-btn" data-act="set-evmode" data-val="auto_peace" data-on="${cfg.eventMode === 'auto_peace' ? '1' : '0'}">Tự động ngoài giao tranh</button>
          </div>
          <div class="ldc-row">
            <button type="button" class="ldc-btn ldc-btn-primary" data-act="roll-event">🎲 Quay Kỳ Ngộ Ngay</button>
            ${curSeed ? '<button type="button" class="ldc-btn" data-act="clear-event">✕ Gỡ khỏi lượt này</button>' : ''}
          </div>
          ${curSeed ? `
            <div class="ldc-seed-box">
              <div><b>Bối cảnh:</b> ${esc(curSeed.scopeLabel)} · ${esc(curSeed.worldName)}</div>
              <div><b>Ô 1 · Tông điệu:</b> ${esc(curSeed.tone)}</div>
              <div><b>Ô 2 · Dẫn nhập:</b> ${esc(curSeed.hook)}</div>
              <div><b>Ô 3 · Đối tượng:</b> ${esc(curSeed.actor)}</div>
              <div><b>Ô 4 · Bước ngoặt:</b> ${esc(curSeed.twist)}</div>
            </div>
          ` : '<div class="ldc-sub"><i>Lượt này chưa gắn Hạt Giống Kỳ Ngộ (0 tốn token thừa).</i></div>'}
        </div>
      </div>
    `;
  }

  function ensureModal() {
    if (!doc || !doc.body) return;
    ensureStyles();
    const old = doc.getElementById(DICE_CTL_OVERLAY_ID);
    if (old) old.remove();
    overlayEl = doc.createElement('div');
    overlayEl.id = DICE_CTL_OVERLAY_ID;
    overlayEl.addEventListener('click', (e) => {
      if (e.target === overlayEl) {
        overlayEl.classList.remove('open');
        return;
      }
      const btn = e.target.closest && e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.getAttribute('data-act');
      if (act === 'close') {
        overlayEl.classList.remove('open');
      } else if (act === 'set-dice') {
        const val = Number(btn.getAttribute('data-val'));
        const next = saveDiceConfig({ dicePerSide: val });
        if (typeof toastr !== 'undefined') toastr.success(`Đã đặt ${next.dicePerSide}d100 mỗi kho (áp dụng từ lượt mới / reroll)`, '🎲 Xúc Xắc');
        renderModal();
        refreshHubBadge();
      } else if (act === 'apply-input') {
        const inp = overlayEl.querySelector('[data-role="dice-input"]');
        const next = saveDiceConfig({ dicePerSide: inp ? inp.value : DEFAULT_DICE_PER_SIDE });
        if (typeof toastr !== 'undefined') toastr.success(`Đã đặt ${next.dicePerSide}d100 mỗi kho (áp dụng từ lượt mới / reroll)`, '🎲 Xúc Xắc');
        renderModal();
        refreshHubBadge();
      } else if (act === 'set-evmode') {
        const mode = btn.getAttribute('data-val');
        saveDiceConfig({ eventMode: mode });
        prepareDice();
        renderModal();
        refreshHubBadge();
      } else if (act === 'roll-event') {
        prepareDice({ forceRollEvent: true });
        if (typeof toastr !== 'undefined') toastr.info('Đã quay Hạt Giống Kỳ Ngộ 4 Ô cho lượt này!', '🎲 Kỳ Ngộ');
        renderModal();
        refreshHubBadge();
      } else if (act === 'clear-event') {
        prepareDice({ clearEvent: true });
        renderModal();
        refreshHubBadge();
      }
    });
    doc.body.appendChild(overlayEl);
  }

  function openModal() {
    if (!overlayEl && doc && doc.body) ensureModal();
    renderModal();
    if (overlayEl) overlayEl.classList.add('open');
  }

  function tryRegisterHub() {
    const hub = getExtraHub();
    if (!hub) return false;
    try {
      hub.registerTool({
        id: DICE_CTL_HUB_ID,
        icon: '🎲',
        title: 'Xúc Xắc & Kỳ Ngộ',
        desc: 'Tùy chỉnh số lượng d100 (6–30) & Quay Hạt Giống Kỳ Ngộ 4 Ô',
        order: 18.6,
        getBadge: () => {
          const cfg = readDiceConfig();
          const hasEv = !!resolveTurnEventSeed(lastUserMessageId(), false, false);
          return { text: cfg.dicePerSide + 'd100' + (hasEv ? ' · Kỳ ngộ' : ''), locked: false };
        },
        onOpen: openModal,
      });
      if (typeof hub.refreshGrid === 'function') hub.refreshGrid();
      return true;
    } catch {
      return false;
    }
  }

  function registerSlashCommands() {
    try {
      const ctx = getCtx();
      const parser = (W && W.SillyTavern && W.SillyTavern.getContext && W.SillyTavern.getContext().SlashCommandParser)
        || (ctx && ctx.SlashCommandParser)
        || (typeof SlashCommandParser !== 'undefined' ? SlashCommandParser : null);
      if (!parser || typeof parser.addCommandObject !== 'function') return;

      const safeAdd = (cmdDef) => {
        try {
          if (parser.commands && parser.commands[cmdDef.name]) return;
          parser.addCommandObject(cmdDef);
        } catch {}
      };

      safeAdd({
        name: 'event',
        aliases: ['kyngo'],
        callback: () => {
          prepareDice({ forceRollEvent: true });
          const seed = resolveTurnEventSeed(lastUserMessageId(), false, false);
          renderModal();
          refreshHubBadge();
          if (typeof toastr !== 'undefined') toastr.info('Đã quay Hạt Giống Kỳ Ngộ 4 Ô mới!', '🎲 Kỳ Ngộ LHNV');
          return formatEventSeedBlock(seed);
        },
        helpString: 'Quay ngẫu nhiên Hạt Giống Kỳ Ngộ 4 Ô cho Luân Hồi Lạc Viên (chỉ dùng cho lượt hiện tại)',
      });

      safeAdd({
        name: 'dice-count',
        aliases: ['dicecount'],
        callback: (_args, value) => {
          const rawVal = String(value || '').trim();
          if (!rawVal) {
            const cur = getDicePerSide();
            return `Số xúc xắc hiện tại: ${cur}d100 mỗi kho (hợp lệ: ${MIN_DICE_PER_SIDE}–${MAX_DICE_PER_SIDE}). Dùng: /dice-count 18`;
          }
          const next = saveDiceConfig({ dicePerSide: Number(rawVal) });
          renderModal();
          refreshHubBadge();
          if (typeof toastr !== 'undefined') toastr.success(`Đã đặt ${next.dicePerSide}d100 mỗi kho (áp dụng từ lượt mới / reroll)`, '🎲 Xúc Xắc');
          return `Đã đặt ${next.dicePerSide}d100 mỗi kho (áp dụng từ lượt mới / reroll).`;
        },
        helpString: 'Xem hoặc đổi số lượng xúc xắc d100 mỗi kho (6–30). VD: /dice-count 18',
      });
    } catch {}
  }

  ensureModal();
  registerSlashCommands();
  if (!tryRegisterHub() && W && typeof W.setInterval === 'function') {
    let tries = 0;
    hubPollTimer = W.setInterval(() => {
      tries++;
      if (dead || tryRegisterHub() || tries >= 25) {
        W.clearInterval(hubPollTimer);
        hubPollTimer = 0;
      }
    }, 800);
  }

  const ctlApi = {
    open: openModal,
    close: () => { if (overlayEl) overlayEl.classList.remove('open'); },
    destroy: () => {
      dead = true;
      if (hubPollTimer && W) W.clearInterval(hubPollTimer);
      try {
        const hub = getExtraHub();
        if (hub && typeof hub.unregisterTool === 'function') hub.unregisterTool(DICE_CTL_HUB_ID);
      } catch {}
      if (overlayEl && overlayEl.parentNode) overlayEl.parentNode.removeChild(overlayEl);
      if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
      overlayEl = null;
      styleEl = null;
    },
    _test: {
      readDiceConfig,
      saveDiceConfig,
      getDicePerSide,
      rollPool,
      computeRequiredPDice,
      isInActiveCombat,
      detectEventScope,
      rollLhnvEventSeed,
      formatEventSeedBlock,
      prepareDice,
      auditReply,
    },
  };
  try { if (W) W.__LHLV_DICE_CTL__ = ctlApi; } catch {}
  try { if (typeof window !== 'undefined') window.__LHLV_DICE_CTL__ = ctlApi; } catch {}
  try { globalThis.__LHLV_DICE_CTL__ = ctlApi; } catch {}
})();

// LHNV-REMOTE-END
