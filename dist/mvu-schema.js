// LHNV-REMOTE mvu-schema.js 7.11.53
// mvu-schema.js — Luân Hồi Lạc Viên · MVU Schema chuẩn hóa (v2.1 — Hardened Zod v4)

let registerMvuSchema;
try {
  ({ registerMvuSchema } = await import('https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js'));
} catch (error) {
  ({ registerMvuSchema } = await import('https://cdn.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js'));
}

// ============================================================
// Utility / Coercion Helpers (Chống crash khi AI xuất sai kiểu/alias/mảng)
// ============================================================
const isPlainObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const isEmptyPlaceholder = s => {
  const t = String(s ?? '').trim();
  return !t || /^(?:không|không có|trống|none|n\/a|null|undefined|-+|\{\}|\[\])$/i.test(t);
};
const parseNumLike = v => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : undefined;
  if (typeof v === 'string') {
    const s = v.trim();
    if (!s) return undefined;
    // Strip trailing % or thousands commas like "4,200"
    const cleaned = s.replace(/(\d),(?=\d{3}(?:\D|$))/g, '$1').replace(/%$/, '').trim();
    if (/^[+-]?\d+(?:\.\d+)?$/.test(cleaned)) return Number(cleaned);
    const m = cleaned.match(/[+-]?\d+(?:\.\d+)?/);
    if (m) return Number(m[0]);
  }
  return undefined;
};
const roundVal = v => {
  const n = Math.sign(v) * Math.round(Math.abs(v));
  return Object.is(n, -0) ? 0 : n;
};
const intNum = fb => z.preprocess(
  v => (v === null || v === undefined || v === '' ? undefined : parseNumLike(v)),
  z.coerce.number().prefault(fb).transform(roundVal).catch(fb),
);
const numRange = (fb, min, max) => intNum(fb).transform(v => Math.min(Math.max(v, min), max));
const shortStr = (max, fb = '') => z.preprocess(
  v => {
    if (v === null || v === undefined) return undefined;
    if (typeof v === 'string') return v;
    if (typeof v === 'number' || typeof v === 'boolean') return String(v);
    return undefined;
  },
  z.string().trim().transform(v => v.slice(0, max)).prefault(fb).catch(fb),
);
const boolFlag = (fb = false) => z.preprocess(
  v => {
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return v !== 0;
    if (typeof v === 'string') {
      const s = v.trim().toLowerCase();
      if (/^(true|1|có|co|yes|đúng|dung|bật|bat|đang đeo)$/.test(s)) return true;
      if (/^(false|0|không|khong|no|sai|tắt|tat|chưa)$/.test(s)) return false;
    }
    return undefined;
  },
  z.boolean().prefault(fb).catch(fb),
);
const strList = (maxItems, maxLen) => z.preprocess(
  v => {
    if (v === null || v === undefined || v === '') return [];
    if (typeof v === 'string') {
      if (isEmptyPlaceholder(v)) return [];
      return v.split(/\s*[;\n]+\s*/).map(x => x.trim()).filter(Boolean);
    }
    if (!Array.isArray(v)) {
      if (isPlainObj(v)) {
        return Object.entries(v).map(([k, val]) => {
          const vs = val == null ? '' : String(val).trim();
          return vs ? `${k}: ${vs}` : k;
        });
      }
      return [];
    }
    return v.map(item => {
      if (typeof item === 'string') return item;
      if (typeof item === 'number') return String(item);
      if (isPlainObj(item)) {
        const nm = String(item['Danh xưng'] || item['Danh Xưng'] || item['Tên'] || item.name || '').trim();
        const eff = String(item['Hiệu ứng'] || item['Hiệu Ứng'] || item['Chỉ số'] || item['Chỉ Số'] || item['Mô tả'] || item['Mô Tả'] || '').trim();
        if (nm && eff) return `${nm} (${eff})`;
        if (nm) return nm;
        if (eff) return eff;
      }
      return '';
    });
  },
  z.array(shortStr(maxLen))
    .transform(a => _.uniq(a.filter(Boolean)).slice(-maxItems))
    .prefault([])
    .catch([]),
);
const safeObj = schema => z.preprocess(v => (isPlainObj(v) ? v : {}), schema);
const optInt = z.preprocess(
  v => {
    if (v === null || v === undefined || v === '') return null;
    const n = parseNumLike(v);
    return n === undefined ? null : n;
  },
  z.number().transform(roundVal).nullable().catch(null),
);
const pairedStat = fb => z.preprocess(
  v => {
    if (typeof v === 'number' && Number.isFinite(v)) return { 'Hiện tại': v, 'Tối đa': v };
    if (typeof v === 'string') {
      const cleaned = v.replace(/(\d)[,.](?=\d{3}(?:\D|$))/g, '$1');
      const m = cleaned.match(/([+-]?\d+)\s*\/\s*([+-]?\d+)/);
      if (m) return { 'Hiện tại': Number(m[1]), 'Tối đa': Number(m[2]) };
    }
    if (!isPlainObj(v)) return {};
    const out = { ...v };
    if (out['Hiện tại'] === undefined) out['Hiện tại'] = v['Hiện Tại'] ?? v.cur ?? v.current;
    if (out['Tối đa'] === undefined) out['Tối đa'] = v['Tối Đa'] ?? v.max;
    return out;
  },
  z.object({
    'Hiện tại': intNum(fb),
    'Tối đa': intNum(fb),
  }).prefault({}).transform(v => {
    const max = Math.max(v['Tối đa'], 0);
    const cur = Math.max(v['Hiện tại'], 0);
    return { 'Hiện tại': max > 0 ? Math.min(cur, max) : cur, 'Tối đa': max };
  }),
);
const filterValidItems = data => _.pickBy(data, v => v && v['Số lượng'] > 0);
const decRange = (fb, min, max) => z.preprocess(
  v => (v === null || v === undefined || v === '' ? undefined : parseNumLike(v)),
  z.coerce.number().prefault(fb)
    .transform(v => _.clamp(Math.round(v * 10) / 10, min, max))
    .catch(fb),
);

const normFold = s => String(s ?? '').trim().replace(/\s+/g, ' ').toLowerCase();

const safeEnum = (values, fallback, aliasMap = null, extraResolver = null) => {
  const byLower = new Map(values.map(v => [normFold(v), v]));
  return z.preprocess(
    v => {
      if (typeof v !== 'string') return undefined;
      const raw = v.trim();
      if (!raw) return undefined;
      if (values.includes(raw)) return raw;
      const low = normFold(raw);
      if (byLower.has(low)) return byLower.get(low);
      if (aliasMap && Object.prototype.hasOwnProperty.call(aliasMap, low)) return aliasMap[low];
      const noCap = low.replace(/^(?:cấp|hạng|bậc|phẩm(?:\s*(?:chất|cấp))?)\s+/i, '').trim();
      if (byLower.has(noCap)) return byLower.get(noCap);
      if (aliasMap && Object.prototype.hasOwnProperty.call(aliasMap, noCap)) return aliasMap[noCap];
      if (extraResolver) {
        const res = extraResolver(raw, low);
        if (res && values.includes(res)) return res;
      }
      return undefined;
    },
    z.enum(values).prefault(fallback).catch(fallback),
  );
};

// Chuyển đổi an toàn Array/null → Record<string, Object> cho các nhánh map động
const objRecord = (valSchema, fallbackPrefix = 'Mục', nameKeys = ['Danh xưng', 'Danh Xưng', 'Tên', 'Họ tên', 'Họ Tên', 'name', 'title']) => z.preprocess(
  v => {
    if (v === null || v === undefined || v === '') return {};
    if (Array.isArray(v)) {
      const out = {};
      v.forEach((item, idx) => {
        if (item === null || item === undefined || item === '') return;
        let obj = item;
        if (typeof item === 'string') {
          const t = item.trim();
          if (isEmptyPlaceholder(t)) return;
          const sm = t.match(/^([^:\n—–]{1,60}?)\s*(?::|：|—|–)\s+(.+)$/);
          obj = sm
            ? { 'Danh xưng': sm[1].trim(), 'Mô tả': sm[2].trim() }
            : { 'Danh xưng': t };
        }
        if (!isPlainObj(obj)) return;
        let key = '';
        for (const nk of nameKeys) {
          if (typeof obj[nk] === 'string' && obj[nk].trim()) { key = obj[nk].trim(); break; }
        }
        if (!key) key = `${fallbackPrefix} ${idx + 1}`;
        let uniqKey = key;
        let n = 2;
        while (Object.prototype.hasOwnProperty.call(out, uniqKey)) uniqKey = `${key} (${n++})`;
        out[uniqKey] = obj['Danh xưng'] ? obj : { ...obj, 'Danh xưng': key };
      });
      return out;
    }
    if (isPlainObj(v)) {
      const out = {};
      for (const [k, item] of Object.entries(v)) {
        if (item === null || item === undefined || item === '') continue;
        if (typeof item === 'string') {
          const t = item.trim();
          if (isEmptyPlaceholder(t)) continue;
          out[k] = { 'Danh xưng': k, 'Mô tả': t };
        } else if (isPlainObj(item)) {
          const hasName = nameKeys.some(nk => typeof item[nk] === 'string' && item[nk].trim());
          if (hasName) {
            out[k] = item;
          } else {
            const cleanK = fallbackPrefix === 'Nhân vật' ? (k.replace(/^\[BOSS\]\s*/i, '').trim() || k) : k;
            out[k] = { ...item, 'Danh xưng': cleanK };
          }
        }
      }
      return out;
    }
    return {};
  },
  z.record(z.string(), valSchema).prefault({}),
);

// Chuyển đổi an toàn String/Array/null → Record<string, string> (Hiệu ứng, Đặc tính nghề, Hiệu quả, Biến dị...)
const strRecord = (maxLen, fallbackKey = 'Hiệu ứng') => z.preprocess(
  v => {
    if (v === null || v === undefined || v === '') return {};
    if (typeof v === 'string') {
      const t = v.trim();
      if (isEmptyPlaceholder(t)) return {};
      const parts = t.split(/\s*[;\n]+\s*/).map(x => x.trim()).filter(x => !isEmptyPlaceholder(x));
      const out = {};
      parts.forEach((p, idx) => {
        const sm = p.match(/^([^:\n—–]{1,48}?)\s*(?::|：|—|–)\s+(.+)$/);
        if (sm && !/^\d+$/.test(sm[1].trim())) out[sm[1].trim()] = sm[2].trim();
        else out[parts.length === 1 ? fallbackKey : `${fallbackKey} ${idx + 1}`] = p;
      });
      return out;
    }
    if (Array.isArray(v)) {
      const out = {};
      v.forEach((item, idx) => {
        if (item === null || item === undefined || item === '') return;
        if (typeof item === 'string') {
          const t = item.trim();
          if (isEmptyPlaceholder(t)) return;
          const sm = t.match(/^([^:\n—–]{1,48}?)\s*(?::|：|—|–)\s+(.+)$/);
          if (sm && !/^\d+$/.test(sm[1].trim())) out[sm[1].trim()] = sm[2].trim();
          else out[`${fallbackKey} ${idx + 1}`] = t;
        } else if (isPlainObj(item)) {
          const title = String(item['Danh xưng'] || item['Danh Xưng'] || item['Tên'] || item['Loại'] || '').trim();
          const body = String(item['Mô tả'] || item['Mô Tả'] || item['Hiệu ứng'] || item['Hiệu quả'] || item['Nội dung'] || item['Giá trị'] || '').trim();
          if (title && body) out[title] = body;
          else {
            const ks = Object.keys(item);
            if (ks.length === 1) out[ks[0]] = String(item[ks[0]] ?? '').trim();
            else if (title || body) out[title || `${fallbackKey} ${idx + 1}`] = body || title;
          }
        }
      });
      return out;
    }
    if (isPlainObj(v)) {
      const out = {};
      const fmtObjVal = obj => {
        const pref = ['Vai trò', 'Chức vụ', 'Thân phận', 'Vị giai', 'Cấp độ', 'Cường độ sinh học', 'Quan hệ', 'Mô tả', 'Ghi chú', 'Hiệu ứng', 'Hiệu quả'];
        const prefSet = new Set(pref);
        const parts = [];
        for (const pk of pref) {
          const pv = obj[pk];
          if (pv !== null && pv !== undefined && String(pv).trim() && !isPlainObj(pv)) parts.push(String(pv).trim());
        }
        const extra = Object.entries(obj).map(([ok, ov]) => {
          if (prefSet.has(ok) && ov !== null && ov !== undefined && !isPlainObj(ov) && String(ov).trim()) return '';
          const os = (ov === null || ov === undefined) ? '' : (isPlainObj(ov) ? JSON.stringify(ov) : String(ov).trim());
          return os && !/^\[object\s+object\]$/i.test(os) ? `${ok}: ${os}` : '';
        }).filter(Boolean);
        const merged = [...parts, ...extra];
        return merged.length ? merged.join(' · ') : '';
      };
      for (const [k, val] of Object.entries(v)) {
        if (val === null || val === undefined) continue;
        let s;
        if (isPlainObj(val)) s = fmtObjVal(val) || JSON.stringify(val);
        else if (Array.isArray(val)) s = val.map(x => (isPlainObj(x) ? fmtObjVal(x) : String(x ?? '').trim())).filter(Boolean).join('; ');
        else s = String(val).trim();
        if (/^\[object\s+object\]$/i.test(s)) s = 'Chưa rõ';
        if (s) out[k] = s;
      }
      return out;
    }
    return {};
  },
  z.record(z.string(), shortStr(maxLen)).prefault({}),
);

const pickKeyMap = (obj, pairs) => {
  const out = { ...obj };
  for (const [target, aliases] of pairs) {
    if (out[target] !== undefined && out[target] !== null && out[target] !== '') continue;
    for (const a of aliases) {
      if (out[a] !== undefined && out[a] !== null && out[a] !== '') {
        out[target] = out[a];
        break;
      }
    }
  }
  return out;
};

