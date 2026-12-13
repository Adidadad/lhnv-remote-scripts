// LHNV-REMOTE luan-dan.js 7.11.10
// =============================================================================
// Luận Đàn Lạc Viên · Kênh Khế Ước Giả của Luân Hồi Lạc Viên (chuyển thể từ diễn đàn điện thoại độc lập kiểu NGA)
// =============================================================================
(function () {
  'use strict';

  /* ================= 0. Hằng số và thiết lập sẵn ================= */
  var VERSION = '2.4.4-lhlv2';
  var VAR_KEY = 'lhlv_forum_v1';
  var DIGEST_KEY = 'lhlv_forum_digest';
  var CFG_KEY = 'lhlv_forum_cfg_v1';
  var LS_STATE_KEY = 'lhlv_forum_state_v1';
  var REALMS = ['Bảng Nổi', 'Bảng Ngầm'];
  var REALM_ALIAS = { 'Bảng Nổi': 'Bảng Nổi · Quảng Trường Lạc Viên', 'Bảng Ngầm': 'Bảng Ngầm · Hẻm Linh Hồn' };

  var PRESET_BOARDS = {
    'Bảng Nổi': [
      { name: 'Quảng Trường Tạp Đàm', desc: 'Chuyện thường ngày ở Trung Tâm Lạc Viên, tán gẫu giữa hai lần vào thế giới, hóng drama, than thở, chuyện lạ khắp Lạc Viên' },
      { name: 'Tân Binh Hỏi Đáp', desc: 'Khế Ước Giả Nhất/Nhị Giai hỏi cách sống sót ở thế giới đầu, cộng điểm thuộc tính, chọn nghề, đổi đồ; lão làng vừa chỉ vừa cà khịa' },
      { name: 'Tình Báo Thế Giới', desc: 'Kinh nghiệm và công lược các thế giới phái sinh: nhiệm vụ chính/phụ/ẩn, bẫy, NPC nguy hiểm, chiến lực đỉnh cao, chênh lệch áp chế tầng cấp' },
      { name: 'Đấu Trường Luận Võ', desc: 'Bảng xếp hạng đấu trường, trận đấu nổi bật, soi build, cá cược, tranh cãi ai mạnh hơn' },
      { name: 'Khoe Rương · Cường Hóa', desc: 'Mở rương, khoe đồ Tử Sắc/Kim Sắc/Cấp Truyền Thuyết, phụ tố đẹp, cường hóa nổ đồ, nhọ thì cười' },
      { name: 'Nghề Nghiệp · Thiên Phú', desc: 'Bàn về nghề, cây chuyển nghề, sách nghề ở Chức Nghiệp Quán, phối nghề kiêm nhiệm, thiên phú và kỹ năng' },
      { name: 'Chợ Giao Dịch', desc: 'Mua bán, đổi chác vật phẩm, nguyên liệu, dịch vụ chế tác/chữa trị/hộ tống bằng Tiền Lạc Viên; hỏi giá, chê giá, bị hớ' },
      { name: 'Lập Đội · Chiêu Mộ', desc: 'Tìm đồng đội cho thế giới sắp vào, đoàn mạo hiểm chiêu mộ thành viên, đánh giá đồng đội cũ' },
      { name: 'Thông Cáo Lạc Viên', desc: 'Thông báo thế giới, sự kiện, thay đổi quy tắc, hàng mới ở Cửa Hàng Vinh Dự; tài khoản chính thức đăng, dân chúng bình luận' },
      { name: 'Truyền Thuyết Hư Không', desc: 'Tin đồn về Hư Không, dị thường, các Lạc Viên khác, cường giả cao giai, Cổ Thần, chuyện rợn người kể lúc nửa đêm' },
      { name: 'Đời Sống Trung Tâm', desc: 'Quán ăn, nhà trọ, phòng chuyên thuộc, giải trí, tình cảm, những ngày yên ổn ngắn ngủi giữa các lần cận kề cái chết' },
      { name: 'Hồi Ức Hiện Thực', desc: 'Tâm sự về thế giới gốc, nhớ nhà, chuyện trước khi bị Lạc Viên chọn, cưỡng chế hồi quy hiện thực' }
    ],
    'Bảng Ngầm': [
      { name: 'Chợ Đen Linh Hồn', desc: 'Buôn đồ cấm, tang vật lột từ Khế Ước Giả khác, giao dịch bằng Tiền Linh Hồn, rửa đồ, trung gian bảo kê' },
      { name: 'Treo Thưởng Săn Đầu', desc: 'Treo thưởng, thuê giết, tin về Liệp Sát Giả, truy nã Kẻ Vi Phạm, chia chác sau khi xong việc' },
      { name: 'Tình Báo Lạc Viên Địch', desc: 'Tin về Thiên Khải, Thánh Vực, Tử Vong, Thủ Vọng Lạc Viên; gián điệp, phản đồ, thế giới bị tranh đoạt' },
      { name: 'Bóc Phốt · Hắc Liêu', desc: 'Bóc phốt đoàn mạo hiểm, phản bội đồng đội ở thế giới nhiệm vụ, lừa đảo giao dịch; có bằng chứng hoặc chỉ là vu khống' },
      { name: 'Chửi Nhau Ẩn Danh', desc: 'Cãi nhau không giới hạn, treo người vì thù oán, đôi co giữa các nghề, các đoàn, các Giai' },
      { name: 'Công Thức Cấm', desc: 'Cải tạo phi pháp, huyết thống cấm, dược tề cấm, kỹ thuật bị Lạc Viên hạn chế; ai thử thì tự chịu' },
      { name: 'Hắc Uyên Thì Thầm', desc: 'Lời rủ rê và tin đồn từ các thế lực Hư Không (Hắc Uyên, Hư Không Thương Hội, Giáo Phái Hoan Du…), giao dịch với ác ma' },
      { name: 'Hốc Cây Đêm Khuya', desc: 'Thú tội, tâm sự u tối, những việc đã làm ở thế giới phái sinh không dám kể với ai' },
      { name: 'Phong Nguyệt Hẻm Tối', desc: 'Chuyện trăng hoa, tin đồn dung tục về Khế Ước Giả nổi tiếng (đều là người trưởng thành), quán phong nguyệt ở Trung Tâm' }
    ]
  };

  var DEFAULT_BLOCK_PREFIXES = '[initvar], [mvu_update], [cot], [Kho, [Không Gửi], [Ẩn], Danh sách biến số';
  // Mục LHLV quá dài hoặc chỉ dành cho truyện chính: không đưa vào ngữ cảnh luận đàn.
  var LHLV_SKIP_RE = /Chuỗi Tư Duy|Lựa chọn thế giới|Lựa Chọn Thế Giới|\(Bắt Đầu\)|\(Kết Thúc\)|Quy Tắc Cập Nhật|Trình Tạo|Quy Đổi Thư Viện|Mục Lục|Động Thái Luận Đàn|Hệ Thống Nghề Phụ|Thăng Cấp Kỹ Năng|Tạo nhân vật|Hệ Thống Huyết Thống|Danh sách biến số/i;
  var PERSONA_DEFAULT = 'Khế Ước Giả mặc định';
  var FAME_LEVELS = ['Tân binh vô danh', 'Có chút tiếng tăm', 'Nhân vật phong vân'];

  /* ================= 1. Thích ứng môi trường và phân giải host ================= */
  function resolveHost() {
    var w = window, depth = 0;
    while (w.parent && w.parent !== w && depth < 5) { w = w.parent; depth++; }
    var own = { win: window, doc: document };
    try {
      if (w && w.document && w.document.body) {
        var inST = !!(w.SillyTavern && typeof w.SillyTavern.getContext === 'function');
        if (w !== window || inST) return { win: w, doc: w.document, inST: inST, standalone: !inST && w === window };
        return own;
      }
    } catch (e) {}
    return { win: window, doc: document, inST: false, standalone: true };
  }
  var HOST = resolveHost();
  var IN_ST = !!HOST.inST || (typeof getVariables === 'function');

  // Tự phục hồi chống chạy lặp: nếu nút DOM còn thì bật/tắt luôn, nếu DOM mất thì dọn sót và gắn lại
  if (window.__LHLV_FORUM_LOADED__ && window.__LHLV_FORUM_API__) {
    try {
      var existRoot = HOST.doc.getElementById('lhlv-forum-root');
      if (existRoot && existRoot.parentNode) {
        window.__LHLV_FORUM_API__.toggle();
        return;
      }
    } catch (e) {}
  }

  function helperGlobal(name) {
    try { if (typeof window[name] === 'function') return window[name]; } catch (e) {}
    try { var th = window.TavernHelper || (HOST.win && HOST.win.TavernHelper); if (th && typeof th[name] === 'function') return th[name].bind(th); } catch (e) {}
    try { if (HOST.win && typeof HOST.win[name] === 'function') return HOST.win[name]; } catch (e) {}
    return null;
  }
  function hostContext() {
    try {
      var st = (HOST.win && HOST.win.SillyTavern) || window.SillyTavern;
      if (st && typeof st.getContext === 'function') return st.getContext();
      var getCtx = helperGlobal('getContext');
      return getCtx ? getCtx() : null;
    } catch (e) { return null; }
  }
  function helperObject(name) {
    try { if (window[name] && typeof window[name] === 'object') return window[name]; } catch (e) {}
    try { return HOST.win && HOST.win[name] || null; } catch (e) { return null; }
  }
  function hostStore() {
    try { return HOST.win.localStorage || window.localStorage; } catch (e) { return window.localStorage; }
  }

  /* ================= 2. Hàm tiện ích ================= */
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function clone(o) { try { return JSON.parse(JSON.stringify(o)); } catch (e) { return o; } }
  function clampN(v, a, b, d) { v = Number(v); if (isNaN(v)) v = d; return Math.max(a, Math.min(b, v)); }
  function toast(msg, bad) {
    var el = null;
    try { el = root ? root.querySelector('#sfn-toast') : null; } catch (e) {}
    if (!el) return;
    el.textContent = msg; el.className = 'sfn-toast' + (bad ? ' bad' : ''); el.dataset.show = '1';
    clearTimeout(toast._t); toast._t = setTimeout(function () { el.dataset.show = '0'; }, 2600);
  }
  function todayDateStr() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function userSeed(name) {
    var h = 0;
    for (var i = 0; i < (name || '').length; i++) { h = ((h << 5) - h) + name.charCodeAt(i); h |= 0; }
    return Math.abs(h);
  }
  function avatarSVG(seed) {
    var tones = ['#E8C8A0', '#A0C8E8', '#C8A0E8', '#A0E8C8', '#E8A0A0', '#C8C8A0'];
    var t = tones[seed % tones.length];
    return '<svg viewBox="0 0 44 44"><rect width="44" height="44" rx="22" fill="' + t + '"/><circle cx="22" cy="24" r="12" fill="#FFFDF7"/><circle cx="18" cy="23" r="1.8" fill="#5a4a42"/><circle cx="26" cy="23" r="1.8" fill="#5a4a42"/><path d="M19 29q3 2.5 6 0" stroke="#5a4a42" stroke-width="1.6" fill="none" stroke-linecap="round"/><rect x="16" y="8" width="12" height="8" rx="2" fill="#8A8375"/><circle cx="22" cy="12" r="2" fill="#FDFBF3"/></svg>';
  }

  function getRawStatData() {
    var gv = helperGlobal('getVariables');
    var mvu = typeof Mvu !== 'undefined' ? Mvu : helperObject('Mvu');
    function statOf(vars) {
      if (!isRecord(vars)) return null;
      var sd = isRecord(vars.stat_data) ? vars.stat_data : vars;
      return ['Nhân vật chính', 'Thế giới', 'Hồ sơ nhân vật'].some(function (key) {
        return isRecord(sd[key]);
      }) ? sd : null;
    }
    function read(option) {
      var sd = null;
      try { if (gv) sd = statOf(gv(option)); } catch (e) {}
      if (sd) return sd;
      try { if (mvu && typeof mvu.getMvuData === 'function') sd = statOf(mvu.getMvuData(option)); } catch (e) {}
      return sd;
    }
    var last = -1, ctx = hostContext();
    try {
      var getLast = helperGlobal('getLastMessageId');
      if (getLast) last = getLast();
    } catch (e) {}
    if (!Number.isInteger(last) || last < 0) last = ctx && Array.isArray(ctx.chat) ? ctx.chat.length - 1 : -1;
    // Biến tầng thuộc về trang tin nhắn đang chọn; bỏ qua tầng người dùng không có biến và bảng rỗng do cập nhật dở dang để lại.
    if (last >= 0) {
      for (var id = last; id >= 0; id--) {
        var sd = read({ type: 'message', message_id: id });
        if (sd) return sd;
      }
    } else {
      var latest = read({ type: 'message', message_id: 'latest' });
      if (latest) return latest;
    }
    // Không dùng getAllVariables (gộp phạm vi toàn cục, thẻ nhân vật…), tránh đọc nhầm save khác.
    return read({ type: 'chat' }) || {};
  }

  /* ---- Bộ đọc biến Luân Hồi Lạc Viên ---- */
  function lhParts(sd) {
    sd = sd || getRawStatData();
    var pc = isRecord(sd['Nhân vật chính']) ? sd['Nhân vật chính'] : {};
    var world = isRecord(sd['Thế giới']) ? sd['Thế giới'] : {};
    var quests = isRecord(sd['Nhiệm vụ']) ? sd['Nhiệm vụ'] : {};
    return {
      sd: sd, pc: pc,
      info: isRecord(pc['Thông tin cơ bản']) ? pc['Thông tin cơ bản'] : {},
      pos: world,
      job: isRecord(pc['Nghề chính']) ? pc['Nghề chính'] : {},
      extra: isRecord(pc['Nghề kiêm nhiệm']) ? pc['Nghề kiêm nhiệm'] : {},
      task: world,
      quests: quests,
      titles: isRecord(sd['Kho danh hiệu']) ? sd['Kho danh hiệu'] : {},
      rel: isRecord(sd['Hồ sơ nhân vật']) ? sd['Hồ sơ nhân vật'] : {}
    };
  }
  function lhGiaiIndex(v) {
    var low = String(v || '').trim().toLowerCase();
    if (!low) return 1;
    if (low.indexOf('vô thượng') !== -1) return 13;
    if (low.indexOf('đỉnh phong') !== -1) return 12;
    if (low.indexOf('chí cường') !== -1) return 11;
    if (low.indexOf('tuyệt cường') !== -1) return 10;
    var names = ['nhất', 'nhị', 'tam', 'tứ', 'ngũ', 'lục', 'thất', 'bát', 'cửu'];
    for (var i = 0; i < names.length; i++) if (low.indexOf(names[i]) === 0) return i + 1;
    var m = low.match(/\d+/);
    return m ? clampN(Number(m[0]), 1, 13, 1) : 1;
  }
  function lhUserRealName(L) {
    var n = String((L.info || {})['Họ tên'] || '').trim();
    if (!n || n.indexOf('{{') >= 0 || n === 'Chưa thiết lập') {
      try { var c = hostContext(); if (c && c.name1) n = String(c.name1); } catch (e) {}
    }
    return n && n.indexOf('{{') < 0 ? n : '';
  }
  function lhJobName(job) {
    var n = String((job || {})['Danh xưng'] || '').trim();
    return (n && n !== 'Không' && n !== 'Không Nghề Nghiệp') ? n : '';
  }
  function lhEquippedTitle(L) {
    var t = L.titles || {}, keys = Object.keys(t);
    for (var i = 0; i < keys.length; i++) {
      var r = t[keys[i]] || {};
      if (r['Đang đeo'] === true) return String(r['Danh xưng'] || keys[i]);
    }
    return String((L.info || {})['Danh hiệu'] || '').trim();
  }
  function lhInWorld(L) {
    var w = String((L.pos || {})['Loại thế giới'] || 'Trung tâm');
    return w !== 'Trung tâm';
  }

  function getAutoFameLevel() {
    var L = lhParts();
    var giai = lhGiaiIndex(L.info['Vị giai']);
    var titleCount = Object.keys(L.titles).length;
    var rank = String(L.info['Xếp hạng đấu trường'] || '');
    var rnum = rank.match(/\d+/);
    var score = (giai - 1) * 2 + titleCount;
    if (rank && !/Chưa/i.test(rank)) score += 1;
    if (rnum && Number(rnum[0]) <= 100) score += 3;
    if (rnum && Number(rnum[0]) <= 10) score += 3;
    if (score >= 8) return FAME_LEVELS[2];
    if (score >= 3) return FAME_LEVELS[1];
    return FAME_LEVELS[0];
  }

  function getAutoUserTag(realm) {
    if (realm === 'Bảng Ngầm') return 'Ẩn danh';
    var L = lhParts();
    var items = [String(L.info['Lạc Viên trực thuộc'] || 'Luân Hồi Lạc Viên'), String(L.info['Vị giai'] || 'Nhất giai')];
    var jn = lhJobName(L.job);
    if (jn) items.push(jn);
    var tt = lhEquippedTitle(L);
    if (tt) items.push(tt);
    return items.join('·');
  }

  function getAutoUserName(realm) {
    if (realm === 'Bảng Ngầm') return 'Nick ẩn danh';
    if (cfg.persona && cfg.persona.name && cfg.persona.name !== PERSONA_DEFAULT) {
      return cfg.persona.name;
    }
    return lhUserRealName(lhParts()) || 'Khế Ước Giả vô danh';
  }

  /* ================= 3. Tầng cấu hình ================= */
  function defaultCfg() {
    return {
      v: 3,
      prompt: '',
      api: { baseURL: '', key: '', model: '', maxTokens: 38000, timeout: 180, transport: 'current', stream: true },
      ctx: {
        worldbook: true, wbPrefixes: DEFAULT_BLOCK_PREFIXES, wbBudget: 12000,
        floorsN: 5, floorBudget: 6000, stateBudget: 7000, globalBooks: false
      },
      persona: { name: PERSONA_DEFAULT, fame: 0 },
      storySync: 'off',
      pmLiteMode: true,
      boards: clone(PRESET_BOARDS),
      ui: { open: false, realm: 'Bảng Nổi', board: null, settingsTab: 'api', ballPos: null, pos: null }
    };
  }
  var _cfgMigrated = false;
  var cfg = (function () {
    try {
      var raw = hostStore().getItem(CFG_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if ((Number(parsed && parsed.v) || 0) < 3) _cfgMigrated = true;
        return normalizeCfg(parsed);
      }
    } catch (e) {}
    return defaultCfg();
  })();
  function saveCfg() { try { hostStore().setItem(CFG_KEY, JSON.stringify(cfg)); } catch (e) {} }
  if (_cfgMigrated) saveCfg();

  /* ================= 4. Tầng dữ liệu và theo dõi gỡ lỗi ================= */
  var DEBUG_LOG = {
    lastSentSystem: '',
    lastSentUser: '',
    lastRawResponse: '',
    lastTokens: null,
    lastStatDump: '',
    lastFloorsDump: '',
    lastTime: '',
    lastTransport: '',
    lastError: ''
  };

  function defaultPresetInbox() {
    return {
      'conv_1': {
        id: 'conv_1',
        uid: 1,
        peer: 'SYSTEM',
        peerTag: 'Nhắc nhở hệ thống diễn đàn',
        unread: true,
        updated: Date.now() - 3600000 * 2,
        messages: [
          { role: 1, text: 'Lạc Ấn đã kết nối Luận Đàn Lạc Viên. Bảng Nổi chịu sự giám sát của Lạc Viên; Bảng Ngầm không được bảo hộ, mọi giao dịch tự chịu rủi ro.', time: todayDateStr() }
        ]
      },
      'conv_101': {
        id: 'conv_101',
        uid: 101,
        peer: 'Hư Không Thương Hội · Chi Nhánh Trung Tâm',
        peerTag: 'Tài khoản chính thức',
        unread: false,
        updated: Date.now() - 3600000 * 24 * 3,
        messages: [
          { role: 1, text: 'Lô dược tề hồi phục cấp trung vừa về kho, Khế Ước Giả Nhị Giai trở lên giảm 5%. Trả lời TD để hủy đăng ký.', time: '2026-04-03' }
        ]
      }
    };
  }

  function newEmptyState() {
    return {
      v: 2,
      updated: 0,
      realms: { 'Bảng Nổi': [], 'Bảng Ngầm': [] },
      inbox: defaultPresetInbox(),
      lastUsage: null
    };
  }

  function normalizeUsage(input) {
    if (!isRecord(input)) return null;
    function count(value) { var n = Number(value); return Number.isFinite(n) ? Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, Math.round(n))) : 0; }
    var prompt = count(input.prompt), completion = count(input.completion), seconds = Number(input.sec);
    return { prompt: prompt, completion: completion, total: input.total == null ? prompt + completion : count(input.total),
      sec: (Number.isFinite(seconds) ? Math.max(0, seconds) : 0).toFixed(1), est: input.est === true };
  }

  function normalizeState(s) {
    if (!s) return null;
    if (typeof s === 'string') {
      try { s = JSON.parse(s); } catch (e) { return null; }
    }
    try {
      if (!isRecord(s) || !isRecord(s.realms) || (s.v != null && s.v !== 1 && s.v !== 2)) return null;
      assertSafeData(s); s = JSON.parse(JSON.stringify(s));
      var ids = Object.create(null);
      function textField(o, k, required) {
        if (o[k] == null && !required) o[k] = '';
        if (typeof o[k] !== 'string' || (required && !o[k].trim())) throw new Error('Trường văn bản không hợp lệ');
      }
      function replies(rows, nested) {
        if (!Array.isArray(rows)) throw new Error('Danh sách trả lời không hợp lệ');
        rows.forEach(function (r) {
          if (!isRecord(r)) throw new Error('Trả lời không hợp lệ');
          textField(r, 'author', true); textField(r, 'content', true); textField(r, 'tag', false);
          if (!nested) { r.subs = r.subs || []; replies(r.subs, true); }
        });
      }
      REALMS.forEach(function (rn) {
        var boards = s.realms[rn] = s.realms[rn] || [];
        if (!Array.isArray(boards)) throw new Error('Danh sách chuyên mục không hợp lệ');
        boards.forEach(function (b) {
          if (!isRecord(b) || !Array.isArray(b.posts)) throw new Error('Chuyên mục không hợp lệ');
          textField(b, 'name', true);
          b.posts.forEach(function (p) {
            if (!isRecord(p) || !['string', 'number'].includes(typeof p.id)) throw new Error('Bài viết không hợp lệ');
            p.id = String(p.id);
            if (!/^[\w-]{1,80}$/.test(p.id) || ids[p.id]) throw new Error('ID bài viết không hợp lệ hoặc bị trùng');
            ids[p.id] = true;
            ['title', 'author', 'content'].forEach(function (k) { textField(p, k, true); });
            textField(p, 'tag', false); p.replies = p.replies || []; replies(p.replies, false);
          });
        });
      });
      s.inbox = s.inbox || defaultPresetInbox();
      if (!isRecord(s.inbox)) throw new Error('Hộp thư không hợp lệ');
      var nextUid = nextConvUid(s.inbox);
      Object.keys(s.inbox).forEach(function (k) {
        var c = s.inbox[k];
        if (!isRecord(c) || !Array.isArray(c.messages)) throw new Error('Cuộc trò chuyện tin nhắn riêng không hợp lệ');
        c.id = c.id || k;
        if (c.id !== k) throw new Error('Mã định danh cuộc trò chuyện không khớp');
        textField(c, 'peer', true); textField(c, 'peerTag', false);
        if (c.uid != null && !['string', 'number'].includes(typeof c.uid)) throw new Error('UID cuộc trò chuyện không hợp lệ');
        if (c.uid == null) c.uid = nextUid++;
        c.messages.forEach(function (m) { if (!isRecord(m)) throw new Error('Tin nhắn riêng không hợp lệ'); textField(m, 'text', true); });
      });
      s.lastUsage = normalizeUsage(s.lastUsage);
      s.v = 2; s.updated = Number.isFinite(Number(s.updated)) ? Number(s.updated) : 0;
      return s;
    } catch (e) { return null; }
  }
  function isRecord(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function assertSafeData(value) {
    if (!value || typeof value !== 'object') return;
    Object.keys(value).forEach(function (key) {
      if (/^(?:__proto__|constructor|prototype)$/.test(key)) throw new Error('Tệp chứa trường không được hỗ trợ');
      assertSafeData(value[key]);
    });
  }
  function normalizeCfg(input) {
    if (!isRecord(input)) throw new Error('Định dạng cấu hình sai');
    assertSafeData(input);
    var srcVer = Number(input.v) || 0;
    var next = defaultCfg();
    Object.keys(next).forEach(function (key) {
      if (input[key] === undefined) return;
      if (['api', 'ctx', 'persona', 'ui'].indexOf(key) >= 0) {
        if (!isRecord(input[key])) throw new Error('Định dạng nhóm cấu hình sai');
        Object.keys(next[key]).forEach(function (field) {
          if (input[key][field] !== undefined) next[key][field] = clone(input[key][field]);
        });
      } else next[key] = clone(input[key]);
    });
    if (!isRecord(next.boards)) throw new Error('Định dạng cấu hình chuyên mục sai');
    REALMS.forEach(function (rn) {
      if (!Array.isArray(next.boards[rn])) throw new Error('Định dạng cấu hình chuyên mục sai');
      next.boards[rn].forEach(function (b) {
        if (typeof b === 'string') return;
        if (!isRecord(b) || typeof b.name !== 'string' || (b.desc != null && typeof b.desc !== 'string')) throw new Error('Định dạng tên hoặc mô tả chuyên mục sai');
      });
    });
    ['prompt', 'storySync'].forEach(function (k) { if (typeof next[k] !== 'string') throw new Error('Định dạng văn bản cấu hình sai'); });
    ['baseURL', 'key', 'model'].forEach(function (k) { if (typeof next.api[k] !== 'string') throw new Error('Định dạng cấu hình API sai'); });
    if (input.api && input.api.transport === undefined && next.api.baseURL.trim()) next.api.transport = 'relay';
    if (['current', 'relay', 'direct'].indexOf(next.api.transport) < 0 || typeof next.api.stream !== 'boolean') throw new Error('Cấu hình cách kết nối sai');
    if (typeof next.persona.name !== 'string' || typeof next.ctx.wbPrefixes !== 'string') throw new Error('Định dạng văn bản cấu hình sai');
    if (['off', 'input', 'send'].indexOf(next.storySync) < 0 || REALMS.indexOf(next.ui.realm) < 0) throw new Error('Tùy chọn cấu hình không hợp lệ');
    if (typeof next.pmLiteMode !== 'boolean' || typeof next.ctx.worldbook !== 'boolean' || typeof next.ctx.globalBooks !== 'boolean' || typeof next.ui.open !== 'boolean') throw new Error('Định dạng cấu hình công tắc sai');
    ['pos', 'ballPos'].forEach(function (key) {
      var p = next.ui[key];
      if (p != null && (!isRecord(p) || !Number.isFinite(p.l) || !Number.isFinite(p.t))) next.ui[key] = null;
    });
    ['api.maxTokens', 'api.timeout', 'ctx.wbBudget', 'ctx.floorsN', 'ctx.floorBudget', 'ctx.stateBudget', 'persona.fame'].forEach(function (p) {
      var parts = p.split('.'), n = Number(next[parts[0]][parts[1]]);
      if (!Number.isFinite(n) || n < 0) throw new Error('Định dạng cấu hình số sai');
      next[parts[0]][parts[1]] = n;
    });
    if (srcVer < 3) {
      if (next.api.maxTokens <= 4096) next.api.maxTokens = 38000;
      var plist = String(next.ctx.wbPrefixes || '').split(/[,，\n]/).map(function (s) { return s.trim(); }).filter(function (s) { return s && s !== '[mvu_lot]'; });
      if (plist.indexOf('Danh sách biến số') < 0) plist.push('Danh sách biến số');
      next.ctx.wbPrefixes = plist.join(', ');
      next.v = 3;
    }
    return next;
  }

  var ACTIVE_CHAT_ID = getCurrentChatId();
  var SESSION_EPOCH = 0, REQUEST_SEQ = 0, DESTROYED = false;
  var STATE_REVISION = 0, IMPORT_SEQ = 0;
  var requestControllers = [], chatWatchStops = [], chatWatchTimer = null;
  var storageFault = '';
  function stateStorageKey() {
    var cid = getCurrentChatId();
    return cid ? LS_STATE_KEY + ':' + encodeURIComponent(cid) : null;
  }
  function loadState() {
    storageFault = '';
    if (!getCurrentChatId()) return newEmptyState();
    var chatState = null;
    try {
      var gv = helperGlobal('getVariables');
      if (gv) {
        var vars = gv({ type: 'chat' });
        var s = vars && vars[VAR_KEY];
        var parsed = normalizeState(s);
        if (parsed) chatState = parsed;
        else if (s != null) { storageFault = 'Save diễn đàn của cuộc trò chuyện hiện tại có định dạng bất thường, hãy sao lưu cuộc trò chuyện trước hoặc nhập save hợp lệ'; return newEmptyState(); }
      }
    } catch (e) {}
    try {
      var raw = hostStore().getItem(stateStorageKey());
      var lsParsed = normalizeState(raw);
      if (lsParsed && (!chatState || Number(lsParsed.updated) >= Number(chatState.updated))) return lsParsed;
      if (!chatState && raw != null && !lsParsed) storageFault = 'Save dự phòng của cuộc trò chuyện hiện tại có định dạng bất thường, hãy sao lưu trước rồi mới khôi phục';
    } catch (e) {}
    return chatState || newEmptyState();
  }
  var state = loadState();

/* ================= Ảnh chụp trạng thái và ngăn xếp hoàn tác (bản đầy đủ, tách theo từng cuộc trò chuyện) ================= */
  var STATE_HISTORY_MAP = Object.create(null);
  var MAX_HISTORY = 6;

  function getCurrentChatId() {
    if (!IN_ST) return 'standalone';
    var c = hostContext();
    if (!c) return null;
    var id = c.chatId;
    try { if (id == null && typeof c.getCurrentChatId === 'function') id = c.getCurrentChatId(); } catch (e) { return null; }
    if (id == null || String(id) === '') return null;
    return JSON.stringify([c.groupId == null ? null : c.groupId, c.characterId == null ? null : c.characterId, String(id)]);
  }

  function getChatHistory() {
    var cid = getCurrentChatId();
    if (!STATE_HISTORY_MAP[cid] || !Array.isArray(STATE_HISTORY_MAP[cid])) {
      STATE_HISTORY_MAP[cid] = [];
    }
    return STATE_HISTORY_MAP[cid];
  }

  function pushStateSnapshot() {
    try {
      if (state) {
        var hist = getChatHistory();
        hist.push(clone(state));
        if (hist.length > MAX_HISTORY) hist.shift();
      }
    } catch (e) {}
  }

  function popStateSnapshot() {
    var hist = getChatHistory();
    if (!hist.length) return false;
    var prev = hist.pop();
    if (prev) {
      state = prev;
      persist();
      return true;
    }
    return false;
  }

  function countUnreadInbox() {
    var cnt = 0;
    var ib = state.inbox || {};
    Object.keys(ib).forEach(function (k) { if (ib[k] && ib[k].unread) cnt++; });
    return cnt;
  }

  function persist() {
    var cid = getCurrentChatId();
    if (DESTROYED || !cid || cid !== ACTIVE_CHAT_ID) throw new Error('Đã chuyển cuộc trò chuyện, chưa ghi dữ liệu diễn đàn');
    if (storageFault) throw new Error(storageFault);
    state.updated = Date.now();
    var digest = buildDigest(state);
    if (IN_ST) {
      try {
        var up = helperGlobal('insertOrAssignVariables');
        if (up) {
          var patch = {}; patch[VAR_KEY] = clone(state); patch[DIGEST_KEY] = digest;
          up(patch, { type: 'chat' }); STATE_REVISION++; clearPendingBackup(); return;
        }
      } catch (e) {}
      try {
        var gv = helperGlobal('getVariables'), rep = helperGlobal('replaceVariables');
        if (gv && rep) {
          var vars = gv({ type: 'chat' }) || {};
          vars[VAR_KEY] = clone(state); vars[DIGEST_KEY] = digest;
          rep(vars, { type: 'chat' }); STATE_REVISION++; clearPendingBackup(); return;
        }
      } catch (e) {}
    }
    try { hostStore().setItem(stateStorageKey(), JSON.stringify(state)); STATE_REVISION++; }
    catch (e) { throw new Error('Lưu save diễn đàn thất bại, hãy xuất bản sao lưu rồi thử lại'); }
  }

  function clearPendingBackup() {
    try { hostStore().removeItem(stateStorageKey()); } catch (e) {}
  }

  /* ================= 5. Bộ phân tích ================= */
  function directiveOf(l) {
    var m = /^\s*(?:[#>*•·\-]+\s*)?(?:\*\*)?\s*(Khu|Chuyên mục|Bài viết|Nội dung|Trả lời phụ|Trả lời|Tin nhắn)\s*[：:]\s*(.*)$/.exec(l);
    if (!m) return null;
    return { name: m[1], rest: (m[2] || '').replace(/\*\*\s*$/, '') };
  }

  function parseForum(raw) {
    var text = String(raw || '').replace(/```[a-zA-Z]*\s*\n?/g, '').replace(/<\/?\s*Forum[^>]*>/gi, '');
    var realms = Object.create(null), order = [];
    var realm = null, boardArr = null, post = null, lastReply = null, contentMode = false;
    var incomingPMs = [];

    text.split('\n').forEach(function (rawLine) {
      var l = rawLine.trim();
      if (!l) return;
      var d = directiveOf(l), v = d ? d.rest : null;
      if (d && d.name === 'Khu') {
        realm = v.trim();
        if (!realms[realm]) { realms[realm] = []; order.push(realm); }
        boardArr = null; post = null; lastReply = null; contentMode = false;
      } else if (d && d.name === 'Chuyên mục') {
        var bn = v.trim();
        if (!realm) return;
        var found = realms[realm].find(function (b) { return b.name === bn; });
        if (!found) { found = { name: bn, posts: [] }; realms[realm].push(found); }
        boardArr = found; post = null; lastReply = null; contentMode = false;
      } else if (d && d.name === 'Bài viết') {
        var p = v.split('|');
        post = {
          id: (p[0] || '').trim(),
          title: (p[1] || '').trim(),
          author: (p[2] || '').trim(),
          tag: (p[3] || '').trim(),
          content: '', replies: []
        };
        if (boardArr) boardArr.posts.push(post);
        lastReply = null; contentMode = false;
      } else if (d && d.name === 'Nội dung') {
        if (post) { post.content = v.trim(); contentMode = true; }
      } else if (d && d.name === 'Trả lời') {
        var q = v.split('|');
        if (q.length >= 3) lastReply = { author: (q[0] || '').trim(), tag: (q[1] || '').trim(), content: q.slice(2).join('|').trim(), subs: [] };
        else lastReply = { author: (q[0] || '').trim(), tag: '', content: (q[1] || '').trim(), subs: [] };
        if (post) post.replies.push(lastReply);
        contentMode = false;
      } else if (d && d.name === 'Trả lời phụ') {
        var r = v.split('|'), sub;
        if (r.length >= 3) sub = { author: (r[0] || '').trim(), tag: (r[1] || '').trim(), content: r.slice(2).join('|').trim() };
        else sub = { author: (r[0] || '').trim(), tag: '', content: (r[1] || '').trim() };
        if (lastReply) lastReply.subs.push(sub);
        else if (post) post.replies.push({ author: sub.author, tag: sub.tag, content: sub.content, subs: [] });
      } else if (d && d.name === 'Tin nhắn') {
        var pm = v.split('|');
        if (pm.length >= 2) {
          var seg1 = pm[0].trim();
          var seg2 = pm[1].trim();
          var isNumericUid = /^\d+$/.test(seg1) || seg1.toLowerCase() === 'new';

          if (isNumericUid) {
            incomingPMs.push({
              uid: seg1,
              peer: pm.length >= 3 ? seg2 : '',
              content: pm.length >= 3 ? pm.slice(2).join('|').trim() : seg2
            });
          } else {
            incomingPMs.push({
              uid: null,
              peer: seg1,
              peerTag: pm.length >= 3 ? seg2 : 'Khế Ước Giả cùng Lạc Viên',
              content: pm.length >= 3 ? pm.slice(2).join('|').trim() : seg2
            });
          }
        }
      } else if (contentMode && post) {
        post.content += '\n' + l;
      }
    });

    return { realms: realms, order: order, incomingPMs: incomingPMs };
  }

  /* ================= 6. Bộ tuần tự hóa ================= */
  function cleanField(s) { return String(s == null ? '' : s).replace(/\|/g, '，').replace(/\r/g, '').trim(); }
  function serializePost(post, lite) {
    if (post.starred) lite = false;
    var lines = [];
    lines.push('Bài viết：' + cleanField(post.id) + '|' + cleanField(post.title) + '|' + cleanField(post.author) + '|' + cleanField(post.tag));
    var content = String(post.content || '').trim();
    if (lite && content.length > 80) content = content.slice(0, 80) + '……';
    content.split('\n').forEach(function (seg, i) { lines.push((i === 0 ? 'Nội dung：' : '') + seg.trim()); });
    if (!content) lines.push('Nội dung：(không có nội dung)');
    var replies = post.replies || [];
    var maxR = lite ? 2 : replies.length;
    replies.slice(0, maxR).forEach(function (rp) {
      lines.push('Trả lời：' + cleanField(rp.author) + (rp.tag ? '|' + cleanField(rp.tag) + '|' : '|') + cleanField(rp.content));
      (rp.subs || []).slice(0, lite ? 1 : (rp.subs || []).length).forEach(function (sb) {
        lines.push('Trả lời phụ：' + cleanField(sb.author) + (sb.tag ? '|' + cleanField(sb.tag) + '|' : '|') + cleanField(sb.content));
      });
    });
    if (lite && replies.length > maxR) lines.push('(Bài này còn ' + (replies.length - maxR) + ' trả lời chưa liệt kê)');
    return lines.join('\n');
  }
  function serializeForum(st, budget) {
    budget = Math.floor(clampN(budget, 0, 100000, 7000));
    if (!budget) return '';
    var out = [], used = 0, truncated = false;
    REALMS.forEach(function (rn) {
      var boards = (st.realms && st.realms[rn]) || [];
      var realmAdded = false;
      boards.forEach(function (b) {
        var boardAdded = false;
        (b.posts || []).forEach(function (p) {
          var prefix = (out.length ? '\n' : '') + (!realmAdded ? 'Khu：' + rn + '\n' : '') + (!boardAdded ? 'Chuyên mục：' + b.name + '\n' : '');
          var remaining = budget - used - prefix.length, txt = serializePost(p, false);
          if (txt.length > remaining) { txt = serializePost(p, true); truncated = true; }
          if (txt.length > remaining) txt = 'Bài viết：' + cleanField(p.id) + '|' + cleanField(p.title) + '(lược)';
          if (txt.length > remaining) { truncated = true; return; }
          out.push(prefix + txt); used += prefix.length + txt.length;
          realmAdded = true; boardAdded = true;
        });
      });
    });
    var note = '\n(Ghi chú: một số bài nguội bị lược bớt do độ dài, chỉ cần giữ nguyên id và tiêu đề)';
    return out.join('') + (truncated && used + note.length <= budget ? note : '');
  }

  function serializeActivePMs(st) {
    var lines = [];
    var ib = st.inbox || {};
    Object.keys(ib).forEach(function (k) {
      var conv = ib[k];
      if (!conv || !conv.messages || !conv.messages.length) return;
      if (conv.peer === 'SYSTEM') return;
      var last = conv.messages[conv.messages.length - 1];

      if (last.role === 2 || last.sender === 'me') {
        lines.push('【Hội thoại tin nhắn riêng UID:' + conv.uid + '】 Nhân vật đối phương (1): 「' + conv.peer + '」(' + (conv.peerTag || 'Cư dân mạng') + ')');
        conv.messages.slice(-4).forEach(function (m) {
          var isPlayer = (m.role === 2 || m.sender === 'me');
          lines.push('  - ' + (isPlayer ? 'Người chơi (2)' : ('Nhân vật đối phương (1) ' + conv.peer)) + '：' + m.text);
        });
        lines.push('  ★ Chỉ thị: hãy trả lời câu Người chơi (2) vừa gửi bằng giọng của Nhân vật đối phương (1)! Nghiêm cấm lặp lại lời người chơi!');
        lines.push('  ★ Định dạng bắt buộc phải đúng là: Tin nhắn：' + conv.uid + '|' + conv.peer + '|nội dung nhân vật của bạn trả lời');
      }
    });
    return lines.join('\n');
  }

  /* ================= 7. Chiến lược gộp và chỉ mục liên hệ ================= */
  function indexPosts(st) {
    var map = Object.create(null);
    REALMS.forEach(function (rn) { ((st.realms || {})[rn] || []).forEach(function (b) { (b.posts || []).forEach(function (p) { map[p.id] = { realm: rn, board: b.name, post: p }; }); }); });
    return map;
  }

  function nextConvUid(inbox) {
    return Object.keys(inbox || {}).reduce(function (max, k) { return Math.max(max, Number(inbox[k] && inbox[k].uid) || 0); }, 100) + 1;
  }
  function safeFindConv(inbox, uid, peerName) {
    if (!inbox) return null;
    var keys = Object.keys(inbox);
    var pName = String(peerName || '').trim();
    var uStr = (uid != null) ? String(uid).trim() : '';

    if (uStr && uStr !== 'new') {
      for (var i = 0; i < keys.length; i++) {
        if (inbox[keys[i]] && String(inbox[keys[i]].uid) === uStr) {
          if (pName && String(inbox[keys[i]].peer || '').trim() !== pName) throw new Error('Mã tin nhắn riêng không khớp tên người liên hệ, chưa gộp kết quả này, hãy thử lại');
          return inbox[keys[i]];
        }
      }
    }
    if (pName) {
      for (var j = 0; j < keys.length; j++) {
        var curPeer = String(inbox[keys[j]] ? inbox[keys[j]].peer : '').trim();
        if (curPeer === pName) {
          return inbox[keys[j]];
        }
      }
    }
    return null;
  }

  function findConvIdByPeer(inbox, peerName) {
    var c = safeFindConv(inbox, null, peerName);
    return c ? c.id : null;
  }

  function ownsReplies(post) {
    return (post.replies || []).some(function (r) { return r.mine || (r.subs || []).some(function (s) { return s.mine; }); });
  }
  function preservePlayerReplies(oldReplies, newReplies) {
    var result = clone(newReplies || []), used = [];
    (oldReplies || []).forEach(function (old) {
      if (!old.mine && !(old.subs || []).some(function (s) { return s.mine; })) return;
      var ix = result.findIndex(function (r, i) { return used.indexOf(i) < 0 && r.author === old.author && r.content === old.content; });
      if (ix < 0) { used.push(result.length); result.push(clone(old)); return; }
      used.push(ix);
      if (old.mine) result[ix].mine = true;
      result[ix].subs = preservePlayerReplies(old.subs, result[ix].subs);
    });
    return result;
  }

  function mergeForum(oldSt, parsed) {
    var newSt = newEmptyState();
    var oldIdx = indexPosts(oldSt);
    newSt.inbox = clone(oldSt.inbox || defaultPresetInbox());

    REALMS.forEach(function (rn) {
      var boards = (parsed.realms && parsed.realms[rn]) || [];
      newSt.realms[rn] = boards.map(function (b) {
        return {
          name: b.name,
          posts: (b.posts || []).filter(function (p) {
            var old = oldIdx[p.id];
            return !old || !(old.post.mine || old.post.starred || ownsReplies(old.post)) || (old.realm === rn && old.board === b.name);
          }).map(function (p) {
            if (oldIdx[p.id]) {
              var oldPost = oldIdx[p.id].post;
              if (oldPost.starred) p.starred = true;
              if (oldPost.mine) p.mine = true;
              if (oldPost.mine || oldPost.starred || ownsReplies(oldPost)) {
                ['title', 'author', 'tag', 'content'].forEach(function (k) { p[k] = oldPost[k]; });
                p.replies = preservePlayerReplies(oldPost.replies, p.replies);
              }
            }
            return p;
          })
        };
      });
    });

    Object.keys(oldIdx).forEach(function (id) {
      var rec = oldIdx[id];
      if (!rec.post.mine && !rec.post.starred && !ownsReplies(rec.post)) return;
      var still = newSt.realms[rec.realm] && newSt.realms[rec.realm].some(function (b) {
        return (b.posts || []).some(function (p) { return p.id === id; });
      });
      if (still) return;
      var board = newSt.realms[rec.realm].find(function (b) { return b.name === rec.board; });
      if (!board) { board = { name: rec.board, posts: [] }; newSt.realms[rec.realm].push(board); }
      board.posts.push(rec.post);
    });

    if (parsed.incomingPMs && parsed.incomingPMs.length) {
      parsed.incomingPMs.forEach(function (pm) {
        var cleanPeer = String(pm.peer || '').trim();
        var conv = safeFindConv(newSt.inbox, pm.uid, cleanPeer);

        if (!conv) {
          if (!cleanPeer) cleanPeer = 'Khế Ước Giả bí ẩn';
          var newUid = nextConvUid(newSt.inbox);
          var newCid = 'conv_' + newUid;
          conv = newSt.inbox[newCid] = {
            id: newCid,
            uid: newUid,
            peer: cleanPeer,
            peerTag: pm.peerTag || 'Khế Ước Giả cùng Lạc Viên',
            unread: true,
            updated: Date.now(),
            messages: []
          };
        }

        var pContent = String(pm.content || '').trim();
        if (!pContent) return;
        var curMsgs = conv.messages || [];
        var lastMsg = curMsgs[curMsgs.length - 1];

        var isEchoingUser = lastMsg && (lastMsg.role === 2 || lastMsg.sender === 'me') && (lastMsg.text.trim().toLowerCase() === pContent.toLowerCase());
        if (isEchoingUser || pContent.toLowerCase() === 'td') return;

        if (!lastMsg || lastMsg.text !== pContent) {
          conv.unread = true;
          conv.updated = Date.now();
          conv.messages = conv.messages || [];
          conv.messages.push({
            role: 1,
            author: conv.peer,
            text: pContent,
            time: todayDateStr()
          });
          toast('Nhận được tin nhắn riêng mới từ 「' + conv.peer + '」!');
        }
      });
    }

    return newSt;
  }

/* ================= 8. Dựng bản tóm tắt (bơm toàn bộ chi tiết thật sự) ================= */
  function buildDigest(st) {
    var myActivities = [];
    var starredItems = [];
    var regularItems = [];

    REALMS.forEach(function (rn) {
      ((st.realms || {})[rn] || []).forEach(function (b) {
        (b.posts || []).forEach(function (p) {
          var rec = { realm: rn, board: b.name, post: p, heat: (p.replies || []).length };
          var hasMyReply = (p.replies || []).some(function (r) {
            return r.mine || (r.subs || []).some(function (s) { return s.mine; });
          });
          if (p.mine || hasMyReply) myActivities.push(rec);
          else if (p.starred) starredItems.push(rec);
          else regularItems.push(rec);
        });
      });
    });

    var lines = [];

    // 1. Bài đăng và tương tác của chính nhân vật chính
    if (myActivities.length) {
      lines.push('【★ Hoạt động đăng bài và tương tác của <user>/nhân vật chính trên Luận Đàn Lạc Viên】(để liên kết trực tiếp với cốt truyện)');
      myActivities.forEach(function (it) {
        var p = it.post;
        var pTag = p.mine ? '【★ Chính nhân vật chính đăng】' : '';
        lines.push('▶ [' + it.realm + '·' + it.board + '] #' + p.id + '《' + p.title + '》 Người đăng: ' + p.author + pTag);
        lines.push('  Nội dung: ' + (p.content ? (p.content.slice(0, 200) + (p.content.length > 200 ? '……' : '')) : '(không có nội dung)'));
        (p.replies || []).slice(-4).forEach(function (rp, i) {
          var rTag = rp.mine ? '【★ Nhân vật chính trả lời】' : '';
          lines.push('  - ' + rp.author + rTag + '：' + rp.content);
        });
      });
      lines.push('');
    }

    // 2. Tin nhắn riêng chưa đọc
    var unreadPms = [];
    var ib = st.inbox || {};
    Object.keys(ib).forEach(function (k) {
      if (ib[k] && ib[k].unread && ib[k].peer !== 'SYSTEM') {
        var ms = ib[k].messages;
        var last = ms[ms.length - 1];
        if (last) unreadPms.push('「' + ib[k].peer + '」gửi tin nhắn riêng chưa đọc: “' + last.text.slice(0, 45) + '”');
      }
    });
    if (unreadPms.length) {
      lines.push('【★ Tin nhắn riêng chưa đọc trong Lạc Ấn của nhân vật chính】:\n' + unreadPms.join('\n') + '\n');
    }

    // 3. Bài viết người dùng đặc biệt theo dõi (bổ sung đầy đủ: kèm toàn bộ nội dung + trả lời chọn lọc!)
    if (starredItems.length) {
      lines.push('【★ Theo dõi bài viết người dùng đặc biệt quan tâm (theo dõi chi tiết đầy đủ)】');
      starredItems.forEach(function (it) {
        var p = it.post;
        lines.push('▶ [' + it.realm + '·' + it.board + '] #' + p.id + '《' + p.title + '》 Người đăng: ' + p.author + (p.tag ? '（' + p.tag + '）' : ''));
        lines.push('  Nội dung của chủ thớt: ' + (p.content ? (p.content.slice(0, 260) + (p.content.length > 260 ? '……' : '')) : '(không có nội dung)'));
        var reps = p.replies || [];
        if (reps.length) {
          lines.push('  Trả lời chọn lọc: ');
          reps.slice(0, 3).forEach(function (rp, i) {
            lines.push('    * ' + '#' + (i + 2) + ' ' + rp.author + '：' + rp.content);
            (rp.subs || []).slice(0, 1).forEach(function (sb) {
              lines.push('      ↳ Trả lời phụ ' + sb.author + '：' + sb.content);
            });
          });
          if (reps.length > 3) lines.push('    * (Bài này còn ' + (reps.length - 3) + ' trả lời đang bàn tán)');
        }
      });
      lines.push('');
    }

    // 4. Các hoạt động hot khác toàn mạng (bổ sung: kèm tóm tắt cốt lõi + bình luận thần thánh, không còn chỉ có tiêu đề trơ trọi)
    regularItems.sort(function (a, b) { return b.heat - a.heat; });
    if (regularItems.length) {
      lines.push('【Các thảo luận hot khác toàn mạng】');
      regularItems.slice(0, 3).forEach(function (it) {
        var p = it.post;
        var summary = p.content ? (' - Tóm tắt: ' + p.content.slice(0, 55).replace(/[\r\n]+/g, ' ') + (p.content.length > 55 ? '……' : '')) : '';
        lines.push('▶ [' + it.realm + '·' + it.board + '] #' + p.id + '《' + p.title + '》（' + (p.replies || []).length + ' trả lời)' + summary);
        var firstRep = (p.replies && p.replies[0]) ? ('    Bình luận hot: ' + p.replies[0].author + '：“' + p.replies[0].content.slice(0, 40) + '”') : '';
        if (firstRep) lines.push(firstRep);
      });
    }

    if (!lines.length) return '';
    return '【Luận Đàn Lạc Viên — động thái gần đây】(chỉ để tham khảo; truyện chính không bắt buộc nhắc tới, không được tự cập nhật biến vì nội dung này)\n' + lines.join('\n');
  }

  /* ================= 9. Lời nhắc ================= */
  function defaultSystemPrompt() {
    var omoteDescs = (cfg.boards['Bảng Nổi'] || []).map(function (b) {
      var bn = typeof b === 'string' ? b : b.name;
      var bd = typeof b === 'string' ? '' : (b.desc ? ': ' + b.desc : '');
      return '    ' + bn + bd;
    }).join('\n');

    var uraDescs = (cfg.boards['Bảng Ngầm'] || []).map(function (b) {
      var bn = typeof b === 'string' ? b : b.name;
      var bd = typeof b === 'string' ? '' : (b.desc ? ': ' + b.desc : '');
      return '    ' + bn + bd;
    }).join('\n');

        return [
      'Bạn là hệ thống backend của 「Luận Đàn Lạc Viên」 — kênh luận đàn tích hợp trong Lạc Ấn của Khế Ước Giả thuộc Luân Hồi Lạc Viên. Nhiệm vụ: tạo hoặc cập nhật nội dung luận đàn theo quy tắc và tư liệu. Chỉ xuất một khối <Forum> hoàn chỉnh, không xuất lời giải thích, tường thuật hay văn bản nào khác. Toàn bộ nội dung viết bằng tiếng Việt.',
      '',
      'Thiết lập luận đàn:',
      '  Định vị: Bảng Nổi là kênh công khai do Luân Hồi Lạc Viên quản lý, đăng nhập bằng Lạc Ấn, có Chức Công Giả kiểm duyệt. Bảng Ngầm là kênh ẩn danh 「Hẻm Linh Hồn」 lưu truyền bằng mật mã, Lạc Viên làm ngơ, giao dịch bằng Tiền Linh Hồn. Người dùng là hàng vạn Khế Ước Giả đủ mọi Giai (phần lớn Nhất–Tam Giai, cao giai rất hiếm khi lên tiếng), cùng thương nhân và Chức Công Giả. Họ bàn về chuyện của cả Lạc Viên và vô số thế giới phái sinh, tuyệt đối không xoay quanh nhân vật chính.',
      '  Chuyên mục và định vị của Bảng Nổi:',
      omoteDescs,
      '  Chuyên mục và định vị của Bảng Ngầm:',
      uraDescs,
      '',
      '【Quy tắc bám sát cốt truyện và thế giới quan】:',
      '  - Thế giới hiện tại, vị trí, nhiệm vụ đã hoàn thành và kết quả trận đấu trong <Cốt truyện gần đây> là nền tảng sự thật. Nghiêm cấm xuyên tạc hoặc bịa sự kiện mâu thuẫn với cốt truyện.',
      '  - 【Tái hiện nhân thiết người chơi】: bài nhắc tới nhân vật chính lấy 【Mô tả nhân thiết người chơi】 và dữ liệu trong <Trạng thái và danh hiệu người chơi hiện tại> làm chuẩn; tin đồn về chuyện không trực tiếp chứng kiến được phép sai lệch.',
      '  - 【Bảo mật nhiệm vụ】: nhiệm vụ trong thế giới phái sinh là riêng của từng Khế Ước Giả. Người ngoài không biết nhân vật chính đang làm nhiệm vụ gì, chỉ có thể nghe phong thanh. Nếu nhân vật chính đang ở thế giới phái sinh, cư dân mạng không biết vị trí cụ thể của họ.',
      '  - 【Tôn trọng tầng cấp】: tuân theo hệ thống Giai, Cường Độ Sinh Học, giá cả Tiền Lạc Viên/Tiền Linh Hồn, phẩm chất trang bị (Bạch Sắc < Lam Sắc < Tử Sắc < Kim Sắc < Cấp Truyền Thuyết) và các quy tắc trong <Thiết lập sách thế giới>. Tân binh khoe đồ Tử Sắc đã là chuyện lớn; Cấp Truyền Thuyết hay cường giả Lục Giai trở lên xuất hiện là chấn động toàn đàn. Không thổi phồng chiến lực, không định giá tùy tiện.',
      '  - 【Thế lực và chủng tộc】: chỉ dùng các Lạc Viên, thế lực, chủng tộc có trong <Thiết lập sách thế giới> hoặc đã xuất hiện trong cốt truyện; không bịa thêm Lạc Viên mới. Thế giới phái sinh có thể là thế giới quen thuộc với Khế Ước Giả hoặc thế giới mới hợp lý, mỗi lần làm mới nên đa dạng.',
      '',
      'Pháp tắc nội dung:',
      '  - Nick người đăng mang hơi thở mạng hiện đại pha chất sinh tồn. Bảng Nổi ví dụ: "Lão Cẩu Sống Qua Bảy Thế Giới", "Hôm Nay Cũng Không Muốn Chết", "Kiếm Sĩ Nghèo Rớt Mồng Tơi", "Đừng Gọi Tôi Tân Binh", "Mèo Đen Đâm Sau Lưng". Bảng Ngầm dùng nick ảnh như "kẻ trùm mũ số 3", "con buôn mặt nạ bạc", "giọng khàn ở góc hẻm". Phần lớn trường hợp nick và nội dung bài không liên quan nhau; mỗi bài chỉ là một trong vô số bài của người đó.',
      '  - Quy tắc danh hiệu ở dòng bài viết: Lạc Viên trực thuộc·Vị Giai·nghề nghiệp[·đoàn mạo hiểm hoặc thân phận]; Bảng Ngầm nhất loạt hiển thị Ẩn danh.',
      '    * Ví dụ: Luân Hồi Lạc Viên·Nhị Giai·Thích Khách, Luân Hồi Lạc Viên·Tứ Giai·Pháp Sư Nguyên Tố·Đoàn Mạo Hiểm X, Luân Hồi Lạc Viên·Nhất Giai·Chưa Có Nghề.',
      '    * Tài khoản chính thức (có dấu chứng nhận): Lạc Viên·Thông Cáo Chính Thức, Đấu Trường·Trọng Tài Chính Thức, Hư Không Thương Hội·Chi Nhánh Trung Tâm, Chức Nghiệp Quán·Tài Khoản Chính Thức, Chức Công Giả·Quản Lý Cửa Hàng Vinh Dự.',
      '  - 【Người quen】: trong <Kho nhân vật quan hệ>, CHỈ những ai là Khế Ước Giả, Chức Công Giả hoặc cư dân Trung Tâm Lạc Viên mới có Lạc Ấn để vào luận đàn. NPC bản địa của thế giới phái sinh tuyệt đối không thể đăng bài hay nhắn tin. Mỗi lần làm mới có thể sắp 0~2 bài/trả lời của người quen hợp lệ, thể hiện đời sống của chính họ, hoàn toàn không hoặc chỉ hơi liên quan tới nhân vật chính.',
      '  - 【Chỉ thị tin nhắn riêng】: nếu bài nhân vật chính đăng gây phản ứng mạnh, hoặc nhân vật chính có cuộc trò chuyện dang dở trong danh sách tin nhắn riêng, có thể xuất chỉ thị ở cuối:',
      '- Tin nhắn：UID hội thoại|nick người gửi|nội dung tin nhắn riêng (hội thoại cũ giữ UID gốc, tin nhắn riêng hoàn toàn mới thì UID ghi new)',
      '    Giải thích: nghĩa là một Khế Ước Giả khác đã nhắn riêng cho nhân vật chính qua Lạc Ấn.',
      '  - 【Kiểm soát độ nổi tiếng】: bài nhắc tới danh tiếng của nhân vật chính phải theo mức hiện tại (Tân binh vô danh/Có chút tiếng tăm/Nhân vật phong vân). Tân binh vô danh thì gần như không ai biết, nhiều nhất một bài nhắc tới. Chỉ sau các mốc như lên bảng xếp hạng đấu trường, nhận danh hiệu, hoàn thành nhiệm vụ ẩn chấn động, các chuyên mục mới tự nhiên bàn tán về nhân vật chính.',
      '  - Bài viết nên hô ứng với tiến trình Lạc Viên hiện tại: thông báo thế giới, biến động bảng xếp hạng, sự kiện Hư Không, chiến tranh giữa các Lạc Viên đều có thể thành chủ đề hot.',
      '  - Bài đã xuất hiện giữ id và nội dung liền mạch; khi làm mới có thể thêm trả lời mới cho bài cũ, bài mới dùng id mới.',
      '  - Phong cách phát ngôn Bảng Nổi (cộng đồng mạng thật, pha chất sinh tồn của Khế Ước Giả):',
      '    Lão làng cà khịa: sống sót nhiều thế giới, nói chuyện như đã thấy hết sự đời, chỉ đường cho tân binh nhưng không quên dìm.',
      '    Tân binh hoảng loạn: hỏi ngớ ngẩn, kể chuyện suýt chết, khóc vì mất hết Tiền Lạc Viên, xin cứu.',
      '    Dân phân tích build: bài dài phân tích nghề, thuộc tính Lục Vi, phụ tố trang bị, giả vờ khách quan nhưng thường có phe phái hoặc đang quảng cáo.',
      '    Dân khoe rương và dân nhọ: ảnh mở rương, cường hóa nổ đồ, "rương trắng tình thâm", ghen tị và cà khịa lẫn nhau.',
      '    Dân cá cược đấu trường: phóng đại, "thần thánh"/"phế vật", fan cuồng cường giả, chụp mũ, khẩu chiến giữa các nghề (pháp sư giấy vs tank không đỡ nổi một kiếm).',
      '    Dân làm màu: "ai hiểu thì hiểu", "sắp có biến lớn", mạo danh cường giả hay Chức Công Giả nhưng không có dấu chứng nhận.',
      '    Meme Lạc Viên: "Lại một tân binh chết ở thế giới đầu", "Nhiệm vụ ẩn = nhiệm vụ chết", "Chênh lệch tầng cấp dạy làm người", "Đừng hỏi, hỏi là Tiền Lạc Viên không đủ", "Cường hóa +7 nổ, tâm cũng nổ", "Đồng đội tốt nhất là đồng đội đã chết (vì không chia đồ)"…',
      '  - Phong cách phát ngôn Bảng Ngầm: lạnh lùng, đa nghi, mặc cả lặng lẽ, lừa đảo và đe dọa; nói chuyện như dân giang hồ chợ đen.',
      '    Thiết luật nhập vai: nghiêm cấm phá bức tường thứ tư (nhà phát triển, mã nguồn, "chỉ là game", AI…). Mọi thảo luận diễn ra trong thế giới Lạc Viên, xoay quanh chợ đen, săn đầu, tình báo Lạc Viên địch, cải tạo cấm và giao dịch với thế lực Hư Không.',
      '    Nội dung dung tục (chỉ ở chuyên mục phù hợp): tin đồn, tưởng tượng thô tục và giao dịch phong nguyệt chỉ liên quan người trưởng thành. Nghiêm cấm nội dung tình dục liên quan người chưa thành niên hoặc loạn luân huyết thống.',
      '',
      '【Định dạng xuất】(chỉ thị theo từng dòng, dùng dấu hai chấm toàn khổ "：")',
      '<Forum>',
      '- Khu：Bảng Nổi hoặc Khu：Bảng Ngầm',
      '- Chuyên mục：tên chuyên mục',
      '- Bài viết：id|tiêu đề|người đăng|danh hiệu',
      '- Nội dung：văn bản nhiều dòng……',
      '- Trả lời：người trả lời|danh hiệu|nội dung',
      '- Trả lời phụ：người trả lời|danh hiệu|nội dung',
      '- Tin nhắn：UID hội thoại|nick người gửi|nội dung tin nhắn riêng (hội thoại cũ giữ UID gốc, tin nhắn riêng hoàn toàn mới từ người lạ thì UID ghi new)',
      '</Forum>',
      '',
      'Mỗi lần xuất Bảng Nổi và Bảng Ngầm có ít nhất năm chuyên mục trở lên, mỗi chuyên mục ít nhất ba đến năm bài. Bài hot kèm bốn đến tám trả lời và xen trả lời phụ, bài thường một đến hai trả lời. Cấm lười biếng!'
    ].join('\n');
  }

  function systemPrompt() {
    var custom = String(cfg.prompt || '').trim();
    return custom || defaultSystemPrompt();
  }

  /* ================= 10. Dựng ngữ cảnh ================= */
  function getBlockPrefixes() {
    return String(cfg.ctx.wbPrefixes || '').split(/[,，\n]/).map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function isBlocked(name) {
    var ps = getBlockPrefixes();
    return LHLV_SKIP_RE.test(String(name || '')) || ps.some(function (p) { return p && String(name || '').indexOf(p) === 0; });
  }

  async function renderEjsEntry(templateStr, statData, input, entryName) {
    if (!templateStr || templateStr.indexOf('<%') === -1) return templateStr.trim();

    function getvar(path, opts) {
      var def = (opts && opts.defaults !== undefined) ? opts.defaults : '';
      if (!path || !statData) return def;
      if (path === 'user_input' || path === 'interactive_input') return String(input || '');
      if (path === 'stat_data') return statData.stat_data || statData;
      var cleanPath = String(path).replace(/^stat_data\./, '');
      var segs = cleanPath.split('.');
      var cur = statData.stat_data || statData;
      for (var i = 0; i < segs.length; i++) {
        if (cur == null || typeof cur !== 'object') { cur = undefined; break; }
        cur = cur[segs[i]];
      }
      if (cur !== undefined) return cur;

      cur = statData;
      var fullSegs = String(path).split('.');
      for (var j = 0; j < fullSegs.length; j++) {
        if (cur == null || typeof cur !== 'object') { cur = undefined; break; }
        cur = cur[fullSegs[j]];
      }
      return cur !== undefined ? cur : def;
    }

    try {
      var contextObj = { stat_data: statData.stat_data || statData };
      Object.assign(contextObj, statData);
      contextObj.getvar = getvar;
      contextObj.user_input = contextObj.interactive_input = String(input || '');
      var lodash = typeof _ !== 'undefined' ? _ : helperObject('_');
      if (lodash) contextObj._ = lodash;
      var nativeEjs = helperObject('EjsTemplate');
      if (nativeEjs && typeof nativeEjs.evalTemplate === 'function') {
        // Chuỗi rỗng cũng là kết quả hợp lệ: nghĩa là điều kiện của mục này hiện không thỏa.
        var rendered = await nativeEjs.evalTemplate(templateStr, contextObj);
        if (typeof rendered !== 'string') throw new Error('Giá trị trả về của template không phải văn bản');
        return rendered.trim();
      }
      var jsCode = 'var __out = []; with(ctx) {\n';
      var pos = 0, re = /<%([_=-]?)([\s\S]*?)[_=-]?%>/g, m;
      while ((m = re.exec(templateStr)) !== null) {
        var textBefore = templateStr.slice(pos, m.index);
        if (textBefore) jsCode += '__out.push(' + JSON.stringify(textBefore) + ');\n';
        var modifier = m[1], code = m[2].trim();
        if (modifier === '=' || modifier === '-') jsCode += '__out.push(String(' + code + '));\n';
        else jsCode += code + '\n';
        pos = re.lastIndex;
      }
      var textAfter = templateStr.slice(pos);
      if (textAfter) jsCode += '__out.push(' + JSON.stringify(textAfter) + ');\n';
      jsCode += '}\nreturn __out.join("");';

      var fn = new Function('ctx', 'getvar', jsCode);
      return String(fn(contextObj, getvar) || '').trim();
    } catch (e) {
      console.warn('[Diễn đàn] Phân tích template sách thế giới thất bại, đã bỏ qua: ' + String(entryName || 'Mục chưa đặt tên'));
      return '';
    }
  }

  async function getWorldbookBlock(focus) {
    if (!cfg.ctx.worldbook) return '';
    var names = [];
    try {
      var gChar = helperGlobal('getCharWorldbookNames');
      if (gChar) {
        var cb = gChar('current') || { primary: null, additional: [] };
        if (cb.primary) names.push(cb.primary);
        (cb.additional || []).forEach(function (n) { if (names.indexOf(n) < 0) names.push(n); });
      }
      var gChat = helperGlobal('getChatWorldbookName');
      if (gChat) { var cn = gChat('current'); if (cn && names.indexOf(cn) < 0) names.push(cn); }
      if (cfg.ctx.globalBooks) {
        var gG = helperGlobal('getGlobalWorldbookNames');
        if (gG) (gG() || []).forEach(function (n) { if (names.indexOf(n) < 0) names.push(n); });
      }
    } catch (e) {}
    if (!names.length) return '';
    var gWB = helperGlobal('getWorldbook');
    if (!gWB) return '';

    var statData = getRawStatData();
    var templateInput = String(focus || '');
    var chat = (hostContext() || {}).chat;
    if (Array.isArray(chat)) {
      for (var ci = chat.length - 1; ci >= 0; ci--) {
        var cm = chat[ci];
        if (cm && (cm.is_user === true || cm.role === 'user') && !cm.is_system && !cm.is_hidden) {
          templateInput += '\n' + cleanStoryText(cm.mes != null ? cm.mes : cm.message);
          break;
        }
      }
    }
    var out = [], used = 0, candidates = [];
    var budget = clampN(cfg.ctx.wbBudget, 0, 100000, 12000);
    var perEntryCap = Math.min(4000, Math.floor(budget / 3));
    var LW = lhParts(statData);
    var rawTerms = [focus, LW.pos['Tên thế giới'], LW.pos['Vị trí hiện tại'], LW.task['Tên thế giới'], LW.info['Lạc Viên trực thuộc'],
      LW.info['Vị giai'] ? (String(LW.info['Vị giai']) + ' Khế Ước Giả') : '', lhJobName(LW.job)].concat(Object.keys(LW.rel));
    var terms = [];
    rawTerms.filter(Boolean).forEach(function (t) {
      String(t).split(/[·,，]/).forEach(function (p) { p = p.trim(); if (p && p !== 'Luân Hồi Lạc Viên' && terms.indexOf(p) < 0) terms.push(p); });
    });
    for (var i = 0; i < names.length; i++) {
      var entries;
      try { entries = await gWB(names[i]); } catch (e) { continue; }
      if (!Array.isArray(entries)) continue;
      for (var j = 0; j < entries.length; j++) {
        var en = entries[j];
        if (!en || en.enabled === false) continue;
        if (isBlocked(en.name)) continue;
        var rawContent = String(en.content || '').trim();
        if (!rawContent) continue;
        var score = /Thế Giới Quan|Mô Tả Thế Giới|Thế Lực Thế Giới|Điều Lệ|Cơ Sở Lạc Viên|Tiền Tệ|Kinh Tế|Cấp Độ Và Giai|Danh Vọng|Thông Báo Thế Giới|Loại Thế Giới|Chức Năng Cơ Bản|Liệp Sát|Kẻ Vi Phạm|Cường Độ Sinh Học/i.test(en.name || '') ? 10 : 0;
        terms.forEach(function (term) {
          var keyword = term.replace(/^(Thành phố|TP\.?)\s*/i, '');
          if (keyword.length > 1 && String(en.name || '').indexOf(keyword) >= 0) score += 30;
        });
        candidates.push({ entry: en, content: rawContent, score: score, order: candidates.length });
      }
    }
    candidates.sort(function (a, b) { return b.score - a.score || a.order - b.order; });
    for (var j = 0; j < candidates.length && used < budget; j++) {
        var en = candidates[j].entry, rawContent = candidates[j].content;

        var renderedContent = await renderEjsEntry(rawContent, statData, templateInput, en.name);

        if (!renderedContent || !renderedContent.replace(/\s+/g, '')) continue;

        var header = '【' + en.name + '】\n';
        var remaining = budget - used - (out.length ? 2 : 0) - header.length;
        if (remaining < 1) continue;
        var limit = Math.min(perEntryCap, remaining);
        if (limit < 1) continue;
        var chunk = header + (renderedContent.length > limit ? renderedContent.slice(0, Math.max(0, limit - 1)) + '…' : renderedContent);
        used += chunk.length + (out.length ? 2 : 0);
        out.push(chunk);
    }
    return out.join('\n\n');
  }

  function getUserPersonaDescription() {
    try {
      var gp = helperGlobal('getPersona');
      if (typeof gp === 'function') {
        var p = gp('current');
        if (p && p.description && p.description.trim()) {
          return p.description.trim();
        }
      }
    } catch (e) {}
    try {
      var sm = helperGlobal('substitudeMacros');
      if (typeof sm === 'function') {
        var desc = sm('{{persona}}');
        if (desc && desc !== '{{persona}}' && desc.trim()) {
          return desc.trim();
        }
      }
    } catch (e) {}
    return '';
  }

  function getStatBlock() {
    var L = lhParts();
    var info = L.info, pos = L.pos, task = L.task;
    var userPersona = getUserPersonaDescription();
    var lines = [];
    lines.push('【Các yếu tố trạng thái và danh hiệu người chơi hiện tại】');
    lines.push('- Thời gian: ' + (pos['Thời gian hiện tại'] || task['Thời gian hiện tại'] || 'Không rõ') + ' | Thế giới: ' + (pos['Tên thế giới'] || 'Trung tâm Lạc Viên') + ' | Vị trí: ' + (pos['Vị trí hiện tại'] || 'Không rõ'));
    lines.push('- Tên người chơi: ' + (lhUserRealName(L) || 'Khế Ước Giả') + ' | Thân phận: ' + (info['Thân phận'] || 'Khế Ước Giả') + ' | Lạc Viên: ' + (info['Lạc Viên trực thuộc'] || 'Luân Hồi Lạc Viên'));
    lines.push('- Vị Giai: ' + (info['Vị giai'] || 'Nhất giai') + ' | Cấp độ: Lv.' + (info['Cấp độ'] || 1) + ' | Xếp hạng đấu trường: ' + (info['Xếp hạng đấu trường'] || 'Chưa tham gia') + (info['Cường độ sinh học'] ? ' | Cường độ sinh học: ' + info['Cường độ sinh học'] : ''));
    var jobs = [];
    var jn = lhJobName(L.job);
    if (jn) jobs.push(jn + ' (nghề chính, ' + (L.job['Độ hiếm'] || '') + ' Lv.' + (L.job['Cấp nghề'] || 0) + ')');
    Object.keys(L.extra).forEach(function (k) { var x = L.extra[k] || {}; jobs.push((lhJobName(x) || k) + ' (kiêm nhiệm)'); });
    lines.push('- Nghề nghiệp: ' + (jobs.join('、') || 'Chưa có nghề'));
    var tkeys = Object.keys(L.titles);
    if (tkeys.length) lines.push('- Danh hiệu: ' + tkeys.slice(0, 8).map(function (k) { var t = L.titles[k] || {}; return (t['Danh xưng'] || k) + (t['Đang đeo'] === true ? '(đang đeo)' : ''); }).join('、'));
    lines.push('- Độ nổi tiếng toàn đàn: ' + getAutoFameLevel());
    lines.push('- Danh hiệu luận đàn tự động của nhân vật chính: ' + getAutoUserTag('Bảng Nổi'));
    if (lhInWorld(L)) {
      lines.push('- Nhân vật chính đang ở thế giới phái sinh' + (task['Loại thế giới'] ? ' (loại: ' + task['Loại thế giới'] + ')' : '') + '; cư dân mạng không biết nhiệm vụ hay vị trí cụ thể.');
    }
    if (userPersona) {
      lines.push('- Mô tả nhân thiết người chơi (Persona Description):\n  ' + userPersona.replace(/\n+/g, '\n  '));
    }
    var relNames = Object.keys(L.rel);
    if (relNames.length) {
      lines.push('\n【Kho nhân vật quan hệ hiện tại】(chỉ người có Lạc Ấn — Khế Ước Giả, Chức Công Giả, cư dân Trung Tâm Lạc Viên — mới có thể đăng bài hoặc nhắn tin; NPC bản địa của thế giới phái sinh thì không):');
      relNames.slice(0, 16).forEach(function (rn) {
        var r = L.rel[rn] || {};
        var desc = String(r['Giới thiệu'] || '').replace(/\s+/g, ' ').slice(0, 90);
        lines.push('  * 「' + rn + '」- ' + (r['Danh xưng'] || 'Không rõ thân phận') + (desc ? ': ' + desc : '') + ' | trạng thái: ' + (r['Tình trạng'] || 'Không rõ') + ' | tin cậy ' + (r['Tin cậy'] || 0) + ', ái mộ ' + (r['Ái mộ'] || 0));
      });
    }
    return lines.join('\n');
  }

  function cleanStoryText(raw) {
    if (!raw) return '';
    var s = String(raw);

    var thinkTagRegex = /<\s*(?:think|thinking|thought|cot|analysis|suy nghĩ|suy_nghĩ)[^>]*>[\s\S]*?<\s*\/\s*(?:think|thinking|thought|cot|analysis|suy nghĩ|suy_nghĩ)\s*>/gi;
    while (thinkTagRegex.test(s)) {
      s = s.replace(thinkTagRegex, '\n');
    }

    s = s.replace(/<\!--[\s\S]*?-->/gi, '');

    var varStartTags = ['<updatevariable', '<analysis', '<jsonpatch', '<forum'];
    var lowestVarIdx = -1;
    var sLower = s.toLowerCase();
    for (var j = 0; j < varStartTags.length; j++) {
      var vIdx = sLower.indexOf(varStartTags[j]);
      if (vIdx !== -1) {
        if (lowestVarIdx === -1 || vIdx < lowestVarIdx) lowestVarIdx = vIdx;
      }
    }
    if (lowestVarIdx !== -1) {
      s = s.slice(0, lowestVarIdx);
    }

    s = s.replace(/(?:Quay lại|Trở lại|Trở về)\s*Dramatron[^\n]*\n?/gi, '');
    s = s.replace(/Tôi nên bỏ qua mọi thứ có thể ảnh hưởng chất lượng đầu ra[^\n]*\n?/gi, '');
    s = s.replace(/^[-*•]\s*(?:Nếu là ‘suy nghĩ giữa đoạn’|Phân tích thiếu sót đoạn trước|Ôn lại tình huống|Ôn lại <char_guide>|Cốt truyện rập khuôn|Chọn hướng đi|Tránh lỗi có thể xảy ra)[\s\S]*?(?=\n{2,}|\n(?=[^\s\-*•])|$)/gim, '');

    s = s.replace(/<[^>]+>/g, ' ');
    s = s.replace(/```[a-zA-Z0-9_-]*/g, '').replace(/```/g, '');
    s = s.replace(/\{\{[^}]*\}\}/g, '');

    return s.replace(/\n\s*\n\s*\n+/g, '\n\n').trim();
  }

  async function getFloorsBlock() {
    var n = clampN(cfg.ctx.floorsN, 0, 20, 5);
    if (!n) return '';

    var msgs = [];
    try {
      var stChat = (hostContext() || {}).chat;
      if (Array.isArray(stChat) && stChat.length) msgs = stChat;
    } catch (e) {}

    if (!msgs.length) {
      try {
        var ctx = helperGlobal('getContext') ? helperGlobal('getContext')() : null;
        if (ctx && Array.isArray(ctx.chat)) msgs = ctx.chat;
      } catch (e) {}
    }
    if (!msgs.length) {
      try {
        var gLast = helperGlobal('getLastMessageId'), gMsgs = helperGlobal('getChatMessages');
        if (typeof gMsgs === 'function') {
          var lastId = typeof gLast === 'function' ? gLast() : 0;
          msgs = gMsgs('0-' + lastId, { hide_state: 'all' }) || [];
        }
      } catch (e) {}
    }
    if (!msgs.length) return '';

    var storyMsgs = [];
    for (var i = msgs.length - 1; i >= 0; i--) {
      var m = msgs[i];
      if (!m) continue;
      var isUser = (m.is_user === true) || (m.role === 'user');
      if (!isUser && !m.is_system && m.role !== 'system' && !m.is_hidden) {
        storyMsgs.push(m);
        if (storyMsgs.length >= n) break;
      }
    }
    if (!storyMsgs.length) return '';

    var used = 0, out = [];
    var perFloorCap = 8000, budget = clampN(cfg.ctx.floorBudget, 0, 100000, 6000);

    storyMsgs.forEach(function (m, idx) {
      var raw = '';
      if (Array.isArray(m.swipes) && m.swipe_id != null && m.swipes[m.swipe_id]) {
        raw = m.swipes[m.swipe_id];
      } else {
        raw = m.mes != null ? m.mes : (m.message != null ? m.message : '');
      }
      if (!raw) return;

      var txt = cleanStoryText(raw);
      if (!txt) return;

      if (txt.length > perFloorCap) {
        txt = txt.slice(0, perFloorCap) + '……';
      }

      var fid = m.message_id != null ? m.message_id : (msgs.indexOf(m) >= 0 ? msgs.indexOf(m) : idx);
      var header = 'Tầng ' + fid + ' [tầng cốt truyện]:\n';
      var remaining = budget - used - (out.length ? 2 : 0) - header.length;
      if (remaining < 1) return;
      var line = header + (txt.length > remaining ? txt.slice(0, Math.max(0, remaining - 1)) + '…' : txt);
      used += line.length + (out.length ? 2 : 0);
      out.unshift(line);
    });

    return out.join('\n\n');
  }

  async function buildCtx(focus) {
    var stat = getStatBlock();
    var wb = '', floors = '';
    if (IN_ST) {
      try { wb = await getWorldbookBlock(focus); } catch (e) { wb = ''; }
      try { floors = await getFloorsBlock(); } catch (e) { floors = ''; }
    }
    return { stat: stat, wb: wb, floors: floors };
  }

  /* ================= 11. Client API ================= */
  function normalizeApiRoot(url) {
    var text = String(url || '').trim();
    if (!text) return '';
    var u;
    try { u = new URL(text); } catch (e) { throw new Error('Địa chỉ API không hợp lệ, hãy điền đầy đủ địa chỉ http:// hoặc https://'); }
    if (!/^https?:$/.test(u.protocol)) throw new Error('Địa chỉ API chỉ hỗ trợ http:// hoặc https://');
    u.pathname = u.pathname.replace(/\/+$/, '').replace(/\/(?:chat\/completions|models)$/i, '') || '/v1';
    u.hash = '';
    return u.href;
  }

  function normalizeBase(url) {
    var base = normalizeApiRoot(url);
    if (!base) return '';
    var u = new URL(base); u.pathname += '/chat/completions'; return u.href;
  }

  function normalizeModelsUrl(url) {
    var base = normalizeApiRoot(url);
    if (!base) return '';
    var u = new URL(base); u.pathname += '/models'; return u.href;
  }

  async function doFetchModels() {
    var mode = cfg.api.transport || 'direct', ep;
    if (mode === 'current') { toast('Chế độ hiện tại dùng luôn model đã chọn trong Tửu quán, không cần tải model từ API riêng'); return; }
    try { ep = normalizeModelsUrl(cfg.api.baseURL); } catch (e) { toast(e.message, true); return; }
    if (!ep) { toast('Hãy điền địa chỉ API trước', true); return; }
    var ticket = beginOperation('models', 'Đang tải danh sách model');
    if (!ticket) return;
    var ctrl = mode === 'direct' && typeof AbortController !== 'undefined' ? new AbortController() : null;
    if (ctrl) requestControllers.push(ctrl);
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, clampN(ticket.api.timeout, 15, 600, 180) * 1000) : null;
    toast('Đang kết nối API để tải danh sách model……');
    try {
      var modelIds;
      if (mode === 'relay') {
        var getModels = helperGlobal('getModelList');
        if (!getModels) throw new Error('Trợ lý Tửu quán hiện tại không có API danh sách model, hãy cập nhật trợ lý hoặc tự điền tên model');
        modelIds = await waitForHelperRequest(function () {
          return getModels({ apiurl: normalizeApiRoot(ticket.api.baseURL), key: ticket.api.key || '' });
        }, ticket.api, ticket);
      } else {
      var res = await fetch(ep, {
        method: 'GET',
        headers: {
          'Authorization': 'Bearer ' + String(ticket.api.key || '')
        },
        signal: ctrl ? ctrl.signal : undefined
      });
      if (!res.ok) {
        var errTxt = await res.text();
        throw new Error('HTTP ' + res.status + '：' + errTxt.slice(0, 150));
      }
      var data = await res.json();
      var list = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []);
      modelIds = list.map(function (m) { return typeof m === 'string' ? m : (m && (m.id || m.name) || ''); });
      }
      assertOperation(ticket);
      if (['baseURL', 'key', 'model', 'transport'].some(function (k) { return cfg.api[k] !== ticket.api[k]; })) {
        toast('Thiết lập API đã thay đổi, hãy tải lại danh sách model'); return;
      }
      modelIds = (Array.isArray(modelIds) ? modelIds : []).filter(function (id) { return typeof id === 'string' && id.trim(); });
      if (!modelIds.length) throw new Error('Không đọc được danh sách model; API có thể không hỗ trợ truy vấn model, có thể tự điền tên model rồi dùng');
      
      modelIds.sort();
      V.modelList = modelIds;
      if (!cfg.api.model) {
        cfg.api.model = modelIds[0];
        saveCfg();
      }
      toast('Đã tải thành công ' + modelIds.length + ' model dùng được!');
      render();
    } catch (e) {
      if (operationCurrent(ticket)) {
        var reason = e.name === 'AbortError' ? 'Yêu cầu quá thời gian' : String(e && e.message || e);
        if (mode === 'direct' && /Failed to fetch|NetworkError|Load failed/i.test(reason)) reason = 'Kết nối trực tiếp từ trình duyệt thất bại, hãy đổi sang "API riêng · chuyển tiếp qua Tửu quán"';
        DEBUG_LOG.lastError = 'Danh sách model: ' + reason; toast('Tải thất bại: ' + reason, true);
      }
    } finally {
      if (timer) clearTimeout(timer);
      var ci = requestControllers.indexOf(ctrl);
      if (ci >= 0) requestControllers.splice(ci, 1);
      finishOperation(ticket);
      if (!DESTROYED) render();
    }
  }

  function waitForHelperRequest(start, api, ticket, stop) {
    return new Promise(function (resolve, reject) {
      var done = false, timer = null;
      function finish(error, value) {
        if (done) return;
        done = true; clearTimeout(timer);
        var index = requestControllers.indexOf(control);
        if (index >= 0) requestControllers.splice(index, 1);
        if (error) reject(typeof error === 'object' ? error : new Error(String(error)));
        else resolve(value);
      }
      function cancel(timedOut) {
        if (done) return;
        var error = new Error(timedOut ? 'Yêu cầu quá thời gian (có thể tăng số giây chờ; model chậm có thể bật kết nối streaming)' : 'Đã hủy yêu cầu');
        if (!timedOut) error.stale = true;
        // Chỉ dừng lượt tạo này của diễn đàn, không ảnh hưởng chat chính hay script khác.
        try { if (stop) stop(); } catch (e) {}
        finish(error);
      }
      var control = { abort: function () { cancel(false); } };
      requestControllers.push(control);
      timer = setTimeout(function () { cancel(true); }, clampN(api.timeout, 15, 600, 180) * 1000);
      Promise.resolve().then(function () {
        if (done) return;
        if (ticket) assertOperation(ticket);
        return start();
      }).then(function (value) { finish(null, value); }, function (error) { finish(error); });
    });
  }

  async function callAI(system, user, maxTokensOverride, ticket) {
    var api = ticket ? ticket.api : cfg.api;
    var mode = api.transport || 'direct';
    var ep = mode === 'current' ? '' : normalizeBase(api.baseURL);
    if (mode !== 'current' && !ep) throw new Error('Chưa cấu hình API riêng: hãy điền địa chỉ API hoặc chọn "Kết nối hiện tại của Tửu quán"');
    if (mode !== 'current' && !api.model) throw new Error('Chưa cấu hình model: hãy vào Thiết lập → API để điền tên model');
    var ctrl = mode === 'direct' && typeof AbortController !== 'undefined' ? new AbortController() : null;
    if (ticket) assertOperation(ticket);
    if (ctrl) requestControllers.push(ctrl);
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, clampN(api.timeout, 15, 600, 180) * 1000) : null;
    var res, text = '', usage = null;
    var startTime = Date.now();
    DEBUG_LOG.lastSentSystem = system; DEBUG_LOG.lastSentUser = user;
    DEBUG_LOG.lastRawResponse = ''; DEBUG_LOG.lastTokens = null;
    DEBUG_LOG.lastTime = new Date().toLocaleTimeString(); DEBUG_LOG.lastError = '';
    DEBUG_LOG.lastTransport = { current: 'Kết nối hiện tại của Tửu quán', relay: 'API riêng · chuyển tiếp qua Tửu quán', direct: 'API riêng · trình duyệt kết nối trực tiếp' }[mode] || mode;
    try {
      if (mode !== 'direct') {
        var generate = helperGlobal('generateRaw'), stop = helperGlobal('stopGenerationById');
        if (!generate || !stop) throw new Error('Trợ lý Tửu quán hiện tại thiếu API tạo nội dung hoặc dừng có chủ đích, hãy cập nhật trợ lý hoặc đổi sang kết nối trực tiếp từ trình duyệt');
        var generationId = 'sfn-forum-' + Date.now() + '-' + Math.random().toString(36).slice(2);
        var customApi = { max_tokens: maxTokensOverride || clampN(api.maxTokens, 256, 65536, 38000) };
        if (mode === 'relay') Object.assign(customApi, { apiurl: normalizeApiRoot(api.baseURL), key: api.key || '', model: api.model, source: 'openai' });
        var answer = await waitForHelperRequest(function () {
          return generate({ generation_id: generationId, user_input: user, should_stream: api.stream !== false, should_silence: true,
            max_chat_history: 0, ordered_prompts: [{ role: 'system', content: system }, 'user_input'], custom_api: customApi });
        }, api, ticket, function () { stop(generationId); });
        if (ticket) assertOperation(ticket);
        text = typeof answer === 'string' ? answer : (answer && typeof answer.content === 'string' ? answer.content : '');
        var estimatedPrompt = Math.round((system.length + user.length) * 0.75), estimatedReply = Math.round(text.length * 0.75);
        usage = { prompt: estimatedPrompt, completion: estimatedReply, total: estimatedPrompt + estimatedReply, sec: ((Date.now() - startTime) / 1000).toFixed(1), est: true };
      } else {
      res = await fetch(ep, {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json' }, api.key ? { 'Authorization': 'Bearer ' + String(api.key) } : {}),
        body: JSON.stringify({
          model: api.model,
          stream: false,
          messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
          max_tokens: maxTokensOverride || clampN(api.maxTokens, 256, 65536, 38000)
        }),
        signal: ctrl ? ctrl.signal : undefined
      });
    if (!res.ok) {
      var errText = '';
      try { errText = (await res.text()).slice(0, 300); } catch (e) {}
      throw new Error('API trả về ' + res.status + (errText ? ('：' + errText) : ''));
    }
    try {
      var data = await res.json();
      if (data && data.error) throw new Error('API trả về lỗi: ' + String(data.error.message || data.error));
      var choice = (((data || {}).choices || [])[0] || {});
      var msg = choice.message || {};
      if (ticket) assertOperation(ticket);
      if (choice.finish_reason && choice.finish_reason !== 'stop') {
        var incomplete = new Error('Quá trình tạo chưa kết thúc trọn vẹn (' + choice.finish_reason + '), chưa ghi đè diễn đàn; hãy điều chỉnh độ dài đầu ra rồi thử lại');
        incomplete.incomplete = true; throw incomplete;
      }
      text = typeof msg.content === 'string' ? msg.content : (Array.isArray(msg.content) ? msg.content.filter(function (part) { return part && part.type === 'text' && typeof part.text === 'string'; }).map(function (part) { return part.text; }).join('') : '');
      var elapsedSec = ((Date.now() - startTime) / 1000).toFixed(1);
      if (data && data.usage) {
        usage = {
          prompt: data.usage.prompt_tokens || 0,
          completion: data.usage.completion_tokens || 0,
          total: data.usage.total_tokens || 0,
          sec: elapsedSec
        };
      } else {
        var estPrompt = Math.round((system.length + user.length) * 0.75);
        var estComp = Math.round(text.length * 0.75);
        usage = { prompt: estPrompt, completion: estComp, total: estPrompt + estComp, sec: elapsedSec, est: true };
      }
    } catch (e) { if (e.name === 'SyntaxError') throw new Error('Phản hồi API không phải JSON hợp lệ; hãy xác nhận địa chỉ trỏ tới API tương thích OpenAI'); throw e; }
      }
    if (!text) throw new Error('API trả về nội dung rỗng');

    DEBUG_LOG.lastSentSystem = system;
    DEBUG_LOG.lastSentUser = user;
    DEBUG_LOG.lastRawResponse = text;
    usage = normalizeUsage(usage);
    DEBUG_LOG.lastTokens = usage;
    DEBUG_LOG.lastTime = new Date().toLocaleTimeString();

    return { text: text, usage: usage };
    } catch (e) {
      if (ticket && !operationCurrent(ticket)) { e.stale = true; throw e; }
      if (e && e.name === 'AbortError') e = new Error('Yêu cầu quá thời gian (có thể tăng số giây chờ trong thiết lập)');
      if (/Failed to fetch|NetworkError|Load failed|fetch failed/i.test(String(e && e.message || e))) {
        e = new Error(mode === 'direct' ? 'Kết nối trực tiếp từ trình duyệt thất bại (Failed to fetch). Hãy đổi sang "chuyển tiếp qua Tửu quán" hoặc "Kết nối hiện tại của Tửu quán"; cũng có thể do CORS, HTTPS, chứng chỉ hoặc kết nối mạng bị chặn.' : 'Không kết nối được dịch vụ Tửu quán (Failed to fetch), hãy xác nhận trang Tửu quán vẫn trực tuyến rồi thử lại.');
      }
      DEBUG_LOG.lastError = String(e && e.message || e);
      throw e;
    } finally {
      if (timer) clearTimeout(timer);
      var ci = requestControllers.indexOf(ctrl);
      if (ci >= 0) requestControllers.splice(ci, 1);
    }
  }

  function extractForum(text) {
    var block = String(text || '').match(/^\s*(?:```(?:\w+)?\s*)?<Forum>\s*([\s\S]*?)\s*<\/Forum>\s*(?:```)?\s*$/i);
    if (!block) throw new Error('Đầu ra diễn đàn không đầy đủ, hãy giữ nguyên thẻ mở và đóng <Forum> rồi thử lại');
    var parsed = parseForum(block[1]), ids = Object.create(null), total = 0;
    if (Object.keys(parsed.realms).some(function (r) { return REALMS.indexOf(r) < 0; })) throw new Error('Có khu không xác định, chưa ghi đè diễn đàn');
    REALMS.forEach(function (rn) {
      var boards = parsed.realms[rn] || [], count = 0;
      boards.forEach(function (b) {
        if (!b.name || !b.posts.length) throw new Error('Có chuyên mục rỗng, chưa ghi đè diễn đàn');
        b.posts.forEach(function (p) {
          if (!/^[\w-]{1,80}$/.test(p.id) || /^(?:__proto__|constructor|prototype)$/.test(p.id) || ids[p.id] || !p.title || !p.author || !p.content) throw new Error('Bài viết thiếu trường bắt buộc hoặc trùng ID, chưa ghi đè diễn đàn');
          ids[p.id] = true; count++; total++;
          if (p.replies.some(function (r) { return !r.author || !r.content || r.subs.some(function (s) { return !s.author || !s.content; }); })) throw new Error('Nội dung trả lời không đầy đủ, chưa ghi đè diễn đàn');
        });
      });
      if ((cfg.boards[rn] || []).length && !count) throw new Error('Thiếu nội dung ' + rn + ', không thể lưu làm diễn đàn đầy đủ');
    });
    if (!total) throw new Error('Chỉ có tin nhắn riêng hoặc kết quả rỗng thì không thể ghi đè toàn bộ diễn đàn');
    return parsed;
  }
  function validateOperationResult(parsed, op, payload) {
    if (payload.pmConvId) {
      var conv = state.inbox[payload.pmConvId];
      var latest = conv && conv.messages[conv.messages.length - 1];
      var hasReply = conv && (parsed.incomingPMs || []).some(function (pm) {
        return safeFindConv(state.inbox, pm.uid, pm.peer) === conv && pm.content && pm.content.toLowerCase() !== 'td' && (!latest || pm.content.trim() !== latest.text.trim());
      });
      if (!hasReply) throw new Error('Kết quả toàn mạng bỏ sót phần trả lời tin nhắn riêng lần này, tin nhắn của người chơi đã được giữ lại, hãy thử lại');
    }
    if (op !== 'post' && op !== 'reply') return null;
    var found = null, existing = indexPosts(state);
    REALMS.forEach(function (rn) { (parsed.realms[rn] || []).forEach(function (b) { b.posts.forEach(function (p) {
      if (op === 'post' && rn === payload.realm && b.name === payload.board && p.author === payload.author && p.title === payload.title && !existing[p.id]) {
        if (found) throw new Error('Bài mới của người chơi bị trùng, chưa lưu');
        p.content = payload.content; p.tag = payload.tag; p.mine = true; found = p.id;
      }
      if (op === 'reply' && p.id === String(payload.postId)) found = p.id;
    }); }); });
    if (!found) throw new Error('Kết quả tạo bỏ sót thao tác lần này của người chơi, chưa ghi đè diễn đàn');
    return found;
  }

/* ================= 12. Điều phối thao tác và tái cấu trúc phi tập trung toàn mạng ================= */
  var BUSY = null;
  function beginOperation(op, label) {
    syncChat();
    if (DESTROYED || !ACTIVE_CHAT_ID) { toast('Hãy mở một cuộc trò chuyện nhận diện được trước', true); return null; }
    if (storageFault) { toast(storageFault, true); return null; }
    if (BUSY) { toast('Đang có thao tác khác, vui lòng chờ', true); return null; }
    ERR = null;
    BUSY = { id: ++REQUEST_SEQ, chatId: ACTIVE_CHAT_ID, epoch: SESSION_EPOCH, op: op, label: label, started: Date.now(), api: clone(cfg.api) };
    return BUSY;
  }
  function operationCurrent(ticket) {
    return !!ticket && !DESTROYED && BUSY === ticket && ticket.epoch === SESSION_EPOCH && ticket.chatId === getCurrentChatId();
  }
  function assertOperation(ticket) {
    if (!operationCurrent(ticket)) { var e = new Error('Đã hủy yêu cầu quá hạn'); e.stale = true; throw e; }
  }
  function finishOperation(ticket) {
    if (BUSY === ticket) BUSY = null;
    syncChat();
  }
  function cancelRequests() {
    SESSION_EPOCH++;
    BUSY = null;
    requestControllers.splice(0).forEach(function (ctrl) { ctrl.abort(); });
  }
  function syncChat() {
    if (DESTROYED || getCurrentChatId() === ACTIVE_CHAT_ID) return;
    cancelRequests();
    ACTIVE_CHAT_ID = getCurrentChatId();
    state = loadState();
    ERR = null;
    Object.keys(DEBUG_LOG).forEach(function (k) { DEBUG_LOG[k] = k === 'lastTokens' ? null : ''; });
    if (typeof resetViewState === 'function') resetViewState();
    V.threadId = null; V.pmConvId = null; V.view = 'home'; V.hits = null; V.searchDone = false; V.board = null; V.q = '';
    toggle(false);
    render();
    if (storageFault) toast(storageFault, true);
  }
  function opUserPrompt(op, payload, ctxBlocks, stateText) {
    var omoteList = (cfg.boards['Bảng Nổi'] || []).map(function (b) { return typeof b === 'string' ? b : b.name; }).filter(Boolean);
    var uraList = (cfg.boards['Bảng Ngầm'] || []).map(function (b) { return typeof b === 'string' ? b : b.name; }).filter(Boolean);

// Hàm xáo trộn chung: xáo hoàn toàn thứ tự cùng cấp
    function shuffleArray(arr) {
      var a = arr.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var temp = a[i]; a[i] = a[j]; a[j] = temp;
      }
      return a;
    }

    // Bộ cân bằng tải thông minh: xếp theo "số bài tăng dần (ít nhất đứng đầu)", cùng số lượng thì xáo ngẫu nhiên
    function pickColdBoards(boardNames, realmKey, countLimit) {
      var boardObjList = (state.realms && state.realms[realmKey]) || [];
      var counts = {};
      boardObjList.forEach(function (b) { counts[b.name] = (b.posts || []).length; });

      var shuffled = shuffleArray(boardNames);
      shuffled.sort(function (a, b) {
        var cntA = counts[a] || 0;
        var cntB = counts[b] || 0;
        return cntA - cntB;
      });

      var candidates = shuffled.filter(function (name) { return (counts[name] || 0) < 3; });
      if (!candidates.length) candidates = shuffled;
      return candidates.slice(0, countLimit);
    }

    // Xoay vòng ngẫu nhiên thật sự: chuyên mục 0 bài nhất định được cứu, chia đều cơ hội
    var targetEmptyOmote = pickColdBoards(omoteList, 'Bảng Nổi', 4);
    var targetEmptyUra = pickColdBoards(uraList, 'Bảng Ngầm', 4);

    var emptyFillNotice = '';
    if (targetEmptyOmote.length || targetEmptyUra.length) {
      emptyFillNotice = '\n【★ Các chuyên mục trống, ít người cần ưu tiên lấp đầy】\n' +
        (targetEmptyOmote.length ? ('- Chuyên mục Bảng Nổi: 【' + targetEmptyOmote.join('】、【') + '】\n') : '') +
        (targetEmptyUra.length ? ('- Chuyên mục Bảng Ngầm: 【' + targetEmptyUra.join('】、【') + '】\n') : '') +
        '★ Trong lần xuất này, mỗi chuyên mục được điểm tên ở trên phải tạo ít nhất 3-5 bài chủ đề hoàn toàn mới đúng chức năng của chuyên mục đó. Nghiêm cấm dồn toàn bộ nội dung vào các chuyên mục hot!\n';
    }

    var starredList = [];
    REALMS.forEach(function (rn) {
      ((state.realms || {})[rn] || []).forEach(function (b) {
        (b.posts || []).forEach(function (p) { if (p.starred) starredList.push('#' + p.id + '《' + p.title + '》'); });
      });
    });
    var starNotice = starredList.length ? ('\n- 【Bài viết người dùng đặc biệt quan tâm】: ' + starredList.join('、') + ', bắt buộc giữ lại và thêm 2~4 trả lời gây tranh cãi mới cùng các trả lời phụ cãi nhau!\n') : '';

    var activePMsText = serializeActivePMs(state);
    var pmNotice = activePMsText ? ('\n<Cuộc trò chuyện riêng đang diễn ra>\n' + activePMsText + '\n</Cuộc trò chuyện riêng đang diễn ra>\n- Nếu có tin nhắn riêng chưa được trả lời, hãy đưa ra tin nhắn trả lời của nhân vật đối phương ở cuối, theo dạng "Tin nhắn：nick đối phương|danh hiệu đối phương|nội dung trả lời"!\n') : '';

    var baseRule = '\n【Pháp tắc chung khi làm mới toàn mạng】\n' +
      '- Chuyên mục hệ thống thiết lập sẵn (Bảng Nổi: ' + omoteList + '; Bảng Ngầm: ' + uraList + '）。\n' +
      '1. 【Lằn ranh đỏ phi tập trung (nghiêm cấm xoay quanh nhân vật chính)】:\n' +
      '   - Luận đàn là kênh chung của hàng vạn Khế Ước Giả, nhân vật chính chỉ là một người bình thường giữa chúng sinh.\n' +
      '   - Trên 90% bài viết phải là chuyện của các Khế Ước Giả xa lạ (thế giới họ vừa trải qua, đồ họ vừa mở, đời sống ở Trung Tâm), 【hoàn toàn không liên quan tới nhân vật chính, đồng đội, trang bị của nhân vật chính và mạch truyện chính】!\n' +
      '   - Bài viết liên quan tới sự kiện trong cốt truyện: toàn mạng 【chỉ được xuất hiện tối đa 0~2 bài】, có thể dùng góc nhìn người biết chuyện nói úp mở, người qua đường không biết chuyện, hoặc giọng hóng hớt nghe đồn, tuyệt đối không được bàn dài dòng về nhân vật chính!\n' +
      starNotice + pmNotice +
      '- 【Đời sống người quen】: tham khảo kho nhân vật quan hệ trong <Trạng thái và danh hiệu người chơi hiện tại> ở trên, sắp xếp 0~2 nhân vật người quen đăng bài hoặc trả lời ở chuyên mục tương ứng, nội dung cố gắng không liên quan hoặc chỉ hơi liên quan tới nhân vật chính, thể hiện gián tiếp đời sống của chính họ. Nghiêm cấm người quen đăng bài dồn dập; nếu hiện không có bối cảnh phù hợp, cho phép người quen hoàn toàn không xuất hiện.\n' +
      '- 【Lằn ranh đỏ thế giới quan】: mọi Lạc Viên, thế lực, chủng tộc, tiền tệ, Giai và phẩm chất phải khớp <Thiết lập sách thế giới>; không bịa Lạc Viên mới, không để NPC bản địa của thế giới phái sinh lên luận đàn.\n' +
      emptyFillNotice +
      '- 【Ưu tiên chỗ trống】: kiểm tra các chuyên mục đang trống hoặc ít bài trong trạng thái hiện có, thêm bài chủ đề hoàn toàn mới cho chúng, để mọi chuyên mục sống động.\n' +
      '- 【Theo dõi bài cũ】: kiểm tra <Trạng thái bài viết hiện có trên diễn đàn>, chọn ra một số ít bài cũ thiếu độ hot và bài người chơi quan tâm (nhất là bài người dùng đặc biệt quan tâm, bài người chơi đăng. Bài chỉ nhắc tới người chơi thì không tính, phải là bài người chơi quan tâm hoặc tự đăng), giữ nguyên hoàn toàn ID 5 chữ số, tiêu đề gốc và nội dung gốc của chủ thớt. Thêm vào cuối bài cũ 2~5 trả lời hoàn toàn mới cùng trả lời phụ có chủ đích, thể hiện dư luận lên men, tranh cãi leo thang hoặc tiến triển mới nhất của sự việc sau khi cốt truyện tiến lên.\n' +
      '- 【Sinh bài mới】: loại bỏ các bài cũ đã đủ hot, có nhiều tầng trả lời cùng phần lớn bài cũ bình thường khác, nhường chỗ cho thảo luận mới.\n' +
      '- 【Đa dạng hóa】: thể hiện hệ sinh thái Khế Ước Giả muôn màu (nhiều thế giới phái sinh khác nhau, nghề nghiệp, đấu trường, vật giá, drama đoàn mạo hiểm, truyền thuyết Hư Không, chợ đen…).\n' +
      '- 【Chống trùng chủ đề】: cấm liên tục tạo chủ đề giống nhau; thế giới phái sinh, nghề nghiệp và vật phẩm được nhắc tới phải luân phiên phong phú.\n' +
      '- Mỗi lần đều xuất diễn đàn đầy đủ toàn bộ gồm cả Bảng Nổi và Bảng Ngầm (chỉ xuất khối chuẩn <Forum>, cấm giải thích và tường thuật cốt truyện. Nội dung diễn đàn cấm toàn bộ liên quan tới <user>, cũng cấm "tình cờ" tạo bài trùng khớp với nhiệm vụ, nghề hay trang bị của <user>; mỗi lần xuất Bảng Nổi và Bảng Ngầm mỗi bên ít nhất năm chuyên mục trở lên, mỗi chuyên mục ít nhất ba đến năm bài. Bài hot kèm bốn đến tám trả lời và xen trả lời phụ, bài thường một đến hai trả lời. Cấm lười biếng!).\n';

    var head = '【Cốt truyện gần đây】\n' +
      (ctxBlocks.floors || '(Chưa có cốt truyện trước đó, lấy trạng thái người chơi hiện tại làm chuẩn)') + '\n' +
      '(Lưu ý: cốt truyện trên là diễn biến gần nhất của truyện chính, thảo luận liên quan tới hành động hoặc nơi ở của nhân vật chính phải khớp với các sự thật trên. Nhưng bài liên quan toàn mạng chỉ được xuất hiện tối đa 1-2 bài, và phải dùng góc nhìn người qua đường không biết chuyện. Tuyệt đối không được bàn dài dòng về nhân vật chính)\n\n' +
      '【Tư liệu bối cảnh lần này】\n' +
      (ctxBlocks.stat ? ('<Trạng thái và danh hiệu người chơi hiện tại>\n' + ctxBlocks.stat + '\n</Trạng thái và danh hiệu người chơi hiện tại>\n\n') : '') +
      '<Thiết lập sách thế giới>\n' + (ctxBlocks.wb || '(không khả dụng)') + '\n</Thiết lập sách thế giới>\n\n' +
      '<Trạng thái bài viết hiện có trên diễn đàn>\n' + stateText + '\n</Trạng thái bài viết hiện có trên diễn đàn>';

    DEBUG_LOG.lastStatDump = ctxBlocks.stat;
    DEBUG_LOG.lastFloorsDump = ctxBlocks.floors;

    if (op === 'refresh') return head + '\n\n【Lệnh thao tác: đẩy thời gian, làm mới toàn bộ diễn đàn】' + baseRule;
    if (op === 'search') {
  return head + '\n\n【Lệnh thao tác: tìm kiếm có định hướng toàn mạng và làm mới theo dòng thời gian】\n' +
    'Người dùng nhập từ khóa vào ô tìm kiếm diễn đàn: 【' + payload.q + '】\n' +
    'Mục tiêu nhiệm vụ:\n' +
    '1. Tạo trọng điểm: ưu tiên ở các chuyên mục phù hợp, tạo 3~5 bài chủ đề hoàn toàn mới có tiêu đề hoặc nội dung xoay quanh 【' + payload.q + '】, độ hot cao thấp khác nhau;\n' +
    '2. Liên kết bài cũ: nếu <Trạng thái bài viết hiện có trên diễn đàn> có bài cũ liên quan tới 【' + payload.q + '】, giữ lại và thêm trả lời mới nhất;\n' +
    '3. Đẩy tiến toàn mạng: ngoài các bài liên quan từ khóa tìm kiếm, các chuyên mục khác đẩy thời gian bình thường, xuất diễn đàn đầy đủ toàn bộ.\n' +
    baseRule;
}
    if (op === 'post') {
  return head + '\n\n【Lệnh thao tác: người chơi chủ động đăng bài mới, đẩy dòng chảy toàn mạng và tương tác xây tầng】\n' +
    'Thông tin người chơi: nick 「' + payload.author + '」, danh hiệu 「' + payload.tag + '」, độ nổi tiếng 「' + getAutoFameLevel() + '」。\n' +
    'Chuyên mục đăng bài: ' + payload.realm + ' · ' + payload.board + '\n' +
    'Nội dung bài đăng:\n' +
    '  - Tiêu đề: 《' + payload.title + '》\n' +
    '  - Nội dung: ' + payload.content + '\n\n' +
    'Mục tiêu nhiệm vụ:\n' +
    '1. Thu nhận nguyên văn: đưa bài mới này của người chơi vào chuyên mục tương ứng, gán ID 5 chữ số hoàn toàn mới, người đăng và danh hiệu giữ nguyên theo thiết lập của người chơi;\n' +
    '2. Tương tác xây tầng: dựa trên độ nổi tiếng hiện tại của người chơi và nội dung bài, tạo 3~7 trả lời mạng chân thực sống động và trả lời phụ cho bài này;\n' +
    '3. Đẩy nhịp toàn mạng: cùng với bài người chơi đăng, thời gian toàn mạng tiến lên, các chuyên mục khác đồng thời theo dõi bài cũ và luân phiên bài mới, xuất diễn đàn đầy đủ toàn mạng.\n' +
    baseRule;
}
    if (op === 'reply') {
  return head + '\n\n【Lệnh thao tác: người chơi tham gia trả lời bài, đẩy tiến toàn mạng】\n' +
    'Thông tin người chơi: nick 「' + payload.author + '」, danh hiệu 「' + payload.tag + '」, độ nổi tiếng 「' + getAutoFameLevel() + '」。\n' +
    'Mục tiêu trả lời: bài viết #' + payload.postId + '《' + payload.postTitle + '》' + (payload.subOf != null ? (' trong 「' + payload.subAuthor + '」 trả lời phụ') : ' tầng bài chính') + '\n' +
    'Nội dung trả lời: ' + payload.content + '\n\n' +
    'Mục tiêu nhiệm vụ:\n' +
    '1. Chèn nguyên văn: chèn chính xác nguyên văn câu trả lời của người chơi vào đúng tầng chỉ định của bài mục tiêu;\n' +
    '2. Ngay sau phát ngôn của người chơi, tạo vài trả lời đôi co, phản bác, tán thành, trêu chọc hoặc hỏi vặn liên quan tới quan điểm người chơi, cùng vài phát ngôn không liên quan tới quan điểm người chơi;\n' +
    '3. Dòng chảy toàn cục toàn mạng: giữ lại bài này và các bài đang được theo dõi khác, đẩy thời gian và thay thế bài cũ mới, xuất diễn đàn đầy đủ toàn bộ.\n' +
    baseRule;
}
    return head;
  }

  /* ================= Nâng cấp: trả lời tin nhắn riêng có kèm sách thế giới ================= */
  async function runPmLiteReply(convId, userText) {
    var ticket = beginOperation('pm', 'Đối phương đang nhập');
    if (!ticket) return;
    var conv = state.inbox[convId];
    if (!conv) { finishOperation(ticket); return; }
    render();
    try {
      var sd = getRawStatData();
      var rel = lhParts(sd).rel[conv.peer] || null;
      var relDesc = rel
        ? ('(Hồ sơ: ' + (rel['Danh xưng'] || 'Không rõ') + (rel['Giới thiệu'] ? '; ' + String(rel['Giới thiệu']).replace(/\s+/g, ' ').slice(0, 140) : '') + '; trạng thái: ' + (rel['Tình trạng'] || 'Không rõ') + '; tin cậy ' + (rel['Tin cậy'] || 0) + ', ái mộ ' + (rel['Ái mộ'] || 0) + ')')
        : ('(' + (conv.peerTag || 'Khế Ước Giả cùng Lạc Viên') + ')');

      // ★ Đưa vào cốt lõi: lấy sách thế giới và trạng thái thực tế của người chơi!
      var ctxBlocks = await buildCtx(conv.peer + ' ' + userText);

      assertOperation(ticket);
      var pmPrompt = [
        'Bạn là nhân vật NPC 「' + conv.peer + '」' + relDesc + '。',
        'Bạn đang nhắn riêng với nhân vật chính qua kênh tin nhắn của Luận Đàn Lạc Viên trên Lạc Ấn. Bạn là người có Lạc Ấn (Khế Ước Giả, Chức Công Giả hoặc cư dân Trung Tâm Lạc Viên).',
        '【Ràng buộc thế giới quan】:',
        '  - Tuân thủ nghiêm ngặt <Thiết lập sách thế giới> (Giai, vật giá Tiền Lạc Viên, quy tắc Lạc Viên, thế lực…) và <Trạng thái người chơi hiện tại>! Không tiết lộ nhiệm vụ thế giới của mình một cách tùy tiện.',
        '  - Giữ giọng điệu sinh động tự nhiên như nhắn tin thường ngày, đúng tính cách và Vị Giai của bạn.',
        '  - Chỉ xuất nội dung văn bản một lần trả lời của bạn, bằng tiếng Việt, không kèm bất kỳ tiền tố, thẻ hay định dạng hệ thống nào. Độ dài khoảng 15~90 chữ.'
      ].join('\n');

      var historyLines = conv.messages.slice(-6).map(function (m) {
        var isMe = (m.role === 2 || m.sender === 'me');
        return (isMe ? 'Nhân vật chính' : conv.peer) + '：' + m.text;
      }).join('\n');

      var pmUser = [
        '<Trạng thái và danh hiệu người chơi hiện tại>\n' + (ctxBlocks.stat || '') + '\n</Trạng thái và danh hiệu người chơi hiện tại>',
        '<Thiết lập sách thế giới>\n' + (ctxBlocks.wb || '(chưa có)') + '\n</Thiết lập sách thế giới>',
        '<Cốt truyện gần đây>\n' + (ctxBlocks.floors || '(chưa có)') + '\n</Cốt truyện gần đây>',
        '【Lịch sử trò chuyện】\n' + historyLines + '\nNhân vật chính vừa nói với bạn: ' + userText + '\nHãy trả lời trực tiếp: '
      ].join('\n\n');

      var aiRes = await callAI(pmPrompt, pmUser, 4000, ticket);
      assertOperation(ticket);
      if (state.inbox[convId] !== conv) throw new Error('Cuộc trò chuyện riêng đã thay đổi, lần trả lời này chưa được lưu');
      state.lastUsage = aiRes.usage;

      var replyText = aiRes.text.trim().replace(/^["“]|["”]$/g, '');
      if (!replyText) throw new Error('Không nhận được trả lời tin nhắn riêng hợp lệ, tin nhắn của người chơi đã được giữ lại');
      conv.messages.push({
        role: 1,
        author: conv.peer,
        text: replyText,
        time: todayDateStr()
      });
      conv.updated = Date.now();
      conv.unread = false;
      persist();
      finishOperation(ticket);
      render();
      toast('Nhận được tin nhắn mới từ 「' + conv.peer + '」');

      var flowEl = UI_$('#sfn-view');
      if (flowEl) flowEl.scrollTop = flowEl.scrollHeight;
    } catch (e) {
      var active = operationCurrent(ticket);
      finishOperation(ticket);
      if (!active) return;
      ERR = { op: 'pm-lite', msg: String(e && e.message || e), payload: { convId: convId, userText: userText }, raw: '' };
      render();
      toast('Gửi trả lời thất bại: ' + (e && e.message ? e.message : e), true);
    }
  }

  async function runOp(op, payload) {
    var ticket = beginOperation(op, ({ refresh: 'Đang làm mới bài hot', search: 'Đang tìm bài viết toàn mạng', post: 'Đang đăng bài và chờ phản hồi', reply: 'Đang trả lời' }[op] || 'Đang kết nối'));
    if (!ticket) return null;
    render();
    var result = null;
    try {
      var ctxBlocks = await buildCtx([payload.q, payload.title, payload.content].filter(Boolean).join(' '));
      var stateText = serializeForum(state, cfg.ctx.stateBudget);
      assertOperation(ticket);
      var aiRes = await callAI(systemPrompt(), opUserPrompt(op, payload, ctxBlocks, stateText), null, ticket);
      assertOperation(ticket);
      var text = aiRes.text;
      var parsed = extractForum(text);
      var operationPostId = validateOperationResult(parsed, op, payload);

      // Đã có kết quả phân tích thành công: lưu ảnh chụp cũ trước khi chính thức gộp ghi, để hoàn tác
      pushStateSnapshot();

      if (op === 'reply') {
        REALMS.forEach(function (rn) {
          ((parsed.realms || {})[rn] || []).forEach(function (b) {
            (b.posts || []).forEach(function (p) {
              if (p.id === String(payload.postId)) {
                (p.replies || []).forEach(function (rp) {
                  if (rp.author === payload.author && (rp.content === payload.content || rp.content.indexOf(payload.content) >= 0)) rp.mine = true;
                  (rp.subs || []).forEach(function (sb) {
                    if (sb.author === payload.author && (sb.content === payload.content || sb.content.indexOf(payload.content) >= 0)) sb.mine = true;
                  });
                });
              }
            });
          });
        });
      }

      state = mergeForum(state, parsed);
      state.lastUsage = aiRes.usage;
      persist();

      if (op === 'search') {
        var qRaw = String(payload.q || '').trim();
        var keywords = qRaw.toLowerCase().split(/\s+/).filter(Boolean);
        var scoredHits = [];
        if (keywords.length > 0) {
          REALMS.forEach(function (rn) {
            ((state.realms || {})[rn] || []).forEach(function (b) {
              (b.posts || []).forEach(function (p) {
                var title = (p.title || '').toLowerCase();
                var content = (p.content || '').toLowerCase();
                var score = 0;
                keywords.forEach(function (kw) {
                  if (title.indexOf(kw) >= 0) score += 10;
                  if (content.indexOf(kw) >= 0) score += 5;
                });
                if (score > 0) scoredHits.push({ realm: rn, board: b.name, post: p, score: score });
              });
            });
          });
          scoredHits.sort(function (a, b) { return b.score - a.score; });
        }
        result = { hits: scoredHits };
      } else if (op === 'post') {
        result = { postId: operationPostId };
      } else if (op === 'reply') {
        result = { postId: payload.postId };
      }

      if (op === 'post' || op === 'reply') await storySync(op, payload, ticket);
      if (!operationCurrent(ticket)) { finishOperation(ticket); return null; }
      finishOperation(ticket);
      return result;
    } catch (e) {
      var active = operationCurrent(ticket);
      finishOperation(ticket);
      if (!active) return null;
      toast((e && e.message) || 'Thao tác thất bại', true);
      ERR = { op: op, msg: (e && e.message) || 'Thao tác thất bại', payload: payload, raw: (typeof text === 'string') ? text : '' };
      render();
      return null;
    }
  }

  function findMineId() {
    var idx = indexPosts(state);
    var ids = Object.keys(idx).sort(function (a, b) { return Number(b) - Number(a); });
    for (var i = 0; i < ids.length; i++) if (idx[ids[i]].post.mine) return ids[i];
    return null;
  }
  function markParsedMine(parsed, payload) {
    REALMS.forEach(function (rn) {
      ((parsed.realms || {})[rn] || []).forEach(function (b) {
        (b.posts || []).forEach(function (p) {
          if (p.author === payload.author && p.title === payload.title) p.mine = true;
        });
      });
    });
  }
  var ERR = null;
  function clearErr() { ERR = null; }

  /* ================= 13. Đồng bộ cốt truyện ================= */
  function slashLiteral(text) {
    return String(text).replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\{/g, '\\{').replace(/:\}/g, '\\:}').replace(/"/g, '\\"').replace(/[\r\n]/g, ' ');
  }
  async function storySync(op, payload, ticket) {
    if (cfg.storySync === 'off' || !IN_ST) return;
    var ts = helperGlobal('triggerSlash');
    if (!ts) return;
    var text;
    if (op === 'post') text = '【Hành động trên Luận Đàn Lạc Viên】 Tại ' + payload.realm + ' · chuyên mục ' + payload.board + ' đăng bài, người đăng: ' + payload.author + ', tiêu đề 《' + payload.title + '》, nội dung: ' + payload.content;
    else text = '【Hành động trên Luận Đàn Lạc Viên】 Trả lời bài viết ' + payload.postId + '《' + payload.postTitle + '》, người trả lời: ' + payload.author + ', nội dung: ' + payload.content;
    text = slashLiteral(text);
    try {
      assertOperation(ticket);
      if (cfg.storySync === 'send') {
        await ts('/parser-flag STRICT_ESCAPING on | /send ' + text);
        assertOperation(ticket);
        await ts('/trigger');
      } else await ts('/parser-flag STRICT_ESCAPING on | /setinput ' + text);
      assertOperation(ticket);
      toast(cfg.storySync === 'send' ? 'Đã gửi vào cốt truyện và kích hoạt' : 'Thao tác diễn đàn đã được điền vào ô nhập');
    } catch (e) { if (operationCurrent(ticket)) toast('Đồng bộ cốt truyện thất bại: ' + e.message, true); }
  }

  /* ================= 14. Tầng giao diện ================= */
  // Biểu tượng nét (dùng ở trang thiết lập và cửa sổ gỡ lỗi): viền currentColor, tô màu theo trạng thái điều khiển
  var ICONS = {
    refresh: '<path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    plus: '<path d="M12 5v14M5 12h14"/>'
  };
  function icon(name) { return '<svg class="sfn-ic" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>'; }

  var CSS = [
'#lhlv-forum-root{all:initial;position:fixed!important;z-index:2147483646!important;pointer-events:none;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;font-size:13.5px;line-height:1.5;-webkit-tap-highlight-color:transparent}',
'#lhlv-forum-root *{box-sizing:border-box;margin:0;padding:0;pointer-events:auto}',
'#lhlv-forum-root .sfn-ball{position:fixed!important;z-index:2147483647!important;right:18px!important;bottom:24px!important;width:52px!important;height:52px!important;display:block!important;visibility:visible!important;opacity:1!important;cursor:pointer;filter:drop-shadow(0 4px 12px rgba(0,0,0,.55));transition:transform .18s;user-select:none;touch-action:none}',
'#lhlv-forum-root .sfn-ball.is-dragged{right:auto!important;bottom:auto!important}',
'#lhlv-forum-root .sfn-ball:hover{transform:scale(1.1) rotate(-8deg)}',
'#lhlv-forum-root .sfn-phone{position:fixed!important;z-index:2147483647!important;right:14px;top:4vh;width:min(440px,96vw);height:min(88vh,860px);display:flex;flex-direction:column}',
'#lhlv-forum-root .sfn-phone[data-open="0"]{display:none!important}',
'#lhlv-forum-root .sfn-shell{--c-shell:#dc0a2d;--c-shell-hi:#f43a4e;--c-shell-lo:#9c0620;--c-shell-edge:#35080f;--c-lens:#2f9ff3;flex:1;min-height:0;display:flex;flex-direction:column;background:var(--c-shell-edge);padding:4px;border-radius:18px;clip-path:polygon(0 12px,4px 12px,4px 6px,8px 6px,8px 2px,12px 2px,12px 0,calc(100% - 12px) 0,calc(100% - 12px) 2px,calc(100% - 8px) 2px,calc(100% - 8px) 6px,calc(100% - 4px) 6px,calc(100% - 4px) 12px,100% 12px,100% calc(100% - 12px),calc(100% - 4px) calc(100% - 12px),calc(100% - 4px) calc(100% - 6px),calc(100% - 8px) calc(100% - 6px),calc(100% - 8px) calc(100% - 2px),calc(100% - 12px) calc(100% - 2px),calc(100% - 12px) 100%,12px 100%,12px calc(100% - 2px),8px calc(100% - 2px),8px calc(100% - 6px),4px calc(100% - 6px),4px calc(100% - 12px),0 calc(100% - 12px));box-shadow:0 14px 40px rgba(0,0,0,.5)}',
'#lhlv-forum-root .sfn-inner{flex:1;min-height:0;display:flex;flex-direction:column;border-radius:14px;overflow:hidden;background:linear-gradient(160deg,rgba(255,255,255,.2) 0%,rgba(255,255,255,0) 26%),linear-gradient(180deg,var(--c-shell-hi) 0%,var(--c-shell) 34%,var(--c-shell-lo) 100%);box-shadow:inset 0 3px 0 rgba(255,255,255,.25),inset 0 -4px 0 rgba(0,0,0,.3)}',
'#lhlv-forum-root .sfn-toprow{display:flex;align-items:center;gap:8px;padding:7px 12px;cursor:move;touch-action:none;user-select:none;position:relative}',
'#lhlv-forum-root .sfn-lens{flex:none;width:28px;height:28px;border-radius:50%;background:#f8f8f4;box-shadow:0 2px 0 rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center}',
'#lhlv-forum-root .sfn-lens .glass{width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 34% 30%,#bfe8ff 0%,#57b7f7 34%,var(--c-lens) 60%,#145d9e 100%);box-shadow:inset 0 -3px 5px rgba(0,20,60,.5),inset 0 2px 3px rgba(255,255,255,.65)}',
'#lhlv-forum-root .sfn-brand{font-family:\'Noto Serif\',Georgia,\'Times New Roman\',serif;font-size:12px;color:#ffe3e8;letter-spacing:1px;text-shadow:0 1px 0 rgba(0,0,0,.4);line-height:1.25;white-space:nowrap;min-width:0;overflow:hidden}',
'#lhlv-forum-root .sfn-brand em{font-style:normal;display:block;font-size:8px;color:#ffb9c2;letter-spacing:1.5px;opacity:.85}',
'#lhlv-forum-root .sfn-top-acts{margin-left:auto;display:flex;align-items:center;gap:6px}',
'#lhlv-forum-root .sfn-debug-btn{font-family:\'Noto Serif\',Georgia,\'Times New Roman\',serif;font-size:10px;color:#ffe3e8;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.3);border-radius:4px;padding:2px 6px;cursor:pointer;user-select:none;transition:all .15s;white-space:nowrap;flex:none}',
'#lhlv-forum-root .sfn-debug-btn:hover{background:rgba(0,0,0,.6);color:#fff;border-color:#fff}',
'#lhlv-forum-root .sfn-bell-btn{position:relative;cursor:pointer;padding:4px;display:flex;align-items:center;justify-content:center;color:#fff;border-radius:50%;background:rgba(0,0,0,.25);transition:background .15s}',
'#lhlv-forum-root .sfn-bell-btn:hover{background:rgba(0,0,0,.4)}',
'#lhlv-forum-root .sfn-bell-btn svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2}',
'#lhlv-forum-root .sfn-bell-dot{position:absolute;top:2px;right:2px;width:7px;height:7px;border-radius:50%;background:#ef4444;border:1px solid #fff}',
'#lhlv-forum-root .sfn-bell-dropdown{position:absolute;top:42px;right:52px;background:#F3EADA;border:1px solid #E0D2B8;border-radius:6px;box-shadow:0 6px 18px rgba(0,0,0,.25);z-index:999;overflow:hidden;display:none;min-width:105px}',
'#lhlv-forum-root .sfn-bell-dropdown.open{display:block}',
'#lhlv-forum-root .sfn-bitem{padding:9px 14px;font-size:12.5px;color:#2A1D15;cursor:pointer;border-bottom:1px solid #E0D2B8;display:flex;align-items:center;justify-content:space-between}',
'#lhlv-forum-root .sfn-bitem:last-child{border-bottom:none}',
'#lhlv-forum-root .sfn-bitem:hover{background:#EADCC5;color:#9B2D1F}',
'#lhlv-forum-root .sfn-status{display:inline-flex;align-items:center;gap:6px;padding:3px 8px;font-family:\'Noto Serif\',Georgia,\'Times New Roman\',serif;font-size:11px;color:#7df2b0;background:linear-gradient(180deg,#081911,#0c2418);border:2px solid #0a0d0b;border-radius:6px;box-shadow:inset 0 2px 4px rgba(0,0,0,.75);text-shadow:0 0 4px rgba(125,242,176,.55);cursor:pointer;user-select:none}',
'#lhlv-forum-root .sfn-status:hover{filter:brightness(1.15)}',
'#lhlv-forum-root .sfn-status .realm-tag{font-size:9.5px;background:rgba(125,242,176,.2);padding:1px 4px;border-radius:3px}',
'#lhlv-forum-root .sfn-led{flex:none;width:10px;height:10px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#eafff2,#7df2b0 60%,#1c4a31);box-shadow:0 0 8px rgba(125,242,176,.9);animation:sfn-led-green 2.4s steps(1) infinite;cursor:pointer;border:1px solid #0a0d0b}',
'#lhlv-forum-root[data-cur-realm="Bảng Ngầm"] .sfn-status{color:#c4b5fd;background:linear-gradient(180deg,#181024,#251936);text-shadow:0 0 4px rgba(196,181,253,.6)}',
'#lhlv-forum-root[data-cur-realm="Bảng Ngầm"] .sfn-status .realm-tag{background:rgba(196,181,253,.25);color:#e9d5ff}',
'#lhlv-forum-root[data-cur-realm="Bảng Ngầm"] .sfn-led{background:radial-gradient(circle at 35% 30%,#f5f3ff,#a78bfa 60%,#581c87);box-shadow:0 0 8px rgba(167,139,250,.95);animation:sfn-led-purple 2.4s steps(1) infinite}',
'@keyframes sfn-led-green{0%,70%{opacity:1}71%,100%{opacity:.4}}',
'@keyframes sfn-led-purple{0%,70%{opacity:1}71%,100%{opacity:.35}}',
'#lhlv-forum-root .sfn-screen{--c-page:#F3EADA;--c-surface:#FAF3E6;--c-border:#E0D2B8;--c-text:#2A1D15;--c-text-muted:#7A6550;--c-text-faint:#A8917A;--c-accent:#9B2D1F;--c-mine:#2E66A8;--c-warm:#B8562A;--c-chip:#EADCC5;--c-quote:#EEE2CD;--c-danger:#ef4444;flex:1;min-height:0;display:flex;flex-direction:column;background:var(--c-page);color:var(--c-text);border:3px solid #0a0d0b;border-radius:10px;overflow:hidden;position:relative}',
'#lhlv-forum-root .sfn-screen[data-realm="Bảng Ngầm"]{--c-page:#18191c;--c-surface:#212328;--c-border:#2c3038;--c-text:#d5d9e0;--c-text-muted:#8c93a0;--c-text-faint:#5c6270;--c-accent:#a78bfa;--c-mine:#818cf8;--c-warm:#fb923c;--c-chip:#292d36;--c-quote:#262930}',
'#lhlv-forum-root .sfn-view{flex:1;min-height:0;display:flex;flex-direction:column;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:rgba(155,45,31,.4) transparent}',
'#lhlv-forum-root .sfn-view::-webkit-scrollbar{width:6px}',
'#lhlv-forum-root .sfn-view::-webkit-scrollbar-thumb{background:rgba(155,45,31,.4);border-radius:3px}',
'#lhlv-forum-root .sfn-tabs-scroll{position:relative;flex:1;min-width:0;display:flex;overflow-x:auto;padding:8px 4px 6px 8px;gap:6px;scrollbar-width:thin}',
'#lhlv-forum-root .sfn-chip{font-size:11.5px;padding:4px 10px;border-radius:14px;cursor:pointer;user-select:none;background:var(--c-chip);color:var(--c-text-muted);border:1px solid transparent;white-space:nowrap;display:inline-flex;align-items:center;gap:3px;flex:none;transition:all .12s}',
'#lhlv-forum-root .sfn-chip.on{background:var(--c-accent);color:#fff;font-weight:700}',
'#lhlv-forum-root .sfn-chip .n{font-size:9.5px;opacity:.85}',
'#lhlv-forum-root .sfn-tools{display:flex;align-items:center;padding:7px 12px;font-size:11px;color:var(--c-text-faint);background:var(--c-page);flex-wrap:wrap;gap:4px}',
'#lhlv-forum-root .sfn-tools .sp{flex:1}',
'#lhlv-forum-root .sfn-token-tag{font-size:10px;color:var(--c-accent);background:var(--c-chip);padding:2px 6px;border-radius:4px;border:1px solid var(--c-border)}',
'#lhlv-forum-root .sfn-nga-thread{background:var(--c-surface);border-bottom:1px solid var(--c-border);padding:10px 14px 9px;cursor:pointer;transition:background .15s}',
'#lhlv-forum-root .sfn-nga-thread:hover{background:rgba(0,0,0,.02)}',
'#lhlv-forum-root .sfn-nga-thread .t-title{font-size:14px;line-height:1.45;color:var(--c-text);font-weight:600;word-break:break-word}',
'#lhlv-forum-root .sfn-nga-thread .t-title.mine{color:var(--c-mine)}',
'#lhlv-forum-root .sfn-nga-thread .t-title .badge{font-size:9px;color:#fff;background:var(--c-warm);border-radius:3px;padding:1px 4px;margin-right:5px;font-weight:700;vertical-align:1px}',
'#lhlv-forum-root .sfn-nga-thread .t-meta{display:flex;align-items:center;justify-content:space-between;margin-top:6px;font-size:11px;color:var(--c-text-faint)}',
'#lhlv-forum-root .sfn-nga-thread .t-meta .u{color:var(--c-text-muted);font-weight:500}',
'#lhlv-forum-root .sfn-nga-postnav{position:sticky;top:0;z-index:6;display:flex;align-items:center;height:40px;padding:0 12px;background:#1F110C;color:#fff;gap:10px;flex:none}',
'#lhlv-forum-root .sfn-nga-postnav .pn-back{cursor:pointer;display:flex;align-items:center;color:#fff;width:24px;height:24px}',
'#lhlv-forum-root .sfn-nga-postnav .pn-back svg{width:100%;height:100%}',
'#lhlv-forum-root .sfn-nga-postnav .pn-title{flex:1;font-size:14px;font-weight:700;letter-spacing:.5px;text-align:center}',
'#lhlv-forum-root .sfn-nga-postnav .pn-follow{flex:none;font-size:11px;color:var(--c-warm);border:1px solid var(--c-warm);padding:2px 10px;border-radius:12px;cursor:pointer;user-select:none;font-weight:700;transition:all .15s}',
'#lhlv-forum-root .sfn-nga-postnav .pn-follow.on{color:var(--c-text-faint);border-color:var(--c-border);background:rgba(255,255,255,.1)}',
'#lhlv-forum-root .sfn-nga-postnav .pn-del{flex:none;font-size:13px;color:rgba(255,255,255,.6);cursor:pointer;user-select:none;padding:2px 6px;border-radius:4px;transition:all .15s}',
'#lhlv-forum-root .sfn-nga-postnav .pn-del:hover{color:#ef4444;background:rgba(239,68,68,.15)}',
'#lhlv-forum-root .sfn-nga-pt-title{background:var(--c-surface);padding:14px 14px 10px;border-bottom:1px solid var(--c-border)}',
'#lhlv-forum-root .sfn-nga-pt-title .t-main{font-size:16.5px;font-weight:700;color:var(--c-text);line-height:1.45;word-break:break-word}',
'#lhlv-forum-root .sfn-nga-pt-title .t-meta{display:flex;align-items:center;justify-content:space-between;margin-top:6px;font-size:10.5px;color:var(--c-text-faint)}',
'#lhlv-forum-root .sfn-floor{background:var(--c-surface);border-bottom:1px solid var(--c-border);padding:12px 14px 10px}',
'#lhlv-forum-root .sfn-fl-head{display:flex;align-items:flex-start;gap:9px}',
'#lhlv-forum-root .sfn-fl-av{width:38px;height:38px;border-radius:50%;overflow:hidden;flex:none;border:1px solid var(--c-border)}',
'#lhlv-forum-root .sfn-fl-av svg{width:100%;height:100%}',
'#lhlv-forum-root .sfn-fl-who{flex:1;min-width:0;padding-top:1px}',
'#lhlv-forum-root .sfn-fl-name{font-size:13px;font-weight:700;color:var(--c-accent);display:inline-flex;align-items:center;gap:4px}',
'#lhlv-forum-root .sfn-v-badge{display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;flex:none}',
'#lhlv-forum-root .sfn-v-badge svg{width:14px;height:14px;display:block}',
'#lhlv-forum-root .sfn-fl-sub{font-size:10px;color:var(--c-text-faint);margin-top:2px}',
'#lhlv-forum-root .sfn-fl-num{font-size:11px;color:var(--c-text-faint);flex:none;padding-top:2px}',
'#lhlv-forum-root .sfn-fl-body{font-size:13.5px;line-height:1.7;color:var(--c-text);margin:9px 0 8px;white-space:pre-wrap;word-break:break-word}',
'#lhlv-forum-root .sfn-quote{background:var(--c-quote);border-radius:5px;padding:7px 10px;margin-bottom:8px;font-size:12px;color:var(--c-text-muted);border-left:3px solid var(--c-accent)}',
'#lhlv-forum-root .sfn-fl-subbox{background:var(--c-quote);border-radius:5px;padding:6px 9px;margin-top:6px;border-left:2px solid var(--c-border)}',
'#lhlv-forum-root .sfn-fl-subline{font-size:11px;line-height:1.6;color:var(--c-text-muted);margin-bottom:2px;word-break:break-word}',
'#lhlv-forum-root .sfn-fl-subline:last-child{margin-bottom:0}',
'#lhlv-forum-root .sfn-fl-subline .au{color:var(--c-accent);font-weight:700}',
'#lhlv-forum-root .sfn-fl-acts{display:flex;align-items:center;gap:14px;padding:7px 0 2px;border-top:1px dashed var(--c-border);margin-top:6px;font-size:11px;color:var(--c-text-faint)}',
'#lhlv-forum-root .sfn-fl-act{cursor:pointer;user-select:none;display:inline-flex;align-items:center;gap:3px;color:var(--c-text-faint)}',
'#lhlv-forum-root .sfn-fl-act:hover{color:var(--c-accent)}',
'#lhlv-forum-root .sfn-fl-act.pm-btn{color:var(--c-mine);margin-left:auto}',
'#lhlv-forum-root .sfn-fl-act.right{color:var(--c-warm);font-weight:600}',
'#lhlv-forum-root .sfn-pm-head{position:sticky;top:0;z-index:6;display:flex;align-items:center;height:44px;padding:0 14px;background:#1F110C;color:#fff;gap:12px;flex:none}',
'#lhlv-forum-root .sfn-pm-head .back-icon{cursor:pointer;display:flex;align-items:center;width:22px;height:22px}',
'#lhlv-forum-root .sfn-pm-head .title{flex:1;text-align:center;font-size:15px;font-weight:700;letter-spacing:1px}',
'#lhlv-forum-root .sfn-pm-head .icons{display:flex;gap:12px;align-items:center}',
'#lhlv-forum-root .sfn-pm-head .icon-btn{cursor:pointer;opacity:.8;display:flex;align-items:center}',
'#lhlv-forum-root .sfn-pm-head .icon-btn:hover{opacity:1}',
'#lhlv-forum-root .sfn-pm-item{display:flex;align-items:flex-start;padding:12px 14px;background:var(--c-page);border-bottom:1px solid var(--c-border);cursor:pointer;transition:background .15s}',
'#lhlv-forum-root .sfn-pm-item:hover{background:rgba(0,0,0,.02)}',
'#lhlv-forum-root .sfn-pm-item.unread{background:rgba(232,134,46,.06)}',
'#lhlv-forum-root .sfn-pm-content{flex:1;min-width:0;margin-right:8px}',
'#lhlv-forum-root .sfn-pm-peer{font-size:14px;font-weight:600;color:var(--c-text);margin-bottom:3px;display:flex;align-items:center;gap:6px}',
'#lhlv-forum-root .sfn-pm-preview{font-size:12.5px;color:var(--c-text-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
'#lhlv-forum-root .sfn-pm-date{flex:none;font-size:11px;color:var(--c-text-faint);padding-top:2px}',
'#lhlv-forum-root .sfn-pm-footer{padding:18px 14px;display:flex;justify-content:center}',
'#lhlv-forum-root .sfn-readall-btn{background:#A8402A;color:#fff;border:none;border-radius:20px;padding:9px 36px;font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 3px 8px rgba(168,64,42,.4)}',
'#lhlv-forum-root .sfn-readall-btn:hover{filter:brightness(1.05)}',
'#lhlv-forum-root .sfn-chat-flow{display:flex;flex-direction:column;gap:10px;padding:14px 12px;width:100%}',
'#lhlv-forum-root .sfn-chat-bubble{max-width:82%;padding:8px 12px;border-radius:10px;font-size:13px;line-height:1.5;word-break:break-word;display:inline-block}',
'#lhlv-forum-root .sfn-chat-bubble.peer{align-self:flex-start!important;margin-right:auto!important;background:var(--c-surface)!important;border:1px solid var(--c-border)!important;color:var(--c-text)!important;border-top-left-radius:2px}',
'#lhlv-forum-root .sfn-chat-bubble.me{align-self:flex-end!important;margin-left:auto!important;background:#9B2D1F!important;color:#ffffff!important;border:none!important;border-top-right-radius:2px;box-shadow:0 2px 6px rgba(155,45,31,.3)}',
'#lhlv-forum-root .sfn-chat-bubble.me .sfn-chat-time{color:rgba(255,255,255,.75)!important}',
'#lhlv-forum-root .sfn-chat-time{font-size:9.5px;color:var(--c-text-faint);margin-top:4px;text-align:right}',
'#lhlv-forum-root .sfn-btn{display:inline-flex;align-items:center;justify-content:center;font-size:11.5px;padding:5px 12px;border-radius:5px;cursor:pointer;user-select:none;background:var(--c-accent);color:#fff;border:none;font-weight:700}',
'#lhlv-forum-root .sfn-btn.plain{background:var(--c-chip);color:var(--c-text-muted);border:1px solid var(--c-border);font-weight:400}',
'#lhlv-forum-root .sfn-btn.sm{font-size:10.5px;padding:3px 8px;border-radius:4px}',
'#lhlv-forum-root .sfn-formbox{margin:10px 12px;background:var(--c-surface);border:1px solid var(--c-border);border-radius:7px;padding:10px 12px}',
'#lhlv-forum-root .sfn-formbox .ft{font-size:12.5px;font-weight:700;color:var(--c-accent);margin-bottom:7px}',
'#lhlv-forum-root .sfn-frow{display:flex;gap:6px;margin-bottom:7px;flex-wrap:wrap;align-items:center}',
'#lhlv-forum-root input.sfn-i,#lhlv-forum-root select.sfn-i,#lhlv-forum-root textarea.sfn-i{border:1px solid var(--c-border)!important;border-radius:5px;background:var(--c-page)!important;color:var(--c-text)!important;font-size:11.5px;padding:6px 8px;outline:none;font-family:inherit;flex:1;min-width:0}',
'#lhlv-forum-root input.sfn-i:focus,#lhlv-forum-root select.sfn-i:focus,#lhlv-forum-root textarea.sfn-i:focus{border-color:var(--c-accent)!important}',
'#lhlv-forum-root .sfn-dock{flex:none;display:flex;border-top:1px solid var(--c-border);background:var(--c-surface)}',
'#lhlv-forum-root .sfn-dock button{flex:1;padding:6px 0 5px;border:none;background:none;color:var(--c-text-faint);font-size:13px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:1px;font-family:inherit}',
'#lhlv-forum-root .sfn-dock button span{font-size:9.5px}',
'#lhlv-forum-root .sfn-dock button.on{color:var(--c-accent);font-weight:700}',
'#lhlv-forum-root .sfn-busy{flex:none;display:flex;align-items:center;gap:8px;padding:5px 12px;background:#1F110C;color:#FFD54F;font-size:11px}',
'#lhlv-forum-root .sfn-busy[hidden]{display:none!important}',
'#lhlv-forum-root .sfn-toast{position:absolute;left:50%;top:48px;transform:translateX(-50%);width:max-content;max-width:86%;padding:7px 14px;border-radius:6px;background:rgba(0,0,0,.82);color:#fff;font-size:11.5px;text-align:center;opacity:0;pointer-events:none;transition:opacity .25s;z-index:10000;line-height:1.5;word-break:break-word}',
'#lhlv-forum-root .sfn-toast[data-show="1"]{opacity:1}',
'#lhlv-forum-root .sfn-toast.bad{background:rgba(180,40,40,.9)}',
'#lhlv-forum-root .sfn-errbox{margin:8px 12px;border:1px solid #f87171;border-radius:6px;background:rgba(248,113,113,.1);color:#ef4444;padding:7px 9px;font-size:11px}',
'#lhlv-forum-root .sfn-empty{padding:30px 0;text-align:center;color:var(--c-text-faint);font-size:12px}',
'#lhlv-forum-root .sfn-snote{font-size:10px;color:var(--c-text-faint);line-height:1.45;margin-top:3px}',
/* --- Kiểu bổ sung cho các tiện ích thao tác (giữ phối màu và bo góc của bản gốc) --- */
'#lhlv-forum-root .sfn-view>*{flex-shrink:0}',
'#lhlv-forum-root .sfn-view>:last-child:not(.sfn-replydock):not(.sfn-chatdock):not(.sfn-set){margin-bottom:12px}',
'#lhlv-forum-root textarea.sfn-i{display:block;width:100%}',
'#lhlv-forum-root .sfn-boards{display:flex;align-items:flex-start;background:var(--c-surface);border-bottom:1px solid var(--c-border)}',
'#lhlv-forum-root .sfn-boards.open .sfn-tabs-scroll{flex-wrap:wrap;overflow:visible}',
'#lhlv-forum-root .sfn-realm-seg{flex:none;display:inline-flex;margin:8px 0 6px 10px;border-radius:14px;overflow:hidden;background:var(--c-chip);border:1px solid var(--c-border)}',
'#lhlv-forum-root .sfn-realm-seg span{font-size:11.5px;line-height:1.5;padding:3px 9px;cursor:pointer;user-select:none;color:var(--c-text-muted);white-space:nowrap}',
'#lhlv-forum-root .sfn-realm-seg span.on{background:var(--c-accent);color:#fff;font-weight:700}',
'#lhlv-forum-root .sfn-boards .more{flex:none;width:30px;height:38px;display:flex;align-items:center;justify-content:center;cursor:pointer;user-select:none;color:var(--c-text-faint);font-size:12px}',
'#lhlv-forum-root .sfn-boards .more:hover{color:var(--c-accent)}',
'#lhlv-forum-root .sfn-filterbar{display:flex;align-items:center;gap:5px;padding:0 12px 7px;font-size:11px;color:var(--c-text-faint);background:var(--c-page)}',
'#lhlv-forum-root .sfn-filterbar .sp,#lhlv-forum-root .sfn-replydock .ft .sp{flex:1}',
'#lhlv-forum-root .sfn-fchip{font-size:10.5px;line-height:1.5;padding:1px 8px;border-radius:10px;cursor:pointer;user-select:none;background:var(--c-chip);color:var(--c-text-muted);border:1px solid var(--c-border);white-space:nowrap}',
'#lhlv-forum-root .sfn-fchip.on{background:var(--c-accent);border-color:var(--c-accent);color:#fff;font-weight:700}',
'#lhlv-forum-root .sfn-nga-thread.seen .t-title{color:var(--c-text-muted)}',
'#lhlv-forum-root .sfn-nga-postnav .pn-title span{cursor:pointer}',
'#lhlv-forum-root .sfn-nga-postnav .pn-title span:hover{text-decoration:underline}',
'#lhlv-forum-root .sfn-nga-postnav .pn-del.is-armed{border-radius:4px}',
'#lhlv-forum-root .sfn-nga-pt-title .t-main .badge{color:#fff;border-radius:3px;padding:1px 4px;font-weight:700;vertical-align:2px}',
'#lhlv-forum-root .sfn-nga-pt-title .pt-opts{display:flex;gap:6px;margin-top:8px}',
'#lhlv-forum-root .sfn-replydock,#lhlv-forum-root .sfn-chatdock{position:sticky;bottom:0;z-index:5;margin-top:auto;padding:8px 12px;background:var(--c-surface);border-top:1px solid var(--c-border);box-shadow:0 -3px 10px rgba(0,0,0,.06)}',
'#lhlv-forum-root .sfn-replydock .rd-bar{display:flex;align-items:center;gap:6px}',
'#lhlv-forum-root .sfn-replydock .rd-form{display:none}',
'#lhlv-forum-root .sfn-replydock.open .rd-bar{display:none}',
'#lhlv-forum-root .sfn-replydock.open .rd-form{display:block}',
'#lhlv-forum-root .sfn-replydock .ft{display:flex;align-items:center;font-size:12.5px;font-weight:700;color:var(--c-accent);margin-bottom:7px}',
'#lhlv-forum-root .qb-input{flex:1;min-width:0;height:30px;display:flex;align-items:center;padding:0 12px;border-radius:15px;background:var(--c-page);border:1px solid var(--c-border);color:var(--c-text-faint);font-size:12px;cursor:text;user-select:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
'#lhlv-forum-root .qb-input:hover{border-color:var(--c-accent)}',
'#lhlv-forum-root .qb-input b{color:var(--c-warm);margin-right:5px}',
'#lhlv-forum-root .qb-btn{flex:none;width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;cursor:pointer;user-select:none;background:var(--c-chip);color:var(--c-text-muted);font-size:13px;font-weight:400}',
'#lhlv-forum-root .qb-btn:hover{color:var(--c-accent)}',
'#lhlv-forum-root .sfn-newpm{display:flex;align-items:center;gap:6px;padding:8px 12px;background:var(--c-surface);border-bottom:1px solid var(--c-border)}',
'#lhlv-forum-root .sfn-hint{flex:1;min-width:0;font-size:10px;color:var(--c-text-faint)}',
'#lhlv-forum-root mark.sfn-hl{background:rgba(232,134,46,.28);color:inherit;border-radius:2px}',
'#lhlv-forum-root .sfn-busy .cancel{flex:none;margin-left:8px;padding:0 8px;border:1px solid rgba(255,213,79,.55);border-radius:9px;cursor:pointer;user-select:none}',
'#lhlv-forum-root .sfn-busy .cancel:hover{background:rgba(255,213,79,.18)}',
'#lhlv-forum-root .is-armed{background:var(--c-danger)!important;border-color:var(--c-danger)!important;color:#fff!important}',
'#lhlv-forum-root .sfn-screen[data-busy="1"] [data-sfn-act$="-submit"],#lhlv-forum-root .sfn-screen[data-busy="1"] [data-sfn-act="refresh"],#lhlv-forum-root .sfn-screen[data-busy="1"] [data-sfn-act="send-pm-msg"]{opacity:.5;cursor:progress}',
/* --- Trang thiết lập và cửa sổ gỡ lỗi (.sfn-sys): bố cục riêng, màu lấy từ cùng bộ biến của trang diễn đàn --- */
'#lhlv-forum-root .sfn-sys{--c-row:var(--c-surface);--c-border-strong:var(--c-border);--c-bar:#1F110C;--c-bar-text:#fff;--c-bar-muted:rgba(255,255,255,.6);--c-author:var(--c-accent);--c-primary:var(--c-accent);--c-primary-text:#fff;--c-ok:#3f9142;--c-focus:rgba(155,45,31,.25);font-family:Verdana,Tahoma,Arial,"Microsoft YaHei","PingFang SC","Hiragino Sans GB",sans-serif;font-size:14px;line-height:1.5;color:var(--c-text);background:var(--c-page)}',
'#lhlv-forum-root .sfn-screen[data-realm="Bảng Ngầm"] .sfn-sys{--c-ok:#6fd08c;--c-focus:rgba(167,139,250,.3)}',
'#lhlv-forum-root .sfn-set{flex:1 0 auto;padding-bottom:12px}',
'#lhlv-forum-root .sfn-ic{width:1em;height:1em;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;vertical-align:-.14em}',
'#lhlv-forum-root .sfn-sys .sfn-stickyhead{position:sticky;top:0;z-index:6}',
'#lhlv-forum-root .sfn-sys .sfn-nga-bar{flex:none;display:flex;align-items:center;gap:6px;min-height:40px;padding:0 8px;background:var(--c-bar);color:var(--c-bar-text)}',
'#lhlv-forum-root .sfn-sys .sfn-nga-bar .bar-title{flex:1;min-width:0;padding-left:4px;font-size:14px;font-weight:700;letter-spacing:.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
'#lhlv-forum-root .sfn-sys .sfn-nga-bar .bar-title small{font-size:11px;font-weight:400;color:var(--c-bar-muted);margin-left:7px}',
'#lhlv-forum-root .sfn-sys .sfn-nga-bar .bar-btn{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:4px;min-width:32px;height:32px;padding:0 7px;border-radius:5px;cursor:pointer;user-select:none;font-size:12px;color:var(--c-bar-text);white-space:nowrap}',
'#lhlv-forum-root .sfn-sys .sfn-nga-bar .bar-btn:hover{background:rgba(255,255,255,.14)}',
'#lhlv-forum-root .sfn-sys .sfn-nga-bar .bar-btn .sfn-ic{font-size:16px}',
'#lhlv-forum-root .sfn-sys .sfn-tabs{flex:none;display:flex;gap:0;padding:0 6px;overflow-x:auto;scrollbar-width:none;background:var(--c-row);border-bottom:1px solid var(--c-border-strong)}',
'#lhlv-forum-root .sfn-sys .sfn-tabs::-webkit-scrollbar{display:none}',
'#lhlv-forum-root .sfn-sys .sfn-tab{flex:none;font-size:12.5px;padding:8px 10px 6px;border-bottom:2px solid transparent;color:var(--c-text-muted);cursor:pointer;user-select:none;white-space:nowrap}',
'#lhlv-forum-root .sfn-sys .sfn-tab:hover{color:var(--c-author)}',
'#lhlv-forum-root .sfn-sys .sfn-tab.on{color:var(--c-author);border-bottom-color:var(--c-author);font-weight:700}',
'#lhlv-forum-root .sfn-sys .sfn-sgrp{border:1px solid var(--c-border);border-radius:5px;background:var(--c-row);padding:0 11px 10px;margin:10px 10px 0;overflow:hidden}',
'#lhlv-forum-root .sfn-sys .sfn-sgrp .gt{display:flex;align-items:center;gap:6px;min-height:32px;font-size:12.5px;font-weight:700;color:var(--c-author);background:var(--c-chip);border-bottom:1px solid var(--c-border);margin:0 -11px 9px;padding:4px 11px}',
'#lhlv-forum-root .sfn-sys .sfn-srow{display:flex;align-items:center;gap:8px;margin-bottom:7px;flex-wrap:wrap}',
'#lhlv-forum-root .sfn-sys .sfn-srow label{flex:none;width:84px;font-size:12px;color:var(--c-text-muted)}',
'#lhlv-forum-root .sfn-sys .sfn-srow input[type="checkbox"]{cursor:pointer;accent-color:var(--c-primary)}',
'#lhlv-forum-root .sfn-sys .sfn-snote{font-size:11px;color:var(--c-text-faint);line-height:1.55;margin-top:4px}',
'#lhlv-forum-root .sfn-sys .sfn-bcard{border:1px solid var(--c-border);border-radius:4px;background:var(--c-page);margin-bottom:6px;overflow:hidden}',
'#lhlv-forum-root .sfn-sys .sfn-bcard-head{display:flex;align-items:center;gap:6px;padding:6px 8px}',
'#lhlv-forum-root .sfn-sys .sfn-bcard-head .sfn-i{flex:1;font-weight:700}',
'#lhlv-forum-root .sfn-sys .sfn-bcard-body{padding:0 8px 8px;display:none}',
'#lhlv-forum-root .sfn-sys .sfn-bcard-body.open{display:block}',
'#lhlv-forum-root .sfn-sys .sfn-bcard-body textarea{min-height:64px}',
'#lhlv-forum-root .sfn-sys .sfn-frow{display:flex;gap:6px;margin-bottom:7px;flex-wrap:wrap;align-items:center}',
'#lhlv-forum-root .sfn-sys .sfn-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;font-size:12.5px;line-height:1.4;min-height:30px;padding:4px 12px;border-radius:4px;cursor:pointer;user-select:none;background:var(--c-primary);color:var(--c-primary-text);border:1px solid var(--c-primary);font-weight:700;white-space:nowrap;flex:none}',
'#lhlv-forum-root .sfn-sys .sfn-btn:hover{filter:brightness(1.18)}',
'#lhlv-forum-root .sfn-sys .sfn-btn:active{transform:translateY(1px)}',
'#lhlv-forum-root .sfn-sys .sfn-btn.plain{background:var(--c-chip);color:var(--c-text-muted);border-color:var(--c-border);font-weight:400}',
'#lhlv-forum-root .sfn-sys .sfn-btn.sm{font-size:12px;min-height:26px;padding:2px 9px}',
'#lhlv-forum-root .sfn-sys .sfn-btn.danger{background:transparent;color:var(--c-danger);border-color:var(--c-danger);font-weight:400}',
'#lhlv-forum-root .sfn-sys input.sfn-i,#lhlv-forum-root .sfn-sys select.sfn-i,#lhlv-forum-root .sfn-sys textarea.sfn-i{border:1px solid var(--c-border-strong)!important;border-radius:4px!important;background:var(--c-page)!important;color:var(--c-text)!important;font-size:13px!important;line-height:1.5;min-height:32px;padding:5px 9px!important;box-shadow:none!important;text-shadow:none}',
'#lhlv-forum-root .sfn-sys textarea.sfn-i{line-height:1.6;resize:vertical}',
'#lhlv-forum-root .sfn-sys input.sfn-i::placeholder,#lhlv-forum-root .sfn-sys textarea.sfn-i::placeholder{color:var(--c-text-faint);opacity:1}',
'#lhlv-forum-root .sfn-sys input.sfn-i:focus,#lhlv-forum-root .sfn-sys select.sfn-i:focus,#lhlv-forum-root .sfn-sys textarea.sfn-i:focus{border-color:var(--c-primary)!important;box-shadow:0 0 0 2px var(--c-focus)!important}',
'#lhlv-forum-root .sfn-debug-modal{position:absolute;inset:0;z-index:9999;display:none;flex-direction:column}',
'#lhlv-forum-root .sfn-debug-modal.open{display:flex}',
'#lhlv-forum-root .sfn-debug-content{flex:1;min-height:0;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;padding-bottom:12px;scrollbar-width:thin;scrollbar-color:rgba(155,45,31,.4) transparent}',
'#lhlv-forum-root .sfn-debug-content::-webkit-scrollbar{width:6px}',
'#lhlv-forum-root .sfn-debug-content::-webkit-scrollbar-thumb{background:rgba(155,45,31,.4);border-radius:3px}',
'#lhlv-forum-root .sfn-dtools{display:flex;align-items:center;flex-wrap:wrap;gap:6px;padding:9px 12px 0;font-size:12px;color:var(--c-text-muted)}',
'#lhlv-forum-root .sfn-dtools .sp,#lhlv-forum-root .sfn-dblock .gt .sp{flex:1}',
'#lhlv-forum-root .sfn-dempty{padding:34px 16px;text-align:center;font-size:12.5px;line-height:1.8;color:var(--c-text-faint)}',
'#lhlv-forum-root .sfn-dblock .gt{cursor:pointer;user-select:none}',
'#lhlv-forum-root .sfn-dblock .gt .caret{flex:none;width:12px;font-weight:400;transition:transform .15s}',
'#lhlv-forum-root .sfn-dblock .gt .nm{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
'#lhlv-forum-root .sfn-dblock .gt .meta{flex:none;font-size:11px;font-weight:400;color:var(--c-text-faint)}',
'#lhlv-forum-root .sfn-dblock.fold{padding-bottom:0}',
'#lhlv-forum-root .sfn-dblock.fold .gt{margin-bottom:0;border-bottom-color:transparent}',
'#lhlv-forum-root .sfn-dblock.fold .gt .caret{transform:rotate(-90deg)}',
'#lhlv-forum-root .sfn-dblock.fold .sfn-pre{display:none}',
'#lhlv-forum-root .sfn-pre{font-family:Consolas,"Fira Code","Sarasa Mono SC",monospace;font-size:12px;line-height:1.6;color:var(--c-text);white-space:pre-wrap;word-break:break-word;user-select:text}',
'#lhlv-forum-root .sfn-kv{display:flex;align-items:baseline;justify-content:space-between;gap:14px;padding:5px 0;font-size:12.5px;border-bottom:1px dashed var(--c-border)}',
'#lhlv-forum-root .sfn-kv:last-child{border-bottom:none;padding-bottom:0}',
'#lhlv-forum-root .sfn-kv span{flex:none;color:var(--c-text-muted)}',
'#lhlv-forum-root .sfn-kv b{min-width:0;font-weight:700;color:var(--c-text);text-align:right;word-break:break-word}',
'#lhlv-forum-root .sfn-kv b.ok{color:var(--c-ok)}',
'#lhlv-forum-root .sfn-kv b.bad{color:var(--c-danger)}',
/* === Bổ sung: kiểu thanh chỉ báo ở mép === */
'#lhlv-forum-root .sfn-edge-bar{position:fixed!important;z-index:2147483647!important;right:0!important;top:200px;width:18px!important;height:64px!important;background:linear-gradient(180deg,#dc0a2d 0%,#9c0620 100%)!important;border:1px solid #35080f!important;border-right:none!important;border-radius:8px 0 0 8px!important;box-shadow:-2px 0 8px rgba(0,0,0,.45)!important;cursor:pointer!important;pointer-events:auto!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px;padding:4px 0;user-select:none;touch-action:manipulation;transition:filter .15s,width .15s}',
'#lhlv-forum-root .sfn-edge-bar:hover{filter:brightness(1.2);width:22px!important}',
'#lhlv-forum-root .sfn-edge-bar .edge-led{width:6px;height:6px;border-radius:50%;background:#7df2b0;box-shadow:0 0 5px #7df2b0}',
'#lhlv-forum-root[data-cur-realm="Bảng Ngầm"] .sfn-edge-bar .edge-led{background:#c4b5fd;box-shadow:0 0 5px #c4b5fd}',
'#lhlv-forum-root .sfn-edge-bar .edge-txt{font-family:\'Noto Serif\',Georgia,\'Times New Roman\',serif;font-size:9px;line-height:1.1;color:#fff;writing-mode:vertical-rl;letter-spacing:1px;opacity:.9}',
'#lhlv-forum-root .sfn-ball{width:56px!important;height:56px!important;filter:drop-shadow(0 0 6px rgba(255,59,47,.45)) drop-shadow(0 5px 10px rgba(0,0,0,.65))}',
'#lhlv-forum-root .sfn-ball:hover{transform:scale(1.1)!important;filter:drop-shadow(0 0 12px rgba(255,90,60,.85)) drop-shadow(0 5px 10px rgba(0,0,0,.65))}',
'#lhlv-forum-root .sfn-ball .lhf-rune{transform-box:fill-box;transform-origin:center;animation:lhf-spin 16s linear infinite}',
'#lhlv-forum-root .sfn-ball .lhf-pulse{animation:lhf-pulse 2.6s ease-in-out infinite}',
'@keyframes lhf-spin{to{transform:rotate(360deg)}}',
'@keyframes lhf-pulse{0%,100%{opacity:.3}50%{opacity:.95}}',
'#lhlv-forum-root .sfn-shell{background:linear-gradient(135deg,#f3d98a 0%,#8a6424 22%,#e2bd62 48%,#6b4718 72%,#d9b25a 100%);padding:3px;border-radius:0;clip-path:polygon(16px 0,calc(100% - 16px) 0,100% 16px,100% calc(100% - 16px),calc(100% - 16px) 100%,16px 100%,0 calc(100% - 16px),0 16px)}',
'#lhlv-forum-root .sfn-inner{border-radius:0;clip-path:polygon(14px 0,calc(100% - 14px) 0,100% 14px,100% calc(100% - 14px),calc(100% - 14px) 100%,14px 100%,0 calc(100% - 14px),0 14px);background:radial-gradient(120% 60% at 50% 0%,rgba(192,57,43,.25),transparent 60%),linear-gradient(180deg,#24160f 0%,#140c09 40%,#0a0605 100%);box-shadow:inset 0 1px 0 rgba(241,212,138,.25),inset 0 -2px 0 rgba(0,0,0,.5)}',
'#lhlv-forum-root[data-cur-realm="Bảng Ngầm"] .sfn-inner{background:radial-gradient(120% 60% at 50% 0%,rgba(120,30,150,.28),transparent 60%),linear-gradient(180deg,#190d19 0%,#0d070d 45%,#060306 100%)}',
'#lhlv-forum-root .sfn-toprow{border-bottom:1px solid rgba(201,162,74,.28);background:linear-gradient(90deg,transparent,rgba(192,57,43,.14),transparent)}',
'#lhlv-forum-root .sfn-lens{width:22px;height:22px;margin:0 3px;border-radius:3px;transform:rotate(45deg);background:linear-gradient(135deg,#f1d48a,#7a5420);box-shadow:0 0 9px rgba(255,59,47,.5)}',
'#lhlv-forum-root .sfn-lens .glass{width:13px;height:13px;border-radius:2px;background:radial-gradient(circle at 40% 35%,#ffb199 0%,#ff3b2f 40%,#7d0f0a 100%);box-shadow:inset 0 0 4px rgba(0,0,0,.6)}',
'#lhlv-forum-root .sfn-brand{font-family:\'Noto Serif\',Georgia,\'Times New Roman\',serif;font-size:13.5px;font-weight:700;color:#f1d48a;letter-spacing:1.2px;text-shadow:0 0 8px rgba(255,90,60,.35)}',
'#lhlv-forum-root .sfn-brand em{color:#b8875a;font-size:8px;letter-spacing:2px;font-weight:400;margin-top:1px}',
'#lhlv-forum-root .sfn-debug-btn{color:#e9d6a8;background:rgba(0,0,0,.4);border-color:rgba(201,162,74,.4);border-radius:2px}',
'#lhlv-forum-root .sfn-debug-btn:hover{border-color:#f1d48a;color:#fff}',
'#lhlv-forum-root .sfn-bell-btn{color:#f1d48a;background:rgba(0,0,0,.35);box-shadow:0 0 0 1px rgba(201,162,74,.35)}',
'#lhlv-forum-root .sfn-bell-dot{background:#ff3b2f;border-color:#1a0f0c}',
'#lhlv-forum-root .sfn-status{color:#f1c86a;background:linear-gradient(180deg,#120a07,#1d110b);border:1px solid rgba(201,162,74,.45);border-radius:2px;text-shadow:0 0 4px rgba(241,200,106,.5);font-family:ui-monospace,Consolas,monospace}',
'#lhlv-forum-root .sfn-status .realm-tag{background:rgba(241,200,106,.18)}',
'#lhlv-forum-root .sfn-led{background:radial-gradient(circle at 35% 30%,#fff3d0,#f1c86a 60%,#6b4718);box-shadow:0 0 8px rgba(241,200,106,.9);border-color:#1a0f0c}',
'#lhlv-forum-root[data-cur-realm="Bảng Ngầm"] .sfn-status{color:#ff8f80;background:linear-gradient(180deg,#14070a,#220c12);border-color:rgba(255,59,47,.45);text-shadow:0 0 4px rgba(255,90,80,.6)}',
'#lhlv-forum-root[data-cur-realm="Bảng Ngầm"] .sfn-status .realm-tag{background:rgba(255,59,47,.2);color:#ffc4bb}',
'#lhlv-forum-root[data-cur-realm="Bảng Ngầm"] .sfn-led{background:radial-gradient(circle at 35% 30%,#ffe1dc,#ff3b2f 60%,#5c0a0a);box-shadow:0 0 8px rgba(255,59,47,.95)}',
'#lhlv-forum-root .sfn-screen{border:1px solid rgba(201,162,74,.55);border-radius:2px}',
'#lhlv-forum-root .sfn-screen[data-realm="Bảng Ngầm"]{--c-page:#120d12;--c-surface:#1a131b;--c-border:#30233a;--c-text:#e2d6e6;--c-text-muted:#9c88a6;--c-text-faint:#64546d;--c-accent:#b8374a;--c-mine:#a78bfa;--c-warm:#e0663a;--c-chip:#241a2b;--c-quote:#1d1523}',
'#lhlv-forum-root .sfn-nga-postnav,#lhlv-forum-root .sfn-pm-head{border-bottom:1px solid rgba(201,162,74,.45);color:#f1d48a}',
'#lhlv-forum-root .sfn-nga-postnav .pn-title{font-family:\'Noto Serif\',Georgia,\'Times New Roman\',serif;color:#f1d48a}',
'#lhlv-forum-root .sfn-dock{background:linear-gradient(180deg,var(--c-surface),var(--c-chip));border-top:1px solid rgba(201,162,74,.5)}',
'#lhlv-forum-root .sfn-chip,#lhlv-forum-root .sfn-btn{border-radius:3px}',
'#lhlv-forum-root .sfn-edge-bar{background:linear-gradient(180deg,#2b1610 0%,#120806 100%)!important;border:1px solid #c9a24a!important;border-right:none!important;border-radius:6px 0 0 6px!important}',
'#lhlv-forum-root .sfn-edge-bar .edge-led{background:#ff3b2f;box-shadow:0 0 6px #ff3b2f}',
'#lhlv-forum-root .sfn-edge-bar .edge-txt{color:#f1d48a}',
'@media (max-width:420px){#lhlv-forum-root .sfn-status .sig{display:none}}'
  ].join('\n');

  var BALL_SVG = '<svg class="sfn-ball" id="sfn-drag-ball" viewBox="0 0 56 56" data-sfn-act="toggle">' +
    '<title>Luận Đàn Lạc Viên</title>' +
    '<defs>' +
      '<linearGradient id="lhf-rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc8c"/><stop offset=".45" stop-color="#a8782e"/><stop offset=".7" stop-color="#e9c46a"/><stop offset="1" stop-color="#5a3c14"/></linearGradient>' +
      '<radialGradient id="lhf-core" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#3d1613"/><stop offset=".6" stop-color="#170b09"/><stop offset="1" stop-color="#060303"/></radialGradient>' +
      '<radialGradient id="lhf-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff3b2f" stop-opacity=".85"/><stop offset="1" stop-color="#ff3b2f" stop-opacity="0"/></radialGradient>' +
    '</defs>' +
    '<polygon points="28,1.5 51,14.75 51,41.25 28,54.5 5,41.25 5,14.75" fill="url(#lhf-rim)"/>' +
    '<polygon points="28,5 48,16.5 48,39.5 28,51 8,39.5 8,16.5" fill="url(#lhf-core)"/>' +
    '<polygon class="lhf-rune" points="28,8.5 45,18.3 45,37.7 28,47.5 11,37.7 11,18.3" fill="none" stroke="#c9a24a" stroke-opacity=".5" stroke-width=".9" stroke-dasharray="2.2 3.2"/>' +
    '<circle class="lhf-pulse" cx="28" cy="29" r="15" fill="url(#lhf-glow)"/>' +
    '<path d="M18.5 20h19a2.5 2.5 0 0 1 2.5 2.5v9.5a2.5 2.5 0 0 1-2.5 2.5H29l-5.2 4.3V34.5h-5.3A2.5 2.5 0 0 1 16 32V22.5A2.5 2.5 0 0 1 18.5 20z" fill="#140807" stroke="#f1d48a" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<circle cx="22.4" cy="27.3" r="1.7" fill="#ff5a3c"/><circle cx="28" cy="27.3" r="1.7" fill="#f1d48a"/><circle cx="33.6" cy="27.3" r="1.7" fill="#ff5a3c"/>' +
    '<path d="M28 5.8l2.1 3.3-2.1 3.3-2.1-3.3z" fill="#ff3b2f"/><path d="M28 43.6l1.6 2.5-1.6 2.5-1.6-2.5z" fill="#c9a24a"/>' +
  '</svg>';

  var EDGE_BAR_HTML = '<div class="sfn-edge-bar" id="sfn-edge-bar" data-sfn-act="toggle" title="Mở Luận Đàn Lạc Viên">' +
    '<span class="edge-led"></span>' +
    '<span class="edge-txt">Luận Đàn</span>' +
  '</div>';

  var SHELL_HTML =
    '<div id="lhlv-forum-root" data-cur-realm="Bảng Nổi">' +
      '<style>' + CSS + '</style>' +
      BALL_SVG +
      EDGE_BAR_HTML +
      '<section class="sfn-phone" data-open="0">' +
        '<div class="sfn-shell"><div class="sfn-inner">' +
          '<div class="sfn-toprow" title="Giữ chỗ trống ở thanh trên để kéo">' +
            '<span class="sfn-lens" data-sfn-act="minimize" title="Bấm để thu gọn luận đàn" style="cursor:pointer"><span class="glass"></span></span>' +
            '<span class="sfn-brand">Luận Đàn Lạc Viên<em>KÊNH KHẾ ƯỚC GIẢ</em></span>' +
            '<div class="sfn-top-acts">' +
              '<span class="sfn-debug-btn" data-sfn-act="open-debug" title="Mở cửa sổ gỡ lỗi biến và Token">Gỡ lỗi</span>' +
              '<span class="sfn-bell-btn" data-sfn-act="toggle-bell" title="Thông báo và tin nhắn ngắn">' +
                '<svg viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>' +
                '<span class="sfn-bell-dot" id="sfn-bell-dot" style="display:none"></span>' +
              '</span>' +
              '<span class="sfn-status" data-sfn-act="toggle-realm" title="Bấm để chuyển Bảng Nổi/Bảng Ngầm"><span id="sfn-clock">--:--</span>&nbsp;<span class="sig">▂▄▆█</span>&nbsp;<span class="realm-tag" id="sfn-realm-tag">Nổi</span></span>' +
              '<span class="sfn-led" data-sfn-act="toggle-realm" title="Bấm để chuyển Bảng Nổi/Bảng Ngầm"></span>' +
            '</div>' +
            '<div class="sfn-bell-dropdown" id="sfn-bell-dropdown">' +
              '<div class="sfn-bitem" data-sfn-act="menu-remind">Nhắc nhở</div>' +
              '<div class="sfn-bitem" data-sfn-act="menu-pm">Tin nhắn ngắn <span id="sfn-menu-unread" style="font-size:10px;color:#e53e3e;font-weight:bold"></span></div>' +
            '</div>' +
          '</div>' +
          '<div class="sfn-screen" id="sfn-screen" data-realm="Bảng Nổi">' +
            '<div class="sfn-busy" id="sfn-busy" hidden>' +
              '<span class="lb" id="sfn-busy-lb">Đang kết nối</span>' +
              '<span class="el" id="sfn-busy-el" style="margin-left:auto">0s</span>' +
              '<span class="cancel" data-sfn-act="cancel-op" title="Bỏ yêu cầu lần này, nội dung hiện có giữ nguyên">Hủy</span>' +
            '</div>' +
            '<div class="sfn-view" id="sfn-view"></div>' +
            '<div class="sfn-dock">' +
              '<button data-sfn-act="home" title="Chuyên mục (đang ở trang chuyên mục thì về đầu trang)">⌂<span>Chuyên mục</span></button>' +
              '<button data-sfn-act="compose">✎<span>Đăng bài</span></button>' +
              '<button data-sfn-act="inbox-page">✉<span id="sfn-dock-pm-txt">Hộp thư</span></button>' +
              '<button data-sfn-act="searchpage">◉<span>Tìm kiếm</span></button>' +
              '<button data-sfn-act="settings">⚙<span>Thiết lập</span></button>' +
            '</div>' +
            '<div class="sfn-toast" id="sfn-toast" data-show="0"></div>' +
            '<div class="sfn-debug-modal sfn-sys" id="sfn-debug-modal">' +
              '<div class="sfn-nga-bar">' +
                '<div class="bar-title">Gỡ lỗi<small>Biến · Prompt · Phản hồi · Mức dùng</small></div>' +
                '<span class="bar-btn" data-sfn-act="debug-refresh" title="Đọc lại biến và trạng thái">' + icon('refresh') + 'Làm mới</span>' +
                '<span class="bar-btn" data-sfn-act="close-debug" title="Đóng (Esc)">' + icon('x') + '</span>' +
              '</div>' +
              '<div class="sfn-tabs">' +
                '<span class="sfn-tab sfn-dtab on" data-sfn-act="debug-tab" data-v="vars">Biến hiện tại</span>' +
                '<span class="sfn-tab sfn-dtab" data-sfn-act="debug-tab" data-v="prompt">Prompt đã gửi</span>' +
                '<span class="sfn-tab sfn-dtab" data-sfn-act="debug-tab" data-v="response">Nguyên văn AI trả về</span>' +
                '<span class="sfn-tab sfn-dtab" data-sfn-act="debug-tab" data-v="tokens">Mức dùng và trạng thái</span>' +
              '</div>' +
              '<div class="sfn-debug-content" id="sfn-debug-content"></div>' +
            '</div>' +
          '</div>' +
        '</div></div>' +
      '</section>' +
    '</div>';

  /* ================= 15. Kết xuất giao diện ================= */
  var root = null, clockTimer = null, elapsedTimer = null;
  var V = {
    view: 'home', realm: cfg.ui.realm || 'Bảng Nổi', board: cfg.ui.board || null,
    threadId: null, pmConvId: null, q: '', hits: null, searchDone: false,
    settingsTab: cfg.ui.settingsTab || 'api', replySubOf: null, fromView: 'home', editRaw: '',
    debugTab: 'vars', debugOpen: false, debugFold: Object.create(null),
    // Trạng thái thuần giao diện: lọc/sắp xếp danh sách, mở rộng chuyên mục, chỉ xem chủ thớt/đảo ngược trong bài, đóng mở ô trả lời, vị trí danh sách khi quay lại
    listFilter: 'all', listSort: 'default', boardsOpen: false, onlyOP: false, reverse: false, replyOpen: false, listScroll: null
  };
  function UI_$(sel) { return root ? root.querySelector(sel) : null; }

  // UI-only memory: never write drafts, focus or scroll into forum/game/config storage.
  var viewDrafts = Object.create(null), renderedView = null, viewNeedsReset = false;
  var draftFields = {
    compose: ['sfn-post-board', 'sfn-post-custom', 'sfn-post-author', 'sfn-post-tag', 'sfn-post-title', 'sfn-post-content'],
    thread: ['sfn-reply-author', 'sfn-reply-tag', 'sfn-reply-target', 'sfn-reply-content'],
    pmchat: ['sfn-chat-input'],
    search: ['sfn-search-q'],
    inbox: ['sfn-newpm-name']
  };
  // Dấu đã đọc cũng chỉ giữ trong bộ nhớ, tách theo từng cuộc trò chuyện
  var uiMarks = Object.create(null);
  function chatMarks() {
    var cid = getCurrentChatId(), key = cid == null ? '' : String(cid);
    return uiMarks[key] || (uiMarks[key] = { seen: Object.create(null) });
  }
  function scrollView(top, smooth) {
    var box = UI_$('#sfn-view');
    if (!box) return;
    var y = top === 'bottom' ? box.scrollHeight : top;
    if (typeof y !== 'number' || isNaN(y)) return;
    if (smooth && typeof box.scrollTo === 'function') { try { box.scrollTo({ top: y, behavior: 'smooth' }); return; } catch (e) {} }
    box.scrollTop = y;
  }
  function focusField(id) {
    var el = UI_$('#' + id);
    if (!el || el.disabled) return;
    try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
  }
  // Sau khi vẽ lại, cuộn nhãn chuyên mục hiện tại về vùng nhìn thấy, thanh chuyên mục ngang không bị nhảy về bên trái mỗi lần
  function afterRender() {
    var strip = UI_$('#sfn-board-strip');
    var chip = strip && strip.querySelector ? strip.querySelector('.sfn-chip.on') : null;
    if (chip && strip.scrollWidth > strip.clientWidth) strip.scrollLeft = Math.max(0, chip.offsetLeft - (strip.clientWidth - chip.offsetWidth) / 2);
  }
  function viewContext(view, id) {
    var chatId = getCurrentChatId();
    var itemId = id != null ? id : view === 'thread' ? V.threadId : view === 'pmchat' ? V.pmConvId : '';
    var key = chatId == null ? null : JSON.stringify([String(chatId), view, String(itemId == null ? '' : itemId)]);
    return { key: key, view: view, subOf: V.replySubOf, route: JSON.stringify([key, V.realm, view === 'home' ? V.board : view === 'settings' ? V.settingsTab : '']) };
  }
  function captureViewState() {
    if (!renderedView) return;
    var box = UI_$('#sfn-view');
    if (!box) return;
    var ctx = renderedView;
    if (ctx.key && draftFields[ctx.view]) {
      var draft = viewDrafts[ctx.key] || Object.create(null);
      draftFields[ctx.view].forEach(function (id) {
        var el = UI_$('#' + id);
        if (el && !el.disabled) draft[id] = el.value;
      });
      viewDrafts[ctx.key] = draft;
    }
    ctx.scrollTop = box.scrollTop; ctx.scrollLeft = box.scrollLeft;
    var active = HOST.doc.activeElement;
    ctx.focus = null;
    if (active && active.id && box.contains(active)) {
      ctx.focus = { id: active.id, start: active.selectionStart, end: active.selectionEnd,
        direction: active.selectionDirection, top: active.scrollTop, left: active.scrollLeft };
    }
  }
  function restoreViewState(ctx, previous) {
    var draft = ctx.key && viewDrafts[ctx.key];
    if (draft) (draftFields[ctx.view] || []).forEach(function (id) {
      var el = UI_$('#' + id);
      if (!el || el.disabled || !Object.prototype.hasOwnProperty.call(draft, id)) return;
      if (id === 'sfn-reply-target' && previous && previous.key === ctx.key && previous.subOf !== ctx.subOf) return;
      // Ignore board/target values whose options disappeared after a data refresh.
      if (el.tagName === 'SELECT' && !Array.prototype.some.call(el.options, function (opt) { return opt.value === draft[id]; })) return;
      el.value = draft[id];
    });
    if (ctx.view === 'compose') {
      var board = UI_$('#sfn-post-board'), custom = UI_$('#sfn-post-custom');
      if (custom && board) custom.style.display = board.value === '__custom__' ? 'block' : 'none';
    }
    var box = UI_$('#sfn-view');
    var keepPosition = !viewNeedsReset && previous && previous.route === ctx.route;
    if (keepPosition && previous.focus) {
      var saved = previous.focus, el = UI_$('#' + saved.id);
      if (el && !el.disabled && box.contains(el)) {
        try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
        if (typeof saved.start === 'number' && typeof el.setSelectionRange === 'function') {
          try { el.setSelectionRange(saved.start, saved.end, saved.direction || 'none'); } catch (e) {}
        }
        el.scrollTop = saved.top; el.scrollLeft = saved.left;
      }
    }
    box.scrollTop = keepPosition ? previous.scrollTop : 0;
    box.scrollLeft = keepPosition ? previous.scrollLeft : 0;
    viewNeedsReset = false;
  }
  function clearViewDraft(view, id, expectedFields) {
    captureViewState();
    var ctx = viewContext(view, id);
    var draft = ctx.key && viewDrafts[ctx.key];
    if (draft && expectedFields && Object.keys(expectedFields).some(function (field) {
      return String(draft[field] == null ? '' : draft[field]).trim() !== String(expectedFields[field] == null ? '' : expectedFields[field]).trim();
    })) return;
    if (ctx.key) delete viewDrafts[ctx.key];
    if (!renderedView || renderedView.key !== ctx.key || !ctx.key) return;
    var fields = view === 'compose' ? ['sfn-post-title', 'sfn-post-content', 'sfn-post-custom'] :
      view === 'thread' ? ['sfn-reply-content'] : view === 'pmchat' ? ['sfn-chat-input'] : ['sfn-search-q'];
    fields.forEach(function (field) { var el = UI_$('#' + field); if (el) el.value = ''; });
  }
  function resetViewState() {
    // Capture using the OLD rendered key even if the host has already changed chat.
    captureViewState();
    renderedView = null; viewNeedsReset = false;
  }

  function findPost(id) {
    var found = null;
    REALMS.forEach(function (rn) {
      ((state.realms || {})[rn] || []).forEach(function (b) {
        (b.posts || []).forEach(function (p) { if (p.id === String(id) && !found) found = { realm: rn, board: b.name, post: p }; });
      });
    });
    return found;
  }
  function boardList(realm) { return ((state.realms || {})[realm] || []); }

  function html() {
    if (V.view === 'thread') return threadView();
    if (V.view === 'compose') return composeView();
    if (V.view === 'search') return searchView();
    if (V.view === 'inbox') return inboxListView();
    if (V.view === 'pmchat') return pmChatView();
    if (V.view === 'rawedit') return raweditView();
    if (V.view === 'settings') return settingsView();
    return homeView();
  }

  var ANON_NAME = 'Nick ẩn danh';
  var BACK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>';

  function raweditView() {
    var h = '<div style="padding:8px 12px"><span class="sfn-btn sm plain" data-sfn-act="raw-cancel">« Hủy</span></div>';
    h += '<div class="sfn-formbox" style="margin-top:0"><div class="ft">✎ Sửa tay nguyên văn phản hồi</div>' +
      '<textarea class="sfn-i" id="sfn-raw-text" rows="16" style="font-size:11px;line-height:1.6;font-family:Consolas,monospace">' + esc(V.editRaw || '') + '</textarea>' +
      '<div class="sfn-frow" style="margin-top:8px"><span class="sfn-btn" data-sfn-act="raw-apply">Phân tích lại và gộp vào</span><span class="sfn-hint">Ctrl+Enter để phân tích lại</span></div></div>';
    return h;
  }

  function hlText(text, q) {
    var kws = String(q || '').trim().split(/\s+/).filter(Boolean).map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
    if (!kws.length) return esc(text);
    return String(text == null ? '' : text).split(new RegExp('(' + kws.join('|') + ')', 'ig')).map(function (seg, i) {
      return i % 2 ? '<mark class="sfn-hl">' + esc(seg) + '</mark>' : esc(seg);
    }).join('');
  }
  function threadRow(r, titleHtml, rightText) {
    var bHtml = '';
    if (r.post.starred) bHtml += '<span class="badge" style="background:#B88B4A">★Theo dõi</span>';
    if (r.post.mine) bHtml += '<span class="badge" style="background:#4A90D9">Tôi</span>';
    else if (ownsReplies(r.post)) bHtml += '<span class="badge" style="background:#4A90D9">Đã trả lời</span>';
    return '<div class="sfn-nga-thread' + (chatMarks().seen[r.post.id] ? ' seen' : '') + '" data-sfn-act="open" data-id="' + esc(r.post.id) + '">' +
      '<div class="t-title' + (r.post.mine ? ' mine' : '') + '">' + bHtml + titleHtml + '</div>' +
      '<div class="t-meta"><span class="u">' + esc(r.post.author) + '</span><span>' + rightText + '</span></div></div>';
  }

  function errorBoxHtml() {
    return ERR ? '<div class="sfn-errbox">⚠ ' + esc(ERR.msg) + ' <span class="sfn-btn sm plain" data-sfn-act="retry">Thử lại</span> <span class="sfn-btn sm plain" data-sfn-act="dismisserr">Bỏ qua</span>' + (ERR.raw ? ' <span class="sfn-btn sm plain" data-sfn-act="rawedit">Sửa</span>' : '') + '</div>' : '';
  }

  function homeView() {
    var rawBds = cfg.boards[V.realm] || [];
    var bNames = [];
    rawBds.forEach(function (b) {
      var n = typeof b === 'string' ? b : (b && b.name ? b.name : '');
      if (n && bNames.indexOf(n) < 0) bNames.push(n);
    });
    boardList(V.realm).forEach(function (b) {
      if (b && b.name && bNames.indexOf(b.name) < 0) bNames.push(b.name);
    });

    var bInfo = bNames.map(function (bn) {
      var cnt = 0;
      var bObj = boardList(V.realm).find(function (x) { return x.name === bn; });
      if (bObj) cnt = (bObj.posts || []).length;
      return { name: bn, count: cnt };
    });

    bInfo.sort(function (a, b) {
      if (a.count !== b.count) return b.count - a.count;
      return bNames.indexOf(a.name) - bNames.indexOf(b.name);
    });

    var h = '<div class="sfn-boards' + (V.boardsOpen ? ' open' : '') + '">' +
      '<span class="sfn-realm-seg" title="Chuyển Bảng Nổi/Bảng Ngầm">' + REALMS.map(function (rn) {
        return '<span class="' + (V.realm === rn ? 'on' : '') + '" data-sfn-act="set-realm" data-v="' + rn + '">' + rn + '</span>';
      }).join('') + '</span>' +
      '<div class="sfn-tabs-scroll" id="sfn-board-strip"><span class="sfn-chip' + (V.board ? '' : ' on') + '" data-sfn-act="board" data-v="">Tất cả chuyên mục</span>';
    bInfo.forEach(function (item) {
      h += '<span class="sfn-chip' + (V.board === item.name ? ' on' : '') + '" data-sfn-act="board" data-v="' + esc(item.name) + '">' + esc(item.name) + (item.count ? '<span class="n">(' + item.count + ')</span>' : '') + '</span>';
    });
    h += '</div><span class="more" data-sfn-act="toggle-boards" title="' + (V.boardsOpen ? 'Thu gọn danh sách chuyên mục' : 'Mở rộng tất cả chuyên mục') + '">' + (V.boardsOpen ? '▴' : '▾') + '</span></div>';

    var usageTip = '';
    var displayedUsage = normalizeUsage(state.lastUsage);
    if (displayedUsage && displayedUsage.prompt) {
      usageTip = '<span class="sfn-token-tag">' + (displayedUsage.est ? 'Ước tính: ' : 'Tiêu hao: ') + esc(fmtN(displayedUsage.prompt)) + ' In / ' + esc(fmtN(displayedUsage.completion)) + ' Out (' + esc(displayedUsage.sec) + 's)</span>';
    }

    var curHist = getChatHistory();
    var undoBtn = curHist.length
      ? '<span class="sfn-btn sm plain" data-sfn-act="undo" title="Hoàn tác lần làm mới hoặc đăng bài trước, khôi phục nội dung diễn đàn cũ" style="margin-left:4px">↶ Hoàn tác (' + curHist.length + ')</span>'
      : '';

    h += '<div class="sfn-tools">' +
      '<span class="sfn-btn sm" data-sfn-act="refresh">↻ Làm mới toàn mạng</span>' +
      undoBtn +
      usageTip + '<span class="sp"></span><span>' +
      (state.updated ? 'Cập nhật lúc ' + new Date(state.updated).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) : 'Chưa kết nối') +
      '</span></div>';

    var rows = [];
    boardList(V.realm).forEach(function (b) {
      if (V.board && b.name !== V.board) return;
      (b.posts || []).forEach(function (p) { rows.push({ board: b.name, post: p }); });
    });
    var total = rows.length, filter = V.listFilter || 'all';
    if (filter === 'star') rows = rows.filter(function (r) { return r.post.starred; });
    else if (filter === 'mine') rows = rows.filter(function (r) { return r.post.mine || ownsReplies(r.post); });
    if (V.listSort === 'hot') {
      rows = rows.map(function (r, i) { return { r: r, i: i }; }).sort(function (a, b) {
        return ((b.r.post.replies || []).length - (a.r.post.replies || []).length) || (a.i - b.i);
      }).map(function (x) { return x.r; });
    }

    h += '<div class="sfn-filterbar">' + [['all', 'Tất cả'], ['star', 'Theo dõi'], ['mine', 'Của tôi']].map(function (f) {
        return '<span class="sfn-fchip' + (filter === f[0] ? ' on' : '') + '" data-sfn-act="list-filter" data-v="' + f[0] + '">' + f[1] + '</span>';
      }).join('') +
      '<span class="sfn-fchip' + (V.listSort === 'hot' ? ' on' : '') + '" data-sfn-act="list-sort" title="Sắp xếp theo số trả lời từ nhiều đến ít">Xếp theo độ hot</span>' +
      '<span class="sp"></span><span>' + (rows.length === total ? total : rows.length + ' / ' + total) + ' chủ đề</span></div>';

    h += errorBoxHtml();

    if (!total) {
      h += '<div class="sfn-empty">Chuyên mục trống trơn<br>Bấm 「Làm mới toàn mạng」 ở góc trên bên trái để lấy bài hot mới nhất</div>';
      return h;
    }
    if (!rows.length) {
      h += '<div class="sfn-empty">Không có chủ đề nào khớp điều kiện lọc<br>' + (filter === 'star' ? 'Bấm 「Theo dõi」 trong bài viết thì bài sẽ xuất hiện ở đây' : 'Bài bạn từng đăng hoặc trả lời sẽ xuất hiện ở đây') + '</div>';
      return h;
    }

    rows.forEach(function (r) {
      h += threadRow(r, esc(r.post.title), esc(r.board) + ' · ' + (r.post.replies || []).length + ' trả lời');
    });
    return h;
  }

  function floorHtml(author, tag, content, floorText, subs, replyIdx, mine) {
    var seed = userSeed(author);
    var isV = /(chính thức|quản trị|kiểm duyệt|Thông Cáo|Chức Công Giả|Trọng Tài|Thương Hội|Chức Nghiệp Quán|chứng nhận|Chi Nhánh)/i.test((tag || '') + ' ' + (author || ''));
    var vBadgeHtml = isV ? '<span class="sfn-v-badge" title="Danh hiệu được chứng nhận"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#C9A24A"/><path d="M8.5 12l2.5 2.5 5-5" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg></span>' : '';
    var subInfo = tag ? esc(tag).replace(/[-—_]/g, ' · ') : 'Khế Ước Giả';

    var myNick = getAutoUserName(V.realm);
    // Bảng Ngầm nhất loạt ẩn danh, nick trùng tên không phân biệt được, chỉ nhận dấu người chơi trong save
    var isMe = !!mine || (author !== ANON_NAME && (author === myNick || author === cfg.persona.name));
    var whoHtml = isMe ? ('<span style="color:var(--c-mine)">' + esc(author) + ' <b style="font-size:9.5px;background:var(--c-mine);color:#fff;padding:1px 4px;border-radius:3px">Tôi</b></span>') : esc(author);

    var h = '<div class="sfn-floor"><div class="sfn-fl-head">' +
      '<span class="sfn-fl-av">' + avatarSVG(seed) + '</span>' +
      '<div class="sfn-fl-who">' +
        '<div class="sfn-fl-name">' + whoHtml + vBadgeHtml + '</div>' +
        '<div class="sfn-fl-sub">' + subInfo + '</div>' +
      '</div>' +
      '<span class="sfn-fl-num">' + esc(floorText) + '</span></div>' +
      '<div class="sfn-fl-body">' + esc(content) + '</div>';

    if (subs && subs.length) {
      h += '<div class="sfn-fl-subbox">';
      subs.forEach(function (s) { h += '<div class="sfn-fl-subline"><span class="au">' + esc(s.author) + '：</span>' + esc(s.content) + '</div>'; });
      h += '</div>';
    }

    h += '<div class="sfn-fl-acts">' +
      '<span class="sfn-fl-act">▲ Thích</span><span class="sfn-fl-act">▼ Chê</span>' +
      (!isMe && author !== ANON_NAME ? '<span class="sfn-fl-act pm-btn" data-sfn-act="start-pm" data-user="' + esc(author) + '" data-tag="' + esc(tag) + '">✉ Nhắn riêng</span>' : '') +
      (replyIdx != null ? '<span class="sfn-fl-act right" data-sfn-act="floorreply" data-v="' + replyIdx + '">Trả lời tầng này</span>' : '') +
      '</div></div>';
    return h;
  }

  function threadView() {
    var rec = findPost(V.threadId);
    if (!rec) return '<div class="sfn-nga-postnav"><span class="pn-back" data-sfn-act="back" title="Quay lại">' + BACK_SVG + '</span><div class="pn-title">Chủ đề</div></div><div class="sfn-empty">Bài viết không tồn tại hoặc đã bị làm mới</div>';
    var p = rec.post, replies = p.replies || [];

    var h = '<div class="sfn-nga-postnav">' +
      '<span class="pn-back" data-sfn-act="back" title="Quay lại">' + BACK_SVG + '</span>' +
      '<div class="pn-title">Chủ đề · <span data-sfn-act="board-jump" data-realm="' + esc(rec.realm) + '" data-v="' + esc(rec.board) + '" title="Vào chuyên mục này">' + esc(rec.board) + '</span></div>' +
      '<span class="pn-follow' + (p.starred ? ' on' : '') + '" data-sfn-act="toggle-star" data-id="' + esc(p.id) + '">' + (p.starred ? 'Đã theo dõi' : 'Theo dõi') + '</span>' +
      '<span class="pn-del" data-sfn-act="delete-post" data-id="' + esc(p.id) + '" title="Xóa bài này (cần bấm thêm lần nữa để xác nhận)">🗑</span>' +
      '</div>';

    h += '<div class="sfn-nga-pt-title">' +
      '<div class="t-main">' + (p.mine ? '<span class="badge" style="background:#4A90D9;font-size:10px;margin-right:6px">Tôi</span>' : '') + esc(p.title) + '</div>' +
      '<div class="t-meta"><span>Chuyên mục: ' + esc(rec.board) + '</span><span>Mã #' + esc(p.id) + '</span></div>' +
      '<div class="pt-opts">' +
        '<span class="sfn-fchip' + (V.onlyOP ? ' on' : '') + '" data-sfn-act="thread-opt" data-v="onlyOP">Chỉ xem chủ thớt</span>' +
        '<span class="sfn-fchip' + (V.reverse ? ' on' : '') + '" data-sfn-act="thread-opt" data-v="reverse">Đảo ngược</span>' +
      '</div></div>';

    h += floorHtml(p.author, p.tag, p.content || '(không có nội dung)', 'Chủ thớt', null, null, p.mine);
    var list = replies.map(function (rp, i) { return { rp: rp, i: i }; });
    if (V.onlyOP) list = list.filter(function (x) { return x.rp.author === p.author; });
    if (V.reverse) list.reverse();
    list.forEach(function (x) {
      h += floorHtml(x.rp.author, x.rp.tag || '', x.rp.content, '#' + (x.i + 2), x.rp.subs || [], x.i, x.rp.mine);
    });
    if (replies.length && !list.length) h += '<div class="sfn-empty" style="padding:18px 0">Chủ thớt chưa trả lời trong bài này</div>';

    var userNick = getAutoUserName(V.realm);
    var userTag = getAutoUserTag(V.realm);
    var draftKey = viewContext('thread').key, draft = draftKey ? viewDrafts[draftKey] : null;
    var draftText = draft ? String(draft['sfn-reply-content'] || '').trim() : '';

    // Ô trả lời: bám ở đáy, bình thường thu thành một dòng, mở ra thì vừa xem các tầng vừa viết được
    h += '<div class="sfn-replydock' + (V.replyOpen ? ' open' : '') + '" id="sfn-replydock">' +
      '<div class="rd-bar">' +
        '<span class="qb-input" data-sfn-act="reply-open">' + (draftText ? '<b>Nháp</b>' + esc(draftText.slice(0, 20)) : '✎ Tham gia thảo luận……') + '</span>' +
        '<span class="qb-btn" data-sfn-act="scroll-top" title="Về đầu trang">↑</span>' +
        '<span class="qb-btn" data-sfn-act="scroll-bottom" title="Nhảy tới tầng cuối">↓</span>' +
      '</div>' +
      '<div class="rd-form"><div class="ft">Tham gia thảo luận<span class="sp"></span><span class="qb-btn" data-sfn-act="reply-close" title="Thu gọn ô trả lời (giữ nháp)">▾</span></div>' +
      '<div class="sfn-frow">' +
        '<input class="sfn-i" id="sfn-reply-author" maxlength="16" placeholder="Nick/ID trả lời" value="' + esc(V.realm === 'Bảng Ngầm' ? '' : userNick) + '"' + (V.realm === 'Bảng Ngầm' ? ' disabled' : '') + '>' +
        '<input class="sfn-i" id="sfn-reply-tag" maxlength="24" placeholder="Danh hiệu chứng nhận" value="' + esc(userTag) + '"' + (V.realm === 'Bảng Ngầm' ? ' disabled' : '') + '>' +
      '</div>' +
      '<div class="sfn-frow"><select class="sfn-i" id="sfn-reply-target"><option value="">— Trả lời bài chính (tầng mới) —</option>';
    replies.forEach(function (rp, i) {
      h += '<option value="' + i + '"' + (V.replySubOf === i ? ' selected' : '') + '>Trả lời phụ: ' + esc(rp.author) + ' (#' + (i + 2) + ')</option>';
    });
    h += '</select></div>' +
      '<textarea class="sfn-i" id="sfn-reply-content" rows="3" placeholder="Nêu ý kiến của bạn……"></textarea>' +
      '<div class="sfn-frow" style="margin:8px 0 0"><span class="sfn-btn" data-sfn-act="reply-submit">Gửi trả lời</span><span class="sfn-hint">Ctrl+Enter để gửi · nháp tự động giữ lại</span></div>' +
      '</div></div>';
    return h;
  }

  function composeView() {
    var userNick = getAutoUserName(V.realm);
    var userTag = getAutoUserTag(V.realm);

    var h = '<div style="padding:8px 12px"><span class="sfn-btn sm plain" data-sfn-act="back">« Về danh sách</span></div>';
    h += '<div class="sfn-formbox" style="margin-top:0"><div class="ft">✎ Đăng bài mới ở ' + REALM_ALIAS[V.realm] + '</div>';
    h += '<div class="sfn-frow"><select class="sfn-i" id="sfn-post-realm">';
    REALMS.forEach(function (rn) { h += '<option value="' + rn + '"' + (V.realm === rn ? ' selected' : '') + '>' + REALM_ALIAS[rn] + '</option>'; });
    h += '</select></div>';
    h += '<div class="sfn-frow"><select class="sfn-i" id="sfn-post-board">';
    (cfg.boards[V.realm] || []).forEach(function (b) {
      var bn = typeof b === 'string' ? b : (b && b.name ? b.name : '');
      if (bn) h += '<option value="' + esc(bn) + '"' + (bn === V.board ? ' selected' : '') + '>' + esc(bn) + '</option>';
    });
    h += '<option value="__custom__">Tự tạo chuyên mục mới</option></select></div>';
    h += '<div class="sfn-frow"><input class="sfn-i" id="sfn-post-custom" style="display:none" maxlength="24" placeholder="Nhập tên chuyên mục tự tạo"></div>';
    h += '<div class="sfn-frow">' +
      '<input class="sfn-i" id="sfn-post-author" maxlength="16" placeholder="ID/nick người đăng" value="' + esc(V.realm === 'Bảng Ngầm' ? '' : userNick) + '"' + (V.realm === 'Bảng Ngầm' ? ' disabled' : '') + '>' +
      '<input class="sfn-i" id="sfn-post-tag" maxlength="24" placeholder="Danh hiệu thân phận" value="' + esc(userTag) + '"' + (V.realm === 'Bảng Ngầm' ? ' disabled' : '') + '>' +
    '</div>';
    h += '<div class="sfn-frow"><input class="sfn-i" id="sfn-post-title" maxlength="80" placeholder="Nhập tiêu đề bài viết"></div>';
    h += '<textarea class="sfn-i" id="sfn-post-content" rows="5" placeholder="Nhập nội dung bài viết……"></textarea>';
    h += '<div class="sfn-frow" style="margin:8px 0 0"><span class="sfn-btn" data-sfn-act="post-submit">Xác nhận đăng</span><span class="sfn-hint">Ctrl+Enter để đăng · nháp tự động giữ lại</span></div></div>';
    return h;
  }

  function inboxListView() {
    var ib = state.inbox || {};
    var convList = Object.keys(ib).map(function (k) { return ib[k]; });
    convList.sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); });

    var h = '<div class="sfn-pm-head">' +
      '<span class="back-icon" data-sfn-act="back">' + BACK_SVG + '</span>' +
      '<div class="title">Tin nhắn ngắn</div>' +
      '<div class="icons">' +
        '<span class="icon-btn" title="Tạo tin nhắn riêng mới" data-sfn-act="new-custom-pm"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg></span>' +
      '</div></div>';

    // Tạo tin nhắn riêng mới: nhập tên ngay tại đây, không bật hộp thoại trình duyệt nữa
    h += '<div class="sfn-newpm">' +
      '<input class="sfn-i" id="sfn-newpm-name" maxlength="24" placeholder="Nhập nick Khế Ước Giả hoặc tên NPC trong Lạc Viên để nhắn riêng">' +
      '<span class="sfn-btn" data-sfn-act="new-pm-go">Bắt đầu</span></div>';

    h += '<div style="display:flex;align-items:center;justify-content:space-between;padding:6px 14px;background:var(--c-surface);border-bottom:1px solid var(--c-border);font-size:11px;color:var(--c-text-muted)">' +
      '<span>Chế độ tiết kiệm gọn nhẹ (trả lời không làm mới toàn mạng)</span>' +
      '<input type="checkbox" data-path="pmLiteMode"' + (cfg.pmLiteMode ? ' checked' : '') + ' style="cursor:pointer">' +
      '</div>';

    if (!convList.length) {
      h += '<div class="sfn-empty">Chưa có tin nhắn ngắn nào</div>';
      return h;
    }

    convList.forEach(function (conv) {
      var ms = conv.messages || [];
      var last = ms[ms.length - 1] || { text: 'Không có tin nhắn', time: '' };
      h += '<div class="sfn-pm-item' + (conv.unread ? ' unread' : '') + '" data-sfn-act="open-pm" data-id="' + esc(conv.id) + '">' +
        '<div class="sfn-pm-content">' +
          '<div class="sfn-pm-peer">' + esc(conv.peer) + (conv.unread ? '<span style="color:#ef4444;font-size:12px">●</span>' : '') + '</div>' +
          '<div class="sfn-pm-preview">' + esc(last.text) + '</div>' +
        '</div>' +
        '<div class="sfn-pm-date">' + esc(last.time || todayDateStr()) + '</div>' +
      '</div>';
    });

    h += '<div class="sfn-pm-footer"><button class="sfn-readall-btn" data-sfn-act="readall-pm">Đánh dấu đã đọc hết</button></div>';
    return h;
  }

  function pmChatView() {
    var conv = (state.inbox || {})[V.pmConvId];
    if (!conv) return '<div class="sfn-pm-head"><span class="back-icon" data-sfn-act="to-inbox-list">' + BACK_SVG + '</span><div class="title">Tin nhắn ngắn</div><div class="icons"></div></div><div class="sfn-empty">Cuộc trò chuyện không tồn tại hoặc đã bị xóa</div>';

    var h = '<div class="sfn-pm-head">' +
      '<span class="back-icon" data-sfn-act="to-inbox-list">' + BACK_SVG + '</span>' +
      '<div class="title">' + esc(conv.peer) + '</div>' +
      '<div class="icons">' +
        '<span class="icon-btn" data-sfn-act="del-conv" data-id="' + esc(conv.id) + '" title="Xóa cuộc trò chuyện này (cần bấm thêm lần nữa để xác nhận)">🗑</span>' +
      '</div></div>';

    h += '<div class="sfn-chat-flow">';
    (conv.messages || []).forEach(function (m) {
      var isMe = (m.role === 2 || m.sender === 'me');
      h += '<div class="sfn-chat-bubble ' + (isMe ? 'me' : 'peer') + '">' +
        esc(m.text) +
        '<div class="sfn-chat-time">' + esc(m.time || '') + '</div>' +
      '</div>';
    });
    h += '</div>';

    // Ô nhập bám ở đáy, lịch sử chat dài đến đâu cũng không cần cuộn xuống cuối mới trả lời được
    h += '<div class="sfn-chatdock">' +
      '<div class="sfn-frow" style="margin-bottom:0">' +
        '<input class="sfn-i" id="sfn-chat-input" placeholder="Trả lời 「' + esc(conv.peer) + '」……">' +
        '<span class="sfn-btn" data-sfn-act="send-pm-msg" data-id="' + esc(conv.id) + '">Gửi</span>' +
      '</div>' +
      '<div class="sfn-snote">Enter để gửi · Chế độ hiện tại: ' + (cfg.pmLiteMode ? '<b style="color:var(--c-accent)">Chế độ chat riêng tiết kiệm gọn nhẹ</b>' : 'Chế độ đồng bộ liên động toàn mạng') + '</div>' +
      '</div>';
    return h;
  }

  function searchView() {
    var h = '<div class="sfn-formbox"><div class="ft">◉ Tìm kiếm toàn mạng diễn đàn</div>' +
      '<div class="sfn-frow"><input class="sfn-i" id="sfn-search-q" placeholder="Từ khóa tìm kiếm……" value="' + esc(V.q) + '">' +
      '<span class="sfn-btn plain" data-sfn-act="search-local" title="Chỉ lọc các bài hiện có, không gọi model">Lọc bài có sẵn</span>' +
      '<span class="sfn-btn" data-sfn-act="search-submit" title="Gọi model tạo và tìm các bài liên quan">Tìm kiếm</span></div>' +
      '<div class="sfn-snote">Enter: lọc bài có sẵn (không tốn Token) · Ctrl+Enter: tìm toàn mạng (gọi model)</div></div>';
    if (!V.searchDone) return h;
    if (!V.hits || !V.hits.length) { h += '<div class="sfn-empty">Không tìm thấy chủ đề liên quan</div>'; return h; }
    h += '<div class="sfn-tools"><span>Tìm thấy ' + V.hits.length + ' kết quả khớp</span></div>';
    V.hits.forEach(function (r) {
      h += threadRow(r, '[' + esc(r.realm) + '·' + esc(r.board) + '] ' + hlText(r.post.title, V.q), '#' + esc(r.post.id));
    });
    return h;
  }

  function settingsView() {
    var tab = V.settingsTab, h = '<div class="sfn-stickyhead"><div class="sfn-nga-bar"><div class="bar-title">Thiết lập<small>v' + VERSION + '</small></div></div><div class="sfn-tabs">';
    [['api', 'API'], ['ctx', 'Ngữ cảnh'], ['prompt', 'Lời nhắc'], ['me', 'Thân phận'], ['boards', 'Quản lý chuyên mục'], ['data', 'Dữ liệu']].forEach(function (t) {
      h += '<span class="sfn-tab' + (tab === t[0] ? ' on' : '') + '" data-sfn-act="stab" data-v="' + t[0] + '">' + t[1] + '</span>';
    });
    h += '</div></div>';

    if (tab === 'api') {
      var modelSelectHtml = '';
      if (V.modelList && V.modelList.length) {
        modelSelectHtml = row('Chọn model', '<select class="sfn-i" id="sfn-model-select">' +
          V.modelList.map(function(m) {
            return '<option value="' + esc(m) + '"' + (cfg.api.model === m ? ' selected' : '') + '>' + esc(m) + '</option>';
          }).join('') +
          '</select>');
      }

      var independent = cfg.api.transport !== 'current';
      h += '<div class="sfn-sgrp"><div class="gt">Thiết lập kết nối</div>' +
        row('Cách kết nối', '<select class="sfn-i" data-path="api.transport">' +
          [['current', 'Kết nối hiện tại của Tửu quán'], ['relay', 'API riêng · chuyển tiếp qua Tửu quán (khuyên dùng)'], ['direct', 'API riêng · trình duyệt kết nối trực tiếp']].map(function (item) {
            return '<option value="' + item[0] + '"' + (cfg.api.transport === item[0] ? ' selected' : '') + '>' + item[1] + '</option>';
          }).join('') + '</select>') + (independent ? (
        row('Địa chỉ API', '<input class="sfn-i" data-path="api.baseURL" value="' + esc(cfg.api.baseURL) + '" placeholder="https://api.example.com/v1">') +
        row('Khóa API', '<input class="sfn-i" type="password" data-path="api.key" value="' + esc(cfg.api.key) + '" placeholder="sk-...">') +
        row('Tên model', '<input class="sfn-i" data-path="api.model" value="' + esc(cfg.api.model) + '" placeholder="Tự nhập hoặc bấm nút tải bên dưới">') +
        modelSelectHtml) : '<div class="sfn-snote">Dùng luôn kết nối và model đang chọn trong Tửu quán, không cần điền API riêng; diễn đàn chỉ gửi nội dung lời nhắc của riêng nó.</div>') +
        row('MaxTokens', '<input class="sfn-i" type="number" data-path="api.maxTokens" value="' + cfg.api.maxTokens + '">') +
        row('Thời gian chờ (giây)', '<input class="sfn-i" type="number" min="15" max="600" data-path="api.timeout" value="' + cfg.api.timeout + '">') +
        (cfg.api.transport !== 'direct' ? row('Kết nối streaming', '<input type="checkbox" data-path="api.stream"' + (cfg.api.stream ? ' checked' : '') + '>') : '') +
        '<div class="sfn-frow" style="margin-top:8px">' +
          (independent ? '<span class="sfn-btn sm" data-sfn-act="fetch-models">⚡ Tải danh sách model</span>' : '') +
          '<span class="sfn-btn sm plain" data-sfn-act="reset-tab-api">Nạp API mặc định</span>' +
          '<span class="sfn-btn sm danger" data-sfn-act="clear-tab-api">Xóa cấu hình</span>' +
        '</div>' +
        '<div class="sfn-snote">Chuyển tiếp qua Tửu quán giúp tránh giới hạn CORS của trình duyệt; địa chỉ riêng phải truy cập được từ máy chủ Tửu quán. Model chậm nên bật kết nối streaming; API không hỗ trợ thì có thể tắt. Tải được danh sách model không có nghĩa là đã kiểm chứng tạo nội dung.</div></div>';
    } else if (tab === 'ctx') {
      h += '<div class="sfn-sgrp"><div class="gt">Thu thập ngữ cảnh khi tạo</div>' +
        row('Đọc sách thế giới', '<input type="checkbox" data-path="ctx.worldbook"' + (cfg.ctx.worldbook ? ' checked' : '') + '>') +
        row('Tiền tố chặn', '<textarea class="sfn-i" rows="2" data-path="ctx.wbPrefixes">' + esc(cfg.ctx.wbPrefixes) + '</textarea>') +
        row('Giới hạn sách thế giới', '<input class="sfn-i" type="number" data-path="ctx.wbBudget" value="' + cfg.ctx.wbBudget + '">') +
        row('Số tầng truyện N', '<input class="sfn-i" type="number" min="0" max="20" data-path="ctx.floorsN" value="' + cfg.ctx.floorsN + '">') +
        row('Giới hạn truyện', '<input class="sfn-i" type="number" data-path="ctx.floorBudget" value="' + cfg.ctx.floorBudget + '">') +
        row('Giới hạn trạng thái', '<input class="sfn-i" type="number" min="2000" max="30000" step="500" data-path="ctx.stateBudget" value="' + cfg.ctx.stateBudget + '">') +
        row('Chế độ chat riêng gọn nhẹ', '<input type="checkbox" data-path="pmLiteMode"' + (cfg.pmLiteMode ? ' checked' : '') + '>') +
        '<div class="sfn-snote">Giới hạn trạng thái kiểm soát ngân sách văn bản diễn đàn cũ gửi cho AI, vượt mức sẽ tự động nén các bài nguội.</div>' +
        '<div class="sfn-frow" style="margin-top:8px"><span class="sfn-btn sm plain" data-sfn-act="reset-tab-ctx">Nạp ngữ cảnh mặc định</span><span class="sfn-btn sm danger" data-sfn-act="clear-tab-ctx">Xóa cấu hình ngữ cảnh</span></div></div>';
    } else if (tab === 'prompt') {
      h += '<div class="sfn-sgrp"><div class="gt">System Prompt của diễn đàn</div>' +
        '<textarea class="sfn-i" rows="14" data-path="prompt" placeholder="Để trống để dùng lời nhắc mặc định tích hợp">' + esc(cfg.prompt || '') + '</textarea>' +
        '<div class="sfn-frow" style="margin-top:8px"><span class="sfn-btn sm plain" data-sfn-act="prompt-load">Nạp lời nhắc mặc định</span><span class="sfn-btn sm danger" data-sfn-act="prompt-clear">Xóa lời nhắc</span></div></div>';
    } else if (tab === 'me') {
      h += '<div class="sfn-sgrp"><div class="gt">Thiết lập thân phận người dùng</div>' +
        row('Nick mặc định', '<input class="sfn-i" data-path="persona.name" value="' + esc(cfg.persona.name) + '">') +
        row('Độ nổi tiếng', '<select class="sfn-i" data-path="persona.fame">' + FAME_LEVELS.map(function(f,i){return '<option value="'+i+'"'+(cfg.persona.fame===i?' selected':'')+'>'+f+'</option>';}).join('') + '</select>') +
        row('Đồng bộ cốt truyện', '<select class="sfn-i" data-path="storySync"><option value="off"'+(cfg.storySync==='off'?' selected':'')+'>Không đồng bộ</option><option value="input"'+(cfg.storySync==='input'?' selected':'')+'>Điền vào ô nhập</option><option value="send"'+(cfg.storySync==='send'?' selected':'')+'>Gửi thẳng</option></select>') +
        '<div class="sfn-snote">Ghi chú: khi đăng bài, độ nổi tiếng và danh hiệu mặc định được ưu tiên tự đọc từ biến MVU.</div>' +
        '<div class="sfn-frow" style="margin-top:8px"><span class="sfn-btn sm plain" data-sfn-act="reset-tab-me">Nạp thân phận mặc định</span><span class="sfn-btn sm danger" data-sfn-act="clear-tab-me">Xóa thông tin thân phận</span></div></div>';
    } else if (tab === 'boards') {
      REALMS.forEach(function (rn) {
        h += '<div class="sfn-sgrp"><div class="gt">' + REALM_ALIAS[rn] + 'Quản lý chuyên mục và lời nhắc</div><div class="sfn-blist">';
        (cfg.boards[rn] || []).forEach(function (b, i) {
          var bn = typeof b === 'string' ? b : b.name;
          var bd = typeof b === 'string' ? '' : (b.desc || '');
          h += '<div class="sfn-bcard">' +
            '<div class="sfn-bcard-head">' +
              '<input class="sfn-i" data-board-name="' + rn + '" data-idx="' + i + '" value="' + esc(bn) + '" placeholder="Tên chuyên mục">' +
              '<span class="sfn-btn sm plain" data-sfn-act="toggle-bdesc" data-realm="' + rn + '" data-idx="' + i + '">Lời nhắc</span>' +
              '<span class="sfn-btn sm danger" data-sfn-act="board-del" data-realm="' + rn + '" data-idx="' + i + '">Xóa</span>' +
            '</div>' +
            '<div class="sfn-bcard-body" id="bdesc-' + rn + '-' + i + '">' +
              '<textarea class="sfn-i" data-board-desc="' + rn + '" data-idx="' + i + '" placeholder="Điền quy tắc tạo nội dung, mô tả chức năng và lời nhắc riêng của chuyên mục này……">' + esc(bd) + '</textarea>' +
            '</div>' +
          '</div>';
        });
        h += '</div><div class="sfn-frow" style="margin-top:6px"><span class="sfn-btn sm plain" data-sfn-act="board-add" data-realm="' + rn + '">' + icon('plus') + 'Thêm chuyên mục mới</span></div></div>';
      });
      h += '<div class="sfn-frow" style="margin:10px"><span class="sfn-btn sm plain" data-sfn-act="reset-tab-boards">Khôi phục mọi chuyên mục và lời nhắc mặc định</span><span class="sfn-btn sm danger" data-sfn-act="clear-tab-boards">Xóa mọi chuyên mục</span></div>';
    } else {
      h += '<div class="sfn-sgrp"><div class="gt">Sao lưu và khôi phục</div><div class="sfn-frow">' +
        '<span class="sfn-btn sm plain" data-sfn-act="export">Xuất JSON</span>' +
        '<span class="sfn-btn sm plain" data-sfn-act="import">Nhập JSON</span>' +
        '<span class="sfn-btn sm plain" data-sfn-act="reset-pos">Đặt lại vị trí cửa sổ và bóng nổi</span></div>' +
        '<div class="sfn-snote">Bản sao lưu xuất ra không chứa khóa API; khi nhập sẽ giữ cấu hình API hiện tại.</div></div>';
      h += '<div class="sfn-sgrp"><div class="gt">Xóa và đặt lại</div><div class="sfn-frow">' +
        '<span class="sfn-btn sm danger" data-sfn-act="clear-inbox">Xóa mọi tin nhắn ngắn</span>' +
        '<span class="sfn-btn sm danger" data-sfn-act="clearall">Xóa dữ liệu diễn đàn</span>' +
        '<span class="sfn-btn sm danger" data-sfn-act="reset-all-cfg">Khôi phục mọi thiết lập mặc định toàn cục</span></div>' +
        '<div class="sfn-snote">Nút màu đỏ sẽ ghi đè dữ liệu trực tiếp, cần bấm liên tiếp hai lần mới thực hiện.</div></div>';
    }
    // Trang thiết lập có bộ bố cục và kích thước điều khiển riêng (.sfn-sys), màu dùng chung với trang diễn đàn
    return '<div class="sfn-sys sfn-set">' + h + '</div>';
  }
  function row(label, inner) { return '<div class="sfn-srow"><label>' + label + '</label>' + inner + '</div>'; }

  /* ---------------- Cửa sổ gỡ lỗi ---------------- */
  function fmtN(n) { return (Number(n) || 0).toLocaleString(); }
  // Khối văn bản có thể thu gọn, sao chép ở mỗi trang: { key, title, note, text, open (mặc định có mở hay không) }
  function debugBlocks(tab) {
    if (tab === 'vars') {
      var sd = getRawStatData();
      return Object.keys(sd).map(function (k) {
        var val = sd[k], text;
        var note = Array.isArray(val) ? val.length + ' mục' : (val && typeof val === 'object') ? Object.keys(val).length + ' trường' : typeof val;
        try { text = JSON.stringify(val, null, 2); } catch (e) { text = String(val); }
        return { key: 'vars:' + k, title: k, note: note, text: text === undefined ? 'undefined' : text, open: false };
      });
    }
    if (tab === 'prompt') return [
      { key: 'system', title: 'System Prompt', text: DEBUG_LOG.lastSentSystem || '', open: true },
      { key: 'user', title: 'User Prompt', text: DEBUG_LOG.lastSentUser || '', open: true }
    ];
    if (tab === 'response') return [{ key: 'response', title: 'Nguyên văn API trả về', text: DEBUG_LOG.lastRawResponse || '', open: true }];
    return [];
  }
  function debugText(key) {
    if (key === 'vars:*') { try { return JSON.stringify(getRawStatData(), null, 2); } catch (e) { return ''; } }
    var hit = null;
    ['vars', 'prompt', 'response'].some(function (tab) {
      return debugBlocks(tab).some(function (b) { if (b.key === key) hit = b; return !!hit; });
    });
    return hit ? hit.text : '';
  }
  function debugBlockHtml(b) {
    var folded = V.debugFold[b.key] == null ? !b.open : V.debugFold[b.key];
    return '<div class="sfn-sgrp sfn-dblock' + (folded ? ' fold' : '') + '">' +
      '<div class="gt" data-sfn-act="debug-fold" data-k="' + esc(b.key) + '" title="Bấm để mở / thu gọn">' +
        '<span class="caret">▾</span><span class="nm">' + esc(b.title) + '</span>' +
        '<span class="meta">' + (b.note ? esc(b.note) + ' · ' : '') + fmtN(b.text.length) + ' ký tự</span><span class="sp"></span>' +
        '<span class="sfn-btn sm plain" data-sfn-act="debug-copy" data-k="' + esc(b.key) + '">Sao chép</span>' +
      '</div><pre class="sfn-pre">' + esc(b.text) + '</pre></div>';
  }
  function kv(label, value, cls) {
    return '<div class="sfn-kv"><span>' + label + '</span><b' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(value) + '</b></div>';
  }
  function debugStatusHtml() {
    var u = DEBUG_LOG.lastTokens || state.lastUsage, h = '<div class="sfn-sgrp"><div class="gt">Lần gọi gần nhất</div>';
    if (!u) h += '<div class="sfn-snote" style="margin:0">Chưa có ghi nhận tiêu hao của lần gọi nào.</div>';
    else {
      h += kv('Thời điểm yêu cầu', DEBUG_LOG.lastTime || 'Trước lần tải trang này') +
        kv('Token đầu vào (Prompt)', fmtN(u.prompt)) +
        kv('Token đầu ra (Completion)', fmtN(u.completion)) +
        kv('Tổng Token', fmtN(u.total)) +
        kv('Thời gian', (u.sec || '0') + ' giây') +
        kv('Nguồn dữ liệu', u.est ? 'Ước tính theo độ dài ký tự' : 'Mức dùng chính xác do API trả về');
    }
    h += '</div>';

    var counts = REALMS.map(function (rn) {
      return rn + ' ' + boardList(rn).reduce(function (n, b) { return n + (b.posts || []).length; }, 0);
    }).join(' · ');
    var chatOk = !!getCurrentChatId(), base = String(cfg.api.baseURL || '').replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    h += '<div class="sfn-sgrp"><div class="gt">Trạng thái hoạt động</div>' +
      kv('Phiên bản script', VERSION) +
      kv('Môi trường chạy', IN_ST ? 'Trong Tửu quán' : 'Trang độc lập') +
      kv('Cuộc trò chuyện hiện tại', chatOk ? 'Đã nhận diện' : 'Chưa nhận diện, không thể đọc ghi save diễn đàn', chatOk ? 'ok' : 'bad') +
      kv('Save diễn đàn', storageFault || 'Bình thường', storageFault ? 'bad' : 'ok') +
      kv('Lưu gần nhất', state.updated ? new Date(state.updated).toLocaleString('zh-CN') : 'Chưa lưu') +
      kv('Tác vụ hiện tại', BUSY ? BUSY.label + '（' + Math.round((Date.now() - BUSY.started) / 1000) + 's）' : 'Rảnh') +
      kv('Lỗi gần nhất', DEBUG_LOG.lastError || (ERR ? ERR.msg : 'Không'), DEBUG_LOG.lastError || ERR ? 'bad' : '') +
      kv('Số bài viết', counts) +
      kv('Tin nhắn ngắn', Object.keys(state.inbox || {}).length + ' cuộc trò chuyện · ' + countUnreadInbox() + ' chưa đọc') +
      kv('Ảnh chụp có thể hoàn tác', getChatHistory().length + ' bản') +
      kv('Cách kết nối', DEBUG_LOG.lastTransport || { current: 'Kết nối hiện tại của Tửu quán', relay: 'API riêng · chuyển tiếp qua Tửu quán', direct: 'API riêng · trình duyệt kết nối trực tiếp' }[cfg.api.transport]) +
      kv('API', cfg.api.transport === 'current' ? 'Dùng luôn kết nối và model hiện tại của Tửu quán' : (base ? base + (cfg.api.model ? ' · ' + cfg.api.model : ' · chưa chọn model') : 'Chưa cấu hình'), cfg.api.transport === 'current' || base ? '' : 'bad') +
      kv('Chế độ tin nhắn riêng', cfg.pmLiteMode ? 'Chat riêng gọn nhẹ' : 'Đồng bộ toàn mạng') +
      kv('Đồng bộ cốt truyện', { off: 'Không đồng bộ', input: 'Điền vào ô nhập', send: 'Gửi thẳng' }[cfg.storySync] || cfg.storySync) +
      '</div>';
    return h;
  }

  function renderDebugView() {
    var modal = UI_$('#sfn-debug-modal');
    if (!modal) return;
    if (!V.debugOpen) { modal.classList.remove('open'); return; }
    modal.classList.add('open');

    modal.querySelectorAll('.sfn-dtab').forEach(function (tab) {
      tab.classList.toggle('on', tab.dataset.v === V.debugTab);
    });

    var box = UI_$('#sfn-debug-content');
    if (!box) return;
    // Khi vẽ lại trong cùng một trang (ví dụ yêu cầu nền kết thúc) thì giữ vị trí đang đọc
    var keepTop = box.dataset.tab === V.debugTab ? box.scrollTop : 0;
    var h = '';
    if (V.debugTab === 'tokens') h = debugStatusHtml();
    else {
      var blocks = debugBlocks(V.debugTab);
      if (V.debugTab === 'vars') {
        h += '<div class="sfn-dtools"><span>stat_data · ' + blocks.length + ' trường cấp cao nhất</span><span class="sp"></span>' +
          (blocks.length
            ? '<span class="sfn-btn sm plain" data-sfn-act="debug-fold-all" data-v="0">Mở tất cả</span>' +
              '<span class="sfn-btn sm plain" data-sfn-act="debug-fold-all" data-v="1">Thu gọn tất cả</span>' +
              '<span class="sfn-btn sm plain" data-sfn-act="debug-copy" data-k="vars:*">Sao chép tất cả</span>'
            : '') + '</div>';
        if (!blocks.length) h += '<div class="sfn-dempty">Không phát hiện biến nào<br>Hãy xác nhận cuộc trò chuyện hiện tại đã có cấu trúc biến hoặc initvar</div>';
      } else {
        blocks = blocks.filter(function (b) { return b.text; });
        h += '<div class="sfn-dtools"><span>' + (DEBUG_LOG.lastTime ? 'Yêu cầu gần nhất · ' + esc(DEBUG_LOG.lastTime) : 'Từ lúc tải trang này chưa gửi yêu cầu nào') + '</span></div>';
        if (!blocks.length) h += '<div class="sfn-dempty">' + (V.debugTab === 'prompt' ? 'Chưa kích hoạt lượt tạo nào' : 'Chưa có dữ liệu trả về') + '</div>';
      }
      blocks.forEach(function (b) { h += debugBlockHtml(b); });
    }
    box.innerHTML = h;
    box.dataset.tab = V.debugTab;
    box.scrollTop = keepTop;
  }

  function render() {
    if (!root) return;
    root.dataset.curRealm = V.realm;
    var screen = UI_$('#sfn-screen');
    if (screen) { screen.dataset.realm = V.realm; screen.dataset.busy = BUSY ? '1' : '0'; }
    var tag = UI_$('#sfn-realm-tag');
    if (tag) tag.textContent = V.realm === 'Bảng Ngầm' ? 'Ngầm' : 'Nổi';

    var unreadCnt = countUnreadInbox();
    var bellDot = UI_$('#sfn-bell-dot');
    if (bellDot) bellDot.style.display = unreadCnt > 0 ? 'block' : 'none';
    var menuUnread = UI_$('#sfn-menu-unread');
    if (menuUnread) menuUnread.textContent = unreadCnt > 0 ? '(' + unreadCnt + ')' : '';
    var dockPmTxt = UI_$('#sfn-dock-pm-txt');
    if (dockPmTxt) dockPmTxt.textContent = unreadCnt > 0 ? 'Hộp thư (' + unreadCnt + ')' : 'Hộp thư';

    var view = UI_$('#sfn-view');
    if (view) {
      captureViewState();
      var previous = renderedView, next = viewContext(V.view);
      view.innerHTML = (V.view !== 'home' && V.view !== 'rawedit' ? errorBoxHtml() : '') + html();
      restoreViewState(next, previous);
      renderedView = next;
      afterRender();
    }

    var busy = UI_$('#sfn-busy');
    if (busy) {
      if (BUSY) {
        busy.removeAttribute('hidden');
        busy.hidden = false;
        UI_$('#sfn-busy-lb').textContent = BUSY.label + '……';
      } else {
        busy.setAttribute('hidden', '');
        busy.hidden = true;
      }
    }

    root.querySelectorAll('.sfn-dock button').forEach(function (b) {
      var act = b.dataset.sfnAct;
      b.classList.toggle('on', (act === 'home' && V.view === 'home') || (act === 'searchpage' && V.view === 'search') || (act === 'settings' && V.view === 'settings') || (act === 'compose' && V.view === 'compose') || (act === 'inbox-page' && (V.view === 'inbox' || V.view === 'pmchat')));
    });

    renderDebugView();
  }
  function setView(v) {
    viewNeedsReset = true;
    V.view = v;
    if (v !== 'thread') V.replySubOf = null;
    var dd = UI_$('#sfn-bell-dropdown');
    if (dd) dd.classList.remove('open');
    render();
  }

  /* ================= 16. Sự kiện tương tác ================= */
  function findActTarget(el) {
    while (el && el !== root && el !== HOST.doc) {
      if (el.dataset && el.dataset.sfnAct) return el;
      el = el.parentElement || el.parentNode;
    }
    return null;
  }

  // Thao tác ghi đè hoặc bỏ dữ liệu trực tiếp: lần bấm đầu chỉ lên đạn và nhắc, bấm lại cùng điều khiển trong 4 giây mới thực hiện
  var CONFIRM_ACTS = {
    'delete-post': 'Xóa bài này', 'del-conv': 'Xóa cuộc trò chuyện này', 'clearall': 'Xóa dữ liệu diễn đàn', 'clear-inbox': 'Xóa mọi tin nhắn ngắn',
    'reset-all-cfg': 'Khôi phục toàn bộ thiết lập mặc định', 'board-del': 'Xóa chuyên mục này',
    'clear-tab-api': 'Xóa cấu hình API', 'clear-tab-ctx': 'Xóa cấu hình ngữ cảnh', 'clear-tab-me': 'Xóa thông tin thân phận', 'clear-tab-boards': 'Xóa mọi chuyên mục',
    'reset-tab-api': 'Ghi đè cấu hình API bằng giá trị mặc định', 'reset-tab-ctx': 'Ghi đè cấu hình ngữ cảnh bằng giá trị mặc định', 'reset-tab-me': 'Ghi đè thiết lập thân phận bằng giá trị mặc định',
    'reset-tab-boards': 'Ghi đè mọi chuyên mục bằng giá trị mặc định', 'prompt-load': 'Ghi đè lời nhắc hiện tại bằng lời nhắc mặc định', 'prompt-clear': 'Xóa lời nhắc'
  };
  var armedAct = null;
  function disarm() {
    if (armedAct && armedAct.el && armedAct.el.classList) armedAct.el.classList.remove('is-armed');
    armedAct = null;
  }
  function confirmArmed(act, t) {
    var key = [act, t.dataset.id || '', t.dataset.realm || '', t.dataset.idx || ''].join('|');
    if (armedAct && armedAct.key === key && Date.now() - armedAct.at < 4000) { disarm(); return true; }
    disarm();
    armedAct = { key: key, at: Date.now(), el: t };
    if (t.classList && t.classList.add) t.classList.add('is-armed');
    clearTimeout(confirmArmed._t);
    confirmArmed._t = setTimeout(disarm, 4000);
    toast('Bấm thêm lần nữa để xác nhận: ' + CONFIRM_ACTS[act]);
    return false;
  }

  // Thời điểm bóng nổi kết thúc lần kéo gần nhất, dùng để bỏ qua cú click trình duyệt gửi bù khi nhả chuột
  var ballDraggedAt = 0;
  function copyText(text) {
    var done = function () { toast('Đã sao chép vào bộ nhớ tạm'); };
    var fallback = function () {
      try {
        var ta = HOST.doc.createElement('textarea');
        ta.value = text; ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        HOST.doc.body.appendChild(ta); ta.select();
        var ok = HOST.doc.execCommand('copy');
        ta.remove();
        if (ok) done(); else toast('Sao chép thất bại, hãy tự bôi đen văn bản để sao chép', true);
      } catch (e) { toast('Sao chép thất bại, hãy tự bôi đen văn bản để sao chép', true); }
    };
    if (!text) { toast('Không có nội dung để sao chép', true); return; }
    try {
      var clip = HOST.win.navigator && HOST.win.navigator.clipboard;
      if (clip && clip.writeText) { clip.writeText(text).then(done, fallback); return; }
    } catch (e) {}
    fallback();
  }

  function clickAct(act) {
    var btn = root ? root.querySelector('#sfn-view [data-sfn-act="' + act + '"]') : null;
    if (btn) btn.click();
    return !!btn;
  }
  function onKeydown(ev) {
    if (ev.isComposing || ev.keyCode === 229) return;
    var id = ev.target && ev.target.id, mod = ev.ctrlKey || ev.metaKey, handled = false;
    if (ev.key === 'Enter') {
      if (mod && id === 'sfn-reply-content') handled = clickAct('reply-submit');
      else if (mod && (id === 'sfn-post-content' || id === 'sfn-post-title')) handled = clickAct('post-submit');
      else if (mod && id === 'sfn-raw-text') handled = clickAct('raw-apply');
      else if (id === 'sfn-search-q') handled = clickAct(mod ? 'search-submit' : 'search-local');
      else if (!mod && !ev.shiftKey && id === 'sfn-chat-input') handled = clickAct('send-pm-msg');
      else if (!mod && id === 'sfn-newpm-name') handled = clickAct('new-pm-go');
      // Ctrl+Enter trong điện thoại không lan lên trang host nữa, tránh kích hoạt cùng lúc phím tắt của Tửu quán
      if (mod) ev.stopPropagation();
    } else if (ev.key === 'Escape') {
      var menu = UI_$('#sfn-bell-dropdown');
      if (V.debugOpen) { V.debugOpen = false; renderDebugView(); handled = true; }
      else if (menu && menu.classList.contains('open')) { menu.classList.remove('open'); handled = true; }
    }
    if (handled) { ev.preventDefault(); ev.stopPropagation(); }
  }
  // Con lăn chuột cuộn ngang thanh chuyên mục / thanh nhãn thiết lập
  function onWheel(ev) {
    var strip = ev.target && ev.target.closest ? ev.target.closest('.sfn-tabs-scroll,.sfn-tabs') : null;
    if (!strip || ev.deltaX || !ev.deltaY || strip.scrollWidth <= strip.clientWidth + 1) return;
    strip.scrollLeft += ev.deltaY;
    ev.preventDefault();
  }

  function onClick(ev) {
    try { handleClick(ev); } catch (e) { toast(e.message || 'Thao tác thất bại, hãy xuất bản sao lưu rồi thử lại', true); }
  }
  function handleClick(ev) {
    var cid = ACTIVE_CHAT_ID;
    syncChat();
    if (cid !== ACTIVE_CHAT_ID || DESTROYED) return;
    var t = findActTarget(ev.target);
    var bellMenu = UI_$('#sfn-bell-dropdown');
    if (bellMenu && (!t || t.dataset.sfnAct !== 'toggle-bell')) bellMenu.classList.remove('open');
    if (!t || !root.contains(t)) return;
    var act = t.dataset.sfnAct, v = t.dataset.v;
    if (BUSY && /^(send-pm-msg|reply-submit|post-submit|refresh|search-submit|retry|raw-apply|undo|clearall|clear-inbox|del-conv|delete-post|import)$/.test(act)) {
      toast('Hãy chờ thao tác hiện tại hoàn tất rồi mới sửa dữ liệu', true); return;
    }
    if (!CONFIRM_ACTS[act]) disarm();
    else if (!confirmArmed(act, t)) return;

    if (act === 'cancel-op') {
      if (BUSY) { cancelRequests(); toast('Đã hủy yêu cầu hiện tại'); render(); }
      return;
    }
    if (act === 'toggle-boards') { V.boardsOpen = !V.boardsOpen; render(); return; }
    if (act === 'list-filter') { V.listFilter = v || 'all'; viewNeedsReset = true; render(); return; }
    if (act === 'list-sort') { V.listSort = V.listSort === 'hot' ? 'default' : 'hot'; viewNeedsReset = true; render(); return; }
    if (act === 'thread-opt') {
      var optKey = v === 'reverse' ? 'reverse' : 'onlyOP';
      V[optKey] = !V[optKey];
      render();
      return;
    }
    if (act === 'reply-open' || act === 'reply-close') {
      V.replyOpen = act === 'reply-open';
      render();
      if (V.replyOpen) focusField('sfn-reply-content');
      return;
    }
    if (act === 'scroll-top') { scrollView(0, true); return; }
    if (act === 'scroll-bottom') { scrollView('bottom', true); return; }
    if (act === 'board-jump') {
      if (REALMS.indexOf(t.dataset.realm) >= 0) { V.realm = t.dataset.realm; cfg.ui.realm = V.realm; }
      V.board = v || null; cfg.ui.board = V.board; saveCfg();
      setView('home');
      return;
    }
    if (act === 'search-local') { doLocalSearch(); return; }
    if (act === 'reset-pos') {
      cfg.ui.pos = null; cfg.ui.ballPos = null; saveCfg();
      applyPos(); applyBallPos();
      toast('Cửa sổ và bóng nổi đã về vị trí mặc định');
      return;
    }

    if (act === 'open-debug') {
      V.debugOpen = true;
      render();
      return;
    }
    if (act === 'close-debug') {
      V.debugOpen = false;
      render();
      return;
    }
    if (act === 'debug-tab') {
      V.debugTab = v;
      renderDebugView();
      return;
    }
    if (act === 'debug-refresh') { renderDebugView(); toast('Đã đọc lại'); return; }
    if (act === 'debug-fold') {
      var blk = t.parentElement, folded = !(blk && blk.classList.contains('fold'));
      V.debugFold[t.dataset.k] = folded;
      if (blk) blk.classList.toggle('fold', folded);
      return;
    }
    if (act === 'debug-fold-all') {
      debugBlocks(V.debugTab).forEach(function (b) { V.debugFold[b.key] = v === '1'; });
      renderDebugView();
      return;
    }
    if (act === 'debug-copy') { copyText(debugText(t.dataset.k)); return; }
    if (act === 'toggle') {
      // Kéo bóng nổi xong nhả tay, trình duyệt vẫn gửi bù một cú click; lần này không tính là bật/tắt
      if (t.id === 'sfn-drag-ball' && Date.now() - ballDraggedAt < 400) { ballDraggedAt = 0; return; }
      toggle();
      return;
    }
if (act === 'fetch-models') {
      doFetchModels();
      return;
    }
    if (act === 'toggle-bell') {
      var dd = UI_$('#sfn-bell-dropdown');
      if (dd) dd.classList.toggle('open');
      return;
    }
    if (act === 'menu-remind') {
      toast('Chưa có nhắc nhở hệ thống mới');
      var dd2 = UI_$('#sfn-bell-dropdown');
      if (dd2) dd2.classList.remove('open');
      return;
    }
    if (act === 'menu-pm' || act === 'inbox-page') {
      setView('inbox');
      return;
    }
    if (act === 'open-pm') {
      V.pmConvId = t.dataset.id;
      var conv = (state.inbox || {})[V.pmConvId];
      if (conv) { conv.unread = false; persist(); }
      setView('pmchat');
      scrollView('bottom');
      return;
    }
    if (act === 'to-inbox-list') { setView('inbox'); return; }
    if (act === 'readall-pm') {
      var ib = state.inbox || {};
      Object.keys(ib).forEach(function (k) { if (ib[k]) ib[k].unread = false; });
      persist();
      render();
      toast('Đánh dấu tất cả đã đọc');
      return;
    }
    if (act === 'del-conv') {
      var cid = t.dataset.id;
      if (state.inbox && state.inbox[cid]) {
        delete state.inbox[cid];
        persist();
        toast('Đã xóa cuộc trò chuyện');
        setView('inbox');
      }
      return;
    }
    if (act === 'start-pm') {
      var targetUser = t.dataset.user;
      var targetTag = t.dataset.tag || 'Khế Ước Giả';
      var existingId = findConvIdByPeer(state.inbox, targetUser);
      var cid = existingId || ('conv_user_' + userSeed(targetUser));
      state.inbox = state.inbox || {};
      if (!state.inbox[cid]) {
        state.inbox[cid] = {
          id: cid,
          uid: nextConvUid(state.inbox),
          peer: targetUser,
          peerTag: targetTag,
          unread: false,
          updated: Date.now(),
          messages: []
        };
        persist();
      }
      V.pmConvId = cid;
      setView('pmchat');
      scrollView('bottom');
      return;
    }
    if (act === 'new-custom-pm') { focusField('sfn-newpm-name'); return; }
    if (act === 'new-pm-go') {
      var nameEl = UI_$('#sfn-newpm-name');
      var target = nameEl ? nameEl.value.trim() : '';
      if (!target) { toast('Hãy nhập nick hoặc tên nhân vật của đối phương trước', true); if (nameEl) nameEl.focus(); return; }
      var existingId = findConvIdByPeer(state.inbox, target);
      var cid = existingId || ('conv_user_' + userSeed(target));
      state.inbox = state.inbox || {};
      if (!state.inbox[cid]) {
        state.inbox[cid] = {
          id: cid,
          uid: nextConvUid(state.inbox),
          peer: target,
          peerTag: 'Khế Ước Giả cùng Lạc Viên',
          unread: false,
          updated: Date.now(),
          messages: []
        };
        persist();
      }
      nameEl.value = '';
      V.pmConvId = cid;
      setView('pmchat');
      scrollView('bottom');
      focusField('sfn-chat-input');
      return;
    }
    if (act === 'send-pm-msg') {
      var cid = t.dataset.id;
      var inputEl = UI_$('#sfn-chat-input');
      var val = inputEl ? inputEl.value.trim() : '';
      if (!val) { toast('Nội dung không được để trống', true); return; }
      var conv = (state.inbox || {})[cid];
      if (!conv) return;

      var previousMessages = clone(conv.messages || []), previousUpdated = conv.updated;
      pushStateSnapshot();
      conv.messages = conv.messages || [];
      conv.messages.push({ role: 2, text: val, time: todayDateStr() });
      conv.updated = Date.now();
      try { persist(); } catch (e) { conv.messages = previousMessages; conv.updated = previousUpdated; getChatHistory().pop(); throw e; }
      inputEl.value = '';
      clearViewDraft('pmchat', cid);
      render();

      var flowEl = UI_$('#sfn-view');
      if (flowEl) flowEl.scrollTop = flowEl.scrollHeight;
      focusField('sfn-chat-input');

      if (cfg.pmLiteMode) runPmLiteReply(cid, val);
      else runOp('refresh', { pmConvId: cid }).then(function () { render(); });
      return;
    }

    if (act === 'clear-inbox') {
      state.inbox = defaultPresetInbox();
      persist();
      toast('Hộp thư tin nhắn ngắn đã được đặt lại');
      render();
      return;
    }
    if (act === 'toggle-star') {
      var rec = findPost(t.dataset.id);
      if (rec) {
        rec.post.starred = !rec.post.starred;
        persist();
        render();
        toast(rec.post.starred ? '★ Đã theo dõi! Sẽ đặc biệt theo dõi các trả lời' : 'Đã bỏ theo dõi');
      }
      return;
    }
    if (act === 'delete-post') {
      var pid = String(t.dataset.id);
      var deleted = false;
      REALMS.forEach(function (rn) {
        ((state.realms || {})[rn] || []).forEach(function (b) {
          var idx = (b.posts || []).findIndex(function (p) { return String(p.id) === pid; });
          if (idx >= 0) { b.posts.splice(idx, 1); deleted = true; }
        });
      });
      if (deleted) {
        persist();
        toast('Đã xóa bài viết');
        if (V.fromView === 'search') setView('search');
        else setView('home');
      }
      return;
    }
    if (act === 'minimize') { toggle(false); return; }
    if (act === 'toggle-realm' || act === 'set-realm') {
      var nextRealm = act === 'set-realm' ? v : (V.realm === 'Bảng Nổi' ? 'Bảng Ngầm' : 'Bảng Nổi');
      if (REALMS.indexOf(nextRealm) < 0 || nextRealm === V.realm) return;
      V.realm = nextRealm;
      V.board = null;
      cfg.ui.realm = nextRealm;
      saveCfg();
      toast('Đã chuyển sang 「' + REALM_ALIAS[nextRealm] + '」');
      render();
      return;
    }
    if (act === 'toggle-bdesc') {
      var el = UI_$('#bdesc-' + t.dataset.realm + '-' + t.dataset.idx);
      if (el) el.classList.toggle('open');
      return;
    }
    if (act === 'home') {
      // Từ trang khác quay về trang chuyên mục thì giữ chuyên mục hiện tại; đang ở trang chuyên mục thì bấm lần nữa về đầu trang, đã ở đầu trang thì về tất cả chuyên mục
      if (V.view !== 'home') { setView('home'); return; }
      var homeBox = UI_$('#sfn-view');
      if (homeBox && homeBox.scrollTop > 0) scrollView(0, true);
      else if (V.board) { V.board = null; cfg.ui.board = null; saveCfg(); render(); }
      return;
    }
    if (act === 'settings') { setView('settings'); return; }
    if (act === 'searchpage') { setView('search'); return; }
    if (act === 'compose') {
      // Khi nháp chưa có tiêu đề và nội dung, không để lựa chọn chuyên mục cũ đè lên chuyên mục đang ở
      var composeKey = viewContext('compose').key, composeDraft = composeKey ? viewDrafts[composeKey] : null;
      if (composeDraft && !String(composeDraft['sfn-post-title'] || '').trim() && !String(composeDraft['sfn-post-content'] || '').trim()) delete composeDraft['sfn-post-board'];
      setView('compose');
      return;
    }
    if (act === 'back') {
      var backTo = V.view === 'thread' && V.fromView === 'search' ? 'search' : 'home';
      var keepTop = V.view === 'thread' && V.listScroll && V.listScroll.view === backTo ? V.listScroll.top : 0;
      setView(backTo);
      if (keepTop) scrollView(keepTop);
      return;
    }
    if (act === 'board') { V.board = v || null; V.boardsOpen = false; cfg.ui.board = V.board; saveCfg(); render(); return; }
    if (act === 'open') {
      var rec = findPost(t.dataset.id);
      if (rec) {
        V.listScroll = { view: V.view, top: (UI_$('#sfn-view') || {}).scrollTop || 0 };
        chatMarks().seen[rec.post.id] = true;
        V.fromView = V.view;
        V.threadId = rec.post.id;
        V.onlyOP = false; V.replyOpen = false;
        setView('thread');
      }
      return;
    }
    if (act === 'floorreply') { V.replySubOf = Number(v); V.replyOpen = true; render(); focusField('sfn-reply-content'); return; }
    if (act === 'refresh') { doRefresh(); return; }
if (act === 'undo') {
      if (popStateSnapshot()) {
        toast('Đã hoàn tác về phiên bản trước thành công!');
        render();
      } else {
        toast('Chưa có phiên bản lịch sử nào để hoàn tác', true);
      }
      return;
    }
    if (act === 'retry') { retryFailedOperation(); return; }
    if (act === 'rawedit') { V.editRaw = ERR ? (ERR.raw || '') : ''; V.view = 'rawedit'; render(); return; }
    if (act === 'raw-cancel') { clearErr(); setView('home'); return; }
    if (act === 'raw-apply') { doRawApply(); return; }
    if (act === 'dismisserr') { clearErr(); render(); return; }
    if (act === 'post-submit') { doPost(); return; }
    if (act === 'reply-submit') { doReply(); return; }
    if (act === 'search-submit') { doSearch(); return; }
    if (act === 'stab') { V.settingsTab = v; cfg.ui.settingsTab = v; saveCfg(); render(); return; }
    if (act === 'board-add') {
      (cfg.boards[t.dataset.realm] = cfg.boards[t.dataset.realm] || []).push({ name: 'Chuyên mục mới', desc: 'Mô tả lời nhắc tạo nội dung cho chuyên mục mới' });
      saveCfg();
      render();
      return;
    }
    if (act === 'board-del') { cfg.boards[t.dataset.realm].splice(Number(t.dataset.idx), 1); saveCfg(); render(); return; }
    if (act === 'prompt-load') { cfg.prompt = defaultSystemPrompt(); saveCfg(); toast('Đã nạp lời nhắc mặc định'); render(); return; }
    if (act === 'prompt-clear') { cfg.prompt = ''; saveCfg(); toast('Đã xóa lời nhắc'); render(); return; }
    if (act === 'reset-tab-api') { cfg.api = defaultCfg().api; saveCfg(); toast('Đã khôi phục thiết lập API mặc định'); render(); return; }
    if (act === 'clear-tab-api') { cfg.api = defaultCfg().api; saveCfg(); toast('Đã xóa thiết lập API'); render(); return; }
    if (act === 'reset-tab-ctx') { cfg.ctx = defaultCfg().ctx; saveCfg(); toast('Đã khôi phục thiết lập ngữ cảnh mặc định'); render(); return; }
    if (act === 'clear-tab-ctx') { cfg.ctx = { worldbook: false, wbPrefixes: '', wbBudget: 0, floorsN: 0, floorBudget: 0, stateBudget: 5000, globalBooks: false }; saveCfg(); toast('Đã xóa thiết lập ngữ cảnh'); render(); return; }
    if (act === 'reset-tab-me') { cfg.persona = defaultCfg().persona; cfg.storySync = 'off'; saveCfg(); toast('Đã khôi phục thân phận mặc định'); render(); return; }
    if (act === 'clear-tab-me') { cfg.persona = { name: '', fame: 0 }; cfg.storySync = 'off'; saveCfg(); toast('Đã xóa thân phận'); render(); return; }
    if (act === 'reset-tab-boards') { cfg.boards = clone(PRESET_BOARDS); saveCfg(); toast('Đã khôi phục chuyên mục và lời nhắc mặc định'); render(); return; }
    if (act === 'clear-tab-boards') { cfg.boards = { 'Bảng Nổi': [], 'Bảng Ngầm': [] }; saveCfg(); toast('Đã xóa mọi chuyên mục'); render(); return; }
    if (act === 'reset-all-cfg') { cfg = defaultCfg(); saveCfg(); toast('Đã khôi phục toàn bộ thiết lập mặc định toàn cục'); render(); return; }
    if (act === 'export') { doExport(); return; }
    if (act === 'import') { doImport(); return; }
    if (act === 'clearall') { state = newEmptyState(); persist(); toast('Đã xóa dữ liệu diễn đàn'); render(); return; }
  }

  var NUM_PATHS = { 'api.maxTokens': 1, 'api.timeout': 1, 'ctx.wbBudget': 1, 'ctx.floorBudget': 1, 'ctx.stateBudget': 1, 'ctx.floorsN': 1, 'persona.fame': 1 };
  function onChange(ev) {
    var t = ev.target;
if (t.id === 'sfn-model-select') {
      cfg.api.model = t.value;
      saveCfg();
      toast('Đã chuyển model: ' + t.value);
      render();
      return;
    }
    if (t.id === 'sfn-post-realm') { syncComposeRealm(t.value); return; }
    if (t.id === 'sfn-post-board') {
      var customInp = UI_$('#sfn-post-custom');
      if (customInp) customInp.style.display = (t.value === '__custom__') ? 'block' : 'none';
      return;
    }
    if (t.matches('[data-path]')) {
      var path = t.dataset.path;
      var val = t.type === 'checkbox' ? t.checked : t.value;
      if (NUM_PATHS[path]) val = Number(val);
      setPath(path, val); saveCfg(); toast('Đã lưu'); render(); return;
    }
  }

  function syncComposeRealm(realm) {
    captureViewState();
    V.realm = realm; cfg.ui.realm = realm; saveCfg();
    render();
  }

  function onInput(ev) {
    var t = ev.target;
    if (renderedView && (draftFields[renderedView.view] || []).indexOf(t.id) >= 0) captureViewState();
    if (t.matches('input[data-path]') && t.type !== 'range' && t.type !== 'checkbox') {
      var path = t.dataset.path;
      setPath(path, NUM_PATHS[path] ? Number(t.value) : t.value);
      saveCfg(); return;
    }
    if (t.matches('input[data-board-name]')) {
      var bObj = cfg.boards[t.dataset.boardName][Number(t.dataset.idx)];
      if (typeof bObj === 'string') bObj = { name: bObj, desc: '' };
      bObj.name = t.value.trim();
      cfg.boards[t.dataset.boardName][Number(t.dataset.idx)] = bObj;
      saveCfg(); return;
    }
    if (t.matches('textarea[data-board-desc]')) {
      var bObj = cfg.boards[t.dataset.boardDesc][Number(t.dataset.idx)];
      if (typeof bObj === 'string') bObj = { name: bObj, desc: '' };
      bObj.desc = t.value;
      cfg.boards[t.dataset.boardDesc][Number(t.dataset.idx)] = bObj;
      saveCfg(); return;
    }
    if (t.matches('textarea[data-path]')) { setPath(t.dataset.path, t.value); saveCfg(); return; }
  }

  function setPath(path, val) {
    var segs = path.split('.'), o = cfg;
    for (var i = 0; i < segs.length - 1; i++) o = o[segs[i]] = o[segs[i]] || {};
    o[segs[segs.length - 1]] = val;
  }

  function doRefresh() {
    if (V.view !== 'home') setView('home');
    runOp('refresh', {}).then(function () { render(); });
  }
  function doSearch() {
    var q = (UI_$('#sfn-search-q') || {}).value || '';
    V.q = q;
    runOp('search', { q: q }).then(function (r) {
      if (r && r.hits) { V.hits = r.hits; V.searchDone = true; }
      render();
    });
  }
  // Chỉ lọc bài có sẵn: không gọi model, cũng không sửa save diễn đàn
  function doLocalSearch() {
    var q = String((UI_$('#sfn-search-q') || {}).value || '').trim();
    V.q = q;
    if (!q) { toast('Hãy nhập từ khóa', true); return; }
    var keywords = q.toLowerCase().split(/\s+/).filter(Boolean), hits = [];
    REALMS.forEach(function (rn) {
      ((state.realms || {})[rn] || []).forEach(function (b) {
        (b.posts || []).forEach(function (p) {
          var title = String(p.title || '').toLowerCase(), content = String(p.content || '').toLowerCase(), author = String(p.author || '').toLowerCase();
          var replyText = (p.replies || []).map(function (r) {
            return r.author + ' ' + r.content + ' ' + (r.subs || []).map(function (s) { return s.author + ' ' + s.content; }).join(' ');
          }).join(' ').toLowerCase();
          var score = 0;
          keywords.forEach(function (kw) {
            if (title.indexOf(kw) >= 0) score += 10;
            if (content.indexOf(kw) >= 0) score += 5;
            if (author.indexOf(kw) >= 0) score += 3;
            if (replyText.indexOf(kw) >= 0) score += 2;
          });
          if (score > 0) hits.push({ realm: rn, board: b.name, post: p, score: score });
        });
      });
    });
    hits.sort(function (a, b) { return b.score - a.score; });
    V.hits = hits; V.searchDone = true; viewNeedsReset = true;
    render();
  }
  function doPost() {
    var realm = (UI_$('#sfn-post-realm') || {}).value || V.realm;
    var boardSel = UI_$('#sfn-post-board'), board = boardSel ? boardSel.value : 'Chuyện mạng';
    var custom = UI_$('#sfn-post-custom'), title = (UI_$('#sfn-post-title') || {}).value || '', content = (UI_$('#sfn-post-content') || {}).value || '';
    var authorInput = UI_$('#sfn-post-author'), tagInput = UI_$('#sfn-post-tag');

    var author = realm === 'Bảng Ngầm' ? 'Nick ẩn danh' : ((authorInput && authorInput.value.trim()) || getAutoUserName('Bảng Nổi'));
    var tag = realm === 'Bảng Ngầm' ? 'Ẩn danh' : ((tagInput && tagInput.value.trim()) || getAutoUserTag('Bảng Nổi'));

    if (realm !== 'Bảng Ngầm' && author && author !== 'Nick ẩn danh') {
      cfg.persona.name = author;
      saveCfg();
    }

    if (board === '__custom__') {
      board = ((custom && custom.value.trim()) || 'Chuyện mạng');
      var bl = cfg.boards[realm] = cfg.boards[realm] || [];
      var exists = bl.some(function (b) { return (typeof b === 'string' ? b : b.name) === board; });
      if (!exists) { bl.push({ name: board, desc: '' }); saveCfg(); }
    }
    if (!title.trim() || !content.trim()) { toast('Phải điền cả tiêu đề và nội dung', true); return; }

    var payload = { realm: realm, board: board, title: title.trim(), content: content.trim(), author: author, tag: tag };
    runOp('post', payload).then(function (r) {
      if (r && r.postId) { clearViewDraft('compose', null, { 'sfn-post-title': payload.title, 'sfn-post-content': payload.content }); V.threadId = r.postId; V.realm = realm; cfg.ui.realm = realm; saveCfg(); setView('thread'); toast('Đã đăng bài'); }
      else render();
    });
  }
  /* ================= Hoàn toàn mới: trả lời tăng dần cục bộ cho một bài, kèm sách thế giới ================= */
  function retryFailedOperation() {
    var error = ERR; clearErr();
    if (!error) return;
    var payload = error.payload || {};
    if (error.op === 'pm-lite') {
      var conv = (state.inbox || {})[payload.convId], last = conv && conv.messages[conv.messages.length - 1];
      if (!last || last.role !== 2 || last.text !== payload.userText) { toast('Tin nhắn riêng đã được tiếp tục hoặc thay đổi, hãy gửi từ cuộc trò chuyện hiện tại', true); render(); return; }
      runPmLiteReply(payload.convId, payload.userText); return;
    }
    if (error.op === 'thread-lite') {
      var rec = findPost(payload.postId);
      if (!rec) { toast('Bài gốc không còn, không thể thử lại', true); render(); return; }
      runThreadLiteReply(payload.postId, rec, payload.userContent, payload.subOf, payload.author, payload.tag, true); return;
    }
    runOp(error.op, payload).then(function (result) {
      if (result && result.postId) {
        if (error.op === 'post') clearViewDraft('compose', null, { 'sfn-post-title': payload.title, 'sfn-post-content': payload.content });
        V.threadId = result.postId; setView('thread');
      } else render();
    });
  }

  async function runThreadLiteReply(postId, postRec, userContent, subOf, author, tag, skipSync) {
    var ticket = beginOperation('reply', 'Cư dân mạng đang trả lời bài này');
    if (!ticket) return;
    render();
    try {
      // 1. Lấy đầy đủ thiết lập sách thế giới, trạng thái hiện tại của người chơi và truyện gần đây
      if (!skipSync) await storySync('reply', { postId: postId, postTitle: postRec.post.title, author: author, content: userContent }, ticket);
      assertOperation(ticket);
      var ctxBlocks = await buildCtx(postRec.post.title + ' ' + userContent);
      var post = postRec.post;
      assertOperation(ticket);
      var realm = postRec.realm;
      var board = postRec.board;

      var threadPrompt = [
        'Bạn là bộ tạo trả lời bài viết của 「Luận Đàn Lạc Viên」 — kênh luận đàn của Khế Ước Giả Luân Hồi Lạc Viên. Toàn bộ trả lời viết bằng tiếng Việt.',
        '【Lằn ranh đỏ về thế giới quan và sự thật】:',
        '  - Dựa nghiêm ngặt vào <Thiết lập sách thế giới> và <Trạng thái người chơi hiện tại> được cung cấp! Tuân theo hệ thống Giai, vật giá Tiền Lạc Viên/Tiền Linh Hồn, phẩm chất trang bị và quy tắc của Luân Hồi Lạc Viên.',
        '  - Nghiêm cấm rời khỏi thiết lập; NPC bản địa của thế giới phái sinh không thể lên luận đàn.',
        '',
        '【Chỉ thị nhiệm vụ】:',
        '  - Người chơi vừa đăng một trả lời tương tác trong bài chủ đề hiện tại.',
        '  - Hãy đóng vai chủ thớt, đối tác giao dịch hoặc 1~3 Khế Ước Giả tính cách khác nhau (như kẻ bắt bẻ, kẻ trả giá, kẻ phổ cập kiến thức, ông anh diễn đàn mỉa mai).',
        '  - Trả lời và tương tác sinh động với phát ngôn mới nhất của người chơi!',
        '  - Chỉ xuất 2~4 trả lời bổ sung, nghiêm cấm xuất nội dung của bất kỳ chuyên mục nào khác, nghiêm cấm viết lại tiêu đề và nội dung bài gốc!',
        '',
        '【Quy chuẩn định dạng xuất】(chỉ xuất các dòng chỉ thị dưới đây, dùng dấu hai chấm toàn khổ "：", cấm Markdown và mọi lời chào hỏi):',
        'Trả lời：nick cư dân mạng|danh hiệu cư dân mạng|nội dung trả lời',
        'Trả lời phụ：nick cư dân mạng|danh hiệu cư dân mạng|nội dung (trả lời nhắm vào ai đó)'
      ].join('\n');

      // Ghép ngữ cảnh của bài này (nội dung bài gốc + các tầng cũ)
      var threadLines = [];
      threadLines.push('【Thông tin bài viết hiện tại】');
      threadLines.push('Khu và chuyên mục: ' + realm + ' · ' + board);
      threadLines.push('Tiêu đề bài: 《' + post.title + '》 Người đăng: ' + post.author + (post.tag ? '（' + post.tag + '）' : ''));
      threadLines.push('Nội dung của chủ thớt: ' + (post.content || '(không có nội dung)'));
      threadLines.push('\n【Các tầng đã có】');
      (post.replies || []).slice(-6).forEach(function (rp, idx) {
        threadLines.push((idx + 2) + '# ' + rp.author + '（' + (rp.tag || 'Cư dân mạng') + '）：' + rp.content);
        (rp.subs || []).forEach(function (sb) {
          threadLines.push('   ↳ Trả lời phụ ' + sb.author + '：' + sb.content);
        });
      });
      threadLines.push('\n【★ Tầng người chơi vừa đăng】');
      threadLines.push('Người phát ngôn: ' + author + '（' + tag + '）');
      threadLines.push('Nội dung phát ngôn: ' + userContent);
      if (subOf != null && post.replies[subOf]) {
        threadLines.push('Mục tiêu trả lời: trả lời nhắm vào phát ngôn của ' + post.replies[subOf].author + '');
      }
      threadLines.push('\nHãy tạo 2~3 trả lời tiếp theo của cư dân mạng nhắm vào phát ngôn của người chơi:');

      var userPrompt = [
        '<Trạng thái và danh hiệu người chơi hiện tại>\n' + (ctxBlocks.stat || '') + '\n</Trạng thái và danh hiệu người chơi hiện tại>',
        '<Thiết lập sách thế giới>\n' + (ctxBlocks.wb || '(chưa có)') + '\n</Thiết lập sách thế giới>',
        '<Cốt truyện gần đây>\n' + (ctxBlocks.floors || '(chưa có)') + '\n</Cốt truyện gần đây>',
        threadLines.join('\n')
      ].join('\n\n');

      // Gọi model riêng để tạo (tạo cho một bài chỉ cần 300~500 token, nhanh và tiết kiệm)
      var aiRes = await callAI(threadPrompt, userPrompt, 8000, ticket);
      assertOperation(ticket);
      var current = findPost(postId);
      if (!current || current.post !== post) throw new Error('Bài viết đã thay đổi, lần trả lời này chưa được lưu');
      state.lastUsage = aiRes.usage;

      // Phân tích các tầng mới được tạo và nối vào cuối bài gốc ở máy
      var replyLines = aiRes.text.split('\n');
      var pendingReplies = clone(post.replies || []);
      var lastAddedReply = null;
      var addedCount = 0;

      replyLines.forEach(function (l) {
        var trimmed = l.trim();
        if (!trimmed) return;
        var d = directiveOf(trimmed);
        if (!d) return;

        if (d.name === 'Trả lời') {
          var q = d.rest.split('|');
          var rAuthor = (q[0] || '').trim();
          var rTag = q.length >= 3 ? (q[1] || '').trim() : '';
          var rContent = q.length >= 3 ? q.slice(2).join('|').trim() : (q[1] || '').trim();
          if (rAuthor && rContent) {
            lastAddedReply = { author: rAuthor, tag: rTag, content: rContent, subs: [] };
            pendingReplies.push(lastAddedReply); addedCount++;
          }
        } else if (d.name === 'Trả lời phụ') {
          var sq = d.rest.split('|');
          var sAuthor = (sq[0] || '').trim();
          var sTag = sq.length >= 3 ? (sq[1] || '').trim() : '';
          var sContent = sq.length >= 3 ? sq.slice(2).join('|').trim() : (sq[1] || '').trim();
          if (sAuthor && sContent) {
            var subObj = { author: sAuthor, tag: sTag, content: sContent };
            if (lastAddedReply) {
              lastAddedReply.subs.push(subObj); addedCount++;
            } else if (pendingReplies.length) {
              var parent = subOf != null ? pendingReplies[subOf] : pendingReplies[pendingReplies.length - 1];
              if (parent) { parent.subs = parent.subs || []; parent.subs.push(subObj); addedCount++; }
            }
          }
        }
      });

      if (!addedCount) throw new Error('Không phân tích được trả lời hợp lệ, phát ngôn của người chơi đã được giữ lại, có thể thử lại sau');
      post.replies = pendingReplies;
      persist();
      finishOperation(ticket);
      render();
      toast('Đã nhận được trả lời mới của cư dân mạng!');

      // Tự động cuộn xuống cuối bài
      var flowEl = UI_$('#sfn-view');
      if (flowEl) flowEl.scrollTop = flowEl.scrollHeight;
    } catch (e) {
      var active = operationCurrent(ticket);
      finishOperation(ticket);
      if (!active) return;
      ERR = { op: 'thread-lite', msg: String(e && e.message || e), payload: { postId: postId, userContent: userContent, subOf: subOf, author: author, tag: tag }, raw: '' };
      render();
      toast('Tạo trả lời thất bại: ' + (e && e.message ? e.message : e), true);
    }
  }

  function doReply() {
    syncChat();
    if (BUSY || storageFault || !ACTIVE_CHAT_ID) { toast(storageFault || 'Hiện chưa gửi được, hãy thử lại sau', true); return; }
    var rec = findPost(V.threadId);
    if (!rec) return;
    var content = (UI_$('#sfn-reply-content') || {}).value || '';
    if (!content.trim()) { toast('Nội dung trả lời không được để trống', true); return; }

    var authorInput = UI_$('#sfn-reply-author'), tagInput = UI_$('#sfn-reply-tag');
    var author = V.realm === 'Bảng Ngầm' ? 'Nick ẩn danh' : ((authorInput && authorInput.value.trim()) || getAutoUserName('Bảng Nổi'));
    var tag = V.realm === 'Bảng Ngầm' ? 'Ẩn danh' : ((tagInput && tagInput.value.trim()) || getAutoUserTag('Bảng Nổi'));
    var target = UI_$('#sfn-reply-target');
    var subOf = target && target.value !== '' ? Number(target.value) : null;

    // ★ Bước then chốt 1: trả lời của người chơi lập tức được lưu chắc chắn ở máy! Nội dung và các trả lời cũ tuyệt không mất!
    var previousReplies = clone(rec.post.replies || []);
    pushStateSnapshot(); // Ghi ảnh chụp để có thể hoàn tác bất cứ lúc nào
    var myReplyObj = {
      author: author,
      tag: tag,
      content: content.trim(),
      mine: true,
      subs: []
    };

    if (subOf != null && rec.post.replies[subOf]) {
      rec.post.replies[subOf].subs = rec.post.replies[subOf].subs || [];
      rec.post.replies[subOf].subs.push({ author: author, tag: tag, content: content.trim(), mine: true });
    } else {
      rec.post.replies = rec.post.replies || [];
      rec.post.replies.push(myReplyObj);
    }

    // Xóa ô nhập và lưu bền ở máy
    var ta = UI_$('#sfn-reply-content');
    try { persist(); } catch (e) { rec.post.replies = previousReplies; getChatHistory().pop(); throw e; }
    if (ta) ta.value = '';
    clearViewDraft('thread', rec.post.id);
    V.replyOpen = false;
    render();
    // Tầng mới nằm ở cuối (khi đảo ngược thì ở đầu), gửi xong đưa thẳng tới đó để xem
    if (subOf == null) scrollView(V.reverse ? 0 : 'bottom');
    toast('Đã đăng trả lời');

    // ★ Bước then chốt 2: khởi động tạo bất đồng bộ cục bộ cho một bài, kèm sách thế giới và trạng thái người chơi
    runThreadLiteReply(rec.post.id, rec, content.trim(), subOf, author, tag);
  }

  function doRawApply() {
    var ta = UI_$('#sfn-raw-text');
    var raw = ta ? ta.value : '';
    if (!raw.trim()) { toast('Nội dung trống', true); return; }
    var op = ERR ? ERR.op : 'refresh';
    var payload = ERR ? (ERR.payload || {}) : {};
    try {
      var parsed = extractForum(raw);
      var operationPostId = validateOperationResult(parsed, op, payload);
      pushStateSnapshot();
      if (op === 'search') {
        state = mergeForum(state, parsed);
        persist(); clearErr();
        var qRaw = String(payload.q || V.q || '').trim();
        var keywords = qRaw.toLowerCase().split(/\s+/).filter(Boolean);
        var scoredHits = [];
        if (keywords.length > 0) {
          REALMS.forEach(function (rn) {
            ((state.realms || {})[rn] || []).forEach(function (b) {
              (b.posts || []).forEach(function (p) {
                var title = (p.title || '').toLowerCase();
                var content = (p.content || '').toLowerCase();
                var score = 0;
                keywords.forEach(function (kw) {
                  if (title.indexOf(kw) >= 0) score += 10;
                  if (content.indexOf(kw) >= 0) score += 5;
                });
                if (score > 0) scoredHits.push({ realm: rn, board: b.name, post: p, score: score });
              });
            });
          });
          scoredHits.sort(function (a, b) { return b.score - a.score; });
        }
        V.hits = scoredHits; V.searchDone = true; V.q = qRaw;
        setView('search'); toast('Phân tích và gộp vào thành công');
      } else {
        state = mergeForum(state, parsed);
        persist(); clearErr();
        if (op === 'post') clearViewDraft('compose', null, { 'sfn-post-title': payload.title, 'sfn-post-content': payload.content });
        var pid = operationPostId;
        if (pid && findPost(pid)) { V.threadId = pid; setView('thread'); }
        else setView('home');
        toast('Phân tích và gộp vào thành công');
      }
    } catch (e) { toast((e && e.message) || 'Phân tích thất bại', true); }
  }

  function doExport() {
    try {
      var blob = new HOST.win.Blob([JSON.stringify(exportData(), null, 2)], { type: 'application/json' });
      var a = HOST.doc.createElement('a');
      var url = HOST.win.URL.createObjectURL(blob);
      a.href = url;
      a.download = 'du-lieu-dien-dan-' + todayDateStr() + '.json';
      HOST.doc.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { HOST.win.URL.revokeObjectURL(url); }, 1000);
      toast('Xuất thành công');
    } catch (e) { toast('Xuất thất bại', true); }
  }
  function exportData() {
    var exportedCfg = clone(cfg);
    exportedCfg.api.key = '';
    return { cfg: exportedCfg, state: clone(state), version: VERSION };
  }
  function applyImport(data, chatId, epoch, revision, importSeq) {
    if (DESTROYED || BUSY || !chatId || chatId !== getCurrentChatId() || chatId !== ACTIVE_CHAT_ID || epoch !== SESSION_EPOCH) throw new Error('Cuộc trò chuyện hoặc tác vụ đã thay đổi, hãy nhập lại');
    if ((revision != null && revision !== STATE_REVISION) || (importSeq != null && importSeq !== IMPORT_SEQ)) throw new Error('Trong lúc đọc tệp, dữ liệu hoặc lựa chọn nhập đã thay đổi, hãy nhập lại');
    if (!isRecord(data) || !data.state) throw new Error('Tệp không có save diễn đàn');
    assertSafeData(data);
    var nextState = normalizeState(data.state);
    if (!nextState) throw new Error('Định dạng save diễn đàn sai, chưa nhập');
    var nextCfg = data.cfg == null ? clone(cfg) : normalizeCfg(data.cfg);
    // An imported endpoint must never receive the current connection's secret.
    nextCfg.api = clone(cfg.api);
    var prevState = state, prevFault = storageFault, prevCfgRaw = hostStore().getItem(CFG_KEY);
    hostStore().setItem(CFG_KEY, JSON.stringify(nextCfg));
    pushStateSnapshot();
    state = nextState; storageFault = '';
    try { persist(); } catch (e) {
      state = prevState; storageFault = prevFault; getChatHistory().pop();
      try { if (prevCfgRaw == null) hostStore().removeItem(CFG_KEY); else hostStore().setItem(CFG_KEY, prevCfgRaw); } catch (restoreError) {}
      throw e;
    }
    cfg = nextCfg;
    SESSION_EPOCH++;
    resetViewState();
    V.view = 'home'; V.threadId = V.pmConvId = null; V.hits = []; V.searchDone = false; V.q = ''; V.board = null;
    V.realm = cfg.ui.realm; ERR = null;
    toast('Nhập thành công, cấu hình API hiện tại được giữ nguyên'); render();
  }
  function doImport() {
    var chatId = getCurrentChatId(), epoch = SESSION_EPOCH, revision = STATE_REVISION, importSeq = ++IMPORT_SEQ;
    var doc = HOST.doc, inp = doc.createElement('input');
    inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = function () {
      var f = inp.files && inp.files[0]; if (!f) return;
      if (f.size > 10 * 1024 * 1024) { toast('Tệp quá lớn, hãy chọn save nhỏ hơn 10 MB', true); return; }
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var data = JSON.parse(rd.result);
          applyImport(data, chatId, epoch, revision, importSeq);
        } catch (e) { toast(e.message || 'Định dạng tệp sai', true); }
      };
      rd.onerror = function () { toast('Không đọc được tệp', true); };
      rd.readAsText(f, 'utf-8');
    };
    inp.click();
  }

  /* ================= 17. Gắn kết, tọa độ chống bay ra ngoài và tự phục hồi ================= */
  function tickClock() {
    var d = new Date(), el = UI_$('#sfn-clock');
    if (el) el.textContent = pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  // Thuật toán chống bay ra ngoài tối thượng: kiểm tra vùng nhìn thấy thật, vượt biên thì cưỡng chế kéo về trong khung nhìn
  function applyPos() {
    var ph = UI_$('.sfn-phone');
    if (!ph) return;

    var winW = HOST.win.innerWidth || window.innerWidth || 1200;
    var winH = HOST.win.innerHeight || window.innerHeight || 800;

    if (!cfg.ui.pos || typeof cfg.ui.pos.l !== 'number' || typeof cfg.ui.pos.t !== 'number' ||
        cfg.ui.pos.l < -100 || cfg.ui.pos.l > winW - 80 || cfg.ui.pos.t < -50 || cfg.ui.pos.t > winH - 60) {
      ph.style.right = '14px';
      ph.style.top = '4vh';
      ph.style.left = 'auto';
      cfg.ui.pos = null;
      saveCfg();
      return;
    }

    var maxX = Math.max(10, winW - 80);
    var maxY = Math.max(10, winH - 48);
    ph.style.right = 'auto';
    ph.style.left = clampN(cfg.ui.pos.l, 8, maxX, 14) + 'px';
    ph.style.top = clampN(cfg.ui.pos.t, 2, maxY, 40) + 'px';
  }

  function applyBallPos() {
    var b = UI_$('#sfn-drag-ball');
    var bar = UI_$('#sfn-edge-bar');
    var winW = HOST.win.innerWidth || window.innerWidth || 390;
    var winH = HOST.win.innerHeight || window.innerHeight || 800;

    var targetTop = winH - 80;

    if (!cfg.ui.ballPos || typeof cfg.ui.ballPos.l !== 'number' || typeof cfg.ui.ballPos.t !== 'number' ||
        cfg.ui.ballPos.l > winW - 56 || cfg.ui.ballPos.t > winH - 56 || cfg.ui.ballPos.l < 0 || cfg.ui.ballPos.t < 0) {
      if (b) {
        b.classList.remove('is-dragged');
        b.style.left = '';
        b.style.top = '';
        b.style.right = '18px';
        b.style.bottom = '24px';
      }
      cfg.ui.ballPos = null;
      saveCfg();
      targetTop = winH - 80;
    } else {
      var maxX = winW - 56, maxY = winH - 56;
      if (b) {
        b.classList.add('is-dragged');
        b.style.right = 'auto';
        b.style.bottom = 'auto';
        b.style.left = clampN(cfg.ui.ballPos.l, 8, maxX, 18) + 'px';
        b.style.top = clampN(cfg.ui.ballPos.t, 8, maxY, winH - 80) + 'px';
      }
      targetTop = cfg.ui.ballPos.t;
    }

    // Đồng bộ vị trí thanh nhỏ ở mép: luôn khóa ở mép phải màn hình, trục Y theo biểu tượng, và kẹp chặt trong giới hạn trên dưới màn hình để chống bay ra ngoài
    if (bar) {
      var safeY = clampN(targetTop, 12, winH - 76, 120);
      bar.style.top = safeY + 'px';
    }
  }

  var drag = null;
  function dragStart(e) {
    if (e.button !== 0 || e.target.closest('[data-sfn-act]')) return;
    var ph = UI_$('.sfn-phone'); if (!ph) return;
    drag = { sx: e.clientX, sy: e.clientY, moved: false, ox: 0, oy: 0 };
    HOST.doc.addEventListener('pointermove', dragMove, true);
    HOST.doc.addEventListener('pointerup', dragEnd, true);
    e.preventDefault();
  }
  function dragMove(e) {
    if (!drag) return;
    var ph = UI_$('.sfn-phone'); if (!ph) return;
    if (!drag.moved) {
      if (Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) < 5) return;
      drag.moved = true;
      var r = ph.getBoundingClientRect();
      drag.ox = e.clientX - r.left; drag.oy = e.clientY - r.top;
      ph.style.right = 'auto'; ph.style.left = r.left + 'px'; ph.style.top = r.top + 'px';
    }
    var maxX = (HOST.win.innerWidth || 1200) - 72, maxY = (HOST.win.innerHeight || 800) - 48;
    ph.style.left = clampN(e.clientX - drag.ox, 72 - ph.offsetWidth, maxX, 16) + 'px';
    ph.style.top = clampN(e.clientY - drag.oy, 2, maxY, 16) + 'px';
  }
  function dragEnd() {
    if (!drag) return;
    var moved = drag.moved; drag = null;
    HOST.doc.removeEventListener('pointermove', dragMove, true);
    HOST.doc.removeEventListener('pointerup', dragEnd, true);
    if (moved) {
      var ph = UI_$('.sfn-phone'); if (!ph) return;
      var r = ph.getBoundingClientRect();
      cfg.ui.pos = { l: Math.round(r.left), t: Math.round(r.top) };
      saveCfg();
    }
  }

  // Sửa kéo thả chống khóa chết: phán định bằng độ dịch rất nhỏ, tuyệt không chặn cú click hợp lệ
  var ballDrag = null;
  function ballDragStart(e) {
    if (e.button !== 0) return;
    var b = UI_$('#sfn-drag-ball'); if (!b) return;
    ballDrag = { sx: e.clientX, sy: e.clientY, moved: false, ox: 0, oy: 0 };
    HOST.doc.addEventListener('pointermove', ballDragMove, true);
    HOST.doc.addEventListener('pointerup', ballDragEnd, true);
  }
  function ballDragMove(e) {
    if (!ballDrag) return;
    var b = UI_$('#sfn-drag-ball'); if (!b) return;
    var dist = Math.abs(e.clientX - ballDrag.sx) + Math.abs(e.clientY - ballDrag.sy);
    if (!ballDrag.moved) {
      if (dist < 6) return; // Cho phép tay run nhẹ trong phạm vi 6px khi click
      ballDrag.moved = true;
      var r = b.getBoundingClientRect();
      ballDrag.ox = e.clientX - r.left; ballDrag.oy = e.clientY - r.top;
    }
    var winW = HOST.win.innerWidth || window.innerWidth || 390;
    var winH = HOST.win.innerHeight || window.innerHeight || 800;
    var maxX = winW - 56, maxY = winH - 56;
    b.classList.add('is-dragged');
    b.style.right = 'auto'; b.style.bottom = 'auto';
    b.style.left = clampN(e.clientX - ballDrag.ox, 4, maxX, 16) + 'px';
    b.style.top = clampN(e.clientY - ballDrag.oy, 4, maxY, 16) + 'px';
    var bar = UI_$('#sfn-edge-bar');
    if (bar) {
      bar.style.top = clampN(e.clientY - ballDrag.oy, 12, winH - 76, 120) + 'px';
    }
  }
  function ballDragEnd() {
    if (!ballDrag) return;
    var moved = ballDrag.moved; ballDrag = null;
    HOST.doc.removeEventListener('pointermove', ballDragMove, true);
    HOST.doc.removeEventListener('pointerup', ballDragEnd, true);
    if (moved) {
      ballDraggedAt = Date.now();
      var b = UI_$('#sfn-drag-ball'); if (!b) return;
      var r = b.getBoundingClientRect();
      b.classList.add('is-dragged');
      cfg.ui.ballPos = { l: Math.round(r.left), t: Math.round(r.top) };
      saveCfg();
    }
  }

  // Hàm tự phục hồi công tắc tối thượng: bảo đảm DOM luôn sống, bấm lúc nào cũng chắc chắn bật/tắt được
  function toggle(force) {
    if (DESTROYED) return;
    if (getCurrentChatId() !== ACTIVE_CHAT_ID) syncChat();
    if (!root || !root.parentNode || !HOST.doc.getElementById('lhlv-forum-root')) {
      ensureMounted();
    }
    var ph = UI_$('.sfn-phone');
    if (!ph) return;

    var openNow = ph.dataset.open === '1';
    var next = force === undefined ? !openNow : !!force;
    ph.dataset.open = next ? '1' : '0';
    cfg.ui.open = next;
    saveCfg();

    if (next) {
      applyPos(); // Cưỡng chế kéo về vùng nhìn thấy
      render();
    }
  }

  function ensureMounted() {
    resetViewState();
    var doc = HOST.doc;
    try {
      var old = doc.getElementById('lhlv-forum-root');
      if (old && old.parentNode) old.parentNode.removeChild(old);
    } catch (e) {}

    var holder = doc.createElement('div');
    holder.innerHTML = SHELL_HTML;
    root = holder.firstElementChild;
    doc.body.appendChild(root);

    root.addEventListener('click', onClick, true);
    root.addEventListener('change', onChange, true);
    root.addEventListener('input', onInput, true);
    root.addEventListener('keydown', onKeydown, true);
    root.addEventListener('wheel', onWheel, { passive: false });

    if (clockTimer) clearInterval(clockTimer);
    clockTimer = setInterval(tickClock, 15000);

    if (elapsedTimer) clearInterval(elapsedTimer);
    elapsedTimer = setInterval(function () {
      if (!BUSY) return;
      var el = UI_$('#sfn-busy-el');
      if (el) el.textContent = Math.round((Date.now() - BUSY.started) / 1000) + 's';
    }, 1000);

    tickClock();

    var head = root.querySelector('.sfn-toprow');
    if (head) head.addEventListener('pointerdown', dragStart);

    var ball = root.querySelector('#sfn-drag-ball');
    if (ball) ball.addEventListener('pointerdown', ballDragStart);

    applyBallPos();
    applyPos();
  }

  function destroy() {
    if (DESTROYED) return;
    if (typeof resetViewState === 'function') resetViewState();
    DESTROYED = true;
    cancelRequests();
    chatWatchStops.splice(0).forEach(function (stop) { try { stop(); } catch (e) {} });
    if (chatWatchTimer) clearInterval(chatWatchTimer);
    clearTimeout(toast._t);
    clearTimeout(confirmArmed._t);
    dragEnd(); ballDragEnd();
    if (clockTimer) clearInterval(clockTimer);
    if (elapsedTimer) clearInterval(elapsedTimer);
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
    try {
      delete window.__LHLV_FORUM_LOADED__;
      delete window.__LHLV_FORUM_API__;
    } catch (e) {
      window.__LHLV_FORUM_LOADED__ = false;
    }
  }

  function watchChatChange() {
    if (!IN_ST) return;
    var evt = helperGlobal('eventOn');
    try {
      var events = typeof tavern_events !== 'undefined' ? tavern_events : helperObject('tavern_events');
      if (evt && events && events.CHAT_CHANGED) {
        var sub = evt(events.CHAT_CHANGED, syncChat);
        if (sub && typeof sub.stop === 'function') chatWatchStops.push(function () { sub.stop(); });
      }
    } catch (e) {}
    // Capability fallback and a second guard against missed host lifecycle events.
    chatWatchTimer = setInterval(syncChat, 1000);
  }

  ensureMounted();
  watchChatChange();
  window.addEventListener('pagehide', destroy, { once: true });
  if (cfg.ui.open) toggle(true);
  render();

  window.__LHLV_FORUM_LOADED__ = true;
  window.__LHLV_FORUM_API__ = {
    open: function () { toggle(true); },
    close: function () { toggle(false); },
    toggle: function () { toggle(); },
    resetPos: function () {
      cfg.ui.pos = null; cfg.ui.ballPos = null; saveCfg();
      applyPos(); applyBallPos();
      toast('Tọa độ đã đặt lại về vị trí mặc định');
    },
    destroy: destroy,
    version: VERSION
  };
})();
// LHNV-REMOTE-END
