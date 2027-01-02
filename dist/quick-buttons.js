// LHNV-REMOTE quick-buttons.js 7.11.55
// =========================================================================
// Bộ phân tích thư viện thế giới & Khóa Xổ Số Thế Giới (PRNG phần cứng JS)
// - Hỗ trợ tất cả 10 entry kho thế giới (dù entry kho đặt enabled:false để tiết kiệm ~40K token)
// - Tự động khóa 6 thế giới (hoặc 1 thế giới bốc mù) vào {{getvar::lhlv_world_draw}} lúc gửi/gen/swipe
// =========================================================================
function lhlvParseWorldEntries(content) {
  if (!content || typeof content !== 'string') return [];
  const results = [];
  const seen = new Set();
  const stripMd = (s) => String(s || '').replace(/\*\*/g, '').replace(/^["'\s]+|["'\s]+$/g, '').trim();

  function addItem(id, name, entry) {
    const cleanName = stripMd(name);
    if (!cleanName || cleanName.length < 2) return;
    if (/\$\{|Loại\s*Thế\s*Giới|Tên\s*Thế\s*Giới|Target_Tier|Điểm\s*thâm\s*nhập\s*$|System_Rules/i.test(cleanName)) return;
    const cleanEntry = stripMd(entry || '');
    const key = cleanName.toLowerCase() + '|' + cleanEntry.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    results.push({
      id: id ? String(id).trim() : String(results.length + 1),
      name: cleanName,
      entry: cleanEntry
    });
  }

  const lines = content.split(/\r?\n/);
  let yamlId = '';
  let yamlName = '';
  let yamlEntry = '';
  const flushYaml = () => {
    if (yamlName) addItem(yamlId, yamlName, yamlEntry);
    yamlId = '';
    yamlName = '';
    yamlEntry = '';
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trim();
    if (!line) continue;

    // Format 4 (YAML: uid=8 Thư Giãn): "- id: N" + "name: ..." + "note: ..."
    const yId = line.match(/^-\s*id\s*:\s*(\d+)\s*$/i);
    if (yId) {
      flushYaml();
      yamlId = yId[1];
      continue;
    }
    const yName = line.match(/^name\s*:\s*(.+)$/i);
    if (yName) {
      yamlName = yName[1];
      continue;
    }
    const yEntry = line.match(/^(?:note|entry_point|entry|điểm[_\s]?(?:xâm|thâm)\s*nhập)\s*:\s*(.+)$/i);
    if (yEntry && yamlName) {
      const val = stripMd(yEntry[1]);
      if (!/^\d+\s*-\s*\d+\s*chữ$/i.test(val) && !/\$\{/.test(val)) {
        yamlEntry = val;
      }
      continue;
    }

    // Format 1 & 2: * "1024|Tên|Entry" | - "1024|Tên|Entry" | 832|Tên|Entry | * **302|Tên** | **Sự kiện**: ...
    const pipeBullet = line.match(/^(?:[-*]\s*)?(?:"|\*\*)?\s*(\d+)\s*\|\s*([^|\r\n"]+?)\s*(?:\*\*)?\s*\|\s*(.+?)"?\s*$/);
    if (pipeBullet) {
      flushYaml();
      addItem(pipeBullet[1], pipeBullet[2], pipeBullet[3]);
      continue;
    }

    // Format 3 (uid=140,141,143,144): 168. **Mushoku Tensei** | **Trận Chạm Trán...**: ...
    const numBold = line.match(/^(\d+)\.\s*\*\*(.+?)\*\*\s*\|\s*(.+)$/);
    if (numBold) {
      flushYaml();
      addItem(numBold[1], numBold[2], numBold[3]);
      continue;
    }
  }
  flushYaml();
  return results;
}

(function () {
  const WORLD_DRAW_VAR = 'lhlv_world_draw';
  const MACAI_STORAGE_KEY = 'lhlv_world_macai';

  const TIER_DEFS = [
    { key: 'Nhất Giai', label: 'Nhất Giai', hint: 'LV.1–10', keys: ['lựa chọn thế giới nhất giai', 'nhất giai'] },
    { key: 'Nhị Giai', label: 'Nhị Giai', hint: 'LV.11–20', keys: ['lựa chọn thế giới nhị giai', 'nhị giai'] },
    { key: 'Tam Giai', label: 'Tam Giai', hint: 'LV.21–30', keys: ['lựa chọn thế giới tam giai', 'tam giai'] },
    { key: 'Tứ Giai', label: 'Tứ Giai', hint: 'LV.31–40', keys: ['lựa chọn thế giới tứ giai', 'tứ giai'] },
    { key: 'Ngũ Giai', label: 'Ngũ Giai', hint: 'LV.41–50', keys: ['lựa chọn thế giới ngũ giai', 'ngũ giai'] },
    { key: 'Lục Giai', label: 'Lục Giai', hint: 'LV.51–60', keys: ['lựa chọn thế giới lục giai', 'lục giai'] },
    { key: 'Thất Giai', label: 'Thất Giai', hint: 'LV.61–70', keys: ['lựa chọn thế giới thất giai', 'thất giai'] },
    { key: 'Bát Giai', label: 'Bát Giai', hint: 'LV.71–80', keys: ['lựa chọn thế giới bát giai', 'bát giai'] },
    { key: 'Cửu Giai', label: 'Cửu Giai', hint: 'LV.81–90', keys: ['lựa chọn thế giới cửu giai', 'cửu giai'] },
    { key: 'Tuyệt Cường', label: 'Tuyệt Cường', hint: 'LV.91–100', keys: ['lựa chọn thế giới tuyệt cường', 'tuyệt cường'], fallbackTier: 'Cửu Giai' },
    { key: 'Chí Cường', label: 'Chí Cường', hint: 'LV.101–120', keys: ['lựa chọn thế giới chí cường', 'chí cường'], fallbackTier: 'Cửu Giai' },
    { key: 'Đỉnh Phong Chí Cường', label: 'Đỉnh Phong Chí Cường', hint: 'LV.121–140', keys: ['lựa chọn thế giới đỉnh phong chí cường', 'đỉnh phong chí cường'], fallbackTier: 'Cửu Giai' },
    { key: 'Vô Thượng Chi Cảnh', label: 'Vô Thượng Chi Cảnh', hint: 'LV.141–200', keys: ['lựa chọn thế giới vô thượng chi cảnh', 'vô thượng chi cảnh'], fallbackTier: 'Cửu Giai' },
    { key: 'Thư Giãn', label: 'Thư Giãn', hint: 'Đời Thường · Luyến Ái', keys: ['lựa chọn thế giới thư giãn', 'thư giãn', 'luyến ái'] }
  ];

  function getTierDef(tierKey) {
    return TIER_DEFS.find((t) => t.key === tierKey) || TIER_DEFS[0];
  }

  function getEffectivePool(pools, tierKey) {
    const own = (pools && pools[tierKey]) || [];
    if (own.length) return { list: own, scaledFrom: null };
    const def = getTierDef(tierKey);
    if (def && def.fallbackTier && pools && pools[def.fallbackTier] && pools[def.fallbackTier].length) {
      return { list: pools[def.fallbackTier], scaledFrom: def.fallbackTier };
    }
    return { list: [], scaledFrom: null };
  }

  function normalizeTier(raw) {
    const s = String(raw || '').trim();
    if (/Thư\s*Giãn|Luyến\s*Ái/i.test(s)) return 'Thư Giãn';
    if (/Vô\s*Thượng/i.test(s)) return 'Vô Thượng Chi Cảnh';
    if (/Đỉnh\s*Phong/i.test(s)) return 'Đỉnh Phong Chí Cường';
    if (/Chí\s*Cường/i.test(s)) return 'Chí Cường';
    if (/Tuyệt\s*Cường/i.test(s)) return 'Tuyệt Cường';
    if (/Cửu/i.test(s)) return 'Cửu Giai';
    for (let i = 0; i < TIER_DEFS.length; i++) {
      if (s.toLowerCase().includes(TIER_DEFS[i].key.toLowerCase())) return TIER_DEFS[i].key;
    }
    return 'Nhất Giai';
  }

  function getApiFn(name) {
    const hosts = [
      () => window[name],
      () => window.TavernHelper && window.TavernHelper[name],
      () => window.parent && window.parent[name],
      () => window.parent && window.parent.TavernHelper && window.parent.TavernHelper[name]
    ];
    for (let i = 0; i < hosts.length; i++) {
      try {
        const fn = hosts[i]();
        if (typeof fn === 'function') {
          const owner = i === 1 ? window.TavernHelper : (i === 3 ? window.parent.TavernHelper : (i === 2 ? window.parent : window));
          return fn.bind(owner);
        }
      } catch {}
    }
    return null;
  }

  function getStCtx() {
    try {
      const st = (window.parent && window.parent.SillyTavern) || window.SillyTavern;
      return st && typeof st.getContext === 'function' ? st.getContext() : null;
    } catch {
      return null;
    }
  }

  function readMaCaiPref() {
    try {
      return localStorage.getItem(MACAI_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  }

  function writeMaCaiPref(val) {
    try {
      localStorage.setItem(MACAI_STORAGE_KEY, val ? '1' : '0');
    } catch {}
  }

  function readCurrentViGiai() {
    let stat_data = {};
    try {
      const getAll = getApiFn('getAllVariables');
      if (getAll) stat_data = getAll()?.stat_data || {};
    } catch {}
    const raw = stat_data?.['Nhân vật chính']?.['Thông tin cơ bản']?.['Vị giai'] ?? stat_data?.['Nhân Vật Chính']?.['Thông Tin Cơ Bản']?.['Vị Giai'];
    return { raw: raw || 'Nhất giai', tier: normalizeTier(raw) };
  }

  function cryptoRandInt(maxExclusive) {
    if (maxExclusive <= 1) return 0;
    const cryptoObj = window.crypto || (window.parent && window.parent.crypto);
    if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
      return Math.floor(Math.random() * maxExclusive);
    }
    const buf = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
    while (true) {
      cryptoObj.getRandomValues(buf);
      if (buf[0] < limit) return buf[0] % maxExclusive;
    }
  }

  function shuffleCrypto(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = cryptoRandInt(i + 1);
      const t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const cachedPools = { loaded: false, loading: null, pools: null };

  async function loadWorldPools() {
    if (cachedPools.loaded && cachedPools.pools) return cachedPools.pools;
    if (cachedPools.loading) return cachedPools.loading;

    cachedPools.loading = (async () => {
      const getCharBooks = getApiFn('getCharWorldbookNames');
      const getBook = getApiFn('getWorldbook') || getApiFn('getLorebookEntries');
      const getBookNames = getApiFn('getWorldbookNames');
      if (!getBook) return null;

      const bookSet = new Set();
      try {
        if (getCharBooks) {
          const cb = await getCharBooks('current');
          if (cb && cb.primary) bookSet.add(cb.primary);
          if (cb && Array.isArray(cb.additional)) cb.additional.forEach((b) => b && bookSet.add(b));
        }
      } catch {}
      if (!bookSet.size && getBookNames) {
        try {
          const names = await getBookNames();
          if (Array.isArray(names)) {
            names.filter((n) => /lạc\s*viên|luân\s*hồi/i.test(n)).forEach((n) => bookSet.add(n));
          }
        } catch {}
      }

      const pools = {};
      TIER_DEFS.forEach((t) => { pools[t.key] = []; });

      for (const bookName of bookSet) {
        let entries = [];
        try {
          entries = await getBook(bookName);
        } catch {}
        if (!Array.isArray(entries)) continue;

        for (const entry of entries) {
          // Cố tình KHÔNG bỏ qua entry.enabled === false vì 10 kho thế giới được tắt AI để tiết kiệm ~40K token
          const rawKeys = Array.isArray(entry?.keys)
            ? entry.keys
            : (Array.isArray(entry?.strategy?.keys) ? entry.strategy.keys : []);
          const labelText = [
            entry?.name || '',
            entry?.comment || '',
            rawKeys.join(' ')
          ].join(' ').toLowerCase();

          // Bỏ qua chính entry khung luật mới
          if (labelText.includes('khung lựa chọn thế giới')) continue;

          let matchedTier = null;
          for (let i = TIER_DEFS.length - 1; i >= 0; i--) {
            const td = TIER_DEFS[i];
            if (labelText.includes('lựa chọn thế giới') && td.keys.some((k) => labelText.includes(k))) {
              matchedTier = td.key;
              break;
            }
          }
          if (!matchedTier) {
            const rawTitle = String(entry?.name || entry?.comment || '').trim();
            if (
              rawTitle &&
              !/(?:Lựa Chọn Thế Giới|Khung Lựa Chọn|Loại Thế Giới|Mô Tả Thế Giới|Thiết Lập Thế Giới)/i.test(rawTitle) &&
              (/^\s*(?:\[[^\]]*\]\s*)*Thế\s*Giới\s*[:：]/i.test(rawTitle) || /\[Thế\s*Giới\s*Phái\s*Sinh\]/i.test(rawTitle))
            ) {
              const headContent = String(entry?.content || '').slice(0, 500);
              const findTier = (txt) => {
                const lower = String(txt || '').toLowerCase();
                for (let i = TIER_DEFS.length - 1; i >= 0; i--) {
                  const td = TIER_DEFS[i];
                  if (lower.includes(td.key.toLowerCase())) return td.key;
                }
                return null;
              };
              const stTier = findTier(rawTitle) || findTier(headContent) || 'Nhất Giai';
              const cleanName = rawTitle
                .replace(/^\s*(?:\[[^\]]*\]\s*)+/g, '')
                .replace(/^Thế\s*Giới\s*[:：]\s*/i, '')
                .replace(/\s*\((?:(?:Nhất|Nhị|Tam|Tứ|Ngũ|Lục|Thất|Bát|Cửu)\s*Giai|Tuyệt\s*Cường|Đỉnh\s*Phong\s*Chí\s*Cường|Chí\s*Cường|Vô\s*Thượng\s*Chi\s*Cảnh)[^)]*\)\s*$/i, '')
                .trim();
              if (cleanName.length >= 2) {
                const exists = pools[stTier].some((w) => w.name.toLowerCase() === cleanName.toLowerCase());
                if (!exists) {
                  const epMatch = String(entry?.content || '').match(/(?:Điểm\s*(?:xâm|thâm)\s*nhập|Mốc\s*thời\s*gian|Bối\s*cảnh)[^:\n]{0,30}[:：]\s*([^\n]+)/i);
                  const hint = epMatch
                    ? epMatch[1].replace(/\*\*/g, '').trim().slice(0, 160)
                    : 'Thế giới mở rộng trong Worldbook (có Lore chi tiết)';
                  const eid = entry?.uid ?? entry?.id ?? (pools[stTier].length + 1);
                  pools[stTier].push({ id: 'WB-' + eid, name: cleanName, entry: hint, isCustom: true });
                }
              }
            }
            continue;
          }

          const parsed = lhlvParseWorldEntries(entry.content || '');
          if (parsed.length) {
            pools[matchedTier] = pools[matchedTier].concat(parsed);
          }
        }
      }

      const total = Object.values(pools).reduce((s, a) => s + a.length, 0);
      if (!total) return null;
      cachedPools.pools = pools;
      cachedPools.loaded = true;
      return pools;
    })();

    try {
      return await cachedPools.loading;
    } finally {
      cachedPools.loading = null;
    }
  }

  const seenByTier = {};

  function drawWorlds(pools, tier, count, allowMaCai) {
    const eff = getEffectivePool(pools, tier);
    const pool = eff.list;
    if (!pool.length) return [];
    if (!seenByTier[tier]) seenByTier[tier] = new Set();
    const seen = seenByTier[tier];
    const wKey = (w) => (w.name + '|' + w.entry).toLowerCase();

    let unseen = pool.filter((w) => !seen.has(wKey(w)));
    if (unseen.length < count) {
      seen.clear();
      unseen = pool.slice();
    }
    const picked = shuffleCrypto(unseen).slice(0, Math.min(count, unseen.length));
    picked.forEach((w) => seen.add(wKey(w)));
    return picked.map((w) => ({
      ...w,
      maCai: allowMaCai ? (cryptoRandInt(100) + 1 <= 25) : false
    }));
  }

  function writeWorldDrawVar(text) {
    let ok = false;
    try {
      const ctx = getStCtx();
      if (ctx?.chatMetadata) {
        ctx.chatMetadata.variables ??= {};
        ctx.chatMetadata.variables[WORLD_DRAW_VAR] = text;
        ctx.saveMetadataDebounced?.();
        ok = true;
      }
    } catch (e) {
      console.warn('[Xổ Số Thế Giới] ghi chatMetadata lỗi:', e);
    }
    try {
      const insertFn = getApiFn('insertOrAssignVariables');
      if (insertFn) {
        insertFn({ [WORLD_DRAW_VAR]: text }, { type: 'chat' });
        ok = true;
      }
    } catch (e) {
      console.warn('[Xổ Số Thế Giới] insertOrAssignVariables lỗi:', e);
    }
    return ok;
  }

  function formatWorldDraw(tier, worlds, mode) {
    if (!worlds || !worlds.length) return '';
    const td = getTierDef(tier);
    const tierTag = td && td.hint ? `${tier} · ${td.hint}` : tier;
    const scaleNote = td && td.fallbackTier ? ` (Thang cấp mục tiêu ${td.hint} — nâng tầm chiến lực/quy tắc đúng chuẩn ${tier})` : '';
    if (mode === 'blind1') {
      const w = worlds[0];
      const kind = w.maCai ? 'Thế Giới Ma Cải' : 'Thế Giới Phái Sinh';
      return [
        `Chế độ: BỐC MÙ 1 THẾ GIỚI (${tierTag})${scaleNote} — KHÔNG xuất thẻ <mission>, truyền tống thẳng vào thế giới dưới đây:`,
        `- Loại: ${kind} | Tên: ${w.name} (#${w.id}) | Điểm xâm nhập / Sự kiện: ${w.entry || 'Theo bối cảnh nguyên tác'}`
      ].join('\n');
    }
    const lines = worlds.map((w, i) => {
      const kind = w.maCai ? 'Thế Giới Ma Cải' : 'Thế Giới Phái Sinh';
      return `${i + 1}. [${kind}] ${w.name} (#${w.id}) | Điểm xâm nhập: ${w.entry || 'Điểm khởi đầu tiêu chuẩn theo nguyên tác'}`;
    });
    return `Chế độ: BẢNG 6 THẾ GIỚI NGẪU NHIÊN (${tierTag})${scaleNote} — Bắt buộc xuất ĐÚNG 6 thế giới dưới đây trong <mission>:</mission> (CẤM đổi tên hay thay thế):\n` + lines.join('\n');
  }

  function getLastUserMessage() {
    try {
      const getLast = getApiFn('getLastMessageId');
      const getMsgs = getApiFn('getChatMessages');
      if (!getLast || !getMsgs) return null;
      const last = getLast();
      if (last < 0) return null;
      const msgs = getMsgs(`0-${last}`, { role: 'user' });
      return msgs && msgs.length ? msgs[msgs.length - 1] : null;
    } catch {
      return null;
    }
  }

  function detectCommandFromText(text) {
    const s = String(text || '');
    const mBoard = s.match(/【\s*Lựa Chọn Thế Giới\s+([^】]+)】/i);
    if (mBoard) {
      return { mode: 'board6', tier: normalizeTier(mBoard[1]) };
    }
    const mBlind = s.match(/【\s*Truyền Tống Thế Giới Ngẫu Nhiên(?:\s*[·:\-]\s*([^】]+))?\s*】/i);
    if (mBlind) {
      const tier = mBlind[1] ? normalizeTier(mBlind[1]) : readCurrentViGiai().tier;
      return { mode: 'blind1', tier };
    }
    return null;
  }

  let lastPrep = { mode: '', tier: '', ts: 0, msgId: -2 };

  function prepareWorldDrawSync(overrideMode, overrideTier, forceNew) {
    if (!cachedPools.pools) {
      const cmdDet = overrideMode || detectCommandFromText(getLastUserMessage()?.message);
      if (cmdDet) {
        loadWorldPools().then((p) => { if (p) try { prepareWorldDrawSync(overrideMode, overrideTier, forceNew); } catch {} }).catch(() => {});
      }
      return null;
    }
    const msg = getLastUserMessage();
    const detected = detectCommandFromText(msg?.message);
    const mode = overrideMode || detected?.mode;
    const tier = overrideTier || detected?.tier;
    if (!mode || !tier) return null;

    const now = Date.now();
    const msgId = msg ? msg.message_id : -1;
    // Tránh bốc đè 2 lần liên tiếp trong cùng 1 thao tác gửi từ modal (< 1.5s), nhưng Swipe/Regen luôn bốc lại mới
    if (!forceNew && lastPrep.mode === mode && lastPrep.tier === tier && (now - lastPrep.ts) < 1500) {
      return null;
    }

    const count = mode === 'blind1' ? 1 : 6;
    const picked = drawWorlds(cachedPools.pools, tier, count, readMaCaiPref());
    if (!picked.length) return null;

    const formatted = formatWorldDraw(tier, picked, mode);
    writeWorldDrawVar(formatted);
    lastPrep = { mode, tier, ts: now, msgId };
    return picked;
  }

  function sendCommandToInput(cmd) {
    const ts = getApiFn('triggerSlash') || (typeof triggerSlash === 'function' ? triggerSlash : null);
    if (ts) ts('/setinput ' + cmd);
  }

  function injectHandPickedWorld(tier, world) {
    const ts = getApiFn('triggerSlash') || (typeof triggerSlash === 'function' ? triggerSlash : null);
    if (!ts) return;
    const cleanSlash = (s) => String(s || '').replace(/\|/g, '·').replace(/\r?\n+/g, ' ').trim();
    const wName = cleanSlash(world.name);
    const wEntry = cleanSlash(world.entry);
    const mcTag = world.maCai ? ' (Biến thể Ma Cải — dung hợp dị biến)' : '';
    const epTag = wEntry ? ` — Điểm xâm nhập / Sự kiện: ${wEntry}` : '';
    const msg = `【Chỉ Định Thế Giới · ${tier}】Tôi chọn tiến vào thế giới: 《${wName}》${mcTag}${epTag}. Hãy xuất bảng giới thiệu chi tiết thế giới này (Bối cảnh, Chiến lực đỉnh cao quy đổi LV theo bậc, Phân bố Khế Ước Giả, Nhiệm vụ chính/phụ, Cảnh báo, Dự đoán độ khó & Xem trước phần thưởng) và mở cảnh tiến vào thế giới.`;
    ts('/setinput ' + msg);
  }

  function openWorldLotteryModal(pools, initialTierInfo) {
    let hostWin = window;
    try {
      let cur = window;
      for (let depth = 0; depth < 8; depth++) {
        if (cur.SillyTavern && typeof cur.SillyTavern.getContext === 'function') {
          hostWin = cur;
          break;
        }
        if (!cur.parent || cur.parent === cur) break;
        cur = cur.parent;
      }
      if (hostWin === window && window.parent && window.parent !== window && window.parent.document) {
        hostWin = window.parent;
      }
    } catch {}
    const doc = (hostWin && hostWin.document) || document;
    const old = doc.getElementById('lhnv-world-lottery-root');
    if (old) old.remove();
    const oldStyle = doc.getElementById('lhnv-world-lottery-style');
    if (oldStyle) oldStyle.remove();

    const root = doc.createElement('div');
    root.id = 'lhnv-world-lottery-root';

    let currentTier = getEffectivePool(pools, initialTierInfo.tier).list.length
      ? initialTierInfo.tier
      : (TIER_DEFS.find((t) => getEffectivePool(pools, t.key).list.length)?.key || 'Nhất Giai');
    let subMode = 'search'; // 'search' | 'preview6'
    let allowMaCai = readMaCaiPref();
    let searchQuery = '';
    let previewList = drawWorlds(pools, currentTier, 6, allowMaCai);
    let selectedWorld = null;
    const PAGE_SIZE = 60;
    let currentPage = 1;

    const styleEl = doc.createElement('style');
    styleEl.id = 'lhnv-world-lottery-style';
    styleEl.textContent = `
        #lhnv-world-lottery-root {
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
          right: 0 !important;
          bottom: 0 !important;
          width: 100vw !important;
          max-width: 100vw !important;
          height: 100vh !important;
          height: 100dvh !important;
          max-height: 100dvh !important;
          margin: 0 !important;
          box-sizing: border-box !important;
          overflow: hidden !important;
          z-index: 2147483560 !important;
          background: rgba(8, 10, 14, 0.84);
          backdrop-filter: blur(4px);
          display: flex !important;
          align-items: center;
          justify-content: center;
          padding: 14px;
          font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
          color: #eceff4;
        }
        #lhnv-world-lottery-root, #lhnv-world-lottery-root * { box-sizing: border-box; }
        .lwl-box {
          width: min(900px, 100%);
          height: min(860px, 92dvh);
          max-height: 92dvh;
          min-height: 0;
          display: flex;
          flex-direction: column;
          background: #17191f;
          border: 1px solid #d4a037;
          border-radius: 10px;
          box-shadow: 0 18px 50px rgba(0,0,0,0.8);
          overflow: hidden;
        }
        .lwl-head {
          display: flex; justify-content: space-between; align-items: center; gap: 10px;
          padding: 12px 16px; background: linear-gradient(135deg, #221c12, #181a21);
          border-bottom: 1px solid #3c3424;
          flex-shrink: 0;
          position: sticky; top: 0; z-index: 5;
        }
        .lwl-head > div { min-width: 0; flex: 1; }
        .lwl-title { font-size: 16px; font-weight: 700; color: #f1c40f; }
        .lwl-sub { font-size: 11px; color: #9aa4b2; margin-top: 2px; }
        .lwl-close {
          background: #2b2f3a; color: #e5e9f0; border: 1px solid #434a59; border-radius: 6px;
          padding: 5px 10px; cursor: pointer; font-weight: 700; flex-shrink: 0; white-space: nowrap;
        }
        .lwl-close:hover { background: #c0392b; border-color: #e74c3c; color: #fff; }
        .lwl-tiers {
          display: flex; flex-wrap: wrap; gap: 6px; padding: 10px 16px;
          background: #12141a; border-bottom: 1px solid #282c36;
          flex-shrink: 0;
        }
        .lwl-tier-btn {
          background: #20242d; color: #b8c0cc; border: 1px solid #343947; border-radius: 6px;
          padding: 5px 9px; font-size: 11px; cursor: pointer; display: flex; align-items: center; gap: 5px;
        }
        .lwl-tier-btn:hover { border-color: #d4a037; color: #fff; }
        .lwl-tier-btn.active { background: #b7791f; border-color: #f1c40f; color: #fff; font-weight: 700; }
        .lwl-tier-cnt { font-size: 10px; opacity: 0.78; }
        .lwl-quick-bar {
          display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
          padding: 12px 16px; background: #1d2028; border-bottom: 1px solid #2d323f;
          flex-shrink: 0;
        }
        .lwl-btn {
          background: #282d38; color: #e5e9f0; border: 1px solid #404656; border-radius: 6px;
          padding: 7px 12px; font-size: 12px; cursor: pointer; font-weight: 600; transition: all 0.15s;
        }
        .lwl-btn:hover { border-color: #e67e22; color: #fff; }
        .lwl-btn.primary {
          background: linear-gradient(135deg, #c0392b, #d35400); border-color: #e67e22; color: #fff;
        }
        .lwl-btn.primary:hover { filter: brightness(1.12); }
        .lwl-btn.blind {
          background: linear-gradient(135deg, #6c3483, #8e44ad); border-color: #a569bd; color: #fff;
        }
        .lwl-btn.blind:hover { filter: brightness(1.12); }
        .lwl-btn.active { background: #3b4252; border-color: #f1c40f; color: #f1c40f; }
        .lwl-check { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; color: #cbd5e1; margin-left: auto; cursor: pointer; }
        .lwl-subbar {
          display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
          padding: 8px 16px 0;
          flex-shrink: 0;
        }
        .lwl-search {
          flex: 1; min-width: 220px; box-sizing: border-box; background: #101217; color: #fff;
          border: 1px solid #3c4252; border-radius: 6px; padding: 7px 10px; font-size: 12px;
        }
        .lwl-body {
          flex: 1 1 auto; min-height: 0; overflow-y: auto;
          -webkit-overflow-scrolling: touch; overscroll-behavior: contain;
          padding: 12px 16px; display: grid; grid-template-columns: repeat(auto-fill, minmax(255px, 1fr));
          gap: 10px; align-content: start;
        }
        .lwl-card {
          background: #20232b; border: 1px solid #343946; border-radius: 8px; padding: 10px 12px;
          cursor: pointer; transition: border-color 0.15s, background 0.15s; display: flex; flex-direction: column; gap: 6px;
        }
        .lwl-card:hover { border-color: #d4a037; background: #262a34; }
        .lwl-card.selected { border-color: #f1c40f; background: #2b2416; box-shadow: 0 0 0 1px #f1c40f inset; }
        .lwl-card-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 6px; }
        .lwl-card-name { font-size: 13px; font-weight: 700; color: #f8fafc; line-height: 1.3; min-width: 0; overflow-wrap: anywhere; }
        .lwl-card-id { font-size: 10px; color: #f1c40f; background: #12141a; padding: 2px 6px; border-radius: 4px; flex-shrink: 0; }
        .lwl-macai { display: inline-block; font-size: 10px; background: #8e44ad; color: #fff; padding: 1px 5px; border-radius: 3px; margin-left: 4px; }
        .lwl-card-entry { font-size: 11px; color: #9aa4b2; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
        .lwl-foot {
          display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px;
          padding: 10px 16px; background: #12141a; border-top: 1px solid #282c36;
          flex-shrink: 0;
        }
        .lwl-foot-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
        .lwl-sel-preview { font-size: 12px; color: #cbd5e1; max-width: 520px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .lwl-custom { display: inline-block; font-size: 10px; background: #16a085; color: #fff; padding: 1px 5px; border-radius: 3px; margin-left: 4px; }
        .lwl-pager {
          display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px;
          padding: 8px 16px; background: #181b23; border-top: 1px solid #282c36; font-size: 11px; color: #9aa4b2;
          flex-shrink: 0;
        }
        .lwl-pager-btns { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; }
        .lwl-page-btn {
          background: #232732; color: #dce2ec; border: 1px solid #3a4050; border-radius: 5px;
          padding: 4px 9px; font-size: 11px; cursor: pointer; font-weight: 600; transition: all 0.12s;
        }
        .lwl-page-btn:hover:not(:disabled) { border-color: #d4a037; color: #fff; }
        .lwl-page-btn.active { background: #b7791f; border-color: #f1c40f; color: #fff; }
        .lwl-page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .lwl-empty { grid-column: 1 / -1; text-align: center; padding: 28px 10px; color: #9aa4b2; font-size: 12px; }
        @media (max-width: 640px) {
          #lhnv-world-lottery-root {
            padding: 6px !important;
            align-items: stretch !important;
            justify-content: stretch !important;
            backdrop-filter: none;
            -webkit-backdrop-filter: none;
            background: rgba(8, 10, 14, 0.92);
          }
          .lwl-box {
            width: 100% !important;
            height: 100% !important;
            max-height: 100% !important;
            min-height: 0 !important;
            border-radius: 8px;
          }
          .lwl-head { padding: 8px 10px; gap: 8px; }
          .lwl-title { font-size: 14px; }
          .lwl-sub {
            font-size: 10px;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }
          .lwl-close { padding: 5px 9px; font-size: 12px; }
          .lwl-tiers { flex-wrap: nowrap; overflow-x: auto; -webkit-overflow-scrolling: touch; padding: 6px 10px; gap: 5px; }
          .lwl-tier-btn { flex-shrink: 0; padding: 4px 8px; }
          .lwl-quick-bar { padding: 6px 10px; gap: 6px; }
          .lwl-btn { padding: 6px 9px; font-size: 11px; }
          .lwl-check { margin-left: 0; width: 100%; }
          .lwl-subbar { padding: 6px 10px 0; gap: 6px; }
          .lwl-search { min-width: 0; width: 100%; font-size: 12px; padding: 6px 9px; }
          .lwl-body { grid-template-columns: minmax(0, 1fr); padding: 8px 10px; gap: 8px; }
          .lwl-pager { padding: 5px 10px; justify-content: center; gap: 5px; }
          .lwl-foot { padding: 7px 10px; flex-direction: column; align-items: stretch; gap: 6px; }
          .lwl-foot-actions { width: 100%; }
          .lwl-foot-actions #lwl-confirm-btn { flex: 1; }
          .lwl-sel-preview { max-width: 100%; white-space: normal; font-size: 11px; }
        }
    `;
    (doc.head || doc.documentElement).appendChild(styleEl);

    const syncViewport = () => {
      try {
        const vv = hostWin.visualViewport;
        if (vv && vv.height > 0 && vv.width > 0) {
          root.style.setProperty('top', Math.round(vv.offsetTop) + 'px', 'important');
          root.style.setProperty('left', Math.round(vv.offsetLeft) + 'px', 'important');
          root.style.setProperty('right', 'auto', 'important');
          root.style.setProperty('bottom', 'auto', 'important');
          root.style.setProperty('width', Math.round(vv.width) + 'px', 'important');
          root.style.setProperty('height', Math.round(vv.height) + 'px', 'important');
          root.style.setProperty('max-height', Math.round(vv.height) + 'px', 'important');
        } else {
          root.style.setProperty('top', '0px', 'important');
          root.style.setProperty('left', '0px', 'important');
          root.style.setProperty('right', '0px', 'important');
          root.style.setProperty('bottom', '0px', 'important');
          root.style.setProperty('width', '100vw', 'important');
          root.style.setProperty('height', '100dvh', 'important');
          root.style.setProperty('max-height', '100dvh', 'important');
        }
      } catch {}
    };
    const vvRef = hostWin.visualViewport;
    if (vvRef) {
      vvRef.addEventListener('resize', syncViewport);
      vvRef.addEventListener('scroll', syncViewport);
    }
    hostWin.addEventListener('resize', syncViewport);

    function close() {
      doc.removeEventListener('keydown', onEsc);
      try {
        if (vvRef) {
          vvRef.removeEventListener('resize', syncViewport);
          vvRef.removeEventListener('scroll', syncViewport);
        }
        hostWin.removeEventListener('resize', syncViewport);
      } catch {}
      try { styleEl.remove(); } catch {}
      root.remove();
    }
    function onEsc(e) {
      if (e.key === 'Escape') close();
    }
    doc.addEventListener('keydown', onEsc);

    function renderModal() {
      const effCur = getEffectivePool(pools, currentTier);
      const pool = effCur.list;
      let visibleList = previewList;
      let totalFiltered = visibleList.length;
      let totalPages = 1;
      let pageStart = 0;
      if (subMode === 'search') {
        const customItems = pool.filter((w) => w.isCustom);
        const normalItems = pool.filter((w) => !w.isCustom);
        const orderedPool = customItems.length ? customItems.concat(normalItems) : pool;
        const q = searchQuery.trim().toLowerCase();
        const filtered = q
          ? orderedPool.filter((w) => (w.name + ' ' + w.entry + ' ' + w.id).toLowerCase().includes(q))
          : orderedPool;
        totalFiltered = filtered.length;
        totalPages = Math.max(1, Math.ceil(totalFiltered / PAGE_SIZE));
        if (currentPage < 1) currentPage = 1;
        if (currentPage > totalPages) currentPage = totalPages;
        pageStart = (currentPage - 1) * PAGE_SIZE;
        visibleList = filtered.slice(pageStart, pageStart + PAGE_SIZE);
      }

      const tiersHtml = TIER_DEFS.map((t) => {
        const eff = getEffectivePool(pools, t.key);
        const cnt = eff.list.length;
        const cntLabel = eff.scaledFrom ? `${cnt}↑` : `${cnt}`;
        return `<button class="lwl-tier-btn${t.key === currentTier ? ' active' : ''}" data-tier="${escHtml(t.key)}" title="${escHtml(t.hint)}${eff.scaledFrom ? ' · Thăng thang từ kho ' + escHtml(eff.scaledFrom) : ''}" ${cnt ? '' : 'disabled style="opacity:0.4;cursor:not-allowed;"'}>
          <span>${escHtml(t.label)}</span><span class="lwl-tier-cnt">(${cntLabel})</span>
        </button>`;
      }).join('');

      const cardsHtml = visibleList.length
        ? visibleList.map((w, idx) => {
            const isSel = selectedWorld && selectedWorld.name === w.name && selectedWorld.entry === w.entry;
            return `<div class="lwl-card${isSel ? ' selected' : ''}" data-idx="${idx}">
              <div class="lwl-card-top">
                <div class="lwl-card-name">${escHtml(w.name)}${w.isCustom ? '<span class="lwl-custom">Mở rộng</span>' : ''}${w.maCai ? '<span class="lwl-macai">Ma Cải</span>' : ''}</div>
                <span class="lwl-card-id">#${escHtml(w.id)}</span>
              </div>
              <div class="lwl-card-entry">${escHtml(w.entry || 'Điểm xâm nhập tiêu chuẩn theo nguyên tác.')}</div>
            </div>`;
          }).join('')
        : '<div class="lwl-empty">Không tìm thấy thế giới phù hợp trong bậc này.</div>';

      let pagerHtml = '';
      if (subMode === 'search' && totalFiltered > 0) {
        const winStart = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
        const winEnd = Math.min(totalPages, winStart + 4);
        let pageNums = '';
        for (let p = winStart; p <= winEnd; p++) {
          pageNums += `<button class="lwl-page-btn${p === currentPage ? ' active' : ''}" data-page="${p}">${p}</button>`;
        }
        pagerHtml = `
          <div class="lwl-pager">
            <span>Hiển thị <b>${pageStart + 1}–${pageStart + visibleList.length}</b> / <b>${totalFiltered}</b> thế giới (Trang <b>${currentPage}/${totalPages}</b>)</span>
            <div class="lwl-pager-btns">
              <button class="lwl-page-btn" data-page="1" ${currentPage <= 1 ? 'disabled' : ''} title="Trang đầu">⏮</button>
              <button class="lwl-page-btn" data-page="${currentPage - 1}" ${currentPage <= 1 ? 'disabled' : ''}>◀ Trước</button>
              ${pageNums}
              <button class="lwl-page-btn" data-page="${currentPage + 1}" ${currentPage >= totalPages ? 'disabled' : ''}>Sau ▶</button>
              <button class="lwl-page-btn" data-page="${totalPages}" ${currentPage >= totalPages ? 'disabled' : ''} title="Trang cuối">⏭</button>
            </div>
          </div>
        `;
      }

      root.innerHTML = `
        <div class="lwl-box" role="dialog" aria-modal="true">
          <div class="lwl-head">
            <div>
              <div class="lwl-title">🎰 Xổ Số Thế Giới · Luân Hồi Lạc Viên</div>
              <div class="lwl-sub">Vị giai: <b>${escHtml(initialTierInfo.raw)}</b> · Kho ${escHtml(currentTier)} (${escHtml(getTierDef(currentTier).hint)}): <b>${pool.length}</b> thế giới${effCur.scaledFrom ? ' (thăng thang từ kho ' + escHtml(effCur.scaledFrom) + ')' : ''} · Khóa ngẫu nhiên JS trước khi gen</div>
            </div>
            <button class="lwl-close" id="lwl-btn-close">✕ Đóng</button>
          </div>
          <div class="lwl-tiers">${tiersHtml}</div>
          <div class="lwl-quick-bar">
            <button class="lwl-btn primary" id="lwl-gen-board6" title="JS tự bốc ngẫu nhiên 6 thế giới từ kho, AI chỉ nhận đúng 6 cái để tạo bảng chọn (có nút Xổ Số 1/6 ở dưới bảng)">⚡ Gen Bảng 6 Thế Giới (Random JS)</button>
            <button class="lwl-btn blind" id="lwl-gen-blind1" title="JS tự bốc ngầm 1 thế giới bí ẩn không lộ tên trước, AI truyền tống thẳng vào thế giới đó">🎲 Truyền Tống Mù (1 Thế Giới)</button>
            <label class="lwl-check" title="Bật để mỗi thế giới có 25% xác suất biến thành Thế Giới Ma Cải">
              <input type="checkbox" id="lwl-macai-chk" ${allowMaCai ? 'checked' : ''} /> Ma Cải (25%)
            </label>
          </div>
          <div class="lwl-subbar">
            <button class="lwl-btn${subMode === 'search' ? ' active' : ''}" id="lwl-tab-search">🔍 Tự Chọn / Tìm Kiếm (${pool.length})</button>
            <button class="lwl-btn${subMode === 'preview6' ? ' active' : ''}" id="lwl-tab-preview6">🎲 Quay Nháp 6 Thế Giới</button>
            ${subMode === 'search' ? '<input class="lwl-search" id="lwl-search-inp" placeholder="Gõ tên anime / game / tiểu thuyết hoặc #ID..." value="' + escHtml(searchQuery) + '" />' : ''}
          </div>
          <div class="lwl-body">${cardsHtml}</div>
          ${pagerHtml}
          <div class="lwl-foot">
            <div class="lwl-sel-preview">${selectedWorld ? 'Chỉ định thủ công: <b style="color:#f1c40f;">' + escHtml(selectedWorld.name) + '</b>' : 'Gợi ý: bấm <b>⚡ Gen Bảng 6 Thế Giới</b> để AI sinh bảng rồi nhấn nút Quay Xổ Số 1/6 ngay trên thẻ.'}</div>
            <div class="lwl-foot-actions">
              <button class="lwl-btn" id="lwl-btn-close-bottom">✕ Đóng</button>
              <button class="lwl-btn${selectedWorld ? ' primary' : ''}" id="lwl-confirm-btn" ${selectedWorld ? '' : 'disabled style="opacity:0.45;cursor:not-allowed;"'}>🚀 Chỉ Định Thế Giới Đã Chọn</button>
            </div>
          </div>
        </div>
      `;

      root.onclick = (e) => { if (e.target === root) close(); };
      root.querySelector('#lwl-btn-close').onclick = close;
      const closeBottomBtn = root.querySelector('#lwl-btn-close-bottom');
      if (closeBottomBtn) closeBottomBtn.onclick = close;

      root.querySelectorAll('.lwl-tier-btn').forEach((btn) => {
        btn.onclick = () => {
          currentTier = btn.getAttribute('data-tier');
          currentPage = 1;
          previewList = drawWorlds(pools, currentTier, 6, allowMaCai);
          selectedWorld = null;
          renderModal();
        };
      });

      const notify = (msg, title) => {
        try {
          const tr = (hostWin && hostWin.toastr) || (window.parent && window.parent.toastr) || (typeof toastr !== 'undefined' ? toastr : null);
          if (tr && typeof tr.info === 'function') tr.info(msg, title, { timeOut: 3500 });
        } catch {}
      };

      root.querySelector('#lwl-gen-board6').onclick = () => {
        prepareWorldDrawSync('board6', currentTier, true);
        sendCommandToInput(`【Lựa Chọn Thế Giới ${currentTier}】`);
        notify(`Đã khóa ngầm 6 thế giới ngẫu nhiên (${currentTier}). Bấm Gửi (Enter) để AI tạo bảng chọn!`, '🎰 Xổ Số Thế Giới');
        close();
      };

      root.querySelector('#lwl-gen-blind1').onclick = () => {
        prepareWorldDrawSync('blind1', currentTier, true);
        sendCommandToInput(`【Truyền Tống Thế Giới Ngẫu Nhiên · ${currentTier}】`);
        notify(`Đã bốc ngầm 1 thế giới bí ẩn (${currentTier}). Bấm Gửi (Enter) để truyền tống thẳng!`, '🎲 Truyền Tống Mù');
        close();
      };

      root.querySelector('#lwl-macai-chk').onchange = (e) => {
        allowMaCai = !!e.target.checked;
        writeMaCaiPref(allowMaCai);
        if (subMode === 'preview6') {
          previewList = previewList.map((w) => ({ ...w, maCai: allowMaCai ? (cryptoRandInt(100) + 1 <= 25) : false }));
          renderModal();
        }
      };

      root.querySelector('#lwl-tab-search').onclick = () => {
        subMode = 'search';
        currentPage = 1;
        selectedWorld = null;
        renderModal();
        const inp = root.querySelector('#lwl-search-inp');
        if (inp) inp.focus();
      };

      root.querySelector('#lwl-tab-preview6').onclick = () => {
        subMode = 'preview6';
        previewList = drawWorlds(pools, currentTier, 6, allowMaCai);
        selectedWorld = previewList[0] || null;
        renderModal();
      };

      const inp = root.querySelector('#lwl-search-inp');
      if (inp) {
        inp.oninput = (e) => {
          searchQuery = e.target.value;
          currentPage = 1;
          const pos = inp.selectionStart;
          renderModal();
          const newInp = root.querySelector('#lwl-search-inp');
          if (newInp) {
            newInp.focus();
            try { newInp.setSelectionRange(pos, pos); } catch {}
          }
        };
      }

      root.querySelectorAll('.lwl-card').forEach((cardEl) => {
        const idx = Number(cardEl.getAttribute('data-idx'));
        cardEl.onclick = () => {
          selectedWorld = visibleList[idx] || null;
          renderModal();
        };
        cardEl.ondblclick = () => {
          const w = visibleList[idx];
          if (!w) return;
          injectHandPickedWorld(currentTier, w);
          close();
        };
      });

      root.querySelectorAll('.lwl-page-btn[data-page]').forEach((btn) => {
        btn.onclick = () => {
          const p = Number(btn.getAttribute('data-page'));
          if (!Number.isFinite(p)) return;
          currentPage = p;
          renderModal();
          const body = root.querySelector('.lwl-body');
          if (body) body.scrollTop = 0;
        };
      });

      root.querySelector('#lwl-confirm-btn').onclick = () => {
        if (!selectedWorld) return;
        injectHandPickedWorld(currentTier, selectedWorld);
        close();
      };
    }

    doc.body.appendChild(root);
    syncViewport();
    renderModal();
  }

  // Hook vòng đời TavernHelper để tự động bốc & khóa lhlv_world_draw khi gửi lệnh tay hoặc Swipe
  try {
    if (typeof eventOn === 'function' && typeof tavern_events !== 'undefined') {
      if (tavern_events.MESSAGE_SENT) {
        eventOn(tavern_events.MESSAGE_SENT, () => {
          try { prepareWorldDrawSync(undefined, undefined, false); } catch {}
        });
      }
      if (tavern_events.GENERATION_STARTED) {
        eventOn(tavern_events.GENERATION_STARTED, (type, _opts, dryRun) => {
          if (dryRun || type === 'quiet') return;
          const force = type === 'swipe' || type === 'regenerate';
          try { prepareWorldDrawSync(undefined, undefined, force); } catch {}
        });
      }
      if (tavern_events.CHAT_CHANGED) {
        eventOn(tavern_events.CHAT_CHANGED, () => {
          lastPrep = { mode: '', tier: '', ts: 0, msgId: -2 };
          loadWorldPools().catch(() => {});
        });
      }
    }
  } catch (e) {
    console.warn('[Xổ Số Thế Giới] gắn hook sự kiện lỗi:', e);
  }

  $(() => {
    loadWorldPools().catch(() => {});

    replaceScriptButtons([
      { name: 'Mở Cửa Hàng', visible: true },
      { name: 'Tổng Kết Nhiệm Vụ', visible: true },
      { name: 'Lựa Chọn Thế Giới', visible: true },
      { name: 'Mở Tất Cả Rương Báu', visible: true },
      { name: '✨ Làm Đẹp Khối', visible: true }
    ]);

    eventOn(getButtonEvent('Mở Cửa Hàng'), () => {
      sendCommandToInput('【Mở Cửa Hàng】');
    });

    eventOn(getButtonEvent('Tổng Kết Nhiệm Vụ'), () => {
      sendCommandToInput('【Tổng Kết Nhiệm Vụ】');
    });

    eventOn(getButtonEvent('Mở Tất Cả Rương Báu'), () => {
      try {
        if (window.parent && window.parent.__LHLV_CHEST_GACHA__ && typeof window.parent.__LHLV_CHEST_GACHA__.open === 'function') {
          window.parent.__LHLV_CHEST_GACHA__.open();
          return;
        }
      } catch {}
      if (window.__LHLV_CHEST_GACHA__ && typeof window.__LHLV_CHEST_GACHA__.open === 'function') {
        window.__LHLV_CHEST_GACHA__.open();
        return;
      }
      sendCommandToInput('【Mở Tất Cả Rương Báu】');
    });

    eventOn(getButtonEvent('Lựa Chọn Thế Giới'), async () => {
      const tierInfo = readCurrentViGiai();
      try {
        const pools = await loadWorldPools();
        if (pools) {
          openWorldLotteryModal(pools, tierInfo);
          return;
        }
      } catch (e) {
        console.error('[Xổ Số Thế Giới] Lỗi mở modal, fallback:', e);
      }
      sendCommandToInput(`【Lựa Chọn Thế Giới ${tierInfo.tier}】`);
    });

    eventOn(getButtonEvent('✨ Làm Đẹp Khối'), () => {
      let rescanFn = null;
      try {
        if (window.parent && typeof window.parent.__lhnvBeautifierRescan === 'function') {
          rescanFn = window.parent.__lhnvBeautifierRescan;
        }
      } catch {}
      if (!rescanFn && typeof window.__lhnvBeautifierRescan === 'function') {
        rescanFn = window.__lhnvBeautifierRescan;
      }
      if (rescanFn) {
        const count = rescanFn();
        if (typeof toastr !== 'undefined') {
          toastr.success(`Đã làm đẹp lại toàn bộ khung (${count} tin nhắn).`, '✨ Làm Đẹp Khối');
        }
      } else if (typeof toastr !== 'undefined') {
        toastr.warning('Script "Làm Đẹp Khối Lạc Viên" chưa được bật hoặc chưa khởi tạo.', '✨ Làm Đẹp Khối');
      }
    });
  });
})();

// LHNV-REMOTE-END