// ============================================================
// Enums (Thuần nghĩa, không chú thích ngoặc đơn)
// ============================================================
const RARITY_14 = [
  'Bạch Sắc', 'Lục Sắc', 'Lam Sắc', 'Tử Sắc', 'Ám Tử',
  'Đạm Kim', 'Kim Sắc', 'Ám Kim', 'Truyền Thuyết', 'Sử Thi',
  'Thánh Linh', 'Bất Hủ', 'Khởi Nguyên', 'Vĩnh Hằng',
];
const RARITY_ALIAS = {
  'màu trắng': 'Bạch Sắc', 'trắng': 'Bạch Sắc', 'bạch': 'Bạch Sắc', 'white': 'Bạch Sắc',
  'màu xanh lá': 'Lục Sắc', 'xanh lá': 'Lục Sắc', 'lục': 'Lục Sắc', 'green': 'Lục Sắc',
  'màu xanh lam': 'Lam Sắc', 'xanh lam': 'Lam Sắc', 'xanh dương': 'Lam Sắc', 'lam': 'Lam Sắc', 'blue': 'Lam Sắc',
  'màu tím': 'Tử Sắc', 'tím': 'Tử Sắc', 'tử': 'Tử Sắc', 'purple': 'Tử Sắc',
  'màu tím đậm': 'Ám Tử', 'tím đậm': 'Ám Tử', 'tím sẫm': 'Ám Tử',
  'màu vàng nhạt': 'Đạm Kim', 'vàng nhạt': 'Đạm Kim', 'kim nhạt': 'Đạm Kim',
  'màu vàng': 'Kim Sắc', 'vàng': 'Kim Sắc', 'kim': 'Kim Sắc', 'gold': 'Kim Sắc',
  'màu vàng đậm': 'Ám Kim', 'vàng đậm': 'Ám Kim', 'vàng sẫm': 'Ám Kim',
  'legendary': 'Truyền Thuyết', 'epic': 'Sử Thi', 'mythic': 'Thánh Linh', 'immortal': 'Bất Hủ',
  'tử sắc/hoàng kim': 'Tử Sắc', 'kim sắc/tím': 'Kim Sắc', 'hoàng kim/tử sắc': 'Tử Sắc',
};
const GRADE_12 = ['F', 'E', 'D', 'C', 'B', 'A', 'S', 'SS', 'SSS', 'SR', 'UR', 'EX'];
const GRADE_ALIAS = { 'aa': 'A', 'aaa': 'S' };
const resolveGrade = (_raw, low) => {
  const s = low.replace(/^(?:cấp|hạng|bậc|phẩm(?:\s*(?:cấp|chất))?)\s+/i, '').replace(/[+\-−]+$/g, '').trim().toUpperCase();
  if (s === 'AA') return 'A';
  if (s === 'AAA') return 'S';
  return GRADE_12.includes(s) ? s : undefined;
};
const VI_GIAI_13 = [
  'Nhất giai', 'Nhị giai', 'Tam giai', 'Tứ giai', 'Ngũ giai',
  'Lục giai', 'Thất giai', 'Bát giai', 'Cửu giai',
  'Tuyệt cường', 'Chí cường', 'Đỉnh phong chí cường', 'Vô thượng chi cảnh',
];
const BIO_TIER_14 = [
  'T0 Tạp ngư', 'T1 Binh tốt', 'T2 Tinh nhuệ', 'T3 Dũng sĩ',
  'T4 Anh hùng', 'T5 Lãnh chúa', 'T6 Vương giả', 'T7 Bán thần',
  'T8 Chân thần', 'T9 Nguyên sơ', 'T10 Chúa tể', 'T11 Sáng thế',
  'T12 Khái niệm', 'T13 Siêu thoát',
];
const resolveBioTier = (_raw, low) => {
  const norm = low.replace(/[_·\-]+/g, ' ').replace(/\s+/g, ' ').trim();
  const exact = BIO_TIER_14.find(b => b.toLowerCase() === norm);
  if (exact) return exact;
  const tm = norm.match(/^t(\d{1,2})\b/);
  if (tm) {
    const n = Number(tm[1]);
    if (n >= 0 && n < BIO_TIER_14.length) return BIO_TIER_14[n];
  }
  return undefined;
};
const STAT_NAMES = ['Sức mạnh', 'Mẫn tiệp', 'Thể chất', 'Trí tuệ', 'May mắn', 'Mị lực'];
const STAT_OR_NONE = ['Không', ...STAT_NAMES];
const JOB_STAGES = ['Cơ sở', 'Nhất Chuyển', 'Nhị Chuyển', 'Tam Chuyển', 'Tứ Chuyển'];
const JOB_STAGE_ALIAS = {
  'chuyển nghề lần không': 'Cơ sở', 'chuyển nghề lần không (cơ sở)': 'Cơ sở', '0 chuyển': 'Cơ sở', 'sơ cấp': 'Cơ sở',
  'chuyển nghề lần một': 'Nhất Chuyển', 'chuyển 1': 'Nhất Chuyển', '1 chuyển': 'Nhất Chuyển',
  'chuyển nghề lần hai': 'Nhị Chuyển', 'chuyển 2': 'Nhị Chuyển', '2 chuyển': 'Nhị Chuyển',
  'chuyển nghề lần ba': 'Tam Chuyển', 'chuyển 3': 'Tam Chuyển', '3 chuyển': 'Tam Chuyển',
  'chuyển nghề lần bốn': 'Tứ Chuyển', 'chuyển 4': 'Tứ Chuyển', '4 chuyển': 'Tứ Chuyển',
};
const resolveJobStage = (_raw, low) => {
  if (/tứ\s*chuyển|lần\s*(?:bốn|4)|\b4\s*chuyển/.test(low)) return 'Tứ Chuyển';
  if (/tam\s*chuyển|lần\s*(?:ba|3)|\b3\s*chuyển/.test(low)) return 'Tam Chuyển';
  if (/nhị\s*chuyển|lần\s*(?:hai|2)|\b2\s*chuyển/.test(low)) return 'Nhị Chuyển';
  if (/nhất\s*chuyển|lần\s*(?:một|1)|\b1\s*chuyển/.test(low)) return 'Nhất Chuyển';
  if (/cơ\s*sở|lần\s*(?:không|0)|\b0\s*chuyển/.test(low)) return 'Cơ sở';
  return undefined;
};
const resolveCondition = (_raw, low) => {
  if (/tử\s*vong|đã\s*chết|\bchết\b|bị\s*tiêu\s*diệt/.test(low)) return 'Tử vong';
  if (/hôn\s*mê|bất\s*tỉnh|ngất/.test(low)) return 'Hôn mê';
  if (/trúng\s*độc|nhiễm\s*độc/.test(low)) return 'Trúng độc';
  if (/phase\s*3|tử\s*chiến|tuyệt\s*cảnh|trọng\s*thương|nguy\s*kịch|hấp\s*hối/.test(low)) return 'Trọng thương';
  if (/phase\s*2|cuồng\s*bạo|bị\s*thương|thương\s*nhẹ/.test(low)) return 'Bị thương';
  if (/khỏe\s*mạnh|bình\s*thường|ổn\s*định|phase\s*1/.test(low)) return 'Khỏe mạnh';
  return undefined;
};
const OFFICIAL_RELATIONS = [
  'Tử địch', 'Kẻ thù', 'Kẻ phản bội', 'Đối thủ',
  'Xa lạ', 'Quen biết', 'Khách hàng', 'Đối tác', 'Đồng minh',
  'Cấp trên', 'Thuộc hạ', 'Chủ nhân', 'Nô lệ', 'Sư phụ', 'Đồ đệ',
  'Đồng đội', 'Bạn bè', 'Tri kỷ', 'Người thân',
  'Người yêu', 'Tình nhân', 'Vị hôn thê', 'Vị hôn phu', 'Vợ', 'Chồng', 'Bạn đời',
];
const CHEST_TYPES = [
  'Rương phổ thông', 'Rương tinh anh', 'Rương thủ lĩnh',
  'Rương thế giới', 'Rương hư không', 'Thẻ đỏ tươi', 'Rương đẫm máu',
];
const CHEST_ALIAS = {
  'rương thường': 'Rương phổ thông', 'phổ thông': 'Rương phổ thông', 'rương báu phổ thông': 'Rương phổ thông',
  'tinh anh': 'Rương tinh anh', 'rương báu tinh anh': 'Rương tinh anh',
  'rương boss': 'Rương thủ lĩnh', 'thủ lĩnh': 'Rương thủ lĩnh', 'rương báu thủ lĩnh': 'Rương thủ lĩnh',
  'rương báu cấp thế giới': 'Rương thế giới', 'rương báu thế giới': 'Rương thế giới', 'thế giới': 'Rương thế giới',
  'rương báu hư không': 'Rương hư không', 'hư không': 'Rương hư không',
  'rương đỏ': 'Rương đẫm máu', 'rương máu': 'Rương đẫm máu', 'đẫm máu': 'Rương đẫm máu', 'rương báu đẫm máu': 'Rương đẫm máu',
  'thẻ đỏ': 'Thẻ đỏ tươi', 'thẻ đỏ tươi': 'Thẻ đỏ tươi',
};
const resolveChestType = (_raw, low) => {
  if (low.includes('thẻ đỏ') || low.includes('scarlet')) return 'Thẻ đỏ tươi';
  if (low.includes('đẫm máu') || low.includes('rương máu') || low.includes('rương đỏ')) return 'Rương đẫm máu';
  if (low.includes('hư không')) return 'Rương hư không';
  if (low.includes('thế giới')) return 'Rương thế giới';
  if (low.includes('thủ lĩnh') || low.includes('boss')) return 'Rương thủ lĩnh';
  if (low.includes('tinh anh')) return 'Rương tinh anh';
  return undefined;
};
const EQUIP_SLOT_NAMES = [
  'Vũ khí chính', 'Vũ khí phụ', 'Phần đầu', 'Áo trên', 'Quần',
  'Phần tay', 'Vai', 'Giày', 'Nhẫn 1', 'Nhẫn 2', 'Dây chuyền', 'Thắt lưng', 'Trang sức thêm',
];
const EQUIP_SLOT_ALIAS = {
  'tay chính': 'Vũ khí chính', 'vũ khí': 'Vũ khí chính', 'vũ khí 1': 'Vũ khí chính', 'main hand': 'Vũ khí chính',
  'tay phụ': 'Vũ khí phụ', 'vũ khí 2': 'Vũ khí phụ', 'khiên': 'Vũ khí phụ', 'off hand': 'Vũ khí phụ',
  'đầu': 'Phần đầu', 'mũ': 'Phần đầu', 'nón': 'Phần đầu',
  'áo': 'Áo trên', 'thân trên': 'Áo trên', 'ngực': 'Áo trên', 'giáp': 'Áo trên', 'áo giáp': 'Áo trên',
  'thượng trang': 'Áo trên', 'áo trên (thượng trang)': 'Áo trên',
  'thân dưới': 'Quần', 'chân váy': 'Quần', 'trang phục dưới': 'Quần', 'hạ trang': 'Quần',
  'tay': 'Phần tay', 'găng tay': 'Phần tay', 'cổ tay': 'Phần tay',
  'hộ kiên': 'Vai', 'giáp vai': 'Vai',
  'chân': 'Giày', 'bàn chân': 'Giày', 'ủng': 'Giày',
  'nhẫn': 'Nhẫn 1', 'nhẫn l': 'Nhẫn 1', 'nhẫn trái': 'Nhẫn 1', 'nhẫn 1': 'Nhẫn 1',
  'nhẫn r': 'Nhẫn 2', 'nhẫn phải': 'Nhẫn 2', 'nhẫn 2': 'Nhẫn 2',
  'vòng cổ': 'Dây chuyền', 'cổ': 'Dây chuyền',
  'đai': 'Thắt lưng', 'đai lưng': 'Thắt lưng', 'eo': 'Thắt lưng',
  'trang sức': 'Trang sức thêm', 'phụ kiện': 'Trang sức thêm', 'bùa': 'Trang sức thêm',
};
const GUILD_RANKS = ['Chưa lập', 'F', 'E', 'D', 'C', 'B', 'A', 'S', 'SS', 'SSS', 'SR', 'UR'];
const PEXP_TABLE = [0, 50, 80, 120, 170, 230, 300, 380, 470, 570];
const GUILD_SPEC = {
  'Chưa lập': { exp: 0, maxMem: 0, maxDeploy: 0 },
  F: { exp: 100, maxMem: 5, maxDeploy: 3 },
  E: { exp: 300, maxMem: 8, maxDeploy: 3 },
  D: { exp: 800, maxMem: 12, maxDeploy: 3 },
  C: { exp: 2000, maxMem: 18, maxDeploy: 3 },
  B: { exp: 5000, maxMem: 25, maxDeploy: 4 },
  A: { exp: 12000, maxMem: 35, maxDeploy: 4 },
  S: { exp: 30000, maxMem: 50, maxDeploy: 5 },
  SS: { exp: 80000, maxMem: 60, maxDeploy: 5 },
  SSS: { exp: 200000, maxMem: 80, maxDeploy: 5 },
  SR: { exp: 500000, maxMem: 100, maxDeploy: 6 },
  UR: { exp: 0, maxMem: 150, maxDeploy: 6 },
};
const MINOR_RE = /chưa thành niên|trẻ em|trẻ con|đứa trẻ|bé gái|thiếu nhi|tiểu học|trung học cơ sở|học sinh cấp 2|nhi đồng|trẻ nhỏ|ấu nhi|mẫu giáo|mầm non|học sinh cấp 1|\b0\s*tuổi|\b1[0-5]\s*tuổi|\b[1-9]\s*tuổi/i;

const fameRankByScore = score => {
  if (score <= 10) return 'Tử địch';
  if (score <= 20) return 'Địch đối';
  if (score <= 40) return 'Lạnh nhạt';
  if (score <= 60) return 'Trung lập';
  if (score <= 80) return 'Thân thiện';
  if (score <= 90) return 'Kính ngưỡng';
  return 'Sùng bái';
};

