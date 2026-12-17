// LHNV-REMOTE chest-gacha.js 7.11.21
// ═══════════════════════════════════════════════════════════════
// Mở Rương Báu Lạc Viên v1.0.0 — Luân Hồi Lạc Viên
// - Hoạt động độc lập 100% qua Nút bấm & tự gắn nóng vào __LHLV_EXTRA_HUB__ (nếu có)
// - Không đụng hay phụ thuộc cứng vào Mở Rộng Lạc Ấn
// - PRNG phần cứng crypto.getRandomValues + Khóa chống save-scum theo lượt
// - Mini-game Lật Bài Huyết Sắc cho Rương Đẫm Máu / Thẻ Đỏ Tươi & Bán Thẳng Rương
// ═══════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var VERSION = '1.0.0';
  var OVERLAY_ID = 'lhlv-chest-gacha-overlay';
  var STYLE_ID = 'lhlv-chest-gacha-style';
  var SEED_LOCK_KEY = 'lhlv_chest_seed_lock';
  var LS_SEED_LOCK_KEY = 'lhlv_chest_seed_lock_v1';
  var CHEST_LOCK_VAR = 'lhlv_chest_lock';
  var TOOL_ID = 'chest_gacha';

  var RARITY_14 = [
    'Bạch Sắc',
    'Lục Sắc',
    'Lam Sắc',
    'Tử Sắc',
    'Ám Tử',
    'Đạm Kim',
    'Kim Sắc',
    'Ám Kim',
    'Truyền Thuyết',
    'Sử Thi',
    'Thánh Linh',
    'Bất Hủ',
    'Khởi Nguyên',
    'Vĩnh Hằng'
  ];

  var RARITY_META = {
    'Bạch Sắc':      { color: '#d4d8df', bg: 'rgba(212,216,223,.12)', border: 'rgba(212,216,223,.45)', sellLvt: 300,    sellLht: 0 },
    'Lục Sắc':       { color: '#4ade80', bg: 'rgba(74,222,128,.12)',  border: 'rgba(74,222,128,.48)',  sellLvt: 1000,   sellLht: 0 },
    'Lam Sắc':       { color: '#38bdf8', bg: 'rgba(56,189,248,.14)',  border: 'rgba(56,189,248,.52)',  sellLvt: 3500,   sellLht: 0 },
    'Tử Sắc':        { color: '#c084fc', bg: 'rgba(192,132,252,.15)', border: 'rgba(192,132,252,.55)', sellLvt: 9000,   sellLht: 0 },
    'Ám Tử':         { color: '#9333ea', bg: 'rgba(147,51,234,.18)',  border: 'rgba(168,85,247,.58)',  sellLvt: 16000,  sellLht: 0 },
    'Đạm Kim':       { color: '#facc15', bg: 'rgba(250,204,21,.14)',  border: 'rgba(250,204,21,.52)',  sellLvt: 28000,  sellLht: 0 },
    'Kim Sắc':       { color: '#fbbf24', bg: 'rgba(251,191,36,.16)',  border: 'rgba(251,191,36,.62)',  sellLvt: 45000,  sellLht: 0 },
    'Ám Kim':        { color: '#f59e0b', bg: 'rgba(245,158,11,.18)',  border: 'rgba(245,158,11,.66)',  sellLvt: 70000,  sellLht: 0 },
    'Truyền Thuyết': { color: '#fb923c', bg: 'rgba(251,146,60,.18)',  border: 'rgba(251,146,60,.70)',  sellLvt: 120000, sellLht: 0 },
    'Sử Thi':        { color: '#f87171', bg: 'rgba(248,113,113,.18)', border: 'rgba(248,113,113,.70)', sellLvt: 220000, sellLht: 0 },
    'Thánh Linh':    { color: '#f472b6', bg: 'rgba(244,114,182,.18)', border: 'rgba(244,114,182,.72)', sellLvt: 400000, sellLht: 0 },
    'Bất Hủ':        { color: '#2dd4bf', bg: 'rgba(45,212,191,.18)',  border: 'rgba(45,212,191,.72)',  sellLvt: 0,      sellLht: 80 },
    'Khởi Nguyên':   { color: '#60a5fa', bg: 'rgba(96,165,250,.20)',  border: 'rgba(96,165,250,.78)',  sellLvt: 0,      sellLht: 250 },
    'Vĩnh Hằng':     { color: '#fde047', bg: 'linear-gradient(135deg,rgba(253,224,71,.22),rgba(192,132,252,.22))', border: 'rgba(253,224,71,.85)', sellLvt: 0, sellLht: 800 }
  };

  var CHEST_TYPE_MULT = {
    'Rương phổ thông': 1.0,
    'Rương tinh anh': 1.3,
    'Rương thủ lĩnh': 1.7,
    'Rương đẫm máu': 1.8,
    'Thẻ đỏ tươi': 1.8,
    'Rương thế giới': 2.5,
    'Rương hư không': 2.5
  };

  // ---------------- Host & Bridge Helpers ----------------
  function getHost() {
    try {
      if (window.parent && window.parent !== window && window.parent.document) {
        void window.parent.location.href;
        return { win: window.parent, doc: window.parent.document };
      }
    } catch (e) {}
    return { win: window, doc: document };
  }

  var HOST = getHost();

  function getApiFn(name) {
    try {
      if (typeof HOST.win[name] === 'function') return HOST.win[name];
    } catch (e) {}
    try {
      if (typeof window[name] === 'function') return window[name];
    } catch (e) {}
    return null;
  }

  function getStCtx() {
    try {
      if (HOST.win && HOST.win.SillyTavern && typeof HOST.win.SillyTavern.getContext === 'function') {
        return HOST.win.SillyTavern.getContext();
      }
    } catch (e) {}
    try {
      if (typeof SillyTavern !== 'undefined' && typeof SillyTavern.getContext === 'function') {
        return SillyTavern.getContext();
      }
    } catch (e) {}
    return null;
  }

  function getMvuApi() {
    try {
      if (HOST.win && HOST.win.Mvu) return HOST.win.Mvu;
    } catch (e) {}
    try {
      if (typeof Mvu !== 'undefined') return Mvu;
    } catch (e) {}
    return null;
  }

  function getExtraHub() {
    try {
      var h = HOST.win && HOST.win.__LHLV_EXTRA_HUB__;
      if (h && typeof h.registerTool === 'function') return h;
    } catch (e) {}
    try {
      var h2 = window.__LHLV_EXTRA_HUB__;
      if (h2 && typeof h2.registerTool === 'function') return h2;
    } catch (e) {}
    return null;
  }

  function notify(msg, title, type) {
    var kind = type || 'info';
    var t = null;
    try { t = HOST.win.toastr || window.toastr; } catch (e) {}
    if (t && typeof t[kind] === 'function') {
      try { t[kind](msg, title || '🎁 Mở Rương Báu'); return; } catch (e) {}
    }
    try { console.info('[Mở Rương Báu]', title || '', msg); } catch (e) {}
  }

  function isPlainObj(v) {
    return !!v && typeof v === 'object' && !Array.isArray(v);
  }

  function clone(v) {
    try { return JSON.parse(JSON.stringify(v)); } catch (e) { return v; }
  }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtNum(n) {
    var num = Math.round(Number(n) || 0);
    return num.toLocaleString('en-US');
  }

  function readStatData() {
    var mvu = getMvuApi();
    if (mvu && typeof mvu.getMvuData === 'function') {
      try {
        var getLast = getApiFn('getLastMessageId');
        var lastId = getLast ? getLast() : -1;
        if (Number.isInteger(lastId) && lastId >= 0) {
          var mdMsg = mvu.getMvuData({ type: 'message', message_id: lastId });
          if (mdMsg && isPlainObj(mdMsg.stat_data)) return mdMsg.stat_data;
        }
        var mdChat = mvu.getMvuData({ type: 'chat' });
        if (mdChat && isPlainObj(mdChat.stat_data)) return mdChat.stat_data;
      } catch (e) {}
    }
    var getVars = getApiFn('getVariables');
    if (getVars) {
      try {
        var gv = getVars({ type: 'chat' });
        if (gv && isPlainObj(gv.stat_data)) return gv.stat_data;
      } catch (e) {}
    }
    try {
      var ctx = getStCtx();
      if (ctx && ctx.chatMetadata && ctx.chatMetadata.variables && isPlainObj(ctx.chatMetadata.variables.stat_data)) {
        return ctx.chatMetadata.variables.stat_data;
      }
    } catch (e) {}
    return null;
  }

  function readChatVars() {
    var merged = {};
    try {
      var ctx = getStCtx();
      if (ctx && ctx.chatMetadata && isPlainObj(ctx.chatMetadata.variables)) {
        Object.assign(merged, ctx.chatMetadata.variables);
      }
    } catch (e) {}
    var getVars = getApiFn('getVariables');
    if (getVars) {
      try {
        var gv = getVars({ type: 'chat' });
        if (isPlainObj(gv)) Object.assign(merged, gv);
      } catch (e) {}
    }
    return merged;
  }

  function writeChatVar(key, val) {
    var ok = false;
    try {
      var ctx = getStCtx();
      if (ctx && ctx.chatMetadata) {
        if (!isPlainObj(ctx.chatMetadata.variables)) ctx.chatMetadata.variables = {};
        ctx.chatMetadata.variables[key] = val;
        if (typeof ctx.saveMetadataDebounced === 'function') ctx.saveMetadataDebounced();
        ok = true;
      }
    } catch (e) {}
    var insertFn = getApiFn('insertOrAssignVariables');
    if (insertFn) {
      try {
        var p = {};
        p[key] = val;
        insertFn(p, { type: 'chat' });
        ok = true;
      } catch (e) {}
    }
    return ok;
  }

  function getCurrentTurnContext() {
    var chatId = 'default';
    var lastUserMsgId = 0;
    try {
      var ctx = getStCtx();
      if (ctx && ctx.chatId) chatId = String(ctx.chatId);
      if (ctx && Array.isArray(ctx.chat)) {
        for (var i = ctx.chat.length - 1; i >= 0; i--) {
          if (ctx.chat[i] && ctx.chat[i].is_user) {
            lastUserMsgId = i;
            break;
          }
        }
      }
    } catch (e) {}
    var getLast = getApiFn('getLastMessageId');
    var getMsgs = getApiFn('getChatMessages');
    if (getLast && getMsgs) {
      try {
        var last = getLast();
        if (Number.isInteger(last) && last >= 0) {
          var users = getMsgs('0-' + last, { role: 'user' }) || [];
          if (users.length) {
            lastUserMsgId = users[users.length - 1].message_id;
          }
        }
      } catch (e) {}
    }
    return { chatId: chatId, lastUserMsgId: lastUserMsgId };
  }

  function sendToChatInput(cmdText, autoSend) {
    try {
      var doc = HOST.doc || document;
      var ta = doc.querySelector('#send_textarea');
      if (ta) {
        ta.value = cmdText;
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        ta.dispatchEvent(new Event('change', { bubbles: true }));
        ta.focus();
        if (autoSend) {
          var sendBtn = doc.querySelector('#send_but');
          if (sendBtn && typeof sendBtn.click === 'function') {
            sendBtn.click();
          }
        }
        return true;
      }
    } catch (e) {}
    var triggerFn = getApiFn('triggerSlash');
    if (triggerFn && autoSend) {
      try {
        triggerFn('/send ' + cmdText + '|/trigger');
        return true;
      } catch (e) {}
    }
    return false;
  }

  // ---------------- Core Game Rules (id=146 parity) ----------------
  function normalizeRarity(raw) {
    var s = String(raw || '').trim();
    if (!s) return 'Bạch Sắc';
    var low = s.toLowerCase();
    for (var i = 0; i < RARITY_14.length; i++) {
      if (RARITY_14[i].toLowerCase() === low) return RARITY_14[i];
    }
    if (/vĩnh hằng/.test(low)) return 'Vĩnh Hằng';
    if (/khởi nguyên/.test(low)) return 'Khởi Nguyên';
    if (/bất hủ/.test(low)) return 'Bất Hủ';
    if (/thánh linh/.test(low)) return 'Thánh Linh';
    if (/sử thi/.test(low)) return 'Sử Thi';
    if (/truyền thuyết|tím cam/.test(low)) return 'Truyền Thuyết';
    if (/ám kim/.test(low)) return 'Ám Kim';
    if (/đạm kim/.test(low)) return 'Đạm Kim';
    if (/kim|vàng|gold/.test(low)) return 'Kim Sắc';
    if (/ám tử/.test(low)) return 'Ám Tử';
    if (/tử|tím/.test(low)) return 'Tử Sắc';
    if (/lam|xanh dương|blue/.test(low)) return 'Lam Sắc';
    if (/lục|xanh lá|green/.test(low)) return 'Lục Sắc';
    return 'Bạch Sắc';
  }

  function upgradeRarity(rarity) {
    var norm = normalizeRarity(rarity);
    var idx = RARITY_14.indexOf(norm);
    if (idx < 0) return 'Lục Sắc';
    if (idx >= RARITY_14.length - 1) return RARITY_14[RARITY_14.length - 1];
    return RARITY_14[idx + 1];
  }

  function normalizeChestType(raw, name) {
    var low = (String(raw || '') + ' ' + String(name || '')).toLowerCase();
    if (/thẻ đỏ|scarlet/.test(low)) return 'Thẻ đỏ tươi';
    if (/đẫm máu|rương máu|rương đỏ/.test(low)) return 'Rương đẫm máu';
    if (/hư không/.test(low)) return 'Rương hư không';
    if (/thế giới/.test(low)) return 'Rương thế giới';
    if (/thủ lĩnh|boss/.test(low)) return 'Rương thủ lĩnh';
    if (/tinh anh/.test(low)) return 'Rương tinh anh';
    return 'Rương phổ thông';
  }

  function isBloodyChest(chest) {
    var t = String((chest && chest.type) || '');
    var n = String((chest && chest.name) || '');
    return /đẫm máu|thẻ đỏ/i.test(t + ' ' + n);
  }

  function isPlaceholder(v) {
    var s = String(v == null ? '' : v).trim();
    if (!s) return true;
    return /^(không|không\s*có|trống|none|n\/a|null|undefined|-+|\{\}|\[\]|chưa\s*rõ)$/i.test(s);
  }

  function extractChests(statData) {
    var sd = isPlainObj(statData) ? statData : {};
    var box = sd['Kho rương báu'] || sd['Kho Rương Báu'];
    if (!isPlainObj(box)) return [];
    var out = [];
    var keys = Object.keys(box);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (k === '$meta') continue;
      var entry = box[k];
      if (!isPlainObj(entry)) continue;
      var name = String(entry['Danh xưng'] || entry['Danh Xưng'] || entry['Tên'] || k).trim();
      if (isPlaceholder(name)) continue;
      var qtyRaw = entry['Số lượng'] !== undefined ? entry['Số lượng'] : entry['Số Lượng'];
      var qty = qtyRaw === undefined ? 1 : Math.floor(Number(qtyRaw));
      if (!Number.isFinite(qty) || qty <= 0) continue;
      var rarity = normalizeRarity(entry['Phẩm chất'] || entry['Phẩm Chất'] || entry['Độ hiếm']);
      var cType = normalizeChestType(entry['Loại rương'] || entry['Loại Rương'] || entry['Loại'], name);
      var world = String(entry['Nguồn gốc thế giới'] || entry['Nguồn Gốc Thế Giới'] || '').trim();
      var enemy = String(entry['Nguồn gốc kẻ địch'] || entry['Nguồn Gốc Kẻ Địch'] || '').trim();
      var desc = String(entry['Mô tả'] || entry['Mô Tả'] || '').trim();
      var effText = String(entry['Hiệu ứng'] || entry['Hiệu Ứng'] || '').trim();
      if (!desc && effText) desc = effText;
      else if (effText && /\[KHÓA/i.test(effText) && !/\[KHÓA/i.test(desc)) desc = desc + ' ' + effText;
      var tierLocked = /\[KHÓA(?:\s*CỨNG)?\s*VỊ\s*GIAI/i.test(desc + ' ' + name);
      out.push({
        key: k,
        name: name,
        rarity: rarity,
        type: cType,
        world: isPlaceholder(world) ? 'Chưa rõ' : world,
        enemy: isPlaceholder(enemy) ? 'Không rõ' : enemy,
        desc: desc,
        qty: qty,
        isTierLocked: tierLocked,
        isBloody: isBloodyChest({ type: cType, name: name })
      });
    }
    return out;
  }

  function isBrokenItem(item) {
    var raw = String((item && typeof item === 'object' && (item['Độ bền'] || item['Độ Bền'])) || '').trim();
    if (!raw || /bất\s*hoại|vĩnh\s*cửu/i.test(raw)) return false;
    var m = raw.match(/(\d+)\s*\/\s*(\d+)/);
    if (!m) return false;
    var cur = Number(m[1]), mx = Number(m[2]);
    return mx > 0 && cur <= 0;
  }

  function collectLuckBonusFromMap(bonuses, data, mult) {
    if (!data || typeof data !== 'object') return;
    var scaleVal = function (n) {
      if (!Number.isFinite(n) || n === 0) return 0;
      return mult === 0.5 ? Math.floor(n / 2) : Math.round(n * (mult || 1));
    };
    if (data['May mắn'] !== undefined) {
      bonuses.total += scaleVal(Number(data['May mắn']));
      return;
    }
    var attrName = String(data['Thuộc tính'] || data['Thuộc Tính'] || '').trim().toLowerCase();
    if (attrName === 'may mắn' || attrName === 'luk') {
      bonuses.total += scaleVal(Number(data['Giá trị'] !== undefined ? data['Giá trị'] : data['Giá Trị']));
    }
  }

  function collectLuckBonusFromText(bonuses, text) {
    if (!text) return 0;
    var s = String(text).replace(/(?:yêu\s*cầu|cần|điều\s*kiện|đòi\s*hỏi|tối\s*thiểu)[^,.;()\n]*/gi, '');
    var hits = 0;
    var m1 = s.matchAll(/May\s*mắn\s*(?:[:：]\s*|tăng\s*)?([+-]\s*\d+)(?![\d.,]*\s*%)/gi);
    for (var match of m1) {
      var v = Number(match[1].replace(/\s+/g, ''));
      if (Number.isFinite(v)) { bonuses.total += v; hits++; }
    }
    var m2 = s.matchAll(/([+-]\s*\d+)(?![\d.,]*\s*%)\s*(?:điểm\s*)?(?:May\s*mắn|\bLUK\b)(?!\s*[:：]?\s*[+-]\s*\d)/gi);
    for (var match2 of m2) {
      var v2 = Number(match2[1].replace(/\s+/g, ''));
      if (Number.isFinite(v2)) { bonuses.total += v2; hits++; }
    }
    var m3 = s.matchAll(/(?:^|[|,;.\s(\[])\bLUK\b\s*[:：]?\s*([+-]\s*\d+)(?![\d.,]*\s*%)/gi);
    for (var match3 of m3) {
      var v3 = Number(match3[1].replace(/\s+/g, ''));
      if (Number.isFinite(v3)) { bonuses.total += v3; hits++; }
    }
    return hits;
  }

  function collectLuckFromEquipItem(bonuses, item) {
    if (!item || typeof item !== 'object') return;
    if (isBrokenItem(item)) return;
    collectLuckBonusFromMap(bonuses, item['Cộng thuộc tính'], 1);
    collectLuckBonusFromMap(bonuses, item['Cộng thuộc tính phụ'], 1);
    collectLuckBonusFromMap(bonuses, item['Thuộc tính cộng thêm'], 1);
    var aff = item['Phụ tố'];
    if (typeof aff === 'string') {
      collectLuckBonusFromText(bonuses, aff);
    } else if (Array.isArray(aff)) {
      for (var ai = 0; ai < aff.length; ai++) {
        var entry = aff[ai];
        if (typeof entry === 'string') {
          collectLuckBonusFromText(bonuses, entry);
        } else if (isPlainObj(entry)) {
          var stStr = String(entry['Chỉ số'] || '');
          var descStr = String((entry['Hiệu ứng'] || '') + ' ' + (entry['Mô tả'] || '')).trim();
          var got = stStr ? collectLuckBonusFromText(bonuses, stStr) : 0;
          if (got === 0 && descStr) collectLuckBonusFromText(bonuses, descStr);
        }
      }
    } else if (isPlainObj(aff)) {
      var aKeys = Object.keys(aff);
      for (var i = 0; i < aKeys.length; i++) {
        var ak = aKeys[i];
        var av = aff[ak];
        if (/may\s*mắn|\bluk\b/i.test(ak) && typeof av === 'number') {
          bonuses.total += av;
        } else if (typeof av === 'string') {
          collectLuckBonusFromText(bonuses, av);
        } else if (isPlainObj(av)) {
          if (/may\s*mắn|\bluk\b/i.test(ak) && Number.isFinite(Number(av['Giá trị']))) {
            bonuses.total += Number(av['Giá trị']);
          } else {
            var s1Str = String(av['Chỉ số'] || '');
            var d1Str = String((av['Hiệu ứng'] || '') + ' ' + (av['Mô tả'] || '')).trim();
            var gotObj = s1Str ? collectLuckBonusFromText(bonuses, s1Str) : 0;
            if (gotObj === 0 && d1Str) collectLuckBonusFromText(bonuses, d1Str);
          }
        }
      }
    }
    var gems = item['Bảo thạch'] || item['Khảm Nạm'];
    if (Array.isArray(gems)) {
      for (var gi = 0; gi < gems.length; gi++) {
        var gm = gems[gi];
        if (typeof gm === 'string') {
          collectLuckBonusFromText(bonuses, gm);
        } else if (isPlainObj(gm)) {
          var gSt = String(gm['Chỉ số'] || '');
          var gDesc = String((gm['Hiệu ứng'] || '') + ' ' + (gm['Mô tả'] || '')).trim();
          var gGot = gSt ? collectLuckBonusFromText(bonuses, gSt) : 0;
          if (gGot === 0 && gDesc) collectLuckBonusFromText(bonuses, gDesc);
        }
      }
    } else if (typeof gems === 'string' && gems.trim()) {
      collectLuckBonusFromText(bonuses, gems);
    }
    var eff = item['Hiệu ứng'];
    if (typeof eff === 'string') {
      collectLuckBonusFromText(bonuses, eff);
    } else if (isPlainObj(eff)) {
      Object.values(eff).forEach(function (ev) {
        if (typeof ev === 'string') collectLuckBonusFromText(bonuses, ev);
      });
    }
  }

  function computeEffectiveLuck(statData) {
    var sd = isPlainObj(statData) ? statData : {};
    var mc = sd['Nhân vật chính'] || sd['Nhân Vật Chính'];
    if (!isPlainObj(mc)) return 5;
    var stats = mc['Bảng chỉ số'];
    if (!isPlainObj(stats)) return 5;
    var lv = stats['Lục vi'];
    var realLv = stats['Lục vi chân thực'];
    var base = 5;
    var rn = realLv ? Number(realLv['May mắn']) : NaN;
    var n = lv ? Number(lv['May mắn']) : NaN;
    if (Number.isFinite(rn) && rn > 0) base = rn;
    else if (Number.isFinite(n)) base = n;

    var bonuses = { total: 0 };
    var nc = mc['Nghề chính'];
    if (isPlainObj(nc)) {
      if ('Cộng thuộc tính chính' in nc || 'Cộng thuộc tính phụ' in nc || 'Danh xưng' in nc) {
        collectLuckBonusFromMap(bonuses, nc['Cộng thuộc tính chính'], 1);
        collectLuckBonusFromMap(bonuses, nc['Cộng thuộc tính phụ'], 1);
      } else {
        Object.values(nc).forEach(function (j) {
          if (isPlainObj(j)) {
            collectLuckBonusFromMap(bonuses, j['Cộng thuộc tính chính'], 1);
            collectLuckBonusFromMap(bonuses, j['Cộng thuộc tính phụ'], 1);
          }
        });
      }
    }
    var nkn = mc['Nghề kiêm nhiệm'];
    if (isPlainObj(nkn)) {
      Object.values(nkn).forEach(function (j) {
        if (isPlainObj(j)) {
          collectLuckBonusFromMap(bonuses, j['Cộng thuộc tính chính'], 0.5);
          collectLuckBonusFromMap(bonuses, j['Cộng thuộc tính phụ'], 0.5);
        }
      });
    }
    var ht = mc['Huyết thống'];
    if (isPlainObj(ht)) {
      Object.values(ht).forEach(function (bl) {
        if (isPlainObj(bl)) collectLuckBonusFromMap(bonuses, bl['Cộng thuộc tính'], 1);
      });
    }
    var equip = mc['Trang bị'];
    if (isPlainObj(equip)) {
      Object.values(equip).forEach(function (item) {
        collectLuckFromEquipItem(bonuses, item);
      });
    }
    return base + bonuses.total;
  }

  function extractCurrencies(statData) {
    var sd = isPlainObj(statData) ? statData : {};
    var mc = sd['Nhân vật chính'] || sd['Nhân Vật Chính'] || {};
    var res = isPlainObj(mc['Tài nguyên']) ? mc['Tài nguyên'] : {};
    var info = isPlainObj(mc['Thông tin cơ bản']) ? mc['Thông tin cơ bản'] : {};
    var lvt = Number(res['Lạc Viên Tệ'] !== undefined ? res['Lạc Viên Tệ'] : (info['Tiền Lạc Viên'] !== undefined ? info['Tiền Lạc Viên'] : 0));
    var lht = Number(res['Linh hồn Tệ'] !== undefined ? res['Linh hồn Tệ'] : (info['Tiền Linh Hồn'] !== undefined ? info['Tiền Linh Hồn'] : 0));
    return {
      lvt: Number.isFinite(lvt) ? lvt : 0,
      lht: Number.isFinite(lht) ? lht : 0
    };
  }

  function extractPlayerTierInfo(statData) {
    var sd = isPlainObj(statData) ? statData : {};
    var mc = sd['Nhân vật chính'] || sd['Nhân Vật Chính'] || {};
    var info = isPlainObj(mc['Thông tin cơ bản']) ? mc['Thông tin cơ bản'] : (isPlainObj(mc['Thông Tin Cơ Bản']) ? mc['Thông Tin Cơ Bản'] : {});
    var raw = String(info['Vị giai'] || info['Vị Giai'] || 'Nhất giai').trim();
    var low = raw.toLowerCase();
    var tierIndex = 1;
    var matched = false;
    var map = [
      ['vô thượng chi cảnh', 13],
      ['thập tam giai', 13],
      ['đỉnh phong chí cường', 12],
      ['thập nhị giai', 12],
      ['chí cường', 11],
      ['thập nhất giai', 11],
      ['tuyệt cường', 10],
      ['thập giai', 10],
      ['cửu giai', 9],
      ['bát giai', 8],
      ['thất giai', 7],
      ['lục giai', 6],
      ['ngũ giai', 5],
      ['tứ giai', 4],
      ['tam giai', 3],
      ['nhị giai', 2],
      ['nhất giai', 1]
    ];
    for (var i = 0; i < map.length; i++) {
      if (low.indexOf(map[i][0]) !== -1) {
        tierIndex = map[i][1];
        matched = true;
        break;
      }
    }
    if (!matched) {
      var nm = low.match(/\b(?:g|giai|bậc|tier)\s*(\d{1,2})\b/i) || low.match(/^(\d{1,2})\s*giai\b/i);
      if (nm) {
        var nVal = parseInt(nm[1], 10);
        if (Number.isFinite(nVal)) {
          tierIndex = Math.max(1, Math.min(13, nVal));
        }
      }
    }
    return { label: raw || 'Nhất giai', tierIndex: tierIndex };
  }

  function isChestTierLocked(chest) {
    if (!chest) return false;
    return !!(chest.isTierLocked || /\[KHÓA(?:\s*CỨNG)?\s*VỊ\s*GIAI/i.test(String(chest.desc || '') + ' ' + String(chest.name || '')));
  }

  function isNoLhtLockedChest(r) {
    if (!r || !isChestTierLocked(r)) return false;
    var txt = String(r.desc || '') + ' ' + String(r.name || '');
    return /nhất\s*giai|nhị\s*giai|tam\s*giai|\bG[1-3]\b|cấm\s*rớt\s*linh\s*hồn\s*tệ|lht\s*=\s*0/i.test(txt);
  }

  function getLuckTier(luck) {
    var L = Number(luck);
    if (!Number.isFinite(L)) L = 5;
    if (L < 0) {
      return {
        code: 'cursed',
        name: 'Lời Nguyền Huyết Quang',
        flashRate: 0,
        flashThresh: 101,
        mutateRate: 0,
        mutateThresh: 101,
        autoFlash: false,
        doubleLoot: false,
        note: 'Bắt buộc ra rác + bẫy nổ/độc/nguyền rủa'
      };
    }
    if (L <= 4) {
      return {
        code: 'phitu',
        name: 'Phi Tù Tuyệt Đối',
        flashRate: 1,
        flashThresh: 100,
        mutateRate: 0,
        mutateThresh: 101,
        autoFlash: false,
        doubleLoot: false,
        note: '90% ra vật liệu vụn/tiền lẻ; chỉ 1% Chớp Sáng (≥100)'
      };
    }
    if (L <= 10) {
      return {
        code: 'normal',
        name: 'Người Thường',
        flashRate: 10,
        flashThresh: 91,
        mutateRate: 0,
        mutateThresh: 101,
        autoFlash: false,
        doubleLoot: false,
        note: 'Phân bố ngẫu nhiên chuẩn; 10% Chớp Sáng (≥91)'
      };
    }
    if (L <= 25) {
      return {
        code: 'auhoang',
        name: 'Âu Hoàng Sơ Cấp',
        flashRate: 25,
        flashThresh: 76,
        mutateRate: 0,
        mutateThresh: 101,
        autoFlash: false,
        doubleLoot: false,
        note: 'Hầu như không ra rác; 25% Chớp Sáng ra đồ Boss (≥76)'
      };
    }
    if (L <= 50) {
      return {
        code: 'duacon',
        name: 'Đứa Con Của Vị Diện',
        flashRate: 45,
        flashThresh: 56,
        mutateRate: 10,
        mutateThresh: 91,
        autoFlash: false,
        doubleLoot: true,
        note: 'Rớt nhiều món (2–3 món); 45% Chớp Sáng (≥56); 10% Đột Biến (≥91)'
      };
    }
    if (L <= 149) {
      return {
        code: 'chuate',
        name: 'Chúa Tể Vận Mệnh',
        flashRate: 75,
        flashThresh: 26,
        mutateRate: 20,
        mutateThresh: 81,
        autoFlash: false,
        doubleLoot: true,
        note: '75% Chớp Sáng cực phẩm (≥26) + kỹ năng/huyết thống mạnh; 20% Đột Biến (≥81)'
      };
    }
    return {
      code: 'chantruc',
      name: 'May Mắn Chân Thực · Tâm Tưởng Sự Thành',
      flashRate: 100,
      flashThresh: 1,
      mutateRate: 50,
      mutateThresh: 51,
      autoFlash: true,
      doubleLoot: true,
      note: '100% Chớp Sáng Tâm Tưởng Sự Thành + 50% Đột Biến thăng phẩm (≥51)'
    };
  }

  function calcChestSellPrice(chest) {
    var rarity = normalizeRarity(chest && chest.rarity);
    var meta = RARITY_META[rarity] || RARITY_META['Bạch Sắc'];
    var cType = normalizeChestType(chest && chest.type, chest && chest.name);
    var mult = CHEST_TYPE_MULT[cType] || 1.0;
    if (meta.sellLht > 0) {
      return {
        amount: Math.max(1, Math.round(meta.sellLht * mult)),
        currency: 'Linh hồn Tệ'
      };
    }
    var raw = Math.round((meta.sellLvt * mult) / 10) * 10;
    return {
      amount: Math.max(50, raw),
      currency: 'Lạc Viên Tệ'
    };
  }

  // ---------------- Hardware PRNG & Anti Save-Scum Lock ----------------
  function cryptoRand100() {
    var c = null;
    try { c = HOST.win.crypto || window.crypto; } catch (e) {}
    if (c && typeof c.getRandomValues === 'function') {
      var buf = new Uint32Array(1);
      var limit = Math.floor(4294967296 / 100) * 100;
      while (true) {
        c.getRandomValues(buf);
        if (buf[0] < limit) return (buf[0] % 100) + 1;
      }
    }
    return Math.floor(Math.random() * 100) + 1;
  }

  function loadSeedLockMap(turnCtx) {
    var turnTag = turnCtx.chatId + '::' + turnCtx.lastUserMsgId + '::';
    var map = {};
    try {
      var vars = readChatVars();
      if (vars && vars[SEED_LOCK_KEY]) {
        var parsed = JSON.parse(vars[SEED_LOCK_KEY]);
        if (isPlainObj(parsed)) {
          Object.keys(parsed).forEach(function (k) {
            if (k.indexOf(turnTag) === 0) map[k] = parsed[k];
          });
        }
      }
    } catch (e) {}
    try {
      var ls = HOST.win.localStorage || window.localStorage;
      var rawLs = ls ? ls.getItem(LS_SEED_LOCK_KEY) : null;
      if (rawLs) {
        var parsedLs = JSON.parse(rawLs);
        if (isPlainObj(parsedLs)) {
          Object.keys(parsedLs).forEach(function (k) {
            if (k.indexOf(turnTag) === 0 && !map[k]) map[k] = parsedLs[k];
          });
        }
      }
    } catch (e) {}
    return map;
  }

  function saveSeedLockMap(map) {
    var serialized = JSON.stringify(map || {});
    writeChatVar(SEED_LOCK_KEY, serialized);
    try {
      var ls = HOST.win.localStorage || window.localStorage;
      if (ls) ls.setItem(LS_SEED_LOCK_KEY, serialized);
    } catch (e) {}
  }

  function clearSeedLocksForEntries(lockKeys) {
    if (!Array.isArray(lockKeys) || !lockKeys.length) return;
    var turnCtx = getCurrentTurnContext();
    var map = loadSeedLockMap(turnCtx);
    lockKeys.forEach(function (lk) { delete map[lk]; });
    saveSeedLockMap(map);
  }

  function clearSeedLocksForChestKeys(chestKeys) {
    if (!Array.isArray(chestKeys) || !chestKeys.length) return;
    var turnCtx = getCurrentTurnContext();
    var map = loadSeedLockMap(turnCtx);
    Object.keys(map).forEach(function (k) {
      for (var i = 0; i < chestKeys.length; i++) {
        if (k.indexOf('::' + chestKeys[i] + '::') !== -1) {
          delete map[k];
          break;
        }
      }
    });
    saveSeedLockMap(map);
  }

  function readWritableMvuData(mvu) {
    if (!mvu || typeof mvu.getMvuData !== 'function') return null;
    var getLast = getApiFn('getLastMessageId');
    var lastId = 'latest';
    if (getLast) {
      try {
        var lid = getLast();
        if (Number.isInteger(lid) && lid >= 0) lastId = lid;
      } catch (e) {}
    }
    if (lastId !== 'latest') {
      try {
        var mdMsg = mvu.getMvuData({ type: 'message', message_id: lastId });
        if (isPlainObj(mdMsg) && isPlainObj(mdMsg.stat_data)) {
          return { mvuData: mdMsg, lastId: lastId, hasMsgScope: true };
        }
      } catch (e) {}
    }
    try {
      var mdChat = mvu.getMvuData({ type: 'chat' });
      if (isPlainObj(mdChat) && isPlainObj(mdChat.stat_data)) {
        return { mvuData: mdChat, lastId: lastId, hasMsgScope: false };
      }
    } catch (e) {}
    return null;
  }

  function normalizeAffixes(raw) {
    var out = [];
    var pushClean = function (title, stat, desc) {
      var t = String(title == null ? '' : title).trim().slice(0, 120);
      var s = String(stat == null ? '' : stat).trim().slice(0, 120);
      var d = String(desc == null ? '' : desc).trim().slice(0, 240);
      if (!t && !s) return;
      if (isPlaceholder(t) && isPlaceholder(s)) return;
      out.push({ 'Danh xưng': t || s, 'Chỉ số': s || t, 'Mô tả': d });
    };
    var parseLine = function (str) {
      var txt = String(str == null ? '' : str).trim();
      if (!txt || isPlaceholder(txt)) return;
      var m = txt.match(/^([^:\n—–]{1,50}?)\s*(?::|：|—|–)\s+(.+)$/);
      if (m) pushClean(m[1], m[2], '');
      else pushClean(txt, txt, '');
    };
    if (Array.isArray(raw)) {
      raw.forEach(function (entry) {
        if (out.length >= 10) return;
        if (typeof entry === 'string') parseLine(entry);
        else if (isPlainObj(entry)) {
          pushClean(
            entry['Danh xưng'] || entry['Danh Xưng'] || entry['Tên'] || entry.name,
            entry['Chỉ số'] || entry['Chỉ Số'] || entry['Hiệu ứng'] || entry['Giá trị'],
            entry['Mô tả'] || entry['Mô Tả']
          );
        }
      });
    } else if (isPlainObj(raw)) {
      Object.keys(raw).forEach(function (k) {
        if (out.length >= 10) return;
        var val = raw[k];
        if (isPlainObj(val)) {
          pushClean(k, val['Chỉ số'] || val['Chỉ Số'] || val['Hiệu ứng'] || val['Giá trị'] || '', val['Mô tả'] || val['Mô Tả'] || '');
        } else {
          pushClean(k, String(val == null ? '' : val), '');
        }
      });
    } else if (typeof raw === 'string' && raw.trim() && !isPlaceholder(raw)) {
      raw.split(/[;\n]+/).forEach(function (seg) {
        if (out.length < 10) parseLine(seg);
      });
    }
    return out.slice(0, 10);
  }

  function normalizeGems(raw) {
    if (!raw) return [];
    if (Array.isArray(raw)) {
      return raw.map(function (x) { return String(x == null ? '' : x).trim().slice(0, 120); })
        .filter(function (s) { return s && !isPlaceholder(s); })
        .slice(0, 10);
    }
    if (typeof raw === 'string' && raw.trim() && !isPlaceholder(raw)) {
      return raw.split(/[;,\n]+/).map(function (x) { return x.trim().slice(0, 120); })
        .filter(function (s) { return s && !isPlaceholder(s); })
        .slice(0, 10);
    }
    return [];
  }

  function evaluateChestOutcome(chest, tier, rollFlash, rollMutate) {
    var isCursed = tier.code === 'cursed';
    var isFlash = false;
    var isMutated = false;

    if (isCursed) {
      isFlash = false;
      isMutated = false;
    } else if (tier.autoFlash) {
      isFlash = true;
      if (tier.mutateRate >= 100) {
        isMutated = true;
      } else if (tier.mutateRate > 0) {
        isMutated = rollMutate >= tier.mutateThresh;
      }
    } else {
      isFlash = rollFlash >= tier.flashThresh;
      if (isFlash && tier.mutateRate > 0) {
        isMutated = rollMutate >= tier.mutateThresh;
      }
    }

    var tierLocked = isChestTierLocked(chest);
    var baseRarity = normalizeRarity(chest.rarity);
    var finalRarity = (isMutated && !tierLocked) ? upgradeRarity(chest.rarity) : baseRarity;
    var outcomeCode = isCursed ? 'cursed' : (isMutated ? 'mutate' : (isFlash ? 'flash' : 'normal'));
    var outcomeLabel = isCursed
      ? '💀 Lời Nguyền Huyết Quang (Rác + Bẫy)'
      : (isMutated
        ? (tierLocked
          ? ('✨ CHỚP SÁNG ĐẶC BIỆT (Khóa Vị Giai · ' + finalRarity + ')')
          : (baseRarity === finalRarity ? ('⚡ ĐỘT BIẾN ĐỈNH PHONG (' + finalRarity + ')') : ('⚡ ĐỘT BIẾN NÂNG PHẨM (' + baseRarity + ' → ' + finalRarity + ')')))
        : (isFlash ? '✨ CHỚP SÁNG (Thiểm Quang Cực Phẩm)' : '📦 Mở Thường (Ánh Sáng Nhạt)'));

    return {
      isCursed: isCursed,
      isFlash: isFlash,
      isMutated: isMutated,
      isTierLocked: tierLocked,
      finalRarity: finalRarity,
      outcomeCode: outcomeCode,
      outcomeLabel: outcomeLabel,
      doubleLoot: !!tier.doubleLoot && !isCursed
    };
  }

  function rollChestDeterministic(chest, unitIndex, effectiveLuck, turnCtx, rngFn) {
    var rng = typeof rngFn === 'function' ? rngFn : cryptoRand100;
    var tier = getLuckTier(effectiveLuck);
    var lockKey = turnCtx.chatId + '::' + turnCtx.lastUserMsgId + '::' + chest.key + '::' + unitIndex + '::L' + effectiveLuck;
    var map = loadSeedLockMap(turnCtx);
    var rec = map[lockKey];

    if (!isPlainObj(rec) || !Number.isFinite(rec.rollFlash)) {
      rec = {
        rollFlash: tier.autoFlash || tier.code === 'cursed' ? null : rng(),
        rollMutate: tier.mutateRate > 0 && tier.mutateRate < 100 ? rng() : null,
        cardChoice: null,
        ts: Date.now()
      };
      // Always store numeric rollFlash if autoFlash/cursed? keep null to distinguish auto vs dice,
      // or store a fallback display number 100 for auto so UI/tests always have clean audit state.
      if (rec.rollFlash === null) rec.rollFlash = tier.code === 'cursed' ? 0 : 100;
      map[lockKey] = rec;
      saveSeedLockMap(map);
    }

    var ev = evaluateChestOutcome(chest, tier, rec.rollFlash, rec.rollMutate);
    return {
      lockKey: lockKey,
      chestKey: chest.key,
      unitIndex: unitIndex,
      name: chest.name,
      rarity: chest.rarity,
      type: chest.type,
      world: chest.world,
      enemy: chest.enemy,
      desc: String(chest.desc || '').trim(),
      isBloody: chest.isBloody,
      isTierLocked: ev.isTierLocked,
      luck: effectiveLuck,
      tier: tier,
      rollFlash: rec.rollFlash,
      rollMutate: rec.rollMutate,
      cardChoice: rec.cardChoice,
      isCursed: ev.isCursed,
      isFlash: ev.isFlash,
      isMutated: ev.isMutated,
      finalRarity: ev.finalRarity,
      outcomeCode: ev.outcomeCode,
      outcomeLabel: ev.outcomeLabel,
      doubleLoot: ev.doubleLoot
    };
  }

  function setCardChoiceOnLock(lockKey, cardIdx) {
    var turnCtx = getCurrentTurnContext();
    var map = loadSeedLockMap(turnCtx);
    if (isPlainObj(map[lockKey])) {
      map[lockKey].cardChoice = cardIdx;
      saveSeedLockMap(map);
    }
  }

  function formatLockPayload(results, effectiveLuck, tempBuff, playerTier) {
    if (!results || !results.length) return '';
    var tier = getLuckTier(effectiveLuck);
    var pTier = (playerTier && playerTier.label) ? playerTier : extractPlayerTierInfo(readStatData());
    var forbidLhtAll = pTier.tierIndex <= 3 || (results.length > 0 && results.every(isNoLhtLockedChest));
    var hasPartialNoLht = !forbidLhtAll && results.some(isNoLhtLockedChest);
    var lhtRuleSuffix = forbidLhtAll
      ? ' TUYỆT ĐỐI CẤM sinh Linh hồn Tệ (LHT = 0) — tiền thưởng chỉ dùng Lạc Viên Tệ đúng tầm giai!'
      : (hasPartialNoLht
        ? ' Riêng các rương gắn [CẤM LHT = 0] tuyệt đối không sinh Linh hồn Tệ (các rương bậc cao khác trong lô vẫn sinh LHT bình thường).'
        : '');
    var lines = [
      'CHẾ ĐỘ: MỞ RƯƠNG BÁU ĐÃ KHÓA KẾT QUẢ TỪ UI (CẤM tự roll lại bằng kho lhlv_dice):',
      'Vị giai Khế Ước Giả: ' + pTier.label + ' | May Mắn áp dụng: ' + effectiveLuck + (tempBuff > 0 ? ' (đã cộng +' + tempBuff + ' buff tạm)' : '') + ' | Bậc: ' + tier.name + ' | Chớp Sáng: ' + tier.flashRate + '% (Ngưỡng ≥ ' + tier.flashThresh + ')' + (tier.mutateRate > 0 ? ' | Đột Biến: ' + tier.mutateRate + '% (Ngưỡng ≥ ' + tier.mutateThresh + ')' : ''),
      'Số rương mở trong lượt: ' + results.length + ' rương. Bắt buộc tuân thủ nguyên tắc 70%–80% vật phẩm khớp chặt [Nguồn Gốc Kẻ Địch + Nguồn Gốc Thế Giới + Mô Tả Rương] (trừ May Mắn >= 150 Tâm Tưởng Sự Thành) và ghi rõ tên rương đã mở cùng toàn bộ vật phẩm/tiền tệ nhận được trong chính văn để MVU cập nhật.',
      'QUY TẮC SÀN CHỚP SÁNG & KHÓA VỊ GIAI: Khi rương nổ ✨ CHỚP SÁNG / ⚡ ĐỘT BIẾN, CẤM chỉ cho phôi/nguyên liệu vụn hay bình thuốc thường — bắt buộc có ít nhất 1 Trang bị hoàn chỉnh (đủ Vị trí trang bị + chỉ số + 2–3 Phụ tố thực chiến) hoặc 1 Quyển Kỹ Năng / Huyết Thống / Thiên Phú / Đạo Cụ Cực Phẩm đúng [Phẩm chốt] & [Vị giai]. Với rương có [KHÓA CỨNG VỊ GIAI], tuyệt đối KHÔNG sinh đồ/chỉ số vượt khung ' + pTier.label + '.' + lhtRuleSuffix
    ];
    for (var i = 0; i < results.length; i++) {
      var r = results[i];
      var diceStr = r.tier.code === 'cursed'
        ? 'Lời nguyền (auto rác + bẫy)'
        : (r.tier.autoFlash
          ? 'Tự động Chớp Sáng (100%)'
          : ('🎰 UI d100 = ' + r.rollFlash + ' (Ngưỡng ≥ ' + r.tier.flashThresh + ')'));
      if (r.rollMutate !== null && r.rollMutate !== undefined && (r.isFlash || r.tier.autoFlash) && r.tier.mutateRate > 0 && r.tier.mutateRate < 100) {
        diceStr += ' + 🎰 Đột Biến d100 = ' + r.rollMutate + ' (Ngưỡng ≥ ' + r.tier.mutateThresh + ')';
      }
      if (r.cardChoice !== null && r.cardChoice !== undefined && r.isBloody) {
        var cardNames = ['Lá I · Trang Bị', 'Lá II · Kho Chứa', 'Lá III · Di Vật'];
        diceStr += ' [' + (cardNames[r.cardChoice] || ('Lá #' + (r.cardChoice + 1))) + ']';
      }
      lines.push(
        (i + 1) + '. [' + r.name + '] (Khóa: ' + r.chestKey + ') | Phẩm gốc: ' + r.rarity + ' | Loại: ' + r.type +
        ' | Nguồn gốc: ' + r.enemy + ' (' + r.world + ')' +
        (r.desc ? (' | Mô tả rương: ' + r.desc) : '') +
        (r.isTierLocked && !/\[KHÓA(?:\s*CỨNG)?\s*VỊ\s*GIAI/i.test(String(r.desc || '')) ? ' | [KHÓA CỨNG VỊ GIAI]' : '') +
        (hasPartialNoLht && isNoLhtLockedChest(r) ? ' | [CẤM LHT = 0]' : '') +
        ' | ' + diceStr +
        ' → Kết quả: ' + r.outcomeLabel +
        ' | Phẩm chốt: ' + r.finalRarity +
        (r.doubleLoot ? ' | Số lượng x2 (3–4 món)' : '')
      );
    }
    return lines.join('\n');
  }

  function formatSellPayload(sellPlan) {
    if (!sellPlan || !sellPlan.items || !sellPlan.items.length) return '';
    var lines = [
      'CHẾ ĐỘ: BÁN THẲNG RƯƠNG BÁU ĐÃ KHÓA GIÁ TỪ UI:',
      'Tổng thu dự kiến: +' + fmtNum(sellPlan.totalLvt) + ' Lạc Viên Tệ' + (sellPlan.totalLht > 0 ? (', +' + fmtNum(sellPlan.totalLht) + ' Linh hồn Tệ') : '') + '.',
      'Ghi rõ tên/số lượng rương đã bán và tổng tiền nhận được trong chính văn để MVU trừ đúng khỏi [Kho rương báu] và cộng tiền:'
    ];
    sellPlan.items.forEach(function (it, idx) {
      lines.push((idx + 1) + '. [' + it.chest.name + '] ×' + it.qty + ' (' + it.chest.rarity + ' · ' + it.chest.type + ') → +' + fmtNum(it.totalPrice) + ' ' + it.currency);
    });
    return lines.join('\n');
  }

  // ---------------- Stylesheet (.lcg-*) ----------------
  var MODAL_CSS = [
    '#' + OVERLAY_ID + '{position:fixed;inset:0;z-index:2147483585 !important;display:none;align-items:center;justify-content:center;padding:12px;background:radial-gradient(ellipse at center,rgba(36,12,18,.84) 0%,rgba(5,5,9,.94) 76%);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);font-family:"Segoe UI",system-ui,-apple-system,sans-serif;color:#ece7df;box-sizing:border-box;}',
    '#' + OVERLAY_ID + '.open{display:flex;}',
    '#' + OVERLAY_ID + ' *{box-sizing:border-box;}',
    '.lcg-modal{width:min(940px,100%);max-height:92vh;display:flex;flex-direction:column;background:linear-gradient(165deg,#17131a 0%,#0d0b10 100%);border:1px solid rgba(212,168,87,.36);border-radius:14px;box-shadow:0 24px 64px rgba(0,0,0,.85),inset 0 1px 0 rgba(255,224,150,.12);overflow:hidden;}',
    '.lcg-header{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:14px 18px;background:linear-gradient(90deg,rgba(122,22,38,.28),rgba(24,18,28,.9));border-bottom:1px solid rgba(212,168,87,.24);}',
    '.lcg-title-wrap{display:flex;flex-direction:column;gap:3px;}',
    '.lcg-title{font-size:17px;font-weight:700;letter-spacing:.4px;color:#f5d078;text-shadow:0 1px 6px rgba(245,208,120,.25);}',
    '.lcg-sub{font-size:12px;color:#b8aebf;display:flex;flex-wrap:wrap;align-items:center;gap:8px;}',
    '.lcg-pill{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:600;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);color:#efe6d6;}',
    '.lcg-pill.luck{background:rgba(250,204,21,.12);border-color:rgba(250,204,21,.4);color:#fde047;}',
    '.lcg-pill.cursed{background:rgba(220,38,38,.2);border-color:rgba(239,68,68,.55);color:#fca5a5;}',
    '.lcg-header-actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px;}',
    '.lcg-select,.lcg-input{background:#120f16;color:#f4ede2;border:1px solid rgba(212,168,87,.32);border-radius:7px;padding:5px 8px;font-size:12px;}',
    '.lcg-chk-label{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:#d6cde0;cursor:pointer;user-select:none;}',
    '.lcg-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:7px 12px;border-radius:8px;border:1px solid rgba(212,168,87,.36);background:rgba(36,29,42,.9);color:#f3eadc;font-size:12.5px;font-weight:600;cursor:pointer;transition:all .16s ease;}',
    '.lcg-btn:hover:not(:disabled){transform:translateY(-1px);border-color:#f5d078;background:#2f2436;}',
    '.lcg-btn:disabled{opacity:.45;cursor:not-allowed;}',
    '.lcg-btn.primary{background:linear-gradient(135deg,#9b1c31,#6b1021);border-color:rgba(245,208,120,.58);color:#fff6e5;}',
    '.lcg-btn.primary:hover:not(:disabled){background:linear-gradient(135deg,#b5243d,#7d1428);box-shadow:0 4px 14px rgba(181,36,61,.45);}',
    '.lcg-btn.gold{background:linear-gradient(135deg,#b45309,#78350f);border-color:rgba(251,191,36,.65);color:#fef3c7;}',
    '.lcg-btn.aux{background:linear-gradient(135deg,#0f766e,#115e59);border-color:rgba(45,212,191,.55);color:#ecfeff;}',
    '.lcg-btn.danger{background:rgba(153,27,27,.45);border-color:rgba(248,113,113,.45);color:#fecaca;}',
    '.lcg-btn.sm{padding:5px 9px;font-size:11.5px;border-radius:6px;}',
    '.lcg-body{flex:1;overflow-y:auto;padding:14px 18px;display:flex;flex-direction:column;gap:14px;}',
    '.lcg-tier-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08);font-size:12px;}',
    '.lcg-bulk-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:10px;background:rgba(122,22,38,.16);border:1px solid rgba(212,168,87,.24);}',
    '.lcg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:10px;}',
    '.lcg-card{display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:10px;background:rgba(24,20,29,.92);border:1px solid rgba(255,255,255,.12);position:relative;transition:border-color .15s ease;}',
    '.lcg-card.selected{box-shadow:0 0 0 1px rgba(245,208,120,.55);border-color:rgba(245,208,120,.7);}',
    '.lcg-card-top{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;}',
    '.lcg-card-title{font-size:13.5px;font-weight:700;line-height:1.3;}',
    '.lcg-card-badges{display:flex;flex-wrap:wrap;gap:5px;font-size:11px;}',
    '.lcg-tag{padding:2px 7px;border-radius:5px;font-weight:600;border:1px solid rgba(255,255,255,.15);}',
    '.lcg-card-meta{font-size:11.5px;color:#b2a8bb;line-height:1.4;}',
    '.lcg-card-actions{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:auto;padding-top:6px;border-top:1px dashed rgba(255,255,255,.09);}',
    '.lcg-qty{display:inline-flex;align-items:center;gap:4px;}',
    '.lcg-qty input{width:46px;text-align:center;background:#100d14;color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:5px;padding:3px;font-size:12px;}',
    '.lcg-confirm-banner{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-radius:10px;background:rgba(180,83,9,.2);border:1px solid rgba(251,191,36,.5);font-size:12.5px;}',
    '.lcg-stage{display:flex;flex-direction:column;gap:14px;padding:14px;border-radius:12px;background:radial-gradient(circle at top,rgba(105,22,40,.22),rgba(14,11,18,.95));border:1px solid rgba(212,168,87,.3);}',
    '.lcg-chest-anim-wrap{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px 10px;gap:10px;position:relative;overflow:hidden;border-radius:10px;}',
    '.lcg-chest-icon{font-size:56px;line-height:1;filter:drop-shadow(0 0 12px rgba(245,208,120,.35));}',
    '.lcg-chest-anim-wrap.shaking .lcg-chest-icon{animation:lcgShake .55s ease-in-out;}',
    '.lcg-chest-anim-wrap.burst-flash{background:radial-gradient(circle,rgba(251,191,36,.28) 0%,transparent 70%);}',
    '.lcg-chest-anim-wrap.burst-mutate{background:radial-gradient(circle,rgba(192,132,252,.32) 0%,rgba(251,191,36,.18) 40%,transparent 75%);}',
    '.lcg-chest-anim-wrap.burst-cursed{background:radial-gradient(circle,rgba(220,38,38,.28) 0%,transparent 70%);}',
    '.lcg-chest-anim-wrap.burst-normal{background:radial-gradient(circle,rgba(148,163,184,.16) 0%,transparent 70%);}',
    '@keyframes lcgShake{0%,100%{transform:translateX(0) rotate(0deg) scale(1);}20%{transform:translateX(-7px) rotate(-6deg) scale(1.06);}40%{transform:translateX(7px) rotate(6deg) scale(1.09);}60%{transform:translateX(-5px) rotate(-4deg) scale(1.06);}80%{transform:translateX(5px) rotate(4deg) scale(1.03);}}',
    '.lcg-tarot-row{display:grid;grid-template-columns:repeat(3,minmax(120px,1fr));gap:12px;max-width:540px;margin:4px auto;width:100%;}',
    '.lcg-tarot-card{perspective:800px;cursor:pointer;min-height:152px;position:relative;border-radius:10px;border:1px solid rgba(220,38,38,.55);background:linear-gradient(160deg,#3b0a16,#19060b);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px;text-align:center;transition:transform .2s ease,box-shadow .2s ease,opacity .25s ease;}',
    '.lcg-tarot-card:hover:not(.flipped){transform:translateY(-4px);box-shadow:0 8px 22px rgba(220,38,38,.4);}',
    '.lcg-tarot-card.flipped.chosen{border-color:#fde047;background:linear-gradient(160deg,#4a1220,#1c0a12);box-shadow:0 0 22px rgba(250,204,21,.35);}',
    '.lcg-tarot-card.flipped.missed{opacity:.52;border-color:rgba(255,255,255,.18);background:#141016;cursor:default;}',
    '.lcg-res-list{display:flex;flex-direction:column;gap:8px;max-height:290px;overflow-y:auto;padding-right:4px;}',
    '.lcg-res-row{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-radius:9px;background:rgba(20,16,26,.9);border-left:4px solid #64748b;border-top:1px solid rgba(255,255,255,.08);border-right:1px solid rgba(255,255,255,.08);border-bottom:1px solid rgba(255,255,255,.08);}',
    '.lcg-res-row.flash{border-left-color:#fbbf24;background:linear-gradient(90deg,rgba(251,191,36,.12),rgba(20,16,26,.92));}',
    '.lcg-res-row.mutate{border-left-color:#c084fc;background:linear-gradient(90deg,rgba(192,132,252,.16),rgba(20,16,26,.92));}',
    '.lcg-res-row.cursed{border-left-color:#ef4444;background:linear-gradient(90deg,rgba(239,68,68,.14),rgba(20,16,26,.92));}',
    '.lcg-proof{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:6px;background:rgba(255,255,255,.07);font-size:11.5px;font-family:Consolas,monospace;color:#fDE68A;}',
    '.lcg-loot-box{padding:12px;border-radius:10px;background:rgba(15,118,110,.12);border:1px solid rgba(45,212,191,.35);display:flex;flex-direction:column;gap:8px;}',
    '.lcg-footer{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:12px 18px;border-top:1px solid rgba(212,168,87,.22);background:rgba(12,10,16,.96);}',
    '.lcg-empty{padding:34px 16px;text-align:center;color:#9d92a8;font-size:13.5px;border:1px dashed rgba(255,255,255,.14);border-radius:10px;}',
    '@media(max-width:600px){.lcg-grid{grid-template-columns:1fr;}.lcg-tarot-row{grid-template-columns:1fr;}}'
  ].join('\n');

  // ---------------- Controller State ----------------
  var isDestroyed = false;
  var mvuActionBusy = false;
  var overlayEl = null;
  var styleEl = null;
  var hubPollTimer = null;
  var unsubs = [];

  var uiState = {
    view: 'inventory', // 'inventory' | 'tarot' | 'results' | 'sell_confirm' | 'aux_loot'
    tempBuff: 0,
    skipAnim: false,
    selectedMap: {},   // key -> qty
    stageAnimating: false,
    results: [],
    tarotChest: null,
    tarotQtyList: [],
    tarotChosenCard: null,
    sellPlan: null,
    auxState: { busy: false, error: '', loot: null, applied: false }
  };

  function ensureMounted() {
    var doc = HOST.doc || document;
    if (!doc.head.querySelector('#' + STYLE_ID)) {
      styleEl = doc.createElement('style');
      styleEl.id = STYLE_ID;
      styleEl.textContent = MODAL_CSS;
      doc.head.appendChild(styleEl);
    } else {
      styleEl = doc.head.querySelector('#' + STYLE_ID);
    }
    overlayEl = doc.getElementById(OVERLAY_ID);
    if (!overlayEl) {
      overlayEl = doc.createElement('div');
      overlayEl.id = OVERLAY_ID;
      overlayEl.addEventListener('click', function (ev) {
        if (ev.target === overlayEl) close();
      });
      doc.body.appendChild(overlayEl);
    }
    return overlayEl;
  }

  function hasAuxApi() {
    var hub = getExtraHub();
    return !!(hub && hub.api && typeof hub.api.generate === 'function');
  }

  function hasMvuWriter() {
    var mvu = getMvuApi();
    return !!(mvu && typeof mvu.getMvuData === 'function' && typeof mvu.replaceMvuData === 'function');
  }

  function refreshLacAnPanel() {
    try {
      var doc = HOST.doc || document;
      var ov = doc.getElementById('lhlv-overlay');
      var ifr = ov && ov.querySelector('iframe');
      if (ifr && ifr.contentWindow && typeof ifr.contentWindow.__lhlvRender === 'function') {
        ifr.contentWindow.__lhlvRender();
      }
    } catch (e) {}
    try {
      var hub = getExtraHub();
      if (hub && typeof hub.refreshGrid === 'function') hub.refreshGrid();
    } catch (e) {}
  }

  // ---------------- Actions ----------------
  function startOpenBatch(entries) {
    // entries: [{ chest, qty }]
    if (!entries || !entries.length) return;
    var sd = readStatData();
    var effLuck = computeEffectiveLuck(sd) + (Number(uiState.tempBuff) || 0);
    var turnCtx = getCurrentTurnContext();

    // Expand entries into individual rolls
    var totalUnits = 0;
    entries.forEach(function (it) { totalUnits += it.qty; });

    // Single Bloody Chest / Scarlet Card mini-game if enabled and not skipped
    if (entries.length === 1 && entries[0].qty === 1 && entries[0].chest.isBloody && !uiState.skipAnim) {
      var singleRoll = rollChestDeterministic(entries[0].chest, 1, effLuck, turnCtx);
      if (singleRoll.cardChoice !== null && singleRoll.cardChoice !== undefined) {
        // Already picked previously this turn (anti save-scum)
        uiState.results = [singleRoll];
        uiState.view = 'results';
        uiState.stageAnimating = false;
        render();
        return;
      }
      uiState.tarotChest = singleRoll;
      uiState.tarotChosenCard = null;
      uiState.view = 'tarot';
      render();
      return;
    }

    var results = [];
    entries.forEach(function (it) {
      for (var q = 1; q <= it.qty; q++) {
        results.push(rollChestDeterministic(it.chest, q, effLuck, turnCtx));
      }
    });

    uiState.results = results;
    uiState.view = 'results';
    uiState.auxState = { busy: false, error: '', loot: null, applied: false };
    uiState.stageAnimating = !uiState.skipAnim;
    render();

    if (uiState.stageAnimating) {
      setTimeout(function () {
        if (uiState.stageAnimating) {
          uiState.stageAnimating = false;
          render();
        }
      }, 650);
    }
  }

  function handleTarotPick(cardIdx) {
    if (!uiState.tarotChest || uiState.tarotChosenCard !== null) return;
    uiState.tarotChosenCard = cardIdx;
    uiState.tarotChest.cardChoice = cardIdx;
    setCardChoiceOnLock(uiState.tarotChest.lockKey, cardIdx);
    render();
    setTimeout(function () {
      if (uiState.view === 'tarot' && uiState.tarotChest) {
        uiState.results = [uiState.tarotChest];
        uiState.view = 'results';
        uiState.stageAnimating = false;
        uiState.auxState = { busy: false, error: '', loot: null, applied: false };
        render();
      }
    }, 950);
  }

  function buildSellPlan(entries) {
    var items = [];
    var totalLvt = 0;
    var totalLht = 0;
    entries.forEach(function (it) {
      var unit = calcChestSellPrice(it.chest);
      var sub = unit.amount * it.qty;
      if (unit.currency === 'Linh hồn Tệ') totalLht += sub;
      else totalLvt += sub;
      items.push({
        chest: it.chest,
        qty: it.qty,
        unitPrice: unit.amount,
        totalPrice: sub,
        currency: unit.currency
      });
    });
    return { items: items, totalLvt: totalLvt, totalLht: totalLht };
  }

  function startSellFlow(entries) {
    if (!entries || !entries.length) return;
    uiState.sellPlan = buildSellPlan(entries);
    uiState.view = 'sell_confirm';
    render();
  }

  async function commitDirectSellMvu() {
    if (mvuActionBusy) return;
    var plan = uiState.sellPlan;
    if (!plan || !plan.items.length) return;
    var mvu = getMvuApi();
    if (!mvu || typeof mvu.getMvuData !== 'function' || typeof mvu.replaceMvuData !== 'function') {
      notify('MVU chưa sẵn sàng, hãy dùng nút "Gửi Lệnh Bán Qua Chat".', '💰 Bán Rương', 'warning');
      return;
    }
    mvuActionBusy = true;
    try {
      var mvuRes = readWritableMvuData(mvu);
      if (!mvuRes) {
        notify('Không đọc được stat_data MVU hiện tại.', '💰 Bán Rương', 'error');
        return;
      }
      var mvuData = mvuRes.mvuData;
      var sd = clone(mvuData.stat_data);
      var boxKey = isPlainObj(sd['Kho rương báu']) ? 'Kho rương báu' : 'Kho Rương Báu';
      var box = isPlainObj(sd[boxKey]) ? sd[boxKey] : {};

      // Validate inventory sufficiency BEFORE mutating or crediting coins
      for (var v = 0; v < plan.items.length; v++) {
        var chkSp = plan.items[v];
        var chkEntry = box[chkSp.chest.key];
        if (!isPlainObj(chkEntry)) {
          notify('Kho rương đã thay đổi: "' + chkSp.chest.name + '" không còn tồn tại.', '💰 Bán Rương', 'warning');
          uiState.sellPlan = null;
          uiState.view = 'inventory';
          render();
          return;
        }
        var chkQtyKey = chkEntry['Số lượng'] !== undefined ? 'Số lượng' : 'Số Lượng';
        var chkQty = chkEntry[chkQtyKey] !== undefined ? Number(chkEntry[chkQtyKey]) : 1;
        if (!Number.isFinite(chkQty) || chkQty < chkSp.qty) {
          notify('Kho rương không đủ "' + chkSp.chest.name + '" (còn ' + Math.max(0, chkQty || 0) + ', cần ' + chkSp.qty + ').', '💰 Bán Rương', 'warning');
          uiState.sellPlan = null;
          uiState.view = 'inventory';
          render();
          return;
        }
      }

      var soldChestKeys = [];
      for (var i = 0; i < plan.items.length; i++) {
        var sp = plan.items[i];
        var entry = box[sp.chest.key];
        var qtyKey = entry['Số lượng'] !== undefined ? 'Số lượng' : 'Số Lượng';
        var curQty = entry[qtyKey] !== undefined ? Number(entry[qtyKey]) : 1;
        var rem = curQty - sp.qty;
        soldChestKeys.push(sp.chest.key);
        if (rem <= 0) {
          delete box[sp.chest.key];
        } else {
          entry[qtyKey] = rem;
        }
      }
      sd[boxKey] = box;

      var pc = isPlainObj(sd['Nhân vật chính']) ? sd['Nhân vật chính'] : (isPlainObj(sd['Nhân Vật Chính']) ? sd['Nhân Vật Chính'] : null);
      if (pc) {
        if (!isPlainObj(pc['Tài nguyên'])) pc['Tài nguyên'] = {};
        var curLvt = Number(pc['Tài nguyên']['Lạc Viên Tệ']) || 0;
        var curLht = Number(pc['Tài nguyên']['Linh hồn Tệ']) || 0;
        pc['Tài nguyên']['Lạc Viên Tệ'] = curLvt + plan.totalLvt;
        pc['Tài nguyên']['Linh hồn Tệ'] = curLht + plan.totalLht;
      }

      mvuData.stat_data = sd;
      if (mvuRes.hasMsgScope && mvuRes.lastId !== 'latest') {
        await mvu.replaceMvuData(mvuData, { type: 'message', message_id: mvuRes.lastId });
      }
      await mvu.replaceMvuData(mvuData, { type: 'chat' });
      clearSeedLocksForChestKeys(soldChestKeys);
      refreshLacAnPanel();
      uiState.selectedMap = {};
      uiState.sellPlan = null;
      uiState.view = 'inventory';
      render();
      var sumParts = [];
      if (plan.totalLvt > 0) sumParts.push('+' + fmtNum(plan.totalLvt) + ' Lạc Viên Tệ');
      if (plan.totalLht > 0) sumParts.push('+' + fmtNum(plan.totalLht) + ' Linh hồn Tệ');
      notify('Đã bán rương & nhận ' + sumParts.join(', ') + '!', '💰 Bán Rương Thành Công', 'success');
    } catch (err) {
      notify('Lỗi ghi MVU khi bán rương: ' + (err && err.message ? err.message : String(err)), '💰 Bán Rương', 'error');
    } finally {
      mvuActionBusy = false;
    }
  }

  function sendSellViaChat() {
    var plan = uiState.sellPlan;
    if (!plan || !plan.items.length) return;
    var text = formatSellPayload(plan);
    writeChatVar(CHEST_LOCK_VAR, text);
    sendToChatInput('【Bán Rương Báu】', false);
    notify('Đã khóa bảng giá bán ' + plan.items.length + ' loại rương! Bấm Gửi (Enter) để AI xác nhận.', '💰 Bán Rương', 'success');
    close();
  }

  function commitModeAChat() {
    var results = uiState.results;
    if (!results || !results.length) return;
    var effLuck = results[0].luck;
    var pTier = extractPlayerTierInfo(readStatData());
    var lockText = formatLockPayload(results, effLuck, uiState.tempBuff, pTier);
    writeChatVar(CHEST_LOCK_VAR, lockText);
    sendToChatInput('【Mở Rương Báu · Đã Khóa Kết Quả】', false);
    notify('Đã khóa kết quả mở ' + results.length + ' rương! Bấm Gửi (Enter) để AI chính sinh đồ & cập nhật MVU.', '🎁 Mở Rương Báu', 'success');
    close();
  }

  async function runModeBAuxGenerate() {
    var hub = getExtraHub();
    if (!hub || !hub.api || typeof hub.api.generate !== 'function') {
      notify('Không tìm thấy API phụ trong __LHLV_EXTRA_HUB__.', '⚡ AI Phụ', 'error');
      return;
    }
    var results = uiState.results;
    if (!results || !results.length || uiState.auxState.busy) return;
    uiState.auxState = { busy: true, error: '', loot: null, applied: false };
    render();

    var playerTier = extractPlayerTierInfo(readStatData());
    var forbidLhtAll = playerTier.tierIndex <= 3 || (results.length > 0 && results.every(isNoLhtLockedChest));
    var hasPartialNoLht = !forbidLhtAll && results.some(isNoLhtLockedChest);
    var allCursed = results.length > 0 && results.every(function (r) { return r.outcomeCode === 'cursed'; });

    var allItems = [];
    var addLvt = 0;
    var addLht = 0;
    var sysPrompt = [
      'Hệ Thống Sinh Vật Phẩm Rương Báu <chest_gacha_result>',
      'Bạn là backend sinh loot cho Luân Hồi Lạc Viên. CHỈ trả về JSON hợp lệ (không bọc chữ giải thích).',
      'Vị giai Khế Ước Giả hiện tại: ' + playerTier.label + ' (bậc ' + playerTier.tierIndex + ').',
      'BẮT BUỘC tuân thủ kết quả đã khóa, nguồn gốc & mô tả của từng rương:',
      '- 70%-80% vật phẩm (tên, loại hình, chỉ số, phụ tố, hiệu ứng) BẮT BUỘC bám sát [Nguồn gốc kẻ địch], [Nguồn gốc thế giới] và [Mô tả rương] nếu có.',
      '- Nếu có [KHÓA CỨNG VỊ GIAI]: TUYỆT ĐỐI chỉ sinh vật phẩm/trang bị đúng khung ' + playerTier.label + ' & đúng Phẩm chốt (cấm vượt giai!).',
      (forbidLhtAll
        ? '- QUAN TRỌNG: Ở giai hiện tại (' + playerTier.label + '), BẮT BUỘC đặt "lht": 0 (TUYỆT ĐỐI CẤM sinh Linh hồn Tệ, tiền thưởng chỉ dùng Lạc Viên Tệ đúng tầm giai).'
        : (hasPartialNoLht
          ? '- Tiền tệ lvt/lht: riêng các rương có nhãn [CẤM LHT = 0] tuyệt đối KHÔNG sinh Linh hồn Tệ (chỉ rớt Lạc Viên Tệ); các rương bậc cao khác trong lô vẫn có thể sinh Linh hồn Tệ tương xứng.'
          : '- Tiền tệ lvt/lht phải tương xứng Phẩm chốt và Vị giai.')),
      '- Nếu outcomeCode = cursed: CHỈ ra rác + 0 tiền + ghi chú bẫy.',
      '- Nếu outcomeCode = normal: ra tiền đúng tầm phẩm chốt + vật tư/tiêu hao/đồ cơ bản bám sát nguồn gốc & mô tả rương.',
      '- Nếu outcomeCode = flash hoặc mutate (SÀN CHỚP SÁNG): CẤM CHỈ RA PHÔI/NGUYÊN LIỆU VỤN HAY BÌNH THUỐC THƯỜNG. Bắt buộc sinh tối thiểu 1 Trang bị hoàn chỉnh (Vị trí trang bị khác rỗng + chỉ số tấn công/thủ + 2-3 Phụ tố thực chiến) HOẶC 1 Quyển Kỹ Năng / Huyết Thống / Thiên Phú / Đạo Cụ Cực Phẩm đúng Phẩm chốt bám sát nguồn gốc & mô tả rương. Nếu doubleLoot=true thì ra 3-4 món chất lượng cao.',
      'Schema JSON bắt buộc: {"lvt": number, "lht": number, "items": [{"Danh xưng": string, "Phẩm chất": string, "Loại hình": "Trang bị"|"Tiêu hao"|"Nguyên liệu"|"Kỹ năng", "Vị trí trang bị": string, "Sức tấn công": number, "Phòng thủ": number, "Chính xác": number, "Bạo kích": number, "Di chuyển": number, "Điểm số": number, "Số lượng": number, "Độ bền": string, "Phụ tố": [{"Danh xưng": string, "Chỉ số": string, "Mô tả": string}], "Hiệu ứng": string, "Mô tả": string}]}'
    ].join('\n');

    try {
      for (var i = 0; i < results.length; i += 5) {
        var chunk = results.slice(i, i + 5);
        var uPrompt = 'Vị giai Khế Ước Giả: ' + playerTier.label + '\nDanh sách rương đã khóa kết quả (lô ' + (Math.floor(i / 5) + 1) + '):\n' +
          chunk.map(function (r, idx) {
            return (idx + 1) + '. ' + r.name + ' | Nguồn: ' + r.enemy + ' (' + r.world + ')' + (r.desc ? (' | Mô tả rương: ' + r.desc) : '') + (r.isTierLocked && !/\[KHÓA(?:\s*CỨNG)?\s*VỊ\s*GIAI/i.test(String(r.desc || '')) ? ' | [KHÓA CỨNG VỊ GIAI]' : '') + (hasPartialNoLht && isNoLhtLockedChest(r) ? ' | [CẤM LHT = 0]' : '') + ' | Loại: ' + r.type + ' | outcomeCode=' + r.outcomeCode + ' | Phẩm chốt=' + r.finalRarity + ' | doubleLoot=' + r.doubleLoot;
          }).join('\n');
        var raw = await hub.api.generate({
          tag: 'chest_gacha',
          systemPrompt: sysPrompt,
          userPrompt: uPrompt
        });
        var cleaned = String(raw || '').trim();
        var fenceM = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
        if (fenceM) cleaned = fenceM[1].trim();
        var firstBrace = cleaned.indexOf('{');
        var lastBrace = cleaned.lastIndexOf('}');
        if (firstBrace >= 0 && lastBrace > firstBrace) {
          cleaned = cleaned.slice(firstBrace, lastBrace + 1);
        }
        var parsed = JSON.parse(cleaned);
        if (!allCursed && Number.isFinite(Number(parsed.lvt))) addLvt += Math.max(0, Math.round(Number(parsed.lvt)));
        if (!allCursed && !forbidLhtAll && Number.isFinite(Number(parsed.lht))) addLht += Math.max(0, Math.round(Number(parsed.lht)));
        if (Array.isArray(parsed.items)) {
          parsed.items.forEach(function (it) {
            if (isPlainObj(it) && it['Danh xưng']) allItems.push(it);
          });
        }
      }
      uiState.auxState = {
        busy: false,
        error: '',
        loot: { lvt: addLvt, lht: addLht, items: allItems },
        applied: false
      };
      uiState.view = 'aux_loot';
      render();
    } catch (err) {
      uiState.auxState = {
        busy: false,
        error: 'Lỗi gọi/parse JSON từ AI phụ: ' + (err && err.message ? err.message : String(err)) + ' (Bạn vẫn có thể bấm "Chốt & Gửi AI Chính" ngay bên cạnh).',
        loot: null,
        applied: false
      };
      render();
    }
  }

  async function applyModeBLootToMvu() {
    if (mvuActionBusy) return;
    var loot = uiState.auxState && uiState.auxState.loot;
    var results = uiState.results;
    if (!loot || !results || !results.length || uiState.auxState.applied) return;
    var mvu = getMvuApi();
    if (!mvu || typeof mvu.getMvuData !== 'function' || typeof mvu.replaceMvuData !== 'function') {
      notify('MVU chưa sẵn sàng để ghi trực tiếp.', '⚡ AI Phụ', 'error');
      return;
    }
    mvuActionBusy = true;
    try {
      var mvuRes = readWritableMvuData(mvu);
      if (!mvuRes) {
        notify('Không đọc được stat_data MVU hiện tại.', '⚡ AI Phụ', 'error');
        return;
      }
      var mvuData = mvuRes.mvuData;
      var sd = clone(mvuData.stat_data);

      // Count opened chest units by chestKey
      var countsByKey = {};
      var lockKeys = [];
      results.forEach(function (r) {
        countsByKey[r.chestKey] = (countsByKey[r.chestKey] || 0) + 1;
        lockKeys.push(r.lockKey);
      });

      var boxKey = isPlainObj(sd['Kho rương báu']) ? 'Kho rương báu' : 'Kho Rương Báu';
      var box = isPlainObj(sd[boxKey]) ? sd[boxKey] : {};

      // Validate chest inventory BEFORE deducting or crediting loot/coins
      var cKeys = Object.keys(countsByKey);
      for (var vi = 0; vi < cKeys.length; vi++) {
        var vck = cKeys[vi];
        var vEntry = box[vck];
        if (!isPlainObj(vEntry)) {
          notify('Kho rương đã thay đổi: không tìm thấy "' + vck + '" để nhận đồ.', '⚡ AI Phụ', 'warning');
          return;
        }
        var vqk = vEntry['Số lượng'] !== undefined ? 'Số lượng' : 'Số Lượng';
        var vCur = vEntry[vqk] !== undefined ? Number(vEntry[vqk]) : 1;
        if (!Number.isFinite(vCur) || vCur < countsByKey[vck]) {
          notify('Kho rương không đủ "' + vck + '" (còn ' + Math.max(0, vCur || 0) + ', cần ' + countsByKey[vck] + ').', '⚡ AI Phụ', 'warning');
          return;
        }
      }

      cKeys.forEach(function (ck) {
        var entry = box[ck];
        var qtyKey = entry['Số lượng'] !== undefined ? 'Số lượng' : 'Số Lượng';
        var cur = entry[qtyKey] !== undefined ? Number(entry[qtyKey]) : 1;
        var rem = cur - countsByKey[ck];
        if (rem <= 0) delete box[ck];
        else entry[qtyKey] = rem;
      });
      sd[boxKey] = box;

      var pc = isPlainObj(sd['Nhân vật chính']) ? sd['Nhân vật chính'] : (isPlainObj(sd['Nhân Vật Chính']) ? sd['Nhân Vật Chính'] : null);
      if (pc) {
        if (!isPlainObj(pc['Tài nguyên'])) pc['Tài nguyên'] = {};
        var forbidLhtMvu = extractPlayerTierInfo(sd).tierIndex <= 3 || (results.length > 0 && results.every(isNoLhtLockedChest));
        var allCursedMvu = results.length > 0 && results.every(function (r) { return r.outcomeCode === 'cursed'; });
        var safeLvt = allCursedMvu ? 0 : (loot.lvt || 0);
        var safeLht = (allCursedMvu || forbidLhtMvu) ? 0 : (loot.lht || 0);
        loot.lvt = safeLvt;
        loot.lht = safeLht;
        pc['Tài nguyên']['Lạc Viên Tệ'] = (Number(pc['Tài nguyên']['Lạc Viên Tệ']) || 0) + safeLvt;
        pc['Tài nguyên']['Linh hồn Tệ'] = (Number(pc['Tài nguyên']['Linh hồn Tệ']) || 0) + safeLht;
      }

      var bagKey = isPlainObj(sd['Túi đồ']) ? 'Túi đồ' : (isPlainObj(sd['Túi Đồ']) ? 'Túi Đồ' : 'Túi đồ');
      if (!isPlainObj(sd[bagKey])) sd[bagKey] = {};
      var bag = sd[bagKey];
      (loot.items || []).forEach(function (it) {
        var baseTitle = String(it['Danh xưng'] || 'Vật phẩm rương báu').trim();
        var itemType = String(it['Loại hình'] || 'Vật phẩm').trim();
        var normRar = normalizeRarity(it['Phẩm chất']);
        var DUR_BY_RARITY = {
          'Bạch Sắc': '30/30', 'Lục Sắc': '50/50', 'Lam Sắc': '80/80', 'Tử Sắc': '120/120',
          'Ám Tử': '160/160', 'Đạm Kim': '220/220', 'Kim Sắc': '300/300', 'Ám Kim': '400/400',
          'Truyền Thuyết': '550/550', 'Sử Thi': '750/750', 'Thánh Linh': '1000/1000',
          'Bất Hủ': '1500/1500', 'Khởi Nguyên': '2500/2500', 'Vĩnh Hằng': 'Bất hoại'
        };
        var rawDur = String(it['Độ bền'] || '').trim();
        var isEquipLoot = /trang\s*bị|vũ\s*khí|phòng\s*cụ|giáp|trang\s*sức/i.test(itemType) || !!String(it['Vị trí trang bị'] || '').trim();
        var defaultDur = (!rawDur && isEquipLoot) ? (DUR_BY_RARITY[normRar] || '30/30') : rawDur;
        var critRaw = Number(it['Bạo kích']);
        var critVal = Number.isFinite(critRaw) ? Math.max(0, Math.min(100, critRaw)) : 0;
        var itemObj = {
          'Danh xưng': baseTitle,
          'Phẩm chất': normalizeRarity(it['Phẩm chất']),
          'Loại hình': itemType,
          'Vị trí trang bị': String(it['Vị trí trang bị'] || '').trim(),
          'Sức tấn công': Math.round(Number(it['Sức tấn công']) || 0),
          'Phòng thủ': Math.round(Number(it['Phòng thủ']) || 0),
          'Chính xác': Math.round(Number(it['Chính xác']) || 0),
          'Bạo kích': critVal,
          'Di chuyển': Math.round(Number(it['Di chuyển']) || 0),
          'Điểm số': Math.round(Number(it['Điểm số']) || 0),
          'Số lượng': Math.max(1, Math.round(Number(it['Số lượng']) || 1)),
          'Cấp cường hóa': Math.max(0, Math.round(Number(it['Cấp cường hóa']) || 0)),
          'Số lỗ khảm': Math.max(0, Math.round(Number(it['Số lỗ khảm']) || 0)),
          'Độ bền': defaultDur,
          'Bảo thạch': normalizeGems(it['Bảo thạch']),
          'Phụ tố': normalizeAffixes(it['Phụ tố']),
          'Hiệu ứng': String(it['Hiệu ứng'] || '').trim(),
          'Mô tả': String(it['Mô tả'] || '').trim()
        };
        var matkVal = Math.round(Number(it['Phép thuật ATK']) || 0);
        var mdefVal = Math.round(Number(it['Phép thuật DEF']) || 0);
        if (matkVal > 0) itemObj['Phép thuật ATK'] = matkVal;
        if (mdefVal > 0) itemObj['Phép thuật DEF'] = mdefVal;
        if (bag[baseTitle] && !isEquipLoot) {
          var qk = bag[baseTitle]['Số lượng'] !== undefined ? 'Số lượng' : 'Số Lượng';
          bag[baseTitle][qk] = (Number(bag[baseTitle][qk]) || 1) + itemObj['Số lượng'];
        } else {
          var finalKey = baseTitle;
          var sfx = 2;
          while (bag[finalKey]) {
            finalKey = baseTitle + ' #' + sfx;
            sfx++;
          }
          itemObj['Danh xưng'] = finalKey;
          bag[finalKey] = itemObj;
        }
      });

      mvuData.stat_data = sd;
      if (mvuRes.hasMsgScope && mvuRes.lastId !== 'latest') {
        await mvu.replaceMvuData(mvuData, { type: 'message', message_id: mvuRes.lastId });
      }
      await mvu.replaceMvuData(mvuData, { type: 'chat' });
      clearSeedLocksForEntries(lockKeys);
      refreshLacAnPanel();
      uiState.auxState.applied = true;
      uiState.selectedMap = {};
      render();
      notify('Đã nhận toàn bộ chiến lợi phẩm vào Túi đồ & cập nhật MVU!', '✅ Mở Nhanh Thành Công', 'success');
    } catch (err) {
      notify('Lỗi ghi MVU: ' + (err && err.message ? err.message : String(err)), '❌ Lỗi MVU', 'error');
    } finally {
      mvuActionBusy = false;
    }
  }

  function insertAuxSummaryToChat() {
    var loot = uiState.auxState && uiState.auxState.loot;
    if (!loot) return;
    var lines = ['[Ghi chú hệ thống — Đã mở rương xong qua Sảnh Mở Rương (đã đồng bộ MVU, không cần roll hay cập nhật lại):]'];
    if (loot.lvt > 0 || loot.lht > 0) {
      lines.push('- Tiền tệ: +' + fmtNum(loot.lvt) + ' Lạc Viên Tệ' + (loot.lht > 0 ? ', +' + fmtNum(loot.lht) + ' Linh hồn Tệ' : ''));
    }
    (loot.items || []).forEach(function (it) {
      lines.push('- ' + it['Danh xưng'] + ' (' + normalizeRarity(it['Phẩm chất']) + ' ×' + (it['Số lượng'] || 1) + '): ' + (it['Hiệu ứng'] || it['Mô tả'] || ''));
    });
    sendToChatInput(lines.join('\n'), false);
    notify('Đã chèn tóm tắt chiến lợi phẩm vào ô chat.', '📝 Chèn Chat', 'info');
  }

  // ---------------- UI Rendering ----------------
  function render() {
    if (!overlayEl || !overlayEl.classList.contains('open')) return;
    var sd = readStatData();
    var chests = extractChests(sd);
    var baseLuck = computeEffectiveLuck(sd);
    var effLuck = baseLuck + (Number(uiState.tempBuff) || 0);
    var tier = getLuckTier(effLuck);
    var cur = extractCurrencies(sd);

    // Sync selectedMap against existing chests
    var validKeys = {};
    var totalChestCount = 0;
    chests.forEach(function (c) {
      validKeys[c.key] = c.qty;
      totalChestCount += c.qty;
      if (uiState.selectedMap[c.key] > c.qty) uiState.selectedMap[c.key] = c.qty;
    });
    Object.keys(uiState.selectedMap).forEach(function (k) {
      if (!validKeys[k] || uiState.selectedMap[k] <= 0) delete uiState.selectedMap[k];
    });

    var luckClass = tier.code === 'cursed' ? 'cursed' : 'luck';
    var buffOptions = [0, 1, 2, 3, 5, 10].map(function (v) {
      return '<option value="' + v + '"' + (uiState.tempBuff === v ? ' selected' : '') + '>' + (v === 0 ? 'Buff tạm: +0' : ('Buff tạm: +' + v + ' LUK')) + '</option>';
    }).join('');

    var headerHtml = [
      '<div class="lcg-header">',
      '  <div class="lcg-title-wrap">',
      '    <div class="lcg-title">🎁 Sảnh Mở Rương Báu · Luân Hồi Lạc Viên</div>',
      '    <div class="lcg-sub">',
      '      <span class="lcg-pill ' + luckClass + '">🍀 May Mắn: ' + effLuck + ' · ' + escHtml(tier.name) + '</span>',
      '      <span class="lcg-pill">💰 ' + fmtNum(cur.lvt) + ' LVT' + (cur.lht > 0 ? ' · ' + fmtNum(cur.lht) + ' LHT' : '') + '</span>',
      '      <span class="lcg-pill">📦 ' + totalChestCount + ' rương</span>',
      '    </div>',
      '  </div>',
      '  <div class="lcg-header-actions">',
      '    <select class="lcg-select" id="lcg-buff-sel" title="Chỉ áp dụng khi có đạo cụ/kỹ năng +May mắn trong MVU (theo id=146)">' + buffOptions + '</select>',
      '    <label class="lcg-chk-label"><input type="checkbox" id="lcg-skip-anim"' + (uiState.skipAnim ? ' checked' : '') + '> Bỏ qua hoạt ảnh</label>',
      '    <button class="lcg-btn sm" id="lcg-close-btn">✕ Đóng</button>',
      '  </div>',
      '</div>'
    ].join('');

    var tierBarHtml = [
      '<div class="lcg-tier-bar">',
      '  <div><b>Quy tắc May Mắn (id=146):</b> Chớp Sáng <b style="color:#fde047;">' + tier.flashRate + '%</b> (Ngưỡng ≥ ' + tier.flashThresh + ')' +
        (tier.mutateRate > 0 ? ' · Đột Biến <b style="color:#c084fc;">' + tier.mutateRate + '%</b> (Ngưỡng ≥ ' + tier.mutateThresh + ')' : '') +
        (tier.doubleLoot ? ' · <b style="color:#4ade80;">Số lượng x2 (3–4 món)</b>' : '') +
        '</div>',
      '  <div style="color:#9d92a8;">' + escHtml(tier.note) + '</div>',
      '</div>'
    ].join('');

    var bodyParts = [tierBarHtml];
    var footerHtml = '';

    if (uiState.view === 'inventory') {
      if (!chests.length) {
        bodyParts.push('<div class="lcg-empty">📭 Kho rương báu hiện đang trống.<br><small>Hãy tiêu diệt kẻ địch, hoàn thành nhiệm vụ hoặc đoạt rương từ Khế Ước Giả khác.</small></div>');
        footerHtml = '<div class="lcg-footer"><span style="font-size:12px;color:#9d92a8;">Nguồn rương đọc trực tiếp từ MVU stat_data["Kho rương báu"].</span><button class="lcg-btn sm" id="lcg-refresh-btn">🔄 Làm mới</button></div>';
      } else {
        var selEntries = [];
        var selCount = 0;
        chests.forEach(function (c) {
          var q = uiState.selectedMap[c.key] || 0;
          if (q > 0) {
            selEntries.push({ chest: c, qty: q });
            selCount += q;
          }
        });

        bodyParts.push([
          '<div class="lcg-bulk-bar">',
          '  <div style="font-size:12.5px;">Chọn từng rương hoặc mở nhanh toàn bộ kho (hỗ trợ không giới hạn số rương, khóa seed chống save-scum).</div>',
          '  <div style="display:flex;flex-wrap:wrap;gap:6px;">',
          '    <button class="lcg-btn primary sm" id="lcg-open-all">⚡ Mở Tất Cả (' + totalChestCount + ' rương)</button>',
          '    <button class="lcg-btn sm" id="lcg-open-sel"' + (selCount > 0 ? '' : ' disabled') + '>🎲 Mở Đã Chọn (' + selCount + ')</button>',
          '    <button class="lcg-btn gold sm" id="lcg-sell-sel"' + (selCount > 0 ? '' : ' disabled') + '>💰 Bán Đã Chọn (' + selCount + ')</button>',
          '  </div>',
          '</div>'
        ].join(''));

        var cardsHtml = chests.map(function (c) {
          var rm = RARITY_META[c.rarity] || RARITY_META['Bạch Sắc'];
          var sell = calcChestSellPrice(c);
          var isSel = (uiState.selectedMap[c.key] || 0) > 0;
          var curSelQty = isSel ? uiState.selectedMap[c.key] : c.qty;
          return [
            '<div class="lcg-card' + (isSel ? ' selected' : '') + '" data-key="' + escHtml(c.key) + '" style="border-color:' + rm.border + ';">',
            '  <div class="lcg-card-top">',
            '    <label style="display:flex;align-items:flex-start;gap:7px;cursor:pointer;">',
            '      <input type="checkbox" class="lcg-card-chk" data-key="' + escHtml(c.key) + '"' + (isSel ? ' checked' : '') + ' style="margin-top:3px;">',
            '      <span class="lcg-card-title" style="color:' + rm.color + ';">' + (c.isBloody ? '🃏 ' : '🎁 ') + escHtml(c.name) + '</span>',
            '    </label>',
            '    <span class="lcg-tag" style="background:' + rm.bg + ';border-color:' + rm.border + ';color:' + rm.color + ';">' + escHtml(c.rarity) + ' · ×' + c.qty + '</span>',
            '  </div>',
            '  <div class="lcg-card-badges">',
            '    <span class="lcg-tag" style="color:#e2d9ea;">' + escHtml(c.type) + '</span>',
            '    <span class="lcg-tag" style="color:#fde68a;">💰 ' + fmtNum(sell.amount) + ' ' + (sell.currency === 'Linh hồn Tệ' ? 'LHT' : 'LVT') + '/rương</span>',
            '  </div>',
            '  <div class="lcg-card-meta">Nguồn: <b>' + escHtml(c.enemy) + '</b> · ' + escHtml(c.world) + (c.desc ? '<br>' + escHtml(c.desc.slice(0, 120)) : '') + '</div>',
            '  <div class="lcg-card-actions">',
            '    <div class="lcg-qty"><span style="font-size:11px;color:#9d92a8;">SL:</span><input type="number" class="lcg-qty-inp" data-key="' + escHtml(c.key) + '" min="1" max="' + c.qty + '" value="' + curSelQty + '"></div>',
            '    <div style="display:flex;gap:5px;">',
            '      <button class="lcg-btn primary sm lcg-one-open" data-key="' + escHtml(c.key) + '">🎲 Mở</button>',
            '      <button class="lcg-btn gold sm lcg-one-sell" data-key="' + escHtml(c.key) + '">💰 Bán</button>',
            '    </div>',
            '  </div>',
            '</div>'
          ].join('');
        }).join('');

        bodyParts.push('<div class="lcg-grid">' + cardsHtml + '</div>');
        footerHtml = '<div class="lcg-footer"><span style="font-size:12px;color:#9d92a8;">Mẹo: Hệ Phi Tù (May Mắn 0–4) có thể bán thẳng rương để chốt lời an toàn.</span><button class="lcg-btn sm" id="lcg-refresh-btn">🔄 Làm mới</button></div>';
      }
    } else if (uiState.view === 'tarot' && uiState.tarotChest) {
      var tc = uiState.tarotChest;
      var cardTitles = ['I · Trang Bị Cốt Lõi', 'II · Kho Chứa Khế Ước', 'III · Di Vật & Tài Nguyên'];
      var chosen = uiState.tarotChosenCard;
      var cards = cardTitles.map(function (title, idx) {
        var isFlipped = chosen !== null;
        var cls = 'lcg-tarot-card' + (isFlipped ? (' flipped ' + (chosen === idx ? 'chosen' : 'missed')) : '');
        var inner = !isFlipped
          ? '<div style="font-size:34px;margin-bottom:8px;">🩸</div><div style="font-weight:700;color:#fca5a5;">' + title + '</div><div style="font-size:11px;color:#b2a8bb;margin-top:6px;">Nhấn để lật lá bài huyết sắc</div>'
          : (chosen === idx
            ? '<div style="font-size:28px;margin-bottom:6px;">' + (tc.isMutated ? '⚡' : (tc.isFlash ? '✨' : '🃏')) + '</div><div style="font-weight:700;color:#fde047;">' + escHtml(tc.outcomeLabel) + '</div><div class="lcg-proof" style="margin-top:6px;">' + (tc.tier && tc.tier.code === 'cursed' ? 'Lời Nguyền Huyết Quang' : (tc.tier && tc.tier.autoFlash ? 'Tự động Chớp Sáng (100%)' : ('🎰 UI d100 = ' + tc.rollFlash))) + '</div>'
            : '<div style="font-size:22px;margin-bottom:4px;">🌫️</div><div style="font-size:12px;color:#9d92a8;">Đã bỏ lỡ</div>');
        return '<div class="' + cls + '" data-card-idx="' + idx + '">' + inner + '</div>';
      }).join('');

      bodyParts.push([
        '<div class="lcg-stage">',
        '  <div style="text-align:center;">',
        '    <div style="font-size:15px;font-weight:700;color:#fca5a5;">🃏 Nghi Thức Lật Bài Huyết Sắc — ' + escHtml(tc.name) + '</div>',
        '    <div style="font-size:12px;color:#b8aebf;margin-top:3px;">Nguồn: ' + escHtml(tc.enemy) + ' (' + escHtml(tc.world) + ') · Chọn 1 trong 3 lá bài định mệnh</div>',
        '  </div>',
        '  <div class="lcg-tarot-row">' + cards + '</div>',
        '</div>'
      ].join(''));
      footerHtml = '<div class="lcg-footer"><button class="lcg-btn sm" id="lcg-back-inv">◀ Quay lại kho rương</button><span style="font-size:12px;color:#9d92a8;">Kết quả đã được khóa theo lượt chống save-scum.</span></div>';
    } else if (uiState.view === 'results') {
      var res = uiState.results || [];
      var bestTier = 'normal';
      res.forEach(function (r) {
        if (r.outcomeCode === 'mutate') bestTier = 'mutate';
        else if (r.outcomeCode === 'flash' && bestTier !== 'mutate') bestTier = 'flash';
        else if (r.outcomeCode === 'cursed' && bestTier === 'normal') bestTier = 'cursed';
      });
      var animCls = (uiState.stageAnimating ? ' shaking' : '') + ' burst-' + bestTier;
      var heroIcon = bestTier === 'mutate' ? '⚡💎' : (bestTier === 'flash' ? '✨🎁' : (bestTier === 'cursed' ? '💀📦' : '🎁'));
      var heroText = uiState.stageAnimating
        ? 'Đang khai mở phong ấn rương báu...'
        : ('Đã mở xong ' + res.length + ' rương — Kiểm tra kết quả & chọn cách chốt bên dưới');

      var rowsHtml = res.map(function (r, idx) {
        var proofParts = [];
        if (r.tier.code === 'cursed') proofParts.push('Lời Nguyền Huyết Quang');
        else if (r.tier.autoFlash) proofParts.push('Tự động Chớp Sáng');
        else proofParts.push('🎰 UI d100 = ' + r.rollFlash + ' / ≥' + r.tier.flashThresh);
        if (r.rollMutate !== null && r.rollMutate !== undefined && (r.isFlash || r.tier.autoFlash) && r.tier.mutateRate > 0 && r.tier.mutateRate < 100) {
          proofParts.push('Đột Biến = ' + r.rollMutate + ' / ≥' + r.tier.mutateThresh);
        }
        return [
          '<div class="lcg-res-row ' + r.outcomeCode + '">',
          '  <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;">',
          '    <div><b>#' + (idx + 1) + ' ' + escHtml(r.name) + '</b> <span style="font-size:11.5px;color:#b2a8bb;">(' + escHtml(r.rarity) + ' → <b style="color:#fde047;">' + escHtml(r.finalRarity) + '</b>)</span></div>',
          '    <span class="lcg-proof">' + escHtml(proofParts.join(' · ')) + '</span>',
          '  </div>',
          '  <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;font-size:12px;">',
          '    <span>' + escHtml(r.outcomeLabel) + (r.doubleLoot ? ' · <b style="color:#4ade80;">x2 Số lượng</b>' : '') + '</span>',
          '    <span style="color:#9d92a8;">Nguồn: ' + escHtml(r.enemy) + '</span>',
          '  </div>',
          '</div>'
        ].join('');
      }).join('');

      var auxBanner = '';
      if (uiState.auxState.error) {
        auxBanner = '<div class="lcg-confirm-banner" style="background:rgba(153,27,27,.22);border-color:rgba(248,113,113,.5);">' + escHtml(uiState.auxState.error) + '</div>';
      }

      bodyParts.push([
        '<div class="lcg-stage">',
        '  <div class="lcg-chest-anim-wrap' + animCls + '">',
        '    <div class="lcg-chest-icon">' + heroIcon + '</div>',
        '    <div style="font-size:13.5px;font-weight:700;color:#f5d078;">' + escHtml(heroText) + '</div>',
        '  </div>',
        auxBanner,
        '  <div class="lcg-res-list">' + rowsHtml + '</div>',
        '</div>'
      ].join(''));

      var auxBtnHtml = hasAuxApi()
        ? '<button class="lcg-btn aux" id="lcg-mode-b-btn"' + (uiState.auxState.busy ? ' disabled' : '') + '>' + (uiState.auxState.busy ? '⏳ AI phụ đang sinh đồ...' : '⚡ Mở Nhanh AI Phụ (Ghi Thẳng MVU)') + '</button>'
        : '';

      footerHtml = [
        '<div class="lcg-footer">',
        '  <button class="lcg-btn sm" id="lcg-back-inv">◀ Quay lại kho rương</button>',
        '  <div style="display:flex;flex-wrap:wrap;gap:8px;">',
        auxBtnHtml,
        '    <button class="lcg-btn primary" id="lcg-mode-a-btn">📜 Chốt & Gửi AI Chính Dẫn Truyện</button>',
        '  </div>',
        '</div>'
      ].join('');
    } else if (uiState.view === 'aux_loot' && uiState.auxState.loot) {
      var loot = uiState.auxState.loot;
      var lootHtml = (loot.items || []).map(function (it, idx) {
        var rm = RARITY_META[normalizeRarity(it['Phẩm chất'])] || RARITY_META['Bạch Sắc'];
        return [
          '<div class="lcg-res-row" style="border-left-color:' + rm.color + ';">',
          '  <div><b>' + (idx + 1) + '. ' + escHtml(it['Danh xưng']) + '</b> <span style="color:' + rm.color + ';font-size:12px;">(' + escHtml(normalizeRarity(it['Phẩm chất'])) + ' · ' + escHtml(it['Loại hình'] || 'Vật phẩm') + ' ×' + (it['Số lượng'] || 1) + ')</span></div>',
          '  <div style="font-size:12px;color:#b8aebf;">' + escHtml(it['Hiệu ứng'] || it['Mô tả'] || '') + '</div>',
          '</div>'
        ].join('');
      }).join('');

      bodyParts.push([
        '<div class="lcg-loot-box">',
        '  <div style="font-size:14px;font-weight:700;color:#5eead4;">⚡ Chiến Lợi Phẩm Do AI Phụ Tạo (' + (uiState.auxState.applied ? 'Đã ghi vào MVU' : 'Chờ xác nhận') + ')</div>',
        '  <div style="font-size:12.5px;">💰 Tiền tệ: <b style="color:#fde047;">+' + fmtNum(loot.lvt) + ' Lạc Viên Tệ</b>' + (loot.lht > 0 ? ', <b style="color:#5eead4;">+' + fmtNum(loot.lht) + ' Linh hồn Tệ</b>' : '') + '</div>',
        '  <div class="lcg-res-list">' + (lootHtml || '<div style="color:#9d92a8;">Không có vật phẩm nào.</div>') + '</div>',
        '</div>'
      ].join(''));

      footerHtml = [
        '<div class="lcg-footer">',
        '  <button class="lcg-btn sm" id="lcg-back-inv">◀ Về kho rương</button>',
        '  <div style="display:flex;flex-wrap:wrap;gap:8px;">',
        '    <button class="lcg-btn sm" id="lcg-aux-summary-btn">📝 Chèn Tóm Tắt Vào Ô Chat</button>',
        (uiState.auxState.applied
          ? '<span class="lcg-pill" style="color:#4ade80;border-color:#4ade80;">✅ Đã đồng bộ MVU</span>'
          : '<button class="lcg-btn aux" id="lcg-aux-apply-btn">✅ Nhận Đồ & Ghi MVU</button>'),
        '  </div>',
        '</div>'
      ].join('');
    } else if (uiState.view === 'sell_confirm' && uiState.sellPlan) {
      var sp = uiState.sellPlan;
      var sellRows = sp.items.map(function (it) {
        return '<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px dashed rgba(255,255,255,.08);"><span>' + escHtml(it.chest.name) + ' ×' + it.qty + ' (' + escHtml(it.chest.rarity) + ')</span><b style="color:#fde047;">+' + fmtNum(it.totalPrice) + ' ' + escHtml(it.currency) + '</b></div>';
      }).join('');
      bodyParts.push([
        '<div class="lcg-confirm-banner" style="flex-direction:column;align-items:stretch;">',
        '  <div style="font-size:14.5px;font-weight:700;color:#fde047;">💰 Xác Nhận Bán Thẳng Rương Báu</div>',
        '  <div>' + sellRows + '</div>',
        '  <div style="font-size:13px;padding-top:4px;">Tổng thu: <b style="color:#fde047;">+' + fmtNum(sp.totalLvt) + ' Lạc Viên Tệ</b>' + (sp.totalLht > 0 ? (', <b style="color:#5eead4;">+' + fmtNum(sp.totalLht) + ' Linh hồn Tệ</b>') : '') + '</div>',
        '</div>'
      ].join(''));
      footerHtml = [
        '<div class="lcg-footer">',
        '  <button class="lcg-btn sm" id="lcg-back-inv">◀ Hủy / Quay lại</button>',
        '  <div style="display:flex;flex-wrap:wrap;gap:8px;">',
        '    <button class="lcg-btn sm" id="lcg-sell-chat-btn">📜 Gửi Lệnh Bán Qua Chat</button>',
        (hasMvuWriter() ? '<button class="lcg-btn gold" id="lcg-sell-mvu-btn">✅ Xác Nhận Bán & Ghi MVU</button>' : ''),
        '  </div>',
        '</div>'
      ].join('');
    }

    overlayEl.innerHTML = '<div class="lcg-modal">' + headerHtml + '<div class="lcg-body">' + bodyParts.join('') + '</div>' + footerHtml + '</div>';
    bindEvents(chests);
  }

  function bindEvents(chests) {
    if (!overlayEl) return;
    var byId = function (id) { return overlayEl.querySelector('#' + id); };
    var chestMap = {};
    chests.forEach(function (c) { chestMap[c.key] = c; });

    var closeBtn = byId('lcg-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', close);

    var buffSel = byId('lcg-buff-sel');
    if (buffSel) {
      buffSel.addEventListener('change', function () {
        uiState.tempBuff = Math.max(0, Number(buffSel.value) || 0);
        render();
      });
    }

    var skipChk = byId('lcg-skip-anim');
    if (skipChk) {
      skipChk.addEventListener('change', function () {
        uiState.skipAnim = !!skipChk.checked;
      });
    }

    var refreshBtn = byId('lcg-refresh-btn');
    if (refreshBtn) refreshBtn.addEventListener('click', render);

    var backBtn = byId('lcg-back-inv');
    if (backBtn) {
      backBtn.addEventListener('click', function () {
        uiState.view = 'inventory';
        uiState.stageAnimating = false;
        render();
      });
    }

    overlayEl.querySelectorAll('.lcg-card-chk').forEach(function (chk) {
      chk.addEventListener('change', function () {
        var key = chk.getAttribute('data-key');
        var inp = overlayEl.querySelector('.lcg-qty-inp[data-key="' + CSS.escape(key) + '"]');
        var maxQ = chestMap[key] ? chestMap[key].qty : 1;
        var q = inp ? Math.max(1, Math.min(maxQ, Math.floor(Number(inp.value) || 1))) : maxQ;
        if (chk.checked) uiState.selectedMap[key] = q;
        else delete uiState.selectedMap[key];
        render();
      });
    });

    overlayEl.querySelectorAll('.lcg-qty-inp').forEach(function (inp) {
      inp.addEventListener('change', function () {
        var key = inp.getAttribute('data-key');
        var maxQ = chestMap[key] ? chestMap[key].qty : 1;
        var q = Math.max(1, Math.min(maxQ, Math.floor(Number(inp.value) || 1)));
        inp.value = q;
        if (uiState.selectedMap[key]) {
          uiState.selectedMap[key] = q;
          render();
        }
      });
    });

    overlayEl.querySelectorAll('.lcg-one-open').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-key');
        var c = chestMap[key];
        if (!c) return;
        var inp = overlayEl.querySelector('.lcg-qty-inp[data-key="' + CSS.escape(key) + '"]');
        var q = inp ? Math.max(1, Math.min(c.qty, Math.floor(Number(inp.value) || 1))) : 1;
        startOpenBatch([{ chest: c, qty: q }]);
      });
    });

    overlayEl.querySelectorAll('.lcg-one-sell').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-key');
        var c = chestMap[key];
        if (!c) return;
        var inp = overlayEl.querySelector('.lcg-qty-inp[data-key="' + CSS.escape(key) + '"]');
        var q = inp ? Math.max(1, Math.min(c.qty, Math.floor(Number(inp.value) || 1))) : 1;
        startSellFlow([{ chest: c, qty: q }]);
      });
    });

    var openAllBtn = byId('lcg-open-all');
    if (openAllBtn) {
      openAllBtn.addEventListener('click', function () {
        startOpenBatch(chests.map(function (c) { return { chest: c, qty: c.qty }; }));
      });
    }

    var getSelectedEntries = function () {
      var arr = [];
      chests.forEach(function (c) {
        var q = uiState.selectedMap[c.key] || 0;
        if (q > 0) arr.push({ chest: c, qty: q });
      });
      return arr;
    };

    var openSelBtn = byId('lcg-open-sel');
    if (openSelBtn) {
      openSelBtn.addEventListener('click', function () {
        startOpenBatch(getSelectedEntries());
      });
    }

    var sellSelBtn = byId('lcg-sell-sel');
    if (sellSelBtn) {
      sellSelBtn.addEventListener('click', function () {
        startSellFlow(getSelectedEntries());
      });
    }

    overlayEl.querySelectorAll('.lcg-tarot-card').forEach(function (el) {
      el.addEventListener('click', function () {
        var idx = Number(el.getAttribute('data-card-idx'));
        if (Number.isInteger(idx)) handleTarotPick(idx);
      });
    });

    var modeABtn = byId('lcg-mode-a-btn');
    if (modeABtn) modeABtn.addEventListener('click', commitModeAChat);

    var modeBBtn = byId('lcg-mode-b-btn');
    if (modeBBtn) modeBBtn.addEventListener('click', runModeBAuxGenerate);

    var auxApplyBtn = byId('lcg-aux-apply-btn');
    if (auxApplyBtn) auxApplyBtn.addEventListener('click', applyModeBLootToMvu);

    var auxSumBtn = byId('lcg-aux-summary-btn');
    if (auxSumBtn) auxSumBtn.addEventListener('click', insertAuxSummaryToChat);

    var sellMvuBtn = byId('lcg-sell-mvu-btn');
    if (sellMvuBtn) sellMvuBtn.addEventListener('click', commitDirectSellMvu);

    var sellChatBtn = byId('lcg-sell-chat-btn');
    if (sellChatBtn) sellChatBtn.addEventListener('click', sendSellViaChat);
  }

  function open() {
    if (isDestroyed) return;
    ensureMounted();
    uiState.view = 'inventory';
    uiState.stageAnimating = false;
    overlayEl.classList.add('open');
    render();
  }

  function close() {
    if (overlayEl) overlayEl.classList.remove('open');
  }

  // ---------------- Hub Auto-Mount & Stale Lock Auto-Clear ----------------
  function tryRegisterWithExtraHub() {
    var hub = getExtraHub();
    if (!hub) return false;
    try {
      hub.registerTool({
        id: TOOL_ID,
        icon: '🎁',
        title: 'Mở Rương Báu',
        desc: 'Gacha Rương Báu · Lật Bài Huyết Sắc & Bán Rương',
        order: 18.5,
        getBadge: function () {
          var chests = extractChests(readStatData());
          var total = 0;
          chests.forEach(function (c) { total += c.qty; });
          return { text: total > 0 ? (total + ' rương') : 'Trống', locked: false };
        },
        onOpen: open
      });
      if (typeof hub.refreshGrid === 'function') hub.refreshGrid();
      return true;
    } catch (e) {
      return false;
    }
  }

  function startHubPolling() {
    if (tryRegisterWithExtraHub()) return;
    var tries = 0;
    hubPollTimer = setInterval(function () {
      tries++;
      if (isDestroyed || tryRegisterWithExtraHub() || tries >= 25) {
        clearInterval(hubPollTimer);
        hubPollTimer = null;
      }
    }, 800);
  }

  function setupAutoClearLock() {
    var evOn = getApiFn('eventOn') || (typeof eventOn === 'function' ? eventOn : null);
    var te = null;
    try { te = HOST.win.tavern_events || tavern_events; } catch (e) {}
    if (!evOn || !te) return;

    var CHEST_TURN_CMD_RE = /【\s*(?:Mở\s*Rương\s*Báu\s*·\s*Đã\s*Khóa\s*Kết\s*Quả|Bán\s*Rương\s*Báu)\s*】/i;

    var getLatestUserText = function () {
      try {
        var getLast = getApiFn('getLastMessageId');
        var getMsgs = getApiFn('getChatMessages');
        if (getLast && getMsgs) {
          var last = getLast();
          var users = last >= 0 ? getMsgs('0-' + last, { role: 'user' }) : [];
          if (users && users.length) return String(users[users.length - 1].message || '');
        }
      } catch (e) {}
      try {
        var ctx = getStCtx();
        if (ctx && Array.isArray(ctx.chat)) {
          for (var i = ctx.chat.length - 1; i >= 0; i--) {
            if (ctx.chat[i] && ctx.chat[i].is_user) {
              return String(ctx.chat[i].mes || '');
            }
          }
        }
      } catch (e) {}
      return '';
    };

    var clearIfNextTurn = function () {
      try {
        var vars = readChatVars();
        if (!vars || !vars[CHEST_LOCK_VAR]) return;
        var prevUserText = getLatestUserText();
        // Giữ nguyên khóa nếu user message hiện tại vẫn là lệnh mở/bán rương (an toàn khi Swipe/Regen)
        if (CHEST_TURN_CMD_RE.test(prevUserText)) return;
        writeChatVar(CHEST_LOCK_VAR, '');
      } catch (e) {}
    };

    if (te.MESSAGE_SENT) {
      try {
        var unsubSent = evOn(te.MESSAGE_SENT, clearIfNextTurn);
        if (typeof unsubSent === 'function') unsubs.push(unsubSent);
      } catch (e) {}
    }

    if (te.GENERATION_STARTED) {
      try {
        var unsubGen = evOn(te.GENERATION_STARTED, function (type, opts, dryRun) {
          if (dryRun) return;
          if (type === 'quiet' || type === 'quiet_prompt' || (opts && opts.quiet_prompt)) return;
          clearIfNextTurn();
        });
        if (typeof unsubGen === 'function') unsubs.push(unsubGen);
      } catch (e) {}
    }

    if (te.CHAT_CHANGED) {
      try {
        var unsubChat = evOn(te.CHAT_CHANGED, function () {
          try {
            var vars = readChatVars();
            if (vars && vars[CHEST_LOCK_VAR]) writeChatVar(CHEST_LOCK_VAR, '');
          } catch (e) {}
        });
        if (typeof unsubChat === 'function') unsubs.push(unsubChat);
      } catch (e) {}
    }
  }

  function destroy() {
    isDestroyed = true;
    if (hubPollTimer) { clearInterval(hubPollTimer); hubPollTimer = null; }
    unsubs.forEach(function (fn) { try { fn(); } catch (e) {} });
    unsubs = [];
    try {
      var hub = getExtraHub();
      if (hub && typeof hub.unregisterTool === 'function') hub.unregisterTool(TOOL_ID);
    } catch (e) {}
    if (overlayEl && overlayEl.parentNode) overlayEl.parentNode.removeChild(overlayEl);
    if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
    overlayEl = null;
    styleEl = null;
  }

  // Cleanup previous instance if reloaded
  try {
    if (HOST.win.__LHLV_CHEST_GACHA__ && typeof HOST.win.__LHLV_CHEST_GACHA__.destroy === 'function') {
      HOST.win.__LHLV_CHEST_GACHA__.destroy();
    }
  } catch (e) {}

  var apiObj = {
    version: VERSION,
    open: open,
    close: close,
    destroy: destroy,
    _test: {
      RARITY_14: RARITY_14,
      getLuckTier: getLuckTier,
      calcChestSellPrice: calcChestSellPrice,
      upgradeRarity: upgradeRarity,
      computeEffectiveLuck: computeEffectiveLuck,
      extractPlayerTierInfo: extractPlayerTierInfo,
      isChestTierLocked: isChestTierLocked,
      isNoLhtLockedChest: isNoLhtLockedChest,
      extractChests: extractChests,
      rollChestDeterministic: rollChestDeterministic,
      formatLockPayload: formatLockPayload,
      formatSellPayload: formatSellPayload,
      runModeBAuxGenerate: runModeBAuxGenerate,
      normalizeAffixes: normalizeAffixes,
      normalizeGems: normalizeGems,
      readWritableMvuData: readWritableMvuData,
      setUiStateForTest: function (patch) { Object.assign(uiState, patch || {}); },
      getUiStateForTest: function () { return uiState; },
      commitDirectSellMvu: commitDirectSellMvu,
      applyModeBLootToMvu: applyModeBLootToMvu
    }
  };

  try { HOST.win.__LHLV_CHEST_GACHA__ = apiObj; } catch (e) {}
  try { window.__LHLV_CHEST_GACHA__ = apiObj; } catch (e) {}

  function setupScriptButton() {
    var gbe = getApiFn('getButtonEvent') || (typeof getButtonEvent === 'function' ? getButtonEvent : null);
    var evOn = getApiFn('eventOn') || (typeof eventOn === 'function' ? eventOn : null);
    if (gbe && evOn) {
      try {
        var u = evOn(gbe('🎁 Mở Rương Báu'), open);
        if (typeof u === 'function') unsubs.push(u);
      } catch (e) {}
    }
  }

  startHubPolling();
  setupAutoClearLock();
  setupScriptButton();
})();

// LHNV-REMOTE-END
