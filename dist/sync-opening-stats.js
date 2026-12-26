// LHNV-REMOTE sync-opening-stats.js 7.11.38
// ═══════════════════════════════════════════════════════════════
// Đồng Bộ Lục Vi Mở Đầu
// Đọc dòng "> Thuộc Tính Lục Vi: ..." của đoạn mở đầu [kscg]
// và ghi thẳng vào stat_data sau lần cập nhật biến đầu tiên.
// Chỉ chạy 1 lần / chat; không đụng tới chat đã cộng điểm.
// Kèm: tự sửa Họ Tên còn để {{user}}/User thành tên persona (mỗi lần cập nhật).
// ═══════════════════════════════════════════════════════════════
(async () => {
  await waitGlobalInitialized('Mvu');

  const KEYS = ['Sức mạnh', 'Mẫn tiệp', 'Thể chất', 'Trí tuệ', 'Mị lực', 'May mắn'];
  const ROOT = 'stat_data.Nhân vật chính';
  const FLAG = 'stat_data.Cờ cột mốc.Đã đồng bộ mở đầu';

  // Tìm đoạn mở đầu trong lịch sử chat và tách 6 chỉ số
  function readOpening() {
    const last = getLastMessageId();
    if (last < 0) return null;
    const msgs = getChatMessages(`0-${last}`);
    for (const m of msgs) {
      const line = String(m.message || '')
        .split('\n')
        .find(l => l.includes('Thuộc Tính Lục Vi'));
      if (!line) continue;
      const out = {};
      for (const k of KEYS) {
        const mm = line.match(new RegExp(k + '\\s*[:：]?\\s*(\\d+)', 'i'));
        if (mm) out[k] = Math.max(1, Number(mm[1]) || 1);
      }
      if (Object.keys(out).length === KEYS.length) return out;
    }
    return null;
  }

  // Chủng tộc chọn ở phần tạo nhân vật ("> Chủng Tộc: Thú Nhân") → Thông Tin Cơ Bản.Chủng Tộc
  let raceCache = null;
  function readOpeningRace() {
    if (raceCache !== null) return raceCache;
    const last = getLastMessageId();
    if (last < 0) return '';
    const msgs = getChatMessages(`0-${Math.min(last, 6)}`);
    for (const m of msgs) {
      const mm = String(m.message || '').match(/>\s*Chủng Tộc\s*[:：]\s*([^\n<]+)/);
      if (mm) { const r = mm[1].trim(); if (r && !/Chưa Rõ|Vui lòng/i.test(r)) { raceCache = r; return r; } }
    }
    return '';
  }
  let parkCache = null;
  function readOpeningPark() {
    if (parkCache !== null) return parkCache;
    const last = getLastMessageId();
    if (last < 0) return '';
    const msgs = getChatMessages(`0-${Math.min(last, 6)}`);
    for (const m of msgs) {
      const mm = String(m.message || '').match(/>\s*Lạc Viên Trực Thuộc\s*[:：]\s*([^\n<]+)/);
      if (mm) {
        const p = mm[1].trim();
        if (p && !/Vui lòng|Đang chờ|Tùy Chỉnh Lạc Viên$/i.test(p)) { parkCache = p; return p; }
      }
    }
    return '';
  }

  function cleanContractId(raw, requireDigit) {
    let s = String(raw || '').replace(/\s*đã được ghi vào\.?$/i, '').trim();
    s = s.replace(/^[\s*`'"【\[「『(]+|[\s*`'"】\]」』)]+$/g, '').trim();
    s = s.replace(/^No\.\s+/i, 'No.').replace(/[.,;:]+$/, '').trim();
    if (!s || s.length > 24 || /^(?:Đang|Chưa|Không)\b/i.test(s)) return '';
    if (requireDigit) {
      if (!/\d/.test(s) || !/^[A-Za-z0-9#.\-_]{2,24}$/.test(s)) return '';
    }
    return s;
  }

  let contractIdCache = null;
  function readOpeningContractId() {
    if (contractIdCache !== null) return contractIdCache;
    const last = getLastMessageId();
    if (last < 0) return '';
    const msgs = getChatMessages(`0-${Math.min(last, 6)}`);
    // Ưu tiên 1: dòng "> Số Hiệu Khế Ước Giả: R-1037 đã được ghi vào." (cho phép mã tùy chỉnh ở mở đầu)
    for (const m of msgs) {
      const txt = String(m.message || '');
      const re1 = />\s*Số Hiệu Khế Ước Giả\s*[:：]\s*([^\n<]+)/g;
      let mm;
      while ((mm = re1.exec(txt))) {
        const id = cleanContractId(mm[1], false);
        if (id) {
          contractIdCache = id;
          return id;
        }
      }
    }
    // Ưu tiên 2: khi mở đầu chọn ngẫu nhiên, bắt mã số AI cấp trong chính văn lượt đầu (hỗ trợ **bold**, 【ngoặc】, No. 10482, yêu cầu có số)
    for (const m of msgs) {
      const txt = String(m.message || '');
      const re2 = /Số Hiệu(?:\s*Khế Ước Giả)?\s*(?:\*{1,2})?\s*[:：]\s*(?:[\s*`'"【\[「『(]*)((?:No\.?\s*)?[A-Za-z0-9#.\-_]{2,24})/gi;
      let mm;
      while ((mm = re2.exec(txt))) {
        const id = cleanContractId(mm[1], true);
        if (id) {
          contractIdCache = id;
          return id;
        }
      }
    }
    contractIdCache = '';
    return '';
  }

  try { eventOn(tavern_events.CHAT_CHANGED, () => { raceCache = null; parkCache = null; contractIdCache = null; }); } catch (e) {}
  function fixRace(variables) {
    const path = `${ROOT}.Thông tin cơ bản.Chủng tộc`;
    const cur = String(_.get(variables, path) || '').trim();
    if (cur && cur !== 'Nhân loại' && cur !== 'Nhân Loại') return;
    const r = readOpeningRace();
    if (r && r !== cur) _.set(variables, path, r);
  }
  function fixPark(variables) {
    const path = `${ROOT}.Thông tin cơ bản.Lạc Viên trực thuộc`;
    const cur = String(_.get(variables, path) || '').trim();
    const p = readOpeningPark();
    if (p) {
      if (!cur || cur === 'Luân Hồi Lạc Viên') {
        if (p !== cur) _.set(variables, path, p);
      }
    } else if (!cur) {
      _.set(variables, path, 'Luân Hồi Lạc Viên');
    }
  }
  function fixContractId(variables) {
    const path = `${ROOT}.Thông tin cơ bản.Số hiệu`;
    const cur = String(_.get(variables, path) || '').trim();
    if (cur && !/^(?:Chưa Phân Bổ|Đang phân bổ ngẫu nhiên)$/i.test(cur)) return;
    contractIdCache = null; // cho phép quét thêm tin nhắn mới ở lượt đầu
    const id = readOpeningContractId();
    if (id) _.set(variables, path, id);
  }

  // Lục Vi vẫn là mặc định initvar (chưa ai sửa) thì mới đồng bộ
  function isDefault(variables) {
    const lv = _.get(variables, `${ROOT}.Bảng chỉ số.Lục vi`, {});
    return ['Sức mạnh', 'Mẫn tiệp', 'Thể chất', 'Trí tuệ', 'Mị lực']
      .every(k => Number(lv[k]) === 5);
  }

  // Tên nhân vật chính: thay mọi chỗ còn để "{{user}}", "<user>", "User"… bằng tên persona đang dùng
  const NAME_PATH = `${ROOT}.Thông tin cơ bản.Họ tên`;
  const isPlaceholderName = (n) => {
    const t = String(n ?? '').trim();
    return !t || /\{\{\s*user\s*\}\}|<\s*user\s*>/i.test(t) || /^(user|người chơi|nhân vật chính|\{\{char\}\}|chưa rõ|chưa thiết lập)$/i.test(t);
  };
  const personaName = () => {
    try { const n = SillyTavern.getContext().name1; if (n && !isPlaceholderName(n)) return String(n); } catch (e) {}
    try { const n = substitudeMacros('{{user}}'); if (n && !isPlaceholderName(n)) return String(n); } catch (e) {}
    return '';
  };
  function fixName(variables) {
    if (!isPlaceholderName(_.get(variables, NAME_PATH))) return;
    const n = personaName();
    if (n) _.set(variables, NAME_PATH, n);
  }

  // Chuẩn hóa Kho Hồ Sơ Nhân Vật: key thật thay cho char_01, suy ra Loại Nhân Vật, giữ Tùy Tùng không bị xóa
  const FOLLOW_RE = /tùy tùng|thức thần|linh binh|sủng thú|thu phục|thuần phục|thần phục|trú ngụ trong thức hải|trong thức hải của|khế ước với|người hầu của/i;
  const MINOR_RE = /vị thành niên|chưa thành niên|trẻ em|trẻ con|đứa trẻ|bé gái|thiếu nhi|tiểu học|trung học cơ sở|học sinh cấp 2/i;
  function fixItems(variables) {
    const bag = _.get(variables, 'stat_data.Túi đồ');
    if (!bag || typeof bag !== 'object') return;
    for (const key of Object.keys(bag)) {
      if (!/^item[_-]/i.test(key)) continue;
      const it = bag[key];
      const nm = it && typeof it === 'object' ? String(it['Danh xưng'] || '').trim() : '';
      if (!nm) continue;
      if (bag[nm] && typeof bag[nm] === 'object') {
        bag[nm]['Số lượng'] = (Number(bag[nm]['Số lượng']) || 1) + (Number(it['Số lượng']) || 1);
      } else bag[nm] = it;
      delete bag[key];
    }
  }
  function fixCharacters(variables) {
    const root = _.get(variables, 'stat_data.Hồ sơ nhân vật');
    if (!root || typeof root !== 'object') return;
    const guildMembers = _.get(variables, 'stat_data.Mạo hiểm đoàn.Thành viên');
    for (const key of Object.keys(root)) {
      const c = root[key];
      if (!c || typeof c !== 'object') continue;
      let k = key;
      // char_01 / char_Yotsuya_Miko / npc_2 … → đổi sang tên thật
      if (/^(char|npc|nv|nhan_?vat)[_-]/i.test(key)) {
        let nm = String(c['Danh xưng'] || '').trim();
        const dx = String(c['Họ tên'] || c['Danh Xưng'] || c['Họ Tên'] || '').trim();
        if (!nm && dx && dx.length <= 30) nm = dx;
        if (!nm) { const rest = key.replace(/^(char|npc|nv|nhan_?vat)[_-]/i, '').replace(/_/g, ' ').trim(); if (rest && !/^\d+$/.test(rest)) nm = rest; }
        if (nm && !root[nm]) { root[nm] = c; delete root[key]; k = nm; }
      }
      // Bảo vệ trẻ vị thành niên & nhân vật Nam/phi-Nữ: không giữ hồ sơ 18+ cho Nam, Vô tính/Không rõ hoặc người dưới 18 tuổi
      const isNonFemale = /^(?:nam|nam giới|male|đực|khác|vô tính|phi giới tính|không|không có|không rõ|chưa rõ|quái vật|cơ giới|máy móc|none|unknown|other|neutral)(?![\p{L}\p{N}_])/iu.test(String(c['Giới tính'] || '').trim());
      const ageTxt = [c['Tuổi']].join(' ');
      const ageM = String(c['Tuổi'] ?? '').match(/\d+/);
      const hasAge = !!ageM;
      const age = hasAge ? Number(ageM[0]) : NaN;
      const isMinor = hasAge ? (age < 16) : MINOR_RE.test(ageTxt);
      if (c['Đời sống tình dục'] && (isNonFemale || isMinor)) delete c['Đời sống tình dục'];
      if (!c['Loại nhân vật']) {
        const txt = [c['Thân phận'], c['Danh xưng'], c['Ngoại hình'], c['Giới thiệu'], c['Tình trạng'], c['Suy nghĩ nội tâm']].join(' ');
        c['Loại nhân vật'] = FOLLOW_RE.test(txt) ? 'Tùy tùng' : (/Khế Ước Giả/i.test(txt) ? 'Khế Ước Giả' : 'NPC');
      }
      if ('Đếm ngược xóa' in c) delete c['Đếm ngược xóa'];
    }
  }

  // Nghề: ngưỡng PEXP luôn theo bảng luật; cấp nghề kẹp 1–10
  const PEXP_NEED = [0, 50, 80, 120, 170, 230, 300, 380, 470, 570];
  function fixProfessions(variables) {
    const pc = _.get(variables, `${ROOT}`);
    const list = [];
    if (pc && typeof pc === 'object') {
      if (pc['Nghề chính'] && typeof pc['Nghề chính'] === 'object') list.push(pc['Nghề chính']);
      {
        const r = pc['Nghề kiêm nhiệm'];
        if (r && typeof r === 'object') Object.values(r).forEach(x => { if (x && typeof x === 'object') list.push(x); });
      }
    }
    const npcRoot = _.get(variables, 'stat_data.Hồ sơ nhân vật');
    if (npcRoot && typeof npcRoot === 'object') {
      for (const c of Object.values(npcRoot)) {
        if (!c || typeof c !== 'object') continue;
        if (c['Nghề chính'] && typeof c['Nghề chính'] === 'object') list.push(c['Nghề chính']);
        if (c['Nghề kiêm nhiệm'] && typeof c['Nghề kiêm nhiệm'] === 'object') {
          Object.values(c['Nghề kiêm nhiệm']).forEach(x => { if (x && typeof x === 'object') list.push(x); });
        }
      }
    }
    if (!list.length) return;
    for (const p of list) {
      const name = String(p['Danh xưng'] || '');
      if (!name || name === 'Không' || name === 'Không Nghề Nghiệp') continue;
      let lv = Math.round(Number(p['Cấp nghề']) || 1);
      lv = Math.min(10, Math.max(1, lv));
      p['Cấp nghề'] = lv;
      p['PEXP cần'] = lv >= 10 ? 0 : PEXP_NEED[lv];
      if (!(Number(p['PEXP hiện tại']) >= 0)) p['PEXP hiện tại'] = 0;
    }
  }

  eventOn(Mvu.events.VARIABLE_UPDATE_ENDED, (variables) => {
    try { fixProfessions(variables); } catch (e) { console.error('[Đồng Bộ Mở Đầu] lỗi nghề:', e); }
    try { fixRace(variables); } catch (e) { console.error('[Đồng Bộ Mở Đầu] lỗi chủng tộc:', e); }
    try { fixPark(variables); } catch (e) { console.error('[Đồng Bộ Mở Đầu] lỗi Lạc Viên:', e); }
    try { fixContractId(variables); } catch (e) { console.error('[Đồng Bộ Mở Đầu] lỗi số hiệu:', e); }
    try { fixName(variables); } catch (e) { console.error('[Đồng Bộ Mở Đầu] lỗi tên:', e); }
    try { fixCharacters(variables); } catch (e) { console.error('[Đồng Bộ Mở Đầu] lỗi hồ sơ NV:', e); }
    try { fixItems(variables); } catch (e) { console.error('[Đồng Bộ Mở Đầu] lỗi túi đồ:', e); }
    try {
      if (_.get(variables, FLAG) === true) return;
      if (!isDefault(variables)) {
        _.set(variables, FLAG, true); // chat cũ đã có chỉ số thật → bỏ qua vĩnh viễn
        return;
      }
      const lv = readOpening();
      if (!lv) return;

      const stats = `${ROOT}.Bảng chỉ số`;
      for (const k of KEYS) _.set(variables, `${stats}.Lục vi.${k}`, lv[k]);

      // Chỉ số thực tế (gốc + nghề + huyết thống + phụ tố trang bị; KHÔNG ghi đè Lục vi gốc)
      const eff = {};
      for (const k of KEYS) eff[k] = Number(lv[k]) || 0;
      const addProfBonus = (bObj, mult) => {
        if (!bObj || typeof bObj !== 'object') return;
        const st = bObj['Thuộc tính'];
        const val = Number(bObj['Giá trị']) || 0;
        if (st && st !== 'Không' && Object.prototype.hasOwnProperty.call(eff, st) && val) {
          eff[st] += mult === 1 ? val : Math.floor(val * mult);
        }
      };
      const mainProf = _.get(variables, `${ROOT}.Nghề chính`);
      if (mainProf && typeof mainProf === 'object' && mainProf['Danh xưng'] && mainProf['Danh xưng'] !== 'Không') {
        addProfBonus(mainProf['Cộng thuộc tính chính'], 1);
        addProfBonus(mainProf['Cộng thuộc tính phụ'], 1);
      }
      const secProfs = _.get(variables, `${ROOT}.Nghề kiêm nhiệm`);
      if (secProfs && typeof secProfs === 'object') {
        for (const sp of Object.values(secProfs)) {
          if (!sp || typeof sp !== 'object' || !sp['Danh xưng'] || sp['Danh xưng'] === 'Không') continue;
          addProfBonus(sp['Cộng thuộc tính chính'], 0.5);
          addProfBonus(sp['Cộng thuộc tính phụ'], 0.5);
        }
      }
      const bloods = _.get(variables, `${ROOT}.Huyết thống`);
      if (bloods && typeof bloods === 'object') {
        for (const bl of Object.values(bloods)) {
          const cb = bl && typeof bl === 'object' ? bl['Cộng thuộc tính'] : null;
          if (!cb || typeof cb !== 'object') continue;
          for (const k of KEYS) eff[k] += Number(cb[k]) || 0;
        }
      }

      // ATK = (STR hoặc AGI)*5 + ATK Vũ Khí đang dùng (+ phụ kiện ngoài 2 ô vũ khí; KHÔNG fallback Vũ Khí Phụ khi đang cầm Vũ Khí Chính); DEF = CON*2 + tổng Phòng Thủ; đồng bộ chỉ số phép từ trang bị
      const gearObj = _.get(variables, `${ROOT}.Trang bị`, {}) || {};
      const isNamedWep = w => {
        const nm = String((w && typeof w === 'object' && (w['Danh xưng'] || w['Danh Xưng'])) || '').trim();
        return !!nm && !/^(không|trống|none|chưa trang bị|-)$/i.test(nm);
      };
      const durabilityFactor = item => {
        const raw = String((item && typeof item === 'object' && (item['Độ bền'] || item['Độ Bền'])) || '').trim();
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
      const mainWep = gearObj['Vũ khí chính'] && typeof gearObj['Vũ khí chính'] === 'object' ? gearObj['Vũ khí chính'] : {};
      const offWep = gearObj['Vũ khí phụ'] && typeof gearObj['Vũ khí phụ'] === 'object' ? gearObj['Vũ khí phụ'] : {};
      const mainRawAtk = Number(mainWep['Sức tấn công']) || 0;
      const offRawAtk = Number(offWep['Sức tấn công']) || 0;
      const hasMainWep = isNamedWep(mainWep) || mainRawAtk > 0;
      const activeSlot = hasMainWep ? 'Vũ khí chính' : 'Vũ khí phụ';
      const inactiveSlot = hasMainWep ? 'Vũ khí phụ' : 'Vũ khí chính';
      const activeWep = hasMainWep ? mainWep : offWep;
      const activeWepAtk = Math.round((hasMainWep ? mainRawAtk : offRawAtk) * durabilityFactor(activeWep));
      const wepHint = `${activeWep['Loại hình'] || ''} ${activeWep['Danh xưng'] || ''}`.toLowerCase();
      const isDualWep = /(song\s*công|ma\s*kiếm|vật\s*phép)/.test(wepHint);
      const isPureMagWep = !isDualWep && /(pháp\s*trượng|gậy\s*phép|ma\s*trượng|trượng\s*phép|ma\s*đạo\s*thư|thuần\s*phép|vũ\s*khí\s*phép)/.test(wepHint);
      const physWepAtk = isPureMagWep ? 0 : activeWepAtk;
      const magWepAtk = (isPureMagWep || isDualWep) ? activeWepAtk : 0;

      let nonWepAtk = 0;
      let totalDef = 0;
      let bonusMagAtk = 0;
      let bonusMagDef = 0;
      const affixStatRe = /(Sức\s*mạnh|Mẫn\s*tiệp|Thể\s*chất|Trí\s*tuệ|May\s*mắn|Mị\s*lực)\s*[:：]?\s*\+\s*(\d+)(?![\d.,]*\s*%)/gi;
      const affixStatRevRe = /\+\s*(\d+)(?![\d.,]*\s*%)\s*(?:điểm\s+)?(Sức\s*mạnh|Mẫn\s*tiệp|Thể\s*chất|Trí\s*tuệ|May\s*mắn|Mị\s*lực)(?!\s*[:：]?\s*[+\-]\s*\d)/gi;
      const scanAffixS2 = txt => {
        if (!txt) return 0;
        let hits = 0;
        for (const seg of String(txt).split(/[;\n|·]|,(?!\d)/)) {
          if (!seg || /yêu\s*cầu|điều\s*kiện|đòi\s*hỏi/i.test(seg)) continue;
          affixStatRe.lastIndex = 0;
          let m;
          while ((m = affixStatRe.exec(seg)) !== null) {
            const canon = statLowMap.get(m[1].toLowerCase().replace(/\s+/g, ''));
            const v = Number(m[2]) || 0;
            if (canon && v > 0) { eff[canon] += v; hits++; }
          }
          affixStatRevRe.lastIndex = 0;
          while ((m = affixStatRevRe.exec(seg)) !== null) {
            const canon = statLowMap.get(m[2].toLowerCase().replace(/\s+/g, ''));
            const v = Number(m[1]) || 0;
            if (canon && v > 0) { eff[canon] += v; hits++; }
          }
        }
        return hits;
      };
      const magAtkRe = /(?:phép\s*thuật\s*atk|công\s*phép|ma\s*công|atk\s*phép(?:\s*thuật)?|matk)\s*[:：]?\s*\+(\d+)(?![\d.,]*\s*%)/gi;
      const magDefRe = /(?:phép\s*thuật\s*def|kháng\s*phép(?:\s*thuật)?|thủ\s*phép|ma\s*kháng|def\s*phép(?:\s*thuật)?|mdef)\s*[:：]?\s*\+(\d+)(?![\d.,]*\s*%)/gi;
      const statLowMap = new Map(KEYS.map(s => [s.toLowerCase().replace(/\s+/g, ''), s]));
      const scanMagic = (txt, isActiveSlot, allowMagAtk) => {
        if (!txt) return;
        let mm;
        if (allowMagAtk) {
          magAtkRe.lastIndex = 0;
          while ((mm = magAtkRe.exec(txt)) !== null) {
            const mv = Number(mm[1]) || 0;
            if (mv > 0 && !(isActiveSlot && magWepAtk > 0 && mv === magWepAtk)) bonusMagAtk += mv;
          }
        }
        magDefRe.lastIndex = 0;
        while ((mm = magDefRe.exec(txt)) !== null) {
          const dv = Number(mm[1]) || 0;
          if (dv > 0) bonusMagDef += dv;
        }
      };
      for (const [slot, g] of Object.entries(gearObj)) {
        if (!g || typeof g !== 'object') continue;
        const df = durabilityFactor(g);
        totalDef += Math.round((Number(g['Phòng thủ']) || 0) * df);
        const allowMagAtk = slot !== inactiveSlot;
        if (slot !== 'Vũ khí chính' && slot !== 'Vũ khí phụ') nonWepAtk += Math.round((Number(g['Sức tấn công']) || 0) * df);
        if (df <= 0) continue;
        if (allowMagAtk) bonusMagAtk += Math.round((Number(g['Phép thuật ATK']) || 0) * df);
        bonusMagDef += Math.round((Number(g['Phép thuật DEF']) || 0) * df);
        if (typeof g['Hiệu ứng'] === 'string' && g['Hiệu ứng']) scanMagic(g['Hiệu ứng'], slot === activeSlot, allowMagAtk);
        if (Array.isArray(g['Phụ tố'])) {
          for (const af of g['Phụ tố']) {
            if (af && typeof af === 'object') {
              const statStr = String(af['Chỉ số'] || '');
              const descStr = String(af['Mô tả'] || '');
              const got = scanAffixS2(statStr);
              if (got === 0 && descStr) scanAffixS2(descStr);
              const beforeMag = bonusMagAtk + bonusMagDef;
              if (statStr) scanMagic(statStr, slot === activeSlot, allowMagAtk);
              if ((bonusMagAtk + bonusMagDef) === beforeMag && descStr) scanMagic(descStr, slot === activeSlot, allowMagAtk);
            } else {
              const afText = String(af || '');
              if (!afText) continue;
              scanAffixS2(afText);
              scanMagic(afText, slot === activeSlot, allowMagAtk);
            }
          }
        }
        if (Array.isArray(g['Bảo thạch'])) {
          for (const gem of g['Bảo thạch']) {
            const gText = (gem && typeof gem === 'object') ? `${gem['Chỉ số'] || ''} ${gem['Hiệu ứng'] || ''} ${gem['Mô tả'] || ''}` : String(gem || '');
            if (!gText) continue;
            scanAffixS2(gText);
            scanMagic(gText, slot === activeSlot, allowMagAtk);
          }
        }
      }

      // Công thức theo entry [mvu_update]: HP = CON thực tế * 20, EP = INT thực tế * 10
      const hp = Math.round(eff['Thể chất'] * 20);
      const ep = Math.round(eff['Trí tuệ'] * 10);
      _.set(variables, `${stats}.HP.Tối đa`, hp);
      _.set(variables, `${stats}.HP.Hiện tại`, hp);
      _.set(variables, `${stats}.EP.Tối đa`, ep);
      _.set(variables, `${stats}.EP.Hiện tại`, ep);

      const isAgiWep = /(tầm xa|súng|cung|nỏ|dao găm|đoản đao|đoản kiếm|tế kiếm|phi đao|kiếm liễu|liễu kiếm|rapier|chủy thủ|trảo|nhẹ|ám khí|phi tiêu|roi|mẫn tiệp)/.test(wepHint);
      const basePhysAtk = isAgiWep ? (eff['Mẫn tiệp'] * 4) : (eff['Sức mạnh'] * 5);
      _.set(variables, `${stats}.Thuộc tính phái sinh.Vật lý ATK`, Math.max(0, Math.round(basePhysAtk + physWepAtk + nonWepAtk)));
      _.set(variables, `${stats}.Thuộc tính phái sinh.Vật lý DEF`, Math.max(0, Math.round(eff['Thể chất'] * 2 + totalDef)));
      _.set(variables, `${stats}.Thuộc tính phái sinh.Phép thuật ATK`, Math.max(0, Math.round(eff['Trí tuệ'] * 4 + magWepAtk + bonusMagAtk)));
      _.set(variables, `${stats}.Thuộc tính phái sinh.Phép thuật DEF`, Math.max(0, Math.round(eff['Trí tuệ'] * 2 + bonusMagDef)));

      _.set(variables, FLAG, true);
      toastr.success('Đã đồng bộ Lục Vi từ đoạn mở đầu', 'Luân Hồi Lạc Viên');
    } catch (e) {
      console.error('[Đồng Bộ Mở Đầu] lỗi:', e);
    }
  });
})();

// LHNV-REMOTE-END