// Tự tính Thuộc tính phái sinh theo công thức chuẩn khi AI bỏ trống / toàn bộ = 0
const computeDerivedFallback = (lucVi, realLucVi, mainProf, secProfs, bloodlines, equip, buffs = null) => {
  const eff = {};
  for (const k of STAT_NAMES) {
    const r = Number(realLucVi?.[k]) || 0;
    const b = Number(lucVi?.[k]) || 0;
    eff[k] = r > 0 ? r : b;
  }
  const addBonus = (bObj, mult) => {
    if (!isPlainObj(bObj)) return;
    const st = bObj['Thuộc tính'];
    const val = Number(bObj['Giá trị']) || 0;
    if (st && st !== 'Không' && Object.prototype.hasOwnProperty.call(eff, st) && val) {
      eff[st] += mult === 1 ? val : Math.floor(val * mult);
    }
  };
  if (isPlainObj(mainProf) && mainProf['Danh xưng'] && mainProf['Danh xưng'] !== 'Không') {
    addBonus(mainProf['Cộng thuộc tính chính'], 1);
    addBonus(mainProf['Cộng thuộc tính phụ'], 1);
  }
  if (isPlainObj(secProfs)) {
    for (const sp of Object.values(secProfs)) {
      if (!isPlainObj(sp) || !sp['Danh xưng'] || sp['Danh xưng'] === 'Không') continue;
      addBonus(sp['Cộng thuộc tính chính'], 0.5);
      addBonus(sp['Cộng thuộc tính phụ'], 0.5);
    }
  }
  if (isPlainObj(bloodlines)) {
    for (const bl of Object.values(bloodlines)) {
      if (!isPlainObj(bl) || !isPlainObj(bl['Cộng thuộc tính'])) continue;
      for (const k of STAT_NAMES) {
        const bv = Number(bl['Cộng thuộc tính'][k]) || 0;
        if (bv) eff[k] += bv;
      }
    }
  }
  const eq = isPlainObj(equip) ? equip : {};
  const isNamedWep = w => {
    const nm = String((isPlainObj(w) && (w['Danh xưng'] || w['Danh Xưng'])) || '').trim();
    return !!nm && !/^(không|trống|none|chưa trang bị|-)$/i.test(nm);
  };
  const durabilityFactor = item => {
    const raw = String((isPlainObj(item) && (item['Độ bền'] || item['Độ Bền'])) || '').trim();
    if (!raw || /bất\s*hoại|vĩnh\s*cửu/i.test(raw)) return 1;
    const m = raw.match(/(\d+)\s*\/\s*(\d+)/);
    if (!m) return 1;
    const cur = Number(m[1]);
    const mx = Number(m[2]);
    if (!mx || mx <= 0) return 1;
    if (cur <= 0) return 0;
    if ((cur / mx) <= 0.2) return 0.7;
    return 1;
  };
  const parseNumVal = raw => {
    if (typeof raw === 'number') return Number.isFinite(raw) ? raw : 0;
    if (raw == null) return 0;
    const m = String(raw).trim().match(/^[+]?\s*(-?\d+(?:\.\d+)?)/);
    return m ? Number(m[1]) : 0;
  };
  const mainWep = isPlainObj(eq['Vũ khí chính']) ? eq['Vũ khí chính'] : {};
  const offWep = isPlainObj(eq['Vũ khí phụ']) ? eq['Vũ khí phụ'] : {};
  const mainRawAtk = parseNumVal(mainWep['Sức tấn công'] ?? mainWep['Sức Tấn Công'] ?? mainWep['Công kích'] ?? mainWep['Sát thương'] ?? 0);
  const offRawAtk = parseNumVal(offWep['Sức tấn công'] ?? offWep['Sức Tấn Công'] ?? offWep['Công kích'] ?? offWep['Sát thương'] ?? 0);
  const hasMainWep = isNamedWep(mainWep) || mainRawAtk > 0;
  const activeSlot = hasMainWep ? 'Vũ khí chính' : 'Vũ khí phụ';
  const inactiveSlot = hasMainWep ? 'Vũ khí phụ' : 'Vũ khí chính';
  const activeWep = hasMainWep ? mainWep : offWep;
  const activeWepAtk = Math.round((hasMainWep ? mainRawAtk : offRawAtk) * durabilityFactor(activeWep));
  const wepHint = `${activeWep['Loại hình'] || ''} ${activeWep['Danh xưng'] || ''}`.toLowerCase();
  const isDualWep = /(song\s*công|ma\s*kiếm|vật\s*phép)/.test(wepHint);
  const isPureMagWep = !isDualWep && /(pháp\s*trượng|gậy\s*phép|ma\s*trượng|trượng\s*phép|đũa\s*phép|quyền\s*trượng|ma\s*đạo\s*thư|thuần\s*phép|vũ\s*khí\s*phép|pháp\s*khí)/.test(wepHint);
  const physWepAtk = isPureMagWep ? 0 : activeWepAtk;
  const magWepAtk = (isPureMagWep || isDualWep) ? activeWepAtk : 0;
  let nonWepAtk = 0;
  let totalDef = 0;
  let bonusMagAtk = 0;
  let bonusMagDef = 0;
  const affixStatRe = /(Sức\s*mạnh|Mẫn\s*tiệp|Thể\s*chất|Trí\s*tuệ|May\s*mắn|Mị\s*lực)\s*[:：]?\s*\+(\d+)(?![\d.,]*\s*%)/gi;
  const scanAffixStats = txt => {
    if (!txt) return 0;
    let hits = 0;
    for (const seg of String(txt).split(/[;\n|·]|,(?!\d)/)) {
      if (!seg || /yêu\s*cầu|điều\s*kiện|đòi\s*hỏi/i.test(seg)) continue;
      affixStatRe.lastIndex = 0;
      let m;
      while ((m = affixStatRe.exec(seg)) !== null) {
        const canon = statFoldMap.get(normFold(m[1]));
        const v = Number(m[2]) || 0;
        if (canon && v > 0) { eff[canon] += v; hits++; }
      }
    }
    return hits;
  };
  const magAtkRe = /(?:phép\s*thuật\s*atk|công\s*phép|ma\s*công|atk\s*phép(?:\s*thuật)?|matk)\s*[:：]?\s*\+\s*(\d+)(?![\d.,]*\s*%)/gi;
  const magDefRe = /(?:phép\s*thuật\s*def|kháng\s*phép(?:\s*thuật)?|thủ\s*phép|ma\s*kháng|def\s*phép(?:\s*thuật)?|mdef)\s*[:：]?\s*\+\s*(\d+)(?![\d.,]*\s*%)/gi;
  const physAtkRe = /(?:vật\s*lý\s*atk|công\s*vật\s*lý|sức\s*tấn\s*công|công\s*kích|(?<![a-zA-ZÀ-ỹ])atk(?!\s*phép))\s*[:：]?\s*\+\s*(\d+)(?![\d.,]*\s*%)/gi;
  const physDefRe = /(?:vật\s*lý\s*def|thủ\s*vật\s*lý|phòng\s*thủ|phòng\s*ngự|(?<![a-zA-ZÀ-ỹ])def(?!\s*phép))\s*[:：]?\s*\+\s*(\d+)(?![\d.,]*\s*%)/gi;
  const statFoldMap = new Map(STAT_NAMES.map(s => [normFold(s), s]));
  const scanMagicText = (txt, isActiveSlot, allowMagAtk, baseItemAtk = 0, baseItemDef = 0) => {
    if (!txt) return;
    const physTxt = String(txt).replace(magAtkRe, ' ').replace(magDefRe, ' ');
    let mm;
    if (allowMagAtk) {
      magAtkRe.lastIndex = 0;
      while ((mm = magAtkRe.exec(txt)) !== null) {
        const mv = Number(mm[1]) || 0;
        if (mv > 0 && !(isActiveSlot && magWepAtk > 0 && mv === magWepAtk)) bonusMagAtk += mv;
      }
      physAtkRe.lastIndex = 0;
      while ((mm = physAtkRe.exec(physTxt)) !== null) {
        const pv = Number(mm[1]) || 0;
        if (pv > 0 && !(isActiveSlot && physWepAtk > 0 && pv === physWepAtk) && !(baseItemAtk > 0 && pv === baseItemAtk)) nonWepAtk += pv;
      }
    }
    magDefRe.lastIndex = 0;
    while ((mm = magDefRe.exec(txt)) !== null) {
      const dv = Number(mm[1]) || 0;
      if (dv > 0) bonusMagDef += dv;
    }
    physDefRe.lastIndex = 0;
    while ((mm = physDefRe.exec(physTxt)) !== null) {
      const pdv = Number(mm[1]) || 0;
      if (pdv > 0 && !(baseItemDef > 0 && pdv === baseItemDef)) totalDef += pdv;
    }
  };
  for (const [slot, item] of Object.entries(eq)) {
    if (!isPlainObj(item)) continue;
    const df = durabilityFactor(item);
    const baseItemDef = Math.round(parseNumVal(item['Phòng thủ'] ?? item['Phòng Thủ'] ?? item['Phòng ngự'] ?? 0) * df);
    const baseItemAtk = Math.round(parseNumVal(item['Sức tấn công'] ?? item['Sức Tấn Công'] ?? item['Công kích'] ?? item['Sát thương'] ?? 0) * df);
    totalDef += baseItemDef;
    const allowMagAtk = slot !== inactiveSlot;
    if (slot !== 'Vũ khí chính' && slot !== 'Vũ khí phụ') {
      nonWepAtk += baseItemAtk;
    }
    if (df <= 0) continue;
    if (allowMagAtk) bonusMagAtk += Math.round(parseNumVal(item['Phép thuật ATK']) * df);
    bonusMagDef += Math.round(parseNumVal(item['Phép thuật DEF']) * df);
    let itemStatHits = 0;
    if (Array.isArray(item['Phụ tố'])) {
      for (const af of item['Phụ tố']) {
        if (isPlainObj(af)) {
          const statStr = String(af['Chỉ số'] || '');
          const descStr = String(af['Mô tả'] || '');
          const got = scanAffixStats(statStr);
          itemStatHits += got;
          if (got === 0 && descStr) itemStatHits += scanAffixStats(descStr);
          const beforeMag = bonusMagAtk + bonusMagDef + nonWepAtk + totalDef;
          if (statStr) scanMagicText(statStr, slot === activeSlot, allowMagAtk, baseItemAtk, baseItemDef);
          if ((bonusMagAtk + bonusMagDef + nonWepAtk + totalDef) === beforeMag && descStr) scanMagicText(descStr, slot === activeSlot, allowMagAtk, baseItemAtk, baseItemDef);
        } else {
          const afText = String(af || '');
          if (!afText) continue;
          itemStatHits += scanAffixStats(afText);
          scanMagicText(afText, slot === activeSlot, allowMagAtk, baseItemAtk, baseItemDef);
        }
      }
    }
    if (Array.isArray(item['Bảo thạch'])) {
      for (const gem of item['Bảo thạch']) {
        const gText = isPlainObj(gem) ? `${gem['Chỉ số'] || ''} ${gem['Hiệu ứng'] || ''} ${gem['Mô tả'] || ''}` : String(gem || '');
        if (!gText) continue;
        itemStatHits += scanAffixStats(gText);
        scanMagicText(gText, slot === activeSlot, allowMagAtk, baseItemAtk, baseItemDef);
      }
    }
    if (typeof item['Hiệu ứng'] === 'string' && item['Hiệu ứng']) {
      if (itemStatHits === 0) scanAffixStats(item['Hiệu ứng']);
      scanMagicText(item['Hiệu ứng'], slot === activeSlot, allowMagAtk, baseItemAtk, baseItemDef);
    }
  }
  if (isPlainObj(buffs)) {
    const offBuffRe = /^(?:tắt|vô\s*hiệu|hết\s*hạn|tạm\s*dừng|đã\s*kết\s*thúc|không\s*hiệu\s*lực|inactive|disabled|expired)$/i;
    const expBuffRe = /^(?:0|hết\s*hạn|đã\s*hết|expired)$/i;
    for (const b of Object.values(buffs)) {
      if (!isPlainObj(b)) continue;
      if (offBuffRe.test(String(b['Trạng thái'] || '').trim())) continue;
      if (expBuffRe.test(String(b['Thời gian còn lại'] == null ? '' : b['Thời gian còn lại']).trim())) continue;
      let raw = b['Cộng thêm thuộc tính'];
      if (raw == null || raw === '') raw = b['Cộng thuộc tính'];
      if (raw == null || raw === '') continue;
      if (typeof raw === 'string') {
        scanAffixStats(raw);
      } else if (isPlainObj(raw)) {
        for (const [rk, rv] of Object.entries(raw)) {
          const canon = statFoldMap.get(normFold(rk));
          const v = Number(rv) || 0;
          if (canon && v) eff[canon] += v;
        }
      }
    }
  }
  const isRangedWep = /(tầm xa|súng|cung|nỏ|phi đao|ám khí|phi tiêu)/.test(wepHint);
  const isFinesseWep = !isRangedWep && /(dao găm|đoản đao|đoản kiếm|tế kiếm|kiếm liễu|liễu kiếm|rapier|chủy thủ|trảo|nhẹ|roi|mẫn tiệp)/.test(wepHint);
  const basePhysAtk = isRangedWep ? (eff['Mẫn tiệp'] * 4) : (isFinesseWep ? Math.max(eff['Sức mạnh'] * 5, eff['Mẫn tiệp'] * 4) : (eff['Sức mạnh'] * 5));
  return {
    'Vật lý ATK': Math.max(0, roundVal(basePhysAtk + physWepAtk + nonWepAtk)),
    'Vật lý DEF': Math.max(0, roundVal(eff['Thể chất'] * 2 + totalDef)),
    'Phép thuật ATK': Math.max(0, roundVal(eff['Trí tuệ'] * 4 + magWepAtk + bonusMagAtk)),
    'Phép thuật DEF': Math.max(0, roundVal(eff['Trí tuệ'] * 2 + bonusMagDef)),
  };
};
const isAllZeroDerived = d => !isPlainObj(d) || (
  (Number(d['Vật lý ATK']) || 0) <= 0
  && (Number(d['Vật lý DEF']) || 0) <= 0
  && (Number(d['Phép thuật ATK']) || 0) <= 0
  && (Number(d['Phép thuật DEF']) || 0) <= 0
);
const hasAnyStat = lv => isPlainObj(lv) && STAT_NAMES.some(k => (Number(lv[k]) || 0) > 0);

// ============================================================
// Entity Schemas
// ============================================================
const sixStatsSchema = (fb, maxVal = 999, minCore = 0) => z.preprocess(
  v => {
    if (!isPlainObj(v)) return {};
    return pickKeyMap(v, [
      ['Sức mạnh', ['Sức Mạnh', 'STR', 'str']],
      ['Mẫn tiệp', ['Mẫn Tiệp', 'AGI', 'agi']],
      ['Thể chất', ['Thể Chất', 'CON', 'VIT', 'con']],
      ['Trí tuệ', ['Trí Tuệ', 'INT', 'int']],
      ['May mắn', ['May Mắn', 'LUK', 'LUC', 'luk']],
      ['Mị lực', ['Mị Lực', 'CHA', 'cha']],
    ]);
  },
  z.object({
    'Sức mạnh': numRange(fb, minCore, maxVal),
    'Mẫn tiệp': numRange(fb, minCore, maxVal),
    'Thể chất': numRange(fb, minCore, maxVal),
    'Trí tuệ': numRange(fb, minCore, maxVal),
    'May mắn': numRange(fb, 0, maxVal),
    'Mị lực': numRange(fb, -maxVal, maxVal),
  }).prefault({}),
);

const DERIVED_KEYS = ['Vật lý ATK', 'Vật lý DEF', 'Phép thuật ATK', 'Phép thuật DEF'];
const derivedStatsSchema = z.preprocess(
  v => {
    if (!isPlainObj(v)) return {};
    return pickKeyMap(v, [
      ['Vật lý ATK', ['Vật Lý ATK', 'Công vật lý', 'Công Vật Lý', 'ATK vật lý', 'PATK']],
      ['Vật lý DEF', ['Vật Lý DEF', 'Thủ vật lý', 'Thủ Vật Lý', 'DEF vật lý', 'PDEF']],
      ['Phép thuật ATK', ['Phép Thuật ATK', 'Công phép', 'Công Phép', 'ATK phép thuật', 'MATK']],
      ['Phép thuật DEF', ['Phép Thuật DEF', 'Thủ phép', 'Thủ Phép', 'DEF phép thuật', 'MDEF']],
    ]);
  },
  z.object({
    'Vật lý ATK': optInt,
    'Vật lý DEF': optInt,
    'Phép thuật ATK': optInt,
    'Phép thuật DEF': optInt,
  }).prefault({}),
);
const COMBAT_DEBUFF_RE = /(?:(?:giảm|trừ|hạ|suy\s*giảm)\s*(?:\d+%?\s*)?(?:vật\s*lý\s*|phép\s*thuật\s*)?(?:atk|def|sức\s*tấn\s*công|công\s*kích|phòng\s*thủ|công|thủ)|(?:vật\s*lý\s*|phép\s*thuật\s*)?(?:atk|def|sức\s*tấn\s*công|công\s*kích|phòng\s*thủ)\s*[:：]?\s*-\s*\d+|phá\s*giáp|suy\s*yếu|tàn\s*phế|gãy\s*xương)/i;
const hasActiveCombatDebuff = buffs => {
  if (!isPlainObj(buffs)) return false;
  const offBuffRe = /^(?:tắt|vô\s*hiệu|hết\s*hạn|tạm\s*dừng|đã\s*kết\s*thúc|không\s*hiệu\s*lực|inactive|disabled|expired)$/i;
  const expBuffRe = /^(?:0|hết\s*hạn|đã\s*hết|expired)$/i;
  for (const b of Object.values(buffs)) {
    if (!isPlainObj(b)) continue;
    if (offBuffRe.test(String(b['Trạng thái'] || '').trim())) continue;
    if (expBuffRe.test(String(b['Thời gian còn lại'] == null ? '' : b['Thời gian còn lại']).trim())) continue;
    const effTxt = isPlainObj(b['Hiệu ứng']) ? JSON.stringify(b['Hiệu ứng']) : String(b['Hiệu ứng'] || '');
    const bonusTxt = isPlainObj(b['Cộng thêm thuộc tính']) ? JSON.stringify(b['Cộng thêm thuộc tính']) : String(b['Cộng thêm thuộc tính'] || '');
    const bonusAlt = isPlainObj(b['Cộng thuộc tính']) ? JSON.stringify(b['Cộng thuộc tính']) : String(b['Cộng thuộc tính'] || '');
    const blob = [b['Danh xưng'], bonusTxt, bonusAlt, effTxt, b['Mô tả']].filter(Boolean).join(' | ');
    if (COMBAT_DEBUFF_RE.test(blob)) return true;
  }
  return false;
};
const finalizeDerived = (d, lucVi, realLucVi, mainProf, secProfs, bloodlines, equip, buffs = null, syncFloor = false) => {
  const canCalc = hasAnyStat(lucVi) || hasAnyStat(realLucVi);
  const allZeroOrNull = !isPlainObj(d) || DERIVED_KEYS.every(k => d[k] === null || d[k] === undefined || Number(d[k]) <= 0);
  if (allZeroOrNull && canCalc) {
    return computeDerivedFallback(lucVi, realLucVi, mainProf, secProfs, bloodlines, equip, buffs);
  }
  const hasNull = isPlainObj(d) && DERIVED_KEYS.some(k => d[k] === null || d[k] === undefined);
  const doFloor = Boolean(syncFloor && canCalc && !hasActiveCombatDebuff(buffs));
  const fb = ((hasNull || doFloor) && canCalc) ? computeDerivedFallback(lucVi, realLucVi, mainProf, secProfs, bloodlines, equip, buffs) : null;
  const out = {};
  for (const k of DERIVED_KEYS) {
    const raw = isPlainObj(d) ? d[k] : null;
    const val = (raw === null || raw === undefined) ? (fb ? fb[k] : 0) : Math.max(0, roundVal(Number(raw) || 0));
    out[k] = (doFloor && fb && val < fb[k]) ? fb[k] : val;
  }
  return out;
};

const statBonusSchema = z.preprocess(
  v => {
    if (!isPlainObj(v)) return {};
    return pickKeyMap(v, [
      ['Thuộc tính', ['Thuộc Tính', 'stat']],
      ['Giá trị', ['Giá Trị', 'value']],
    ]);
  },
  z.object({
    'Thuộc tính': safeEnum(STAT_OR_NONE, 'Không'),
    'Giá trị': intNum(0),
  }).prefault({}),
);

const STAT_SHORT_ALIAS = {
  'str': 'Sức mạnh', 'agi': 'Mẫn tiệp', 'con': 'Thể chất', 'vit': 'Thể chất',
  'int': 'Trí tuệ', 'per': 'Trí tuệ', 'trí lực': 'Trí tuệ', 'luk': 'May mắn', 'luc': 'May mắn', 'cha': 'Mị lực',
};
const statMapRecord = z.preprocess(
  v => {
    if (!isPlainObj(v)) return {};
    const out = {};
    const byLow = new Map(STAT_NAMES.map(s => [s.toLowerCase(), s]));
    for (const [k, val] of Object.entries(v)) {
      const low = normFold(k);
      const canon = byLow.get(low) || STAT_SHORT_ALIAS[low];
      if (canon) out[canon] = val;
    }
    return out;
  },
  z.partialRecord(z.enum(STAT_NAMES), intNum(0)).prefault({}),
);

const affixSchema = z.preprocess(
  v => {
    if (typeof v === 'string') {
      const t = v.trim();
      const sm = t.match(/^([^:\n—–]{1,50}?)\s*(?::|：|—|–)\s+(.+)$/);
      return sm ? { 'Danh xưng': sm[1].trim(), 'Chỉ số': sm[2].trim(), 'Mô tả': '' } : { 'Danh xưng': t, 'Chỉ số': t, 'Mô tả': '' };
    }
    if (!isPlainObj(v)) return {};
    return pickKeyMap(v, [
      ['Danh xưng', ['Danh Xưng', 'Tên', 'name']],
      ['Chỉ số', ['Chỉ Số', 'Hiệu ứng', 'Giá trị']],
      ['Mô tả', ['Mô Tả', 'Nội dung']],
    ]);
  },
  z.object({
    'Danh xưng': shortStr(80),
    'Chỉ số': shortStr(120),
    'Mô tả': shortStr(360),
  }).prefault({}),
);

const itemSchema = z.preprocess(
  v => {
    if (typeof v === 'string') return { 'Danh xưng': v.trim() };
    if (!isPlainObj(v)) return {};
    const out = pickKeyMap(v, [
      ['Danh xưng', ['Danh Xưng', 'Tên', 'name']],
      ['Phẩm chất', ['Phẩm Chất', 'Phẩm cấp', 'Độ hiếm']],
      ['Loại hình', ['Loại Hình', 'Loại']],
      ['Vị trí trang bị', ['Vị Trí Trang Bị', 'Tag trang bị', 'Tag Trang Bị', 'Ô trang bị', 'Ô Trang Bị', 'Slot trang bị', 'Slot', 'slot', 'Tag', 'tag', 'Vị trí', 'Ô']],
      ['Sức tấn công', ['Sức Tấn Công', 'Tấn công', 'Công kích', 'ATK']],
      ['Phòng thủ', ['Phòng Thủ', 'DEF']],
      ['Chính xác', ['Chính Xác']],
      ['Bạo kích', ['Bạo Kích']],
      ['Di chuyển', ['Di Chuyển']],
      ['Điểm số', ['Điểm Số', 'Điểm']],
      ['Số lượng', ['Số Lượng', 'qty']],
      ['Cấp cường hóa', ['Cấp Cường Hóa', 'Cường hóa']],
      ['Số lỗ khảm', ['Số Lỗ Khảm']],
      ['Độ bền', ['Độ Bền', 'Durability', 'durability']],
      ['Bảo thạch', ['Bảo Thạch', 'Khảm nạm', 'Khảm Nạm']],
      ['Phụ tố', ['Phụ Tố']],
      ['Hiệu ứng', ['Hiệu Ứng', 'Hiệu quả']],
      ['Mô tả', ['Mô Tả', 'Nội dung']],
    ]);
    // Chuẩn hóa nhẹ "Vị trí trang bị" nếu khớp tên/alias 13 ô chuẩn (KHÔNG dùng enum cứng để không lỗi save cũ!)
    if (typeof out['Vị trí trang bị'] === 'string') {
      const rawTag = out['Vị trí trang bị'].trim();
      const tagLow = normFold(rawTag);
      if (!tagLow || /^(?:không|trống|none|-)$/i.test(tagLow)) {
        out['Vị trí trang bị'] = '';
      } else {
        const slotByLow = new Map(EQUIP_SLOT_NAMES.map(s => [normFold(s), s]));
        if (slotByLow.has(tagLow)) out['Vị trí trang bị'] = slotByLow.get(tagLow);
        else if (EQUIP_SLOT_ALIAS[tagLow]) out['Vị trí trang bị'] = EQUIP_SLOT_ALIAS[tagLow];
        else out['Vị trí trang bị'] = rawTag;
      }
    }
    // Nếu AI ghi Hiệu ứng dạng object/array trên vật phẩm → gộp thành chuỗi gọn
    if (isPlainObj(out['Hiệu ứng'])) {
      out['Hiệu ứng'] = Object.entries(out['Hiệu ứng']).map(([k, val]) => `${k}: ${val}`).join('; ');
    } else if (Array.isArray(out['Hiệu ứng'])) {
      out['Hiệu ứng'] = out['Hiệu ứng'].map(x => (isPlainObj(x) ? JSON.stringify(x) : String(x))).join('; ');
    }
    // Chuyển tiếp Phép thuật ATK/DEF (nếu AI xuất rời) vào Hiệu ứng để không bị strict itemSchema cắt mất
    const rawMatk = parseNumLike(v['Phép thuật ATK'] ?? v['Phép Thuật ATK'] ?? v['MATK'] ?? v['matk']);
    const rawMdef = parseNumLike(v['Phép thuật DEF'] ?? v['Phép Thuật DEF'] ?? v['MDEF'] ?? v['mdef']);
    let effStr = typeof out['Hiệu ứng'] === 'string' ? out['Hiệu ứng'].trim() : '';
    const extraMag = [];
    if (rawMatk && rawMatk > 0 && !/(?:phép\s*thuật\s*atk|công\s*phép|ma\s*công|matk)\s*[:：]?\s*\+\d+/i.test(effStr)) {
      extraMag.push(`Phép thuật ATK +${roundVal(rawMatk)}`);
    }
    if (rawMdef && rawMdef > 0 && !/(?:phép\s*thuật\s*def|kháng\s*phép|thủ\s*phép|ma\s*kháng|mdef)\s*[:：]?\s*\+\d+/i.test(effStr)) {
      extraMag.push(`Phép thuật DEF +${roundVal(rawMdef)}`);
    }
    if (extraMag.length) {
      effStr = effStr ? `${effStr}; ${extraMag.join(', ')}` : extraMag.join(', ');
      out['Hiệu ứng'] = effStr;
    }
    // Nếu AI quên trường "Sức tấn công"/"Phòng thủ" nhưng ghi rõ trong "Hiệu ứng" (bỏ qua vật phẩm tiêu hao, %, xuyên/phá/giảm giáp)
    const itemKind = normFold(out['Loại hình'] || '');
    const isConsumable = /(tiêu hao|dược|thuốc|thực phẩm|đồ ăn|vật liệu|nguyên liệu|đạn|sách|cuộn|tinh thể|chìa khóa|mảnh)/.test(itemKind);
    if (!isConsumable && effStr) {
      if (out['Sức tấn công'] === undefined) {
        const am = effStr.match(/(?<!(?:giảm|trừ|mất|hạ)\s)(?:sức\s*tấn\s*công|vật\s*lý\s*atk|công\s*kích)\s*(?:[:：]\s*\+?\s*|\+\s*)(\d+)(?![\d.,]*\s*%)/i);
        if (am) out['Sức tấn công'] = Number(am[1]);
      }
      if (out['Phòng thủ'] === undefined) {
        const dm = effStr.match(/(?<!(?:xuyên|phá|giảm|trừ|mất|hạ|bỏ\s*qua)\s)(?:phòng\s*thủ|vật\s*lý\s*def|hộ\s*giáp)\s*(?:[:：]\s*\+?\s*|\+\s*)(\d+)(?![\d.,]*\s*%)/i);
        if (dm) out['Phòng thủ'] = Number(dm[1]);
      }
    }
    return out;
  },
  z.object({
    'Danh xưng': shortStr(120),
    'Phẩm chất': safeEnum(RARITY_14, 'Bạch Sắc', RARITY_ALIAS),
    'Loại hình': shortStr(60),
    'Vị trí trang bị': shortStr(32, ''),
    'Sức tấn công': intNum(0),
    'Phòng thủ': intNum(0),
    'Chính xác': intNum(0),
    'Bạo kích': numRange(0, 0, 100),
    'Di chuyển': intNum(0),
    'Điểm số': intNum(0),
    'Số lượng': numRange(1, 0, 999999),
    'Cấp cường hóa': numRange(0, 0, 30),
    'Số lỗ khảm': numRange(0, 0, 10),
    'Độ bền': shortStr(24, ''),
    'Bảo thạch': strList(10, 120),
    'Phụ tố': z.preprocess(
      a => (Array.isArray(a) ? a : (isPlainObj(a) ? Object.entries(a).map(([k, val]) => (isPlainObj(val) ? { 'Danh xưng': k, ...val } : { 'Danh xưng': k, 'Chỉ số': String(val ?? '') })) : [])),
      z.array(affixSchema).transform(a => a.slice(0, 10)).prefault([]),
    ),
    'Hiệu ứng': shortStr(480),
    'Mô tả': shortStr(720),
  }).prefault({}),
);

const inferEquipSlot = (item, used) => {
  const explicit = normFold(item['Vị trí trang bị'] || item['Vị Trí Trang Bị'] || item['Tag trang bị'] || item['Ô trang bị'] || item['Ô'] || item['Vị trí'] || item['Slot'] || item.slot || item['Tag'] || '');
  const byLow = new Map(EQUIP_SLOT_NAMES.map(s => [s.toLowerCase(), s]));
  if (explicit) {
    if (byLow.has(explicit)) return byLow.get(explicit);
    if (EQUIP_SLOT_ALIAS[explicit]) return EQUIP_SLOT_ALIAS[explicit];
  }
  const hint = `${item['Loại hình'] || item['Loại Hình'] || ''} ${item['Danh xưng'] || item['Danh Xưng'] || ''}`.toLowerCase();
  const pickFree = list => list.find(s => !used[s]) || list[0];
  if (/(khiên|thuẫn|tay phụ|vũ khí phụ)/.test(hint)) return pickFree(['Vũ khí phụ', 'Vũ khí chính']);
  if (/(vũ khí chính|vũ khí|kiếm|đao|trượng|súng|cung|nỏ|thương|giáo|rìu|chùy|búa|dao găm|phi tiêu|ám khí|trảo|roi)/.test(hint) && !/(áo|giáp ngực|giáp vai|mũ|nón|giày|bốt|quần|găng|nhẫn|dây chuyền|thắt lưng)/.test(hint)) {
    return pickFree(['Vũ khí chính', 'Vũ khí phụ']);
  }
  if (/(mũ|nón|kính|mặt nạ|vương miện|phần đầu)/.test(hint)) return 'Phần đầu';
  if (/(găng|bao tay|hộ uyển|phần tay)/.test(hint)) return 'Phần tay';
  if (/(giáp vai|hộ kiên|(?<![\p{L}\p{N}_])vai(?![\p{L}\p{N}_]))/u.test(hint)) return 'Vai';
  if (/(giày|ủng|bốt|(?<![\p{L}\p{N}_])hài(?![\p{L}\p{N}_]))/u.test(hint) && !/hài\s*cốt/.test(hint)) return 'Giày';
  if (/(quần|váy|hộ thối|trang phục dưới|hạ trang)/.test(hint)) return 'Quần';
  if (/(thắt lưng|đai lưng|yêu đái|(?<![\p{L}\p{N}_])đai(?![\p{L}\p{N}_]))/u.test(hint)) return 'Thắt lưng';
  if (/(nhẫn|giới chỉ)/.test(hint)) return pickFree(['Nhẫn 1', 'Nhẫn 2', 'Trang sức thêm']);
  if (/(dây chuyền|vòng cổ|hạng liên)/.test(hint)) return 'Dây chuyền';
  if (/(bùa|huy chương|ngọc bội|trang sức|phụ kiện|khuyên tai)/.test(hint)) return pickFree(['Trang sức thêm', 'Dây chuyền']);
  if (/(áo|giáp|chiến phục|áo choàng|phòng cụ|thượng trang)/.test(hint) && !/phá\s*giáp|xuyên\s*giáp/.test(hint)) return pickFree(['Áo trên', 'Quần', 'Vai', 'Phần đầu']);
  return pickFree(['Vũ khí chính', 'Vũ khí phụ', 'Trang sức thêm', 'Áo trên', 'Nhẫn 1', 'Nhẫn 2']);
};

const equipSlotsSchema = z.preprocess(
  v => {
    if (v === null || v === undefined || v === '') return {};
    const out = {};
    const byLow = new Map(EQUIP_SLOT_NAMES.map(s => [s.toLowerCase(), s]));
    if (Array.isArray(v)) {
      for (const rawItem of v) {
        if (!rawItem) continue;
        const item = typeof rawItem === 'string' ? { 'Danh xưng': rawItem.trim() } : rawItem;
        if (!isPlainObj(item)) continue;
        const slot = inferEquipSlot(item, out);
        out[slot] = item;
      }
      return out;
    }
    if (isPlainObj(v)) {
      for (const [k, rawItem] of Object.entries(v)) {
        if (!rawItem) continue;
        const item = typeof rawItem === 'string' ? { 'Danh xưng': rawItem.trim() } : rawItem;
        if (!isPlainObj(item)) continue;
        const low = normFold(k);
        const canon = byLow.get(low) || EQUIP_SLOT_ALIAS[low];
        if (canon) {
          out[canon] = item;
        } else {
          const inferred = inferEquipSlot({ 'Danh xưng': item['Danh xưng'] || k, ...item }, out);
          if (!out[inferred]) out[inferred] = { 'Danh xưng': k, ...item };
        }
      }
      return out;
    }
    return {};
  },
  z.object({
    'Vũ khí chính': itemSchema,
    'Vũ khí phụ': itemSchema,
    'Phần đầu': itemSchema,
    'Áo trên': itemSchema,
    'Quần': itemSchema,
    'Phần tay': itemSchema,
    'Vai': itemSchema,
    'Giày': itemSchema,
    'Nhẫn 1': itemSchema,
    'Nhẫn 2': itemSchema,
    'Dây chuyền': itemSchema,
    'Thắt lưng': itemSchema,
    'Trang sức thêm': itemSchema,
  }).prefault({}).transform(eq => {
    for (const slotKey of EQUIP_SLOT_NAMES) {
      const it = eq[slotKey];
      if (!isPlainObj(it)) continue;
      if (it['Danh xưng'] && !it['Vị trí trang bị']) {
        it['Vị trí trang bị'] = slotKey;
      } else if (!it['Danh xưng']) {
        it['Vị trí trang bị'] = '';
      }
    }
    return eq;
  }),
);

const abilitySchema = z.preprocess(
  v => {
    if (typeof v === 'string') return { 'Danh xưng': v.trim() };
    if (!isPlainObj(v)) return {};
    return pickKeyMap(v, [
      ['Danh xưng', ['Danh Xưng', 'Tên', 'name']],
      ['Cấp độ', ['Cấp Độ', 'Cấp', 'Lv', 'level']],
      ['Loại hình', ['Loại Hình', 'Loại']],
      ['Phẩm cấp', ['Phẩm Cấp', 'Phẩm chất', 'Phẩm Chất', 'Hạng']],
      ['Nguồn gốc', ['Nguồn Gốc']],
      ['Tiêu hao', ['Tiêu Hao']],
      ['Mục tiêu', ['Mục Tiêu']],
      ['Tầng cấp', ['Tầng Cấp', 'Cảnh giới']],
      ['Sát thương', ['Sát Thương']],
      ['Cộng thêm thuộc tính', ['Cộng Thêm Thuộc Tính', 'Cộng thuộc tính']],
      ['Hiệu ứng', ['Hiệu Ứng', 'Hiệu quả', 'Hiệu Quả']],
      ['Mô tả', ['Mô Tả', 'Nội dung']],
      ['Thời gian duy trì', ['Thời Gian Duy Trì']],
      ['Thời gian còn lại', ['Thời Gian Còn Lại']],
      ['Số tầng cộng dồn', ['Số Tầng Cộng Dồn', 'Số tầng']],
    ]);
  },
  z.object({
    'Danh xưng': shortStr(120),
    'Cấp độ': numRange(1, 1, 100),
    'Loại hình': safeEnum(['Chủ động', 'Bị động', 'Công pháp', 'Bích chướng', 'Ấn ký', 'Lĩnh vực', 'Khác'], 'Chủ động', {
      'nội tại': 'Bị động', 'hào quang': 'Lĩnh vực', 'buff': 'Bị động', 'debuff': 'Khác', 'đặc tính': 'Bị động',
      'nội công': 'Công pháp', 'ngoại công': 'Công pháp', 'tâm pháp': 'Công pháp', 'võ công': 'Công pháp', 'tu luyện': 'Công pháp',
      'bích chướng thuộc tính': 'Bích chướng', 'bích chướng thuộc tính · bị động': 'Bích chướng',
    }, (_raw, low) => {
      if (low.includes('bích chướng')) return 'Bích chướng';
      if (low.includes('ấn ký') || low.includes('dâm ấn') || low.includes('dâm văn')) return 'Ấn ký';
      if (low.includes('lĩnh vực') || low.includes('hào quang')) return 'Lĩnh vực';
      if (low.includes('công pháp') || low.includes('nội công') || low.includes('ngoại công') || low.includes('tâm pháp')) return 'Công pháp';
      if (low.includes('bị động') || low.includes('nội tại') || low.includes('đặc tính')) return 'Bị động';
      if (low.includes('chủ động')) return 'Chủ động';
      if (low.includes('debuff') || low.includes('bất lợi')) return 'Khác';
      return null;
    }),
    'Phẩm cấp': safeEnum(GRADE_12, 'F', GRADE_ALIAS, resolveGrade),
    'Nguồn gốc': shortStr(180),
    'Tiêu hao': shortStr(120, 'Không'),
    'Mục tiêu': shortStr(180),
    'Tầng cấp': safeEnum(['Không', 'Nhập môn', 'Tinh thông', 'Đại sư', 'Tông sư', 'Cực đạo'], 'Không', {
      'sơ cấp': 'Nhập môn', 'chuyên tinh': 'Tinh thông',
    }),
    'Sát thương': shortStr(180),
    'Cộng thêm thuộc tính': shortStr(180),
    'Hiệu ứng': strRecord(480, 'Hiệu ứng'),
    'Mô tả': shortStr(960),
    'Thời gian duy trì': shortStr(80, 'Vĩnh viễn'),
    'Thời gian còn lại': shortStr(80, 'Vĩnh viễn'),
    'Số tầng cộng dồn': numRange(0, 0, 999),
  }).prefault({}),
);

const SKILL_TIER_CAPS = { 'Nhập môn': 30, 'Tinh thông': 50, 'Đại sư': 80, 'Tông sư': 100, 'Cực đạo': 100, 'Không': 100 };
const skillSchema = z.preprocess(
  v => {
    if (typeof v === 'string') return { 'Danh xưng': v.trim() };
    if (!isPlainObj(v)) return {};
    return pickKeyMap(v, [
      ['Danh xưng', ['Danh Xưng', 'Tên', 'name']],
      ['Cấp độ', ['Cấp Độ', 'Cấp', 'Lv', 'level']],
      ['Loại hình', ['Loại Hình', 'Loại']],
      ['Phẩm cấp', ['Phẩm Cấp', 'Phẩm chất', 'Phẩm Chất', 'Hạng']],
      ['Nguồn gốc', ['Nguồn Gốc']],
      ['Tiêu hao', ['Tiêu Hao']],
      ['Mục tiêu', ['Mục Tiêu']],
      ['Tầng cấp', ['Tầng Cấp', 'Cảnh giới']],
      ['Sát thương', ['Sát Thương']],
      ['Cộng thêm thuộc tính', ['Cộng Thêm Thuộc Tính', 'Cộng thuộc tính']],
      ['Hiệu ứng', ['Hiệu Ứng', 'Hiệu quả', 'Hiệu Quả']],
      ['Mô tả', ['Mô Tả', 'Nội dung']],
      ['Thời gian duy trì', ['Thời Gian Duy Trì']],
      ['Thời gian còn lại', ['Thời Gian Còn Lại']],
      ['Số tầng cộng dồn', ['Số Tầng Cộng Dồn', 'Số tầng']],
      ['Độ thuần thục', ['Độ Thuần Thục', 'Thuần thục', 'EXP', 'Kinh nghiệm']],
    ]);
  },
  z.object({
    'Danh xưng': shortStr(120),
    'Cấp độ': numRange(1, 1, 100),
    'Loại hình': safeEnum(['Chủ động', 'Bị động', 'Công pháp', 'Bích chướng', 'Ấn ký', 'Lĩnh vực', 'Khác'], 'Chủ động', {
      'nội tại': 'Bị động', 'hào quang': 'Lĩnh vực', 'buff': 'Bị động', 'debuff': 'Khác', 'đặc tính': 'Bị động',
      'nội công': 'Công pháp', 'ngoại công': 'Công pháp', 'tâm pháp': 'Công pháp', 'võ công': 'Công pháp', 'tu luyện': 'Công pháp',
      'bích chướng thuộc tính': 'Bích chướng', 'bích chướng thuộc tính · bị động': 'Bích chướng',
    }, (_raw, low) => {
      if (low.includes('bích chướng')) return 'Bích chướng';
      if (low.includes('ấn ký') || low.includes('dâm ấn') || low.includes('dâm văn')) return 'Ấn ký';
      if (low.includes('lĩnh vực') || low.includes('hào quang')) return 'Lĩnh vực';
      if (low.includes('công pháp') || low.includes('nội công') || low.includes('ngoại công') || low.includes('tâm pháp')) return 'Công pháp';
      if (low.includes('bị động') || low.includes('nội tại') || low.includes('đặc tính')) return 'Bị động';
      if (low.includes('chủ động')) return 'Chủ động';
      if (low.includes('debuff') || low.includes('bất lợi')) return 'Khác';
      return null;
    }),
    'Phẩm cấp': safeEnum(GRADE_12, 'F', GRADE_ALIAS, resolveGrade),
    'Nguồn gốc': shortStr(180),
    'Tiêu hao': shortStr(120, 'Không'),
    'Mục tiêu': shortStr(180),
    'Tầng cấp': safeEnum(['Không', 'Nhập môn', 'Tinh thông', 'Đại sư', 'Tông sư', 'Cực đạo'], 'Không', {
      'sơ cấp': 'Nhập môn', 'chuyên tinh': 'Tinh thông',
    }),
    'Sát thương': shortStr(180),
    'Cộng thêm thuộc tính': shortStr(180),
    'Hiệu ứng': strRecord(480, 'Hiệu ứng'),
    'Mô tả': shortStr(960),
    'Thời gian duy trì': shortStr(80, 'Vĩnh viễn'),
    'Thời gian còn lại': shortStr(80, 'Vĩnh viễn'),
    'Số tầng cộng dồn': numRange(0, 0, 999),
    'Độ thuần thục': numRange(0, 0, 1000),
  }).prefault({}).transform(sk => {
    const trainable =
      sk['Loại hình'] === 'Chủ động' ||
      sk['Loại hình'] === 'Công pháp' ||
      sk['Loại hình'] === 'Lĩnh vực' ||
      (sk['Tầng cấp'] !== 'Không' && sk['Loại hình'] !== 'Bích chướng' && sk['Loại hình'] !== 'Ấn ký');
    if (!trainable) {
      const { 'Độ thuần thục': _omit, ...rest } = sk;
      return rest;
    }
    let lv = sk['Cấp độ'];
    let exp = Math.max(0, Math.round(Number(sk['Độ thuần thục']) || 0));
    const cap = SKILL_TIER_CAPS[sk['Tầng cấp']] || 100;
    while (exp >= 100 && lv < cap && (lv % 10 !== 0)) {
      lv += 1;
      exp -= 100;
    }
    if (lv >= cap || (lv % 10 === 0 && exp > 100)) exp = Math.min(100, exp);
    return { ...sk, 'Cấp độ': lv, 'Độ thuần thục': Math.max(0, Math.min(100, exp)) };
  }),
);

const awakeningStageSchema = z.preprocess(
  v => {
    if (typeof v === 'string') return { 'Tên giai đoạn': v.trim() };
    if (!isPlainObj(v)) return {};
    return pickKeyMap(v, [
      ['Tên giai đoạn', ['Tên Giai Đoạn', 'Tên', 'Danh xưng']],
      ['Mô tả giai đoạn', ['Mô Tả Giai Đoạn', 'Mô tả']],
      ['Kỹ năng bị động', ['Kỹ Năng Bị Động']],
      ['Kỹ năng chủ động', ['Kỹ Năng Chủ Động']],
      ['Không gian độc quyền', ['Không Gian Độc Quyền']],
      ['Bạn đồng hành', ['Bạn Đồng Hành']],
    ]);
  },
  z.object({
    'Tên giai đoạn': shortStr(120),
    'Mô tả giai đoạn': shortStr(480),
    'Kỹ năng bị động': strList(10, 120),
    'Kỹ năng chủ động': strList(10, 120),
    'Không gian độc quyền': shortStr(180),
    'Bạn đồng hành': shortStr(120),
  }).prefault({}),
);

const profDetailSchema = z.preprocess(
  v => (isPlainObj(v) ? pickKeyMap(v, [
    ['Nội dung', ['Nội Dung', 'Mô tả', 'Mô Tả']],
    ['Hiệu quả', ['Hiệu Quả', 'Hiệu ứng', 'Hiệu Ứng']],
    ['Cộng thuộc tính chính', ['Cộng Thuộc Tính Chính']],
    ['Cộng thuộc tính phụ', ['Cộng Thuộc Tính Phụ']],
    ['Điều kiện', ['Điều Kiện']],
    ['Điểm yếu', ['Điểm Yếu']],
    ['Kỹ năng nghề', ['Kỹ Năng Nghề']],
    ['Đặc tính nghề', ['Đặc Tính Nghề']],
  ]) : {}),
  z.object({
    'Nội dung': shortStr(480),
    'Hiệu quả': shortStr(480),
    'Cộng thuộc tính chính': statBonusSchema,
    'Cộng thuộc tính phụ': statBonusSchema,
    'Điều kiện': shortStr(240),
    'Điểm yếu': strList(6, 160),
    'Kỹ năng nghề': strList(10, 120),
    'Đặc tính nghề': strList(10, 120),
  }).prefault({}),
);

const makeProfNode = depth => z.preprocess(
  v => (typeof v === 'string' ? { 'Trạng thái': 'Chưa mở khóa', 'Chi tiết': { 'Nội dung': v.trim() }, 'Phân nhánh': {} } : (isPlainObj(v) ? v : {})),
  z.object({
    'Trạng thái': safeEnum(['Chưa mở khóa', 'Chưa chọn', 'Hiện tại', 'Đã hoàn thành', 'Bỏ qua', 'Đã bỏ'], 'Chưa mở khóa', {
      'hoàn thành': 'Đã hoàn thành',
    }),
    'Chi tiết': profDetailSchema,
    'Phân nhánh': depth > 0
      ? z.preprocess(x => (isPlainObj(x) ? x : {}), z.record(z.string(), makeProfNode(depth - 1)).prefault({}))
      : z.preprocess(() => ({}), z.object({}).prefault({})),
  }).prefault({}),
);

const professionSchema = z.preprocess(
  v => {
    if (typeof v === 'string') {
      const t = v.trim();
      return (!t || /^(?:không|không nghề nghiệp|chưa có)$/i.test(t))
        ? { 'Danh xưng': 'Không', 'Cấp nghề': 0 }
        : { 'Danh xưng': t, 'Cấp nghề': 1 };
    }
    if (!isPlainObj(v)) return {};
    return pickKeyMap(v, [
      ['Danh xưng', ['Danh Xưng', 'Tên', 'name']],
      ['Phân loại', ['Phân Loại']],
      ['Độ hiếm', ['Độ Hiếm', 'Phẩm chất', 'Phẩm Chất']],
      ['Giai đoạn chuyển nghề', ['Giai Đoạn Chuyển Nghề']],
      ['Đánh giá chuyển nghề', ['Đánh Giá Chuyển Nghề']],
      ['Cấp nghề', ['Cấp Nghề', 'Cấp độ', 'Cấp Độ']],
      ['PEXP hiện tại', ['PEXP Hiện Tại']],
      ['PEXP cần', ['PEXP Cần']],
      ['Cộng thuộc tính chính', ['Cộng Thuộc Tính Chính']],
      ['Cộng thuộc tính phụ', ['Cộng Thuộc Tính Phụ']],
      ['Giới thiệu', ['Giới Thiệu', 'Mô tả']],
      ['Kỹ năng nghề', ['Kỹ Năng Nghề']],
      ['Đặc tính nghề', ['Đặc Tính Nghề']],
      ['Kỹ năng kế thừa', ['Kỹ Năng Kế Thừa']],
      ['Giai đoạn thức tỉnh', ['Giai Đoạn Thức Tỉnh']],
      ['Cây chuyển nghề', ['Cây Chuyển Nghề']],
    ]);
  },
  z.object({
    'Danh xưng': shortStr(120, 'Không'),
    'Phân loại': shortStr(80),
    'Độ hiếm': safeEnum(['Không', ...RARITY_14], 'Không', RARITY_ALIAS),
    'Giai đoạn chuyển nghề': safeEnum(JOB_STAGES, 'Cơ sở', JOB_STAGE_ALIAS, resolveJobStage),
    'Đánh giá chuyển nghề': shortStr(240),
    'Cấp nghề': numRange(0, 0, 10),
    'PEXP hiện tại': intNum(0).transform(v => Math.max(v, 0)),
    'PEXP cần': intNum(0),
    'Cộng thuộc tính chính': statBonusSchema,
    'Cộng thuộc tính phụ': statBonusSchema,
    'Giới thiệu': shortStr(720),
    'Kỹ năng nghề': objRecord(abilitySchema, 'Kỹ năng nghề'),
    'Đặc tính nghề': strRecord(480, 'Đặc tính'),
    'Kỹ năng kế thừa': objRecord(abilitySchema, 'Kỹ năng kế thừa'),
    'Giai đoạn thức tỉnh': z.preprocess(
      a => (Array.isArray(a) ? a : (isPlainObj(a) ? Object.values(a) : [])),
      z.array(awakeningStageSchema).transform(a => a.slice(0, 3)).prefault([]),
    ),
    'Cây chuyển nghề': safeObj(z.object({
      'Tên': shortStr(120),
      'Trạng thái': safeEnum(['Hiện tại', 'Đã hoàn thành'], 'Hiện tại', { 'hoàn thành': 'Đã hoàn thành' }),
      'Phân nhánh': z.preprocess(x => (isPlainObj(x) ? x : {}), z.record(z.string(), makeProfNode(3)).prefault({})),
    }).prefault({})),
  }).prefault({}).transform(p => {
    const lv = p['Cấp nghề'];
    const active = p['Danh xưng'] && p['Danh xưng'] !== 'Không';
    const need = (!active || lv <= 0 || lv >= 10) ? 0 : (PEXP_TABLE[lv] || 0);
    return { ...p, 'PEXP cần': need };
  }),
);

const bloodDetailSchema = z.preprocess(
  v => (isPlainObj(v) ? pickKeyMap(v, [
    ['Nội dung', ['Nội Dung', 'Mô tả', 'Mô Tả']],
    ['Hiệu quả', ['Hiệu Quả', 'Hiệu ứng', 'Hiệu Ứng']],
    ['Cộng thuộc tính', ['Cộng Thuộc Tính']],
    ['Điều kiện', ['Điều Kiện']],
  ]) : {}),
  z.object({
    'Nội dung': shortStr(480),
    'Hiệu quả': shortStr(480),
    'Cộng thuộc tính': statMapRecord,
    'Điều kiện': shortStr(240),
  }).prefault({}),
);

const makeBloodNode = depth => z.preprocess(
  v => (typeof v === 'string' ? { 'Trạng thái': 'Chưa mở khóa', 'Biến dị': false, 'Chi tiết': { 'Nội dung': v.trim() }, 'Phân nhánh': {} } : (isPlainObj(v) ? v : {})),
  z.object({
    'Trạng thái': safeEnum(['Chưa mở khóa', 'Hiện tại', 'Hoàn thành', 'Bỏ qua'], 'Chưa mở khóa', {
      'đã hoàn thành': 'Hoàn thành',
    }),
    'Biến dị': boolFlag(false),
    'Chi tiết': bloodDetailSchema,
    'Phân nhánh': depth > 0
      ? z.preprocess(x => (isPlainObj(x) ? x : {}), z.record(z.string(), makeBloodNode(depth - 1)).prefault({}))
      : z.preprocess(() => ({}), z.object({}).prefault({})),
  }).prefault({}),
);

const bloodlineSchema = z.preprocess(
  v => {
    if (typeof v === 'string') return { 'Danh xưng': v.trim() };
    if (!isPlainObj(v)) return {};
    return pickKeyMap(v, [
      ['Danh xưng', ['Danh Xưng', 'Tên']],
      ['Nguồn gốc', ['Nguồn Gốc']],
      ['Phân hệ', ['Phân Hệ']],
      ['Phẩm chất', ['Phẩm Chất', 'Độ hiếm', 'Độ Hiếm']],
      ['Bậc', ['bậc', 'Cấp bậc', 'Tier', 'tier']],
      ['Bậc tối đa', ['Bậc Tối Đa']],
      ['Độ thuần', ['Độ Thuần']],
      ['Cộng thuộc tính', ['Cộng Thuộc Tính']],
      ['Hiệu quả', ['Hiệu Quả', 'Hiệu ứng', 'Hiệu Ứng']],
      ['Điểm yếu', ['Điểm Yếu']],
      ['Điều kiện thăng bậc', ['Điều Kiện Thăng Bậc']],
      ['Hướng tiến hóa', ['Hướng Tiến Hóa']],
      ['Biến dị', ['Biến Dị']],
      ['Cây huyết mạch', ['Cây Huyết Mạch']],
      ['Mô tả', ['Mô Tả']],
    ]);
  },
  z.object({
    'Danh xưng': shortStr(120),
    'Nguồn gốc': shortStr(180),
    'Phân hệ': shortStr(80),
    'Phẩm chất': safeEnum(RARITY_14, 'Bạch Sắc', RARITY_ALIAS),
    'Bậc': numRange(1, 1, 9),
    'Bậc tối đa': numRange(5, 1, 9),
    'Độ thuần': numRange(0, 0, 100),
    'Cộng thuộc tính': statMapRecord,
    'Hiệu quả': strRecord(480, 'Hiệu quả'),
    'Điểm yếu': strList(10, 180),
    'Điều kiện thăng bậc': shortStr(360),
    'Hướng tiến hóa': shortStr(120),
    'Biến dị': strRecord(360, 'Biến dị'),
    'Cây huyết mạch': safeObj(z.object({
      'Tên': shortStr(120),
      'Trạng thái': safeEnum(['Hiện tại', 'Hoàn thành'], 'Hiện tại', { 'đã hoàn thành': 'Hoàn thành' }),
      'Phân nhánh': z.preprocess(x => (isPlainObj(x) ? x : {}), z.record(z.string(), makeBloodNode(7)).prefault({})),
    }).prefault({})),
    'Mô tả': shortStr(720),
  }).prefault({}),
);

const DAM_VAN_ENERGY = ['Trống', 'Ấm áp', 'Sung mãn', 'Tràn đầy'];
const damVanSchema = z.preprocess(
  v => {
    if (v === null || v === undefined) return {};
    if (typeof v === 'string') {
      const t = v.trim();
      if (!t || /^(?:chưa có|chưa khắc|chưa|không|không có|trống|none|n\/a|null|undefined|-+|\{\}|\[\])$/i.test(t)) {
        return {};
      }
      return { 'Trạng thái': 'Đã khắc', 'Hoa văn': t.slice(0, 240), 'Tầng': 1 };
    }
    if (!isPlainObj(v)) return {};
    const out = pickKeyMap(v, [
      ['Trạng thái', ['Trạng Thái', 'status', 'state']],
      ['Hoa văn', ['Hoa Văn', 'Tên', 'Danh xưng', 'pattern']],
      ['Vị trí', ['Vị Trí', 'location', 'pos']],
      ['Tầng', ['tầng', 'tier', 'level']],
      ['Số lần', ['Số Lần', 'count', 'times']],
      ['Năng lượng', ['Năng Lượng', 'energy']],
      ['Nhánh thuộc tính', ['Nhánh Thuộc Tính', 'Nhánh', 'branch']],
      ['Đã cộng', ['Đã Cộng', 'bonus', 'added']],
      ['Hiệu ứng', ['Hiệu Ứng', 'Mô tả', 'Mô Tả', 'effect', 'desc']],
    ]);
    if (out['Trạng thái'] === undefined || out['Trạng thái'] === null || String(out['Trạng thái']).trim() === '') {
      const hasData = (typeof out['Hoa văn'] === 'string' && !isEmptyPlaceholder(out['Hoa văn']))
        || (typeof out['Vị trí'] === 'string' && !isEmptyPlaceholder(out['Vị trí']))
        || (parseNumLike(out['Tầng']) || 0) > 0
        || (parseNumLike(out['Số lần']) || 0) > 0
        || (isPlainObj(out['Đã cộng']) && Object.values(out['Đã cộng']).some(x => (parseNumLike(x) || 0) > 0))
        || (typeof out['Năng lượng'] === 'string' && out['Năng lượng'].trim() && !/^(?:trống|khô cạn|nguội)$/i.test(out['Năng lượng'].trim()));
      if (hasData) out['Trạng thái'] = 'Đã khắc';
    }
    return out;
  },
  z.object({
    'Trạng thái': safeEnum(['Chưa khắc', 'Đã khắc'], 'Chưa khắc', {
      'chưa có': 'Chưa khắc',
      'chưa': 'Chưa khắc',
      'không': 'Chưa khắc',
      'có': 'Đã khắc',
      'đã có': 'Đã khắc',
      'kích hoạt': 'Đã khắc',
      'đã kích hoạt': 'Đã khắc',
      'thức tỉnh': 'Đã khắc',
      'đang hoạt động': 'Đã khắc',
      'hoạt động': 'Đã khắc',
    }),
    'Hoa văn': shortStr(240, ''),
    'Vị trí': shortStr(80, ''),
    'Tầng': numRange(0, 0, 4),
    'Số lần': numRange(0, 0, 9999),
    'Năng lượng': safeEnum(DAM_VAN_ENERGY, 'Trống', {
      'khô cạn': 'Trống',
      'nguội': 'Trống',
      'ấm': 'Ấm áp',
      'đầy': 'Tràn đầy',
    }),
    'Nhánh thuộc tính': shortStr(80, ''),
    'Đã cộng': statMapRecord,
    'Hiệu ứng': shortStr(480, ''),
  }).prefault({}),
).transform(dv => {
  if (dv['Trạng thái'] === 'Chưa khắc') {
    return {
      'Trạng thái': 'Chưa khắc',
      'Hoa văn': '',
      'Vị trí': '',
      'Tầng': 0,
      'Số lần': 0,
      'Năng lượng': 'Trống',
      'Nhánh thuộc tính': '',
      'Đã cộng': {},
      'Hiệu ứng': '',
    };
  }
  const clampedBonus = {};
  for (const [k, rawVal] of Object.entries(dv['Đã cộng'] || {})) {
    const cap = k === 'May mắn' ? 2 : 4;
    const val = Math.max(0, Math.min(cap, Number(rawVal) || 0));
    if (val > 0) clampedBonus[k] = val;
  }
  return {
    ...dv,
    'Tầng': Math.max(1, Math.min(4, Number(dv['Tầng']) || 1)),
    'Đã cộng': clampedBonus,
  };
});

const sexLifeSchema = z.preprocess(
  v => {
    if (!isPlainObj(v)) return {};
    return pickKeyMap(v, [
      ['Phát triển cơ thể', ['Phát Triển Cơ Thể']],
      ['Tư thế ưa thích', ['Tư Thế Ưa Thích']],
      ['Dâm văn', ['Dâm Văn', 'Dâm ấn', 'Dâm Ấn', 'Văn ấn', 'Văn Ấn']],
      ['Độ sa ngã', ['Độ Sa Ngã']],
      ['Cúp ngực', ['Cúp Ngực']],
      ['Sở thích tình dục', ['Sở Thích Tình Dục']],
      ['Đánh giá chung', ['Đánh Giá Chung']],
    ]);
  },
  z.object({
    'Phát triển cơ thể': safeObj(z.object({
      'Âm đạo': shortStr(360, 'Chưa khai phá'),
      'Khuôn mặt': shortStr(360, 'Chưa khai phá'),
      'Mông': shortStr(360, 'Chưa khai phá'),
      'Chân': shortStr(360, 'Chưa khai phá'),
      'Tay': shortStr(360, 'Chưa khai phá'),
      'Hậu môn': shortStr(360, 'Chưa khai phá'),
      'Miệng': shortStr(360, 'Chưa khai phá'),
      'Ngực': shortStr(360, 'Chưa khai phá'),
    }).prefault({})),
    'Tư thế ưa thích': z.preprocess(
      v => {
        if (v === null || v === undefined) return undefined;
        if (Array.isArray(v)) return v.map(x => String(x ?? '').trim()).filter(Boolean).join(', ');
        if (typeof v === 'string') {
          const s = v.trim();
          if (s.startsWith('[') && s.endsWith(']')) {
            try {
              const arr = JSON.parse(s);
              if (Array.isArray(arr)) return arr.map(x => String(x ?? '').trim()).filter(Boolean).join(', ');
            } catch {}
          }
          return s;
        }
        return String(v);
      },
      shortStr(240, 'Chưa rõ'),
    ),
    'Dâm văn': damVanSchema,
    'Độ sa ngã': numRange(0, 0, 100),
    'Cúp ngực': shortStr(24, 'Chưa rõ'),
    'Sở thích tình dục': strRecord(240, 'Sở thích'),
    'Đánh giá chung': shortStr(360, 'Chưa có'),
  }).prefault({}),
);

const coerceCharacterInput = raw => {
  if (!isPlainObj(raw)) return {};
  const out = pickKeyMap(raw, [
    ['Loại nhân vật', ['Loại Nhân Vật', 'Loại']],
    ['Căn cứ thiết lập', ['Căn Cứ Thiết Lập']],
    ['Danh xưng', ['Danh Xưng', 'Họ tên', 'Họ Tên', 'Tên', 'name']],
    ['Thân phận', ['Thân Phận']],
    ['Thế lực trực thuộc', ['Thế Lực Trực Thuộc', 'Phe phái', 'Phe Phái', 'Thế lực', 'Thế Lực', 'Lạc Viên trực thuộc']],
    ['Vị trí hiện tại', ['Vị Trí Hiện Tại', 'Vị trí', 'Vị Trí']],
    ['Hiện diện', ['Hiện Diện']],
    ['Vị giai', ['Vị Giai']],
    ['Cấp độ', ['Cấp Độ']],
    ['Cường độ sinh học', ['Cường Độ Sinh Học']],
    ['Tình trạng', ['Tình Trạng']],
    ['Giới tính', ['Giới Tính']],
    ['Tuổi', ['tuổi', 'age']],
    ['Tính cách', ['Tính Cách', 'Điểm đặc trưng', 'Đặc trưng']],
    ['Sở thích', ['Sở Thích']],
    ['Ngoại hình', ['Ngoại Hình', 'Mô tả ngoại hình', 'Mô Tả Ngoại Hình']],
    ['Giới thiệu', ['Giới Thiệu', 'Giới thiệu nhân vật', 'Giới Thiệu Nhân Vật', 'Mô tả', 'Mô Tả']],
    ['Suy nghĩ nội tâm', ['Suy Nghĩ Nội Tâm', 'Nội tâm', 'Tâm lý']],
    ['Tin cậy', ['Tin Cậy', 'Tin_cậy', 'tin_cay']],
    ['Ái mộ', ['Ái Mộ', 'Ái_mộ', 'ai_mo']],
    ['Quan hệ chính thức', ['Quan Hệ Chính Thức']],
    ['Điểm tiến giai', ['Điểm Tiến Giai', 'GP']],
    ['Chủng tộc', ['Chủng Tộc', 'race', 'Race']],
    ['Lục vi', ['Lục Vi']],
    ['Lục vi chân thực', ['Lục Vi Chân Thực']],
    ['Thuộc tính phái sinh', ['Thuộc Tính Phái Sinh', 'Chỉ số phái sinh', 'Chỉ Số Phái Sinh']],
    ['Nghề chính', ['Nghề Chính', 'Nghề nghiệp', 'Nghề Nghiệp']],
    ['Nghề kiêm nhiệm', ['Nghề Kiêm Nhiệm']],
    ['Huyết thống', ['Huyết Thống']],
    ['Thiên phú', ['Thiên Phú']],
    ['Kỹ năng', ['Kỹ Năng']],
    ['Buff đặc tính', ['Buff Đặc Tính', 'Buff']],
    ['Trang bị', ['Trang Bị', 'Vũ khí và trang bị', 'Vũ Khí Và Trang Bị']],
    ['Túi đồ', ['Túi Đồ']],
    ['Đời sống tình dục', ['Đời Sống Tình Dục']],
  ]);
  // Làm phẳng trường hợp AI lồng nhầm "Trạng thái", "Quan hệ", "Bảng chỉ số", "Thông tin cơ bản"
  const st = isPlainObj(raw['Trạng thái']) ? raw['Trạng thái'] : (isPlainObj(raw['Vị Trí Và Trạng Thái']) ? raw['Vị Trí Và Trạng Thái'] : null);
  if (st) {
    if (out['Hiện diện'] === undefined && (st['Hiện diện'] || st['Hiện Diện'])) out['Hiện diện'] = st['Hiện diện'] || st['Hiện Diện'];
    if (!out['Vị trí hiện tại'] && (st['Vị trí hiện tại'] || st['Vị trí'] || st['Vị Trí Hiện Tại'] || st['Vị Trí'])) out['Vị trí hiện tại'] = st['Vị trí hiện tại'] || st['Vị trí'] || st['Vị Trí Hiện Tại'] || st['Vị Trí'];
    if (out['Tình trạng'] === undefined && (st['Tình trạng'] || st['Tình Trạng'])) out['Tình trạng'] = st['Tình trạng'] || st['Tình Trạng'];
    if (!out['Suy nghĩ nội tâm']) {
      const inner = [st['Suy nghĩ nội tâm'], st['Tâm lý'], st['Thái độ với nhân vật chính']].filter(x => typeof x === 'string' && x.trim()).join(' — ');
      if (inner) out['Suy nghĩ nội tâm'] = inner;
    }
  }
  const rel = isPlainObj(raw['Quan hệ']) ? raw['Quan hệ'] : null;
  if (rel) {
    if (out['Quan hệ chính thức'] === undefined && (rel['Quan hệ chính thức'] || rel['Quan Hệ Chính Thức'])) out['Quan hệ chính thức'] = rel['Quan hệ chính thức'] || rel['Quan Hệ Chính Thức'];
    if (out['Tin cậy'] === undefined) out['Tin cậy'] = rel['Tin cậy'] ?? rel['Tin Cậy'] ?? rel['Tin_cậy'];
    if (out['Ái mộ'] === undefined) out['Ái mộ'] = rel['Ái mộ'] ?? rel['Ái Mộ'] ?? rel['Ái_mộ'];
    if (!out['Giới thiệu'] && typeof rel['Đánh giá'] === 'string' && rel['Đánh giá'].trim()) out['Giới thiệu'] = rel['Đánh giá'].trim();
  }
  const sbox = isPlainObj(raw['Bảng chỉ số']) ? raw['Bảng chỉ số'] : (isPlainObj(raw['Bảng Chỉ Số']) ? raw['Bảng Chỉ Số'] : null);
  if (sbox) {
    if (out['HP'] === undefined && sbox['HP'] !== undefined) out['HP'] = sbox['HP'];
    if (out['EP'] === undefined && sbox['EP'] !== undefined) out['EP'] = sbox['EP'];
    if (out['Lục vi'] === undefined && (sbox['Lục vi'] || sbox['Lục Vi'])) out['Lục vi'] = sbox['Lục vi'] || sbox['Lục Vi'];
    if (out['Lục vi chân thực'] === undefined && (sbox['Lục vi chân thực'] || sbox['Lục Vi Chân Thực'])) out['Lục vi chân thực'] = sbox['Lục vi chân thực'] || sbox['Lục Vi Chân Thực'];
    if (out['Thuộc tính phái sinh'] === undefined && (sbox['Thuộc tính phái sinh'] || sbox['Thuộc Tính Phái Sinh'])) out['Thuộc tính phái sinh'] = sbox['Thuộc tính phái sinh'] || sbox['Thuộc Tính Phái Sinh'];
  }
  const ibox = isPlainObj(raw['Thông tin cơ bản']) ? raw['Thông tin cơ bản'] : (isPlainObj(raw['Thông Tin Cơ Bản']) ? raw['Thông Tin Cơ Bản'] : null);
  if (ibox) {
    const iPairs = [
      ['Danh xưng', ['Danh xưng', 'Danh Xưng', 'Họ tên', 'Họ Tên']],
      ['Chủng tộc', ['Chủng tộc', 'Chủng Tộc']],
      ['Thân phận', ['Thân phận', 'Thân Phận']],
      ['Vị giai', ['Vị giai', 'Vị Giai']],
      ['Cấp độ', ['Cấp độ', 'Cấp Độ']],
      ['Cường độ sinh học', ['Cường độ sinh học', 'Cường Độ Sinh Học']],
      ['Giới tính', ['Giới tính', 'Giới Tính']],
      ['Tuổi', ['Tuổi', 'tuổi']],
      ['Ngoại hình', ['Ngoại hình', 'Ngoại Hình']],
    ];
    for (const [tgt, ks] of iPairs) {
      if (out[tgt] !== undefined && out[tgt] !== null && out[tgt] !== '') continue;
      for (const ik of ks) {
        if (ibox[ik] !== undefined && ibox[ik] !== null && ibox[ik] !== '') { out[tgt] = ibox[ik]; break; }
      }
    }
  }
  if (out['HP'] === undefined && (raw.HP_Cur !== undefined || raw.HP_Max !== undefined)) {
    out['HP'] = { 'Hiện tại': raw.HP_Cur ?? raw.HP_Max, 'Tối đa': raw.HP_Max ?? raw.HP_Cur };
  }
  if (out['EP'] === undefined && (raw.EP_Cur !== undefined || raw.EP_Max !== undefined)) {
    out['EP'] = { 'Hiện tại': raw.EP_Cur ?? raw.EP_Max, 'Tối đa': raw.EP_Max ?? raw.EP_Cur };
  }
  return out;
};

const characterSchema = z.preprocess(
  coerceCharacterInput,
  z.object({
    'Loại nhân vật': safeEnum(['NPC', 'Khế Ước Giả', 'Tùy tùng'], 'NPC'),
    'Căn cứ thiết lập': safeEnum(['Nguyên văn', 'Suy luận', 'Quy tắc thẻ'], 'Suy luận'),
    'Danh xưng': shortStr(120),
    'Chủng tộc': shortStr(80, 'Nhân loại'),
    'Thân phận': shortStr(180),
    'Thế lực trực thuộc': shortStr(120, 'Không'),
    'Vị trí hiện tại': shortStr(180),
    'Hiện diện': safeEnum(['Tại tràng', 'Đã rời đi'], 'Tại tràng'),
    'Vị giai': safeEnum(VI_GIAI_13, 'Nhất giai'),
    'Cấp độ': numRange(1, 1, 200),
    'Cường độ sinh học': safeEnum(BIO_TIER_14, 'T1 Binh tốt', null, resolveBioTier),
    'Tình trạng': safeEnum(['Khỏe mạnh', 'Bị thương', 'Trọng thương', 'Trúng độc', 'Hôn mê', 'Tử vong'], 'Khỏe mạnh', {
      'bình thường': 'Khỏe mạnh', 'chết': 'Tử vong', 'đã chết': 'Tử vong',
    }, resolveCondition),
    'Giới tính': safeEnum(['Nam', 'Nữ', 'Khác'], 'Khác', { 'male': 'Nam', 'female': 'Nữ' }),
    'Tuổi': z.union([z.number(), z.string()]).transform(v => {
      const s = typeof v === 'number' ? (Number.isFinite(v) ? String(Math.trunc(v)) : '') : v.trim();
      return s ? s.slice(0, 24) : 'Chưa rõ';
    }).prefault('Chưa rõ').catch('Chưa rõ'),
    'Tính cách': shortStr(240),
    'Sở thích': shortStr(240),
    'Ngoại hình': shortStr(720),
    'Giới thiệu': shortStr(720),
    'Suy nghĩ nội tâm': shortStr(720),
    'Tin cậy': numRange(0, -100, 100),
    'Ái mộ': numRange(0, 0, 100),
    'Quan hệ chính thức': safeEnum(OFFICIAL_RELATIONS, 'Xa lạ'),
    'Điểm tiến giai': intNum(0).transform(v => Math.max(v, 0)),
    'HP': pairedStat(100),
    'EP': pairedStat(50),
    'Lục vi': sixStatsSchema(5, 999999),
    'Lục vi chân thực': sixStatsSchema(0, 999999).optional(),
    'Thuộc tính phái sinh': derivedStatsSchema,
    'Nghề chính': professionSchema,
    'Nghề kiêm nhiệm': objRecord(professionSchema, 'Nghề phụ'),
    'Huyết thống': objRecord(bloodlineSchema, 'Huyết thống').optional(),
    'Thiên phú': objRecord(abilitySchema, 'Thiên phú'),
    'Kỹ năng': objRecord(skillSchema, 'Kỹ năng'),
    'Buff đặc tính': objRecord(abilitySchema, 'Buff'),
    'Trang bị': equipSlotsSchema,
    'Túi đồ': objRecord(itemSchema, 'Vật phẩm').transform(filterValidItems),
    'Đời sống tình dục': sexLifeSchema.optional(),
  }).prefault({}).transform(c => {
    const isDeadByHp = !!(c['HP'] && c['HP']['Tối đa'] > 0 && c['HP']['Hiện tại'] <= 0);
    const effCondition = isDeadByHp ? 'Tử vong' : c['Tình trạng'];
    const away = c['Hiện diện'] === 'Đã rời đi' || effCondition === 'Tử vong';
    const ageMatch = String(c['Tuổi']).match(/\d+/);
    const ageNum = ageMatch ? Number(ageMatch[0]) : NaN;
    const ageTxt = [c['Tuổi']].join(' ');
    const isMinor = Number.isFinite(ageNum) ? ageNum < 16 : MINOR_RE.test(ageTxt);
    const allowSex = c['Giới tính'] === 'Nữ' && !isMinor;
    // Tự tính phái sinh khi cả 4 số đều 0/trống, hoặc chỉ bù khóa bị bỏ sót (GIỮ NGUYÊN 0 tường minh, vd Boss Phase 3 DEF=0)
    const derived = finalizeDerived(
      c['Thuộc tính phái sinh'], c['Lục vi'], c['Lục vi chân thực'],
      c['Nghề chính'], c['Nghề kiêm nhiệm'], c['Huyết thống'], c['Trang bị'], c['Buff đặc tính'],
    );
    const out = {
      ...c,
      'Tình trạng': effCondition,
      'Thuộc tính phái sinh': derived,
      'Suy nghĩ nội tâm': away ? '' : c['Suy nghĩ nội tâm'],
    };
    if (out['Lục vi chân thực'] && !hasAnyStat(out['Lục vi chân thực'])) delete out['Lục vi chân thực'];
    if (out['Huyết thống'] && Object.keys(out['Huyết thống']).length === 0) delete out['Huyết thống'];
    if (!allowSex) delete out['Đời sống tình dục'];
    return out;
  }),
);

const QUEST_STATUS_PRIO = { 'Chờ kết toán': 4, 'Đang tiến hành': 3, 'Hoàn thành': 2, 'Thất bại': 1, 'Chưa nhận': 0 };
const resolveQuestStatus = (_raw, low) => {
  if (low.includes('chờ kết toán') || low.includes('chờ tổng kết')) return 'Chờ kết toán';
  if (low.includes('thất bại') || low.includes('hết hạn')) return 'Thất bại';
  if (low.includes('hoàn thành') || low.includes('đã xong')) return 'Hoàn thành';
  if (low.includes('đang tiến hành') || low.includes('đang làm') || low.includes('đang thực hiện')) return 'Đang tiến hành';
  if (low.includes('chưa nhận') || low.includes('chưa kích hoạt')) return 'Chưa nhận';
  return undefined;
};
const pickQuestFields = o => pickKeyMap(o, [
  ['Tên', ['Danh xưng', 'Danh Xưng', 'Tên nhiệm vụ', 'Tên Nhiệm Vụ', 'name', 'title']],
  ['Mục tiêu', ['Mục Tiêu', 'Mô tả', 'Mô Tả', 'Nội dung', 'Nội Dung']],
  ['Gợi ý', ['Gợi Ý', 'Manh mối']],
  ['Hình phạt', ['Hình Phạt', 'Phạt']],
  ['Thời hạn', ['Thời Hạn', 'Hạn']],
  ['Tiến độ', ['Tiến Độ']],
  ['Trạng thái', ['Trạng Thái', 'status']],
]);
const questSchema = z.preprocess(
  v => {
    if (!isPlainObj(v)) return {};
    const flat = pickQuestFields(v);
    const hasFlatKey = ['Tên', 'Mục tiêu', 'Gợi ý', 'Hình phạt', 'Thời hạn', 'Tiến độ', 'Trạng thái']
      .some(k => flat[k] !== undefined && !isPlainObj(flat[k]));
    if (hasFlatKey) return flat;
    const kids = Object.entries(v).filter(([, x]) => isPlainObj(x));
    if (kids.length === 0) return {};
    if (kids.length === 1) {
      const [kn, ko] = kids[0];
      const pf = pickQuestFields(ko);
      return { ...pf, 'Tên': pf['Tên'] || kn };
    }
    const items = kids.map(([kn, ko]) => {
      const pf = pickQuestFields(ko);
      return { ...pf, 'Tên': String(pf['Tên'] || kn).trim() };
    });
    const joinF = field => items
      .map(it => {
        const val = String(it[field] ?? '').trim();
        return val ? `[${it['Tên']}] ${val}` : '';
      })
      .filter(Boolean)
      .join(' | ');
    let bestStatus = items[0]['Trạng thái'] || 'Đang tiến hành';
    let bestScore = -1;
    for (const it of items) {
      const rawSt = String(it['Trạng thái'] || '').trim();
      const canon = resolveQuestStatus(rawSt, normFold(rawSt)) || rawSt;
      const sc = QUEST_STATUS_PRIO[canon] ?? 0;
      if (sc > bestScore) { bestScore = sc; bestStatus = canon || rawSt; }
    }
    return {
      'Tên': items.map(it => it['Tên']).filter(Boolean).join(' | '),
      'Mục tiêu': joinF('Mục tiêu'),
      'Gợi ý': joinF('Gợi ý'),
      'Hình phạt': joinF('Hình phạt'),
      'Thời hạn': joinF('Thời hạn'),
      'Tiến độ': joinF('Tiến độ'),
      'Trạng thái': bestStatus,
    };
  },
  z.object({
    'Tên': shortStr(180),
    'Mục tiêu': shortStr(720),
    'Gợi ý': shortStr(480),
    'Hình phạt': shortStr(360),
    'Thời hạn': shortStr(120),
    'Tiến độ': shortStr(240),
    'Trạng thái': safeEnum(['Chưa nhận', 'Đang tiến hành', 'Chờ kết toán', 'Hoàn thành', 'Thất bại'], 'Chưa nhận', {
      'đã hoàn thành, chờ kết toán': 'Chờ kết toán',
      'chờ tổng kết': 'Chờ kết toán',
      'đã hoàn thành': 'Hoàn thành',
    }, resolveQuestStatus),
  }).prefault({}),
);

const chestSchema = z.preprocess(
  v => (isPlainObj(v) ? pickKeyMap(v, [
    ['Danh xưng', ['Danh Xưng', 'Tên']],
    ['Phẩm chất', ['Phẩm Chất', 'Độ hiếm']],
    ['Nguồn gốc thế giới', ['Nguồn Gốc Thế Giới']],
    ['Nguồn gốc kẻ địch', ['Nguồn Gốc Kẻ Địch']],
    ['Loại rương', ['Loại Rương', 'Loại']],
    ['Số lượng', ['Số Lượng']],
    ['Mô tả', ['Mô Tả']],
  ]) : {}),
  z.object({
    'Danh xưng': shortStr(120),
    'Phẩm chất': safeEnum(RARITY_14, 'Bạch Sắc', RARITY_ALIAS),
    'Nguồn gốc thế giới': shortStr(120),
    'Nguồn gốc kẻ địch': shortStr(120),
    'Loại rương': safeEnum(CHEST_TYPES, 'Rương phổ thông', CHEST_ALIAS, resolveChestType),
    'Số lượng': numRange(1, 0, 9999),
    'Mô tả': shortStr(480),
  }).prefault({}),
);

const titleSchema = z.preprocess(
  v => (isPlainObj(v) ? pickKeyMap(v, [
    ['Danh xưng', ['Danh Xưng', 'Tên']],
    ['Thời gian nhận', ['Thời Gian Nhận']],
    ['Nguồn gốc', ['Nguồn Gốc']],
    ['Hiệu ứng', ['Hiệu Ứng']],
    ['Mô tả', ['Mô Tả']],
    ['Phẩm cấp', ['Phẩm Cấp']],
    ['Đang đeo', ['Đang Đeo']],
  ]) : {}),
  z.object({
    'Danh xưng': shortStr(120),
    'Thời gian nhận': shortStr(80),
    'Nguồn gốc': shortStr(180),
    'Hiệu ứng': shortStr(480),
    'Mô tả': shortStr(480),
    'Phẩm cấp': safeEnum(GRADE_12, 'F', GRADE_ALIAS, resolveGrade),
    'Đang đeo': boolFlag(false),
  }).prefault({}),
);

const achievementSchema = z.preprocess(
  v => (isPlainObj(v) ? pickKeyMap(v, [
    ['Danh xưng', ['Danh Xưng', 'Tên']],
    ['Loại hình', ['Loại Hình']],
    ['Phẩm cấp', ['Phẩm Cấp']],
    ['Trạng thái', ['Trạng Thái']],
    ['Tiến độ', ['Tiến Độ']],
    ['Phần thưởng', ['Phần Thưởng']],
    ['Thời gian nhận', ['Thời Gian Nhận']],
    ['Nguồn gốc', ['Nguồn Gốc']],
    ['Mô tả', ['Mô Tả']],
  ]) : {}),
  z.object({
    'Danh xưng': shortStr(120),
    'Loại hình': safeEnum(['Cột mốc', 'Tích lũy', 'Thử thách', 'Thu thập', 'Khám phá', 'Xã giao'], 'Cột mốc', null, (_raw, low) => {
      if (low.includes('tích lũy') || low.includes('tiêu diệt')) return 'Tích lũy';
      if (low.includes('thử thách') || low.includes('kỹ xảo')) return 'Thử thách';
      if (low.includes('thu thập') || low.includes('sưu tập')) return 'Thu thập';
      if (low.includes('khám phá') || low.includes('trứng phục sinh') || low.includes('bí mật')) return 'Khám phá';
      if (low.includes('xã giao') || low.includes('quan hệ')) return 'Xã giao';
      if (low.includes('cột mốc') || low.includes('tiến độ')) return 'Cột mốc';
      return undefined;
    }),
    'Phẩm cấp': safeEnum(GRADE_12, 'C', GRADE_ALIAS, resolveGrade),
    'Trạng thái': safeEnum(['Chưa đạt', 'Đã đạt'], 'Đã đạt'),
    'Tiến độ': shortStr(60, '1/1'),
    'Phần thưởng': shortStr(360),
    'Thời gian nhận': shortStr(80),
    'Nguồn gốc': shortStr(180),
    'Mô tả': shortStr(480),
  }).prefault({}),
);

const factionSchema = z.preprocess(
  v => (isPlainObj(v) ? pickKeyMap(v, [
    ['Danh xưng', ['Danh Xưng', 'Tên']],
    ['Thế giới', ['Thế Giới']],
    ['Chỉ số danh vọng', ['Chỉ Số Danh Vọng', 'Danh vọng']],
    ['Cấp độ danh vọng', ['Cấp Độ Danh Vọng']],
    ['Thủ lĩnh', ['Thủ Lĩnh']],
    ['Đặc tính', ['Đặc Tính']],
    ['Mô tả', ['Mô Tả']],
    ['Thành viên quan trọng', ['Thành Viên Quan Trọng']],
  ]) : {}),
  z.object({
    'Danh xưng': shortStr(120),
    'Thế giới': shortStr(120),
    'Chỉ số danh vọng': numRange(50, 0, 100),
    'Cấp độ danh vọng': safeEnum(['Tử địch', 'Địch đối', 'Lạnh nhạt', 'Trung lập', 'Thân thiện', 'Kính ngưỡng', 'Sùng bái'], 'Trung lập'),
    'Thủ lĩnh': shortStr(120, 'Chưa rõ'),
    'Đặc tính': shortStr(360),
    'Mô tả': shortStr(480),
    'Thành viên quan trọng': strRecord(360, 'Thành viên'),
  }).prefault({}).transform(f => ({
    ...f,
    'Cấp độ danh vọng': fameRankByScore(f['Chỉ số danh vọng']),
  })),
);

const guildBuffSchema = z.preprocess(
  v => (isPlainObj(v) ? pickKeyMap(v, [
    ['Danh xưng', ['Danh Xưng', 'Tên']],
    ['Cấp mở khóa', ['Cấp Mở Khóa', 'Cấp']],
    ['Hiệu ứng', ['Hiệu Ứng', 'Hiệu quả']],
    ['Mô tả', ['Mô Tả']],
  ]) : {}),
  z.object({
    'Danh xưng': shortStr(120),
    'Cấp mở khóa': safeEnum(GUILD_RANKS.slice(1), 'F'),
    'Hiệu ứng': shortStr(480),
    'Mô tả': shortStr(480),
  }).prefault({}),
);

const guildMemberSchema = z.preprocess(
  v => (isPlainObj(v) ? pickKeyMap(v, [
    ['Danh xưng', ['Danh Xưng', 'Họ tên', 'Họ Tên', 'Tên']],
    ['Chức vụ', ['Chức Vụ', 'Vai trò']],
    ['Loại', ['Loại hình', 'Loại nhân vật']],
    ['Vị giai', ['Vị Giai']],
    ['Cấp độ', ['Cấp Độ']],
    ['Nghề nghiệp', ['Nghề Nghiệp', 'Nghề chính']],
    ['Trạng thái', ['Trạng Thái']],
    ['Ghi chú', ['Ghi Chú']],
  ]) : {}),
  z.object({
    'Danh xưng': shortStr(120),
    'Chức vụ': safeEnum(['Đoàn trưởng', 'Phó đoàn', 'Thành viên'], 'Thành viên'),
    'Loại': safeEnum(['Khế Ước Giả', 'Tùy tùng', 'NPC công chứng'], 'NPC công chứng'),
    'Vị giai': safeEnum(VI_GIAI_13, 'Nhất giai'),
    'Cấp độ': numRange(1, 1, 200),
    'Nghề nghiệp': shortStr(120),
    'Trạng thái': safeEnum(['Xuất chiến', 'Dự bị', 'Trú Lạc Viên', 'Bị thương'], 'Dự bị'),
    'Ghi chú': shortStr(360),
  }).prefault({}),
);

// ============================================================
// Main Schema (10 Layers)
// ============================================================
export const Schema = safeObj(z.object({
  // ---- Tầng 1 · Thế giới ----
  'Thế giới': safeObj(z.object({
    'Tên thế giới': shortStr(120, 'Trung tâm Lạc Viên'),
    'Loại thế giới': safeEnum(['Trung tâm', 'Phái sinh', 'Ma cải', 'Nguyên bản', 'Chiến tranh', 'Thí luyện', 'Hiện thực'], 'Trung tâm'),
    'Trạng thái dị thường': safeEnum(['Bình thường', 'Dị thường'], 'Bình thường'),
    'Vị trí hiện tại': shortStr(180, 'Trung tâm Lạc Viên · Phòng chuyên thuộc'),
    'Thời gian hiện tại': shortStr(80, 'Năm 0001 · Tháng 01 · Ngày 01 · 08:16'),
    'Mô tả môi trường': shortStr(480, 'Đại sảnh tĩnh lặng tại Trung tâm Lạc Viên'),
    'Mốc thời gian': shortStr(120, 'Tự do khám phá'),
    'Độ khó': numRange(0, 0, 200),
    'Chiến lực đỉnh cao': shortStr(240),
    'Thang chiến lực': shortStr(360),
    'Khu vực giới hạn': shortStr(240),
    'Nguồn gốc thế giới': decRange(0, 0, 300),
  }).prefault({})),

  // ---- Tầng 2 · Nhân vật chính ----
  'Nhân vật chính': safeObj(z.object({
    'Thông tin cơ bản': safeObj(z.object({
      'Họ tên': shortStr(120, '{{user}}'),
      'Số hiệu': shortStr(40),
      'Danh hiệu': shortStr(120),
      'Thân phận': safeEnum(['Khế Ước Giả', 'Liệp Sát Giả', 'Tài Quyết Giả', 'Chức Công Giả'], 'Khế Ước Giả'),
      'Chủng tộc': shortStr(80, 'Nhân loại'),
      'Ngoại hình': shortStr(1200),
      'Lạc Viên trực thuộc': shortStr(80, 'Luân Hồi Lạc Viên'),
      'Vị giai': safeEnum(VI_GIAI_13, 'Nhất giai'),
      'Xếp hạng đấu trường': shortStr(60, 'Chưa tham gia'),
      'Cấp độ': numRange(1, 1, 200),
      'Cấp độ Lạc Ấn': numRange(1, 1, 200),
      'Cường độ sinh học': safeEnum(BIO_TIER_14, 'T1 Binh tốt', null, resolveBioTier),
    }).prefault({})),

    'Tài nguyên': z.preprocess(
      v => {
        if (!isPlainObj(v)) return {};
        return pickKeyMap(v, [
          ['Điểm tiến giai', ['Điểm Tiến Giai', 'GP', 'gp']],
          ['Điểm kỹ năng', ['Điểm Kỹ Năng', 'SP', 'sp']],
          ['Điểm kỹ năng vàng', ['Điểm Kỹ Năng Vàng']],
          ['Điểm thuộc tính', ['Điểm Thuộc Tính', 'AP', 'ap']],
          ['Điểm thuộc tính chân thực', ['Điểm Thuộc Tính Chân Thực', 'Điểm thuộc tính chân thực (Chưa phân bổ)', 'Điểm Thuộc Tính Chân Thực (Chưa Phân Bổ)']],
          ['Lạc Viên Tệ', ['Tiền Lạc Viên', 'LVT']],
          ['Linh hồn Tệ', ['Tiền Linh Hồn', 'Linh Hồn Tệ', 'LHT']],
          ['Công huân Liệp Sát', ['Công Huân Liệp Sát', 'Công huân']],
          ['Điểm đấu trường', ['Điểm Đấu Trường', 'Điểm số đấu trường']],
        ]);
      },
      z.object({
        'Điểm tiến giai': intNum(0).transform(v => Math.max(v, 0)),
        'Điểm kỹ năng': intNum(0).transform(v => Math.max(v, 0)),
        'Điểm kỹ năng vàng': intNum(0).transform(v => Math.max(v, 0)),
        'Điểm thuộc tính': intNum(0).transform(v => Math.max(v, 0)),
        'Điểm thuộc tính chân thực': intNum(0).transform(v => Math.max(v, 0)),
        'Lạc Viên Tệ': intNum(0).transform(v => Math.max(v, 0)),
        'Linh hồn Tệ': intNum(0).transform(v => Math.max(v, 0)),
        'Công huân Liệp Sát': intNum(0).transform(v => Math.max(v, 0)),
        'Điểm đấu trường': intNum(0).transform(v => Math.max(v, 0)),
      }).prefault({}),
    ),

    'Trạng thái': safeObj(z.object({
      'Tình trạng': safeEnum(['Khỏe mạnh', 'Bị thương', 'Trọng thương', 'Trúng độc', 'Hôn mê', 'Tử vong'], 'Khỏe mạnh', { 'bình thường': 'Khỏe mạnh' }, resolveCondition),
      'Mục tiêu giao tranh': shortStr(120, 'Không'),
      'Chênh lệch áp chế': numRange(0, -13, 13),
    }).prefault({})),

    'Bảng chỉ số': safeObj(z.object({
      'HP': pairedStat(100),
      'EP': pairedStat(50),
      'Lục vi': sixStatsSchema(5, 999999, 1),
      'Lục vi chân thực': sixStatsSchema(0, 999999),
      'Thuộc tính phái sinh': derivedStatsSchema,
    }).prefault({})),

    'Nghề chính': professionSchema,
    'Nghề kiêm nhiệm': objRecord(professionSchema, 'Nghề phụ'),
    'Huyết thống': objRecord(bloodlineSchema, 'Huyết thống'),
    'Thiên phú': objRecord(abilitySchema, 'Thiên phú'),
    'Trang bị': equipSlotsSchema,
    'Kỹ năng': objRecord(skillSchema, 'Kỹ năng'),
    'Buff đặc tính': objRecord(abilitySchema, 'Buff'),
  }).prefault({})),

  // ---- Tầng 3 · Nhiệm vụ ----
  'Nhiệm vụ': safeObj(z.object({
    'Chính tuyến': questSchema,
    'Phụ tuyến': questSchema,
    'Nhiệm vụ ẩn': questSchema,
  }).prefault({})),

  // ---- Tầng 4 · Mạo hiểm đoàn ----
  'Mạo hiểm đoàn': safeObj(z.object({
    'Tên đoàn': shortStr(120),
    'Cấp độ': safeEnum(GUILD_RANKS, 'Chưa lập'),
    'Đoàn trưởng': shortStr(120),
    'Vai trò của nhân vật chính': shortStr(60),
    'EXP hiện tại': intNum(0).transform(v => Math.max(v, 0)),
    'EXP cần': intNum(0),
    'Số thành viên tối đa': intNum(0),
    'Giới hạn xuất chiến': intNum(0),
    'Huy chương đoàn': intNum(0).transform(v => Math.max(v, 0)),
    'Khẩu hiệu': shortStr(240),
    'Mô tả': shortStr(480),
    'Buff đoàn đội': objRecord(guildBuffSchema, 'Buff đoàn'),
    'Thành viên': objRecord(guildMemberSchema, 'Thành viên'),
  }).prefault({}).transform(g => {
    const spec = GUILD_SPEC[g['Cấp độ']] || GUILD_SPEC['Chưa lập'];
    return {
      ...g,
      'EXP cần': spec.exp,
      'Số thành viên tối đa': spec.maxMem,
      'Giới hạn xuất chiến': spec.maxDeploy,
    };
  })),

  // ---- Tầng 5 · Kho danh hiệu ----
  'Kho danh hiệu': objRecord(titleSchema, 'Danh hiệu'),

  // ---- Tầng 6 · Hệ thống thành tựu ----
  'Hệ thống thành tựu': objRecord(achievementSchema, 'Thành tựu'),

  // ---- Tầng 7 · Hệ thống danh vọng ----
  'Hệ thống danh vọng': objRecord(factionSchema, 'Thế lực'),

  // ---- Tầng 8 · Hồ sơ nhân vật ----
  'Hồ sơ nhân vật': objRecord(characterSchema, 'Nhân vật'),

  // ---- Tầng 9 · Túi đồ & Kho rương báu ----
  'Túi đồ': objRecord(itemSchema, 'Vật phẩm').transform(filterValidItems),
  'Kho rương báu': objRecord(chestSchema, 'Rương báu').transform(filterValidItems),

  // ---- Tầng 10 · Cờ cột mốc ----
  'Cờ cột mốc': safeObj(z.object({
    'Đã đồng bộ mở đầu': boolFlag(false),
    'Đã dung hợp nghề': boolFlag(false),
    'Bích chướng đã nhận': z.preprocess(v => (isPlainObj(v) ? v : {}), z.record(z.string(), boolFlag(false)).prefault({})),
    'Chân thực đã thức tỉnh': z.preprocess(
      v => {
        if (!isPlainObj(v)) return {};
        const out = {};
        const byLow = new Map(STAT_NAMES.map(s => [s.toLowerCase(), s]));
        for (const [k, val] of Object.entries(v)) {
          const canon = byLow.get(normFold(k));
          if (canon) out[canon] = val;
        }
        return out;
      },
      z.partialRecord(z.enum(STAT_NAMES), boolFlag(false)).prefault({}),
    ),
    'Phản hồi tư dưỡng': z.preprocess(v => (isPlainObj(v) ? v : {}), z.record(z.string(), shortStr(60)).prefault({})),
  }).prefault({})),
}).prefault({})).transform(root => {
  // 1. Suy ra Danh hiệu đang đeo từ Kho danh hiệu (nếu nhiều danh hiệu cùng Đang đeo: true → ưu tiên danh hiệu mới đổi & tắt danh hiệu cũ)
  const titles = Object.values(root['Kho danh hiệu'] || {});
  const equippedList = titles.filter(t => t && t['Đang đeo'] === true && t['Danh xưng']);
  const mc = root['Nhân vật chính'];
  const curTitle = String(mc['Thông tin cơ bản']['Danh hiệu'] || '').trim();
  if (equippedList.length > 0) {
    const chosen = equippedList.length > 1
      ? (equippedList.find(t => normFold(t['Danh xưng']) !== normFold(curTitle)) || equippedList[0])
      : equippedList[0];
    for (const t of equippedList) {
      if (t !== chosen) t['Đang đeo'] = false;
    }
    mc['Thông tin cơ bản']['Danh hiệu'] = chosen['Danh xưng'];
  } else if (curTitle) {
    const matchedInBag = titles.find(t => t && normFold(t['Danh xưng']) === normFold(curTitle));
    if (matchedInBag) {
      mc['Thông tin cơ bản']['Danh hiệu'] = '';
    }
  }

  // 2. Tự tính Thuộc tính phái sinh cho Nhân vật chính khi cả 4 số 0/trống, hoặc chỉ bù khóa bị bỏ sót (giữ nguyên 0 tường minh)
  const mcStats = mc['Bảng chỉ số'];
  mcStats['Thuộc tính phái sinh'] = finalizeDerived(
    mcStats['Thuộc tính phái sinh'], mcStats['Lục vi'], mcStats['Lục vi chân thực'],
    mc['Nghề chính'], mc['Nghề kiêm nhiệm'], mc['Huyết thống'], mc['Trang bị'], mc['Buff đặc tính'], true,
  );

  // 2b. Tự đồng bộ Tình trạng = 'Tử vong' cho Nhân vật chính khi HP.Tối đa > 0 && HP.Hiện tại <= 0
  const mcHp = mcStats?.['HP'];
  const mcStatus = mc['Trạng thái'];
  if (mcHp && mcStatus && mcHp['Tối đa'] > 0 && mcHp['Hiện tại'] <= 0) {
    mcStatus['Tình trạng'] = 'Tử vong';
  }

  // 3. Kẹp Bậc Huyết thống không vượt quá Vị giai hiện tại (cho Nhất..Cửu giai)
  const giaiIdx = VI_GIAI_13.indexOf(mc['Thông tin cơ bản']['Vị giai']);
  const maxAllowedTier = giaiIdx >= 0 ? Math.min(9, giaiIdx + 1) : 1;
  const bloods = mc['Huyết thống'] || {};
  for (const k of Object.keys(bloods)) {
    const b = bloods[k];
    if (!b) continue;
    const cap = Math.min(maxAllowedTier, b['Bậc tối đa'] || 9);
    if (b['Bậc'] > cap) b['Bậc'] = Math.max(1, cap);
  }

  // 4. Bảo đảm Danh xưng NPC không rỗng, bỏ Đếm ngược xóa cũ & chuẩn hóa Huyết thống NPC
  const npcs = root['Hồ sơ nhân vật'] || {};
  for (const k of Object.keys(npcs)) {
    const n = npcs[k];
    if (!n) continue;
    if (!n['Danh xưng']) n['Danh xưng'] = k.replace(/^\[BOSS\]\s*/i, '').trim() || k;
    if ('Đếm ngược xóa' in n) delete n['Đếm ngược xóa'];
    if (isPlainObj(n['Huyết thống'])) {
      const nGiaiIdx = VI_GIAI_13.indexOf(n['Vị giai']);
      const nMaxTier = nGiaiIdx >= 0 ? Math.min(9, nGiaiIdx + 1) : 1;
      for (const bk of Object.keys(n['Huyết thống'])) {
        const nb = n['Huyết thống'][bk];
        if (!nb) continue;
        const nCap = Math.min(nMaxTier, nb['Bậc tối đa'] || 9);
        if (nb['Bậc'] > nCap) nb['Bậc'] = Math.max(1, nCap);
      }
    }
  }

  // 5. Tự động di trú 3 loại điểm đặc biệt lưu trôi nổi trong Túi đồ (dữ liệu cũ) sang Nhân vật chính/Tài nguyên (idempotent)
  const bag = root['Túi đồ'];
  const mcRes = mc['Tài nguyên'];
  if (isPlainObj(bag) && isPlainObj(mcRes)) {
    for (const bk of Object.keys(bag)) {
      const it = bag[bk];
      if (!isPlainObj(it)) continue;
      const kFold = normFold(bk);
      const nFold = normFold(it['Danh xưng'] || '');
      let targetRes = null;
      if (/^công\s*huân\s*liệp\s*sát$/.test(kFold) || /^công\s*huân\s*liệp\s*sát$/.test(nFold)) {
        targetRes = 'Công huân Liệp Sát';
      } else if (/^điểm(?:\s*số)?\s*đấu\s*trường$/.test(kFold) || /^điểm(?:\s*số)?\s*đấu\s*trường$/.test(nFold)) {
        targetRes = 'Điểm đấu trường';
      } else if (/^điểm\s*thuộc\s*tính\s*chân\s*thực(?:\s*\(chưa\s*phân\s*bổ\))?$/.test(kFold) || /^điểm\s*thuộc\s*tính\s*chân\s*thực(?:\s*\(chưa\s*phân\s*bổ\))?$/.test(nFold)) {
        targetRes = 'Điểm thuộc tính chân thực';
      }
      if (targetRes) {
        const qty = Math.max(0, Math.trunc(Number(it['Số lượng']) || 0));
        mcRes[targetRes] = Math.max(0, (Number(mcRes[targetRes]) || 0) + qty);
        delete bag[bk];
      }
    }
  }

  // 6. Khóa trần Bích chướng thuộc tính của Main (tối đa 4 ô/thuộc tính · tổng 24 ô) & tự đốt trước cờ mốc tương lai (20 → 50 → 80 → 150) khi đạp bẫy 'Ta muốn hết' (idempotent)
  const BARRIER_MILESTONES = [20, 50, 80, 150];
  const mcBuffs = mc['Buff đặc tính'];
  const barrierFlags = root['Cờ cột mốc']?.['Bích chướng đã nhận'];
  if (isPlainObj(mcBuffs) && isPlainObj(barrierFlags)) {
    const statPairs = STAT_NAMES.map(s => ({ canon: s, low: normFold(s) }));
    const detectBarrierStat = (bk, bv) => {
      const src = normFold(bv['Nguồn gốc'] || '');
      if (src) {
        for (const sp of statPairs) {
          if (src.includes('bích chướng ' + sp.low) || src.includes('bích chướng: ' + sp.low) || src.includes('bích chướng thuộc tính ' + sp.low)) {
            return sp.canon;
          }
        }
        const srcMatches = statPairs.filter(sp => src.includes(sp.low));
        if (srcMatches.length === 1) return srcMatches[0].canon;
      }
      const meta = normFold((bv['Danh xưng'] || bk || '') + ' ' + (bv['Mô tả'] || ''));
      for (const sp of statPairs) {
        if (meta.includes('bích chướng ' + sp.low) || meta.includes(sp.low + ' gốc chạm mốc') || meta.includes(sp.low + ' chạm mốc') || meta.includes(sp.low + ' mốc ')) {
          return sp.canon;
        }
      }
      return null;
    };
    const perStatCount = {};
    let totalBarriers = 0;
    for (const bk of Object.keys(mcBuffs)) {
      const bv = mcBuffs[bk];
      if (!isPlainObj(bv) || bv['Loại hình'] !== 'Bích chướng') continue;
      const st = detectBarrierStat(bk, bv);
      if (totalBarriers >= 24 || (st && (perStatCount[st] || 0) >= 4)) {
        delete mcBuffs[bk];
        continue;
      }
      totalBarriers++;
      if (st) perStatCount[st] = (perStatCount[st] || 0) + 1;
    }
    for (const st of STAT_NAMES) {
      const count = perStatCount[st] || 0;
      if (count <= 0) continue;
      let trueCount = 0;
      for (const m of BARRIER_MILESTONES) {
        if (barrierFlags[st + '_' + m] === true) trueCount++;
      }
      if (trueCount < count) {
        for (const m of BARRIER_MILESTONES) {
          if (trueCount >= count) break;
          const fk = st + '_' + m;
          if (barrierFlags[fk] !== true) {
            barrierFlags[fk] = true;
            trueCount++;
          }
        }
      }
    }
  }

  return root;
});

$(() => {
  registerMvuSchema(Schema);
});

// LHNV-REMOTE-END
