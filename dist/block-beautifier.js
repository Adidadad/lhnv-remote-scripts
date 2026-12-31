// LHNV-REMOTE block-beautifier.js 7.11.48
// Làm Đẹp Khối Lạc Viên v1.9.6 (Sửa lỗi SillyTavern thêm tiền tố custom- vào class & gỡ data-* khiến MVU không tự nâng cấp sang giao diện Đấu La; bỏ giới hạn max-height của .lhnv-upd-b để cuộn tự nhiên; Nâng cấp Làm Đẹp Cập Nhật Biến MVU chuẩn phong cách Đấu La: thanh thu gọn báo số sửa đổi & mục đổi, bảng <analysis> 2 cột làm mờ Giữ nguyên, danh sách JSONPatch đánh số có nhãn màu Đổi thành/Thêm mới/Cộng-Trừ/Xóa/Di chuyển + tự nâng cấp cả regex cũ & mới; chống nháy khi streaming chuẩn SillyTavern — chỉ live-beautify khi có .st-v8-stream-block; siết chặt isReallyGenerating; vá parser tọa độ & đa đơn vị trên cùng dòng/lệch biên/0-based/thiếu tọa độ; + Hỗ trợ tỷ lệ bản đồ đa giai m/km/dặm/khu/tầng/hải lý per ô; Chiến Trường Chiến Thuật: Thẻ đơn vị + Thứ tự hành động + Bản đồ lưới chiến thuật; Tương thích § + vá zero-width/markdown header, đệ quy <zw>/<content>/<story>/<blockquote>, tách khối chung <p>, ghép inline cùng dòng, nhận cột | stage_in, chống kẹt streamingProcessor, hiển thị khối hoàn chỉnh ngay khi đang streaming chống chớp & throttle 45ms/rAF, bỏ qua node phụ cuối #chat như .acu-wrapper, cache clone thẻ & hỗ trợ Tauri Tavern)
// Tự động biến các khối 【...】 (chữ thuần từ CoT mới hoặc thẻ <div style="border-left:..."> cũ)
// thành thẻ giao diện trực quan trực tiếp trên DOM của .mes_text.
// Không dùng iframe, không sửa dữ liệu tin nhắn gốc nên Khóa Xúc Xắc d100 và MVU đọc bình thường.
(function () {
  'use strict';

  const SELF_W = typeof window !== 'undefined' ? window : globalThis;
  const HOST_W = (() => {
    try {
      if (SELF_W.parent && SELF_W.parent !== SELF_W && SELF_W.parent.document) {
        return SELF_W.parent;
      }
    } catch {}
    return SELF_W;
  })();
  const D = HOST_W.document || (typeof document !== 'undefined' ? document : null);
  if (!D) return;

  try { HOST_W.__lhnvBeautifierStop?.(); } catch {}
  try { SELF_W.__lhnvBeautifierStop?.(); } catch {}

  const STYLE_ID = 'lhnv-block-beautifier-css';
  const BLOCK_HEAD_RE = /^[\s*_]*【([^】\n]+)】[*_]*(.*)$/;
  const ENABLE_LIVE_STREAM_BEAUTIFY = true;

  const MODULE_META = [
    { re: /Khối kết toán thời gian/i, kind: 'time', icon: '⏱', color: '#00f2ff', label: 'Kết toán thời gian' },
    { re: /Nhật ký hành động/i, kind: 'action', icon: '⚔️', color: '#ff4d5e', label: 'Nhật ký hành động' },
    { re: /Thông tin khai chiến/i, kind: 'combat_init', icon: '🛡️', color: '#ff5252', label: 'Thông tin khai chiến' },
    { re: /Chiến Trường Chiến Thuật|Bản Đồ Chiến Thuật/i, kind: 'tactical', icon: '🗺️', color: '#38bdf8', label: 'Chiến Trường Chiến Thuật' },
    { re: /Khối chiến đấu/i, kind: 'combat_wrap', icon: '⚔️', color: '#ff5252', label: 'Khối chiến đấu' },
    { re: /Khối phán định/i, kind: 'roll', icon: '🎲', color: '#ff9f1a', label: 'Phán định' },
    { re: /Thưởng Bích Chướng/i, kind: 'bich', icon: '💎', color: '#ffd700', label: 'Thưởng Bích Chướng Thuộc Tính' },
    { re: /Thưởng Cảnh Giới Kỹ Pháp|Đột Phá Cảnh Giới Kỹ Pháp|Chọn Đặc Tính Kỹ Pháp/i, kind: 'skill_realm', icon: '⚔️', color: '#38bdf8', label: 'Thưởng Cảnh Giới Kỹ Pháp' },
    { re: /Mở rương báu/i, kind: 'chest', icon: '🎁', color: '#2ee59d', label: 'Mở rương báu' },
    { re: /Thay thế trang bị/i, kind: 'equip', icon: '🛡️', color: '#2ee59d', label: 'Thay thế trang bị' },
    { re: /Tương tác vật phẩm/i, kind: 'item', icon: '🎒', color: '#2ee59d', label: 'Tương tác vật phẩm' },
    { re: /Hệ thống trinh trắc|Thẻ thông tin nhân vật/i, kind: 'npc', icon: '👁️', color: '#c06cff', label: 'Thông tin nhân vật' },
    { re: /Nhân vật lên sân khấu/i, kind: 'stage_in', icon: '🎭', color: '#c06cff', label: 'Lên sân khấu' },
    { re: /Nhân vật rời sân khấu/i, kind: 'stage_out', icon: '💨', color: '#9aa4b8', label: 'Rời sân khấu' },
    { re: /Xúc tiến nhiệm vụ/i, kind: 'quest', icon: '📜', color: '#ffd147', label: 'Xúc tiến nhiệm vụ' },
    { re: /Kết toán hạ gục/i, kind: 'kill', icon: '💀', color: '#ff6b6b', label: 'Kết toán hạ gục' },
    { re: /Kết toán trưởng thành|Kiểm định trưởng thành|Đột phá cường độ sinh học/i, kind: 'growth', icon: '🌟', color: '#ffd700', label: 'Trưởng thành' },
    { re: /Nhậm chức nghề nghiệp|Thức tỉnh nghề nghiệp/i, kind: 'prof', icon: '⚒️', color: '#f39c12', label: 'Nghề nghiệp' },
    { re: /Huyết mạch|Biến dị huyết mạch|Thức tỉnh huyết mạch/i, kind: 'blood', icon: '🩸', color: '#e63946', label: 'Huyết thống' },
    { re: /Cửa sổ khắc chế/i, kind: 'counter', icon: '⚡', color: '#ff7b54', label: 'Cửa sổ khắc chế' },
    { re: /Cảnh báo khẩn|Cảnh báo hệ thống/i, kind: 'alert', icon: '🚨', color: '#ff4444', label: 'Cảnh báo khẩn' },
    { re: /Lời nhắc hệ thống|Chu Kỳ Nghỉ Ngơi|Truyền Tống Hoàn Tất|Thông Tin Thế Giới/i, kind: 'sys', icon: '💠', color: '#38bdf8', label: 'Hệ thống Lạc Viên' },
  ];

  const CSS_TEXT = `
.mes_text .lhnv-time-bar{
  display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;
  margin:8px 0 12px;padding:8px 12px;border-radius:8px;
  background:linear-gradient(90deg,rgba(0,242,255,.10),rgba(14,18,28,.94) 55%);
  border:1px solid rgba(0,242,255,.32);border-left:4px solid #00f2ff;
  color:#dce7f3;font-size:13px;line-height:1.45;box-shadow:0 3px 12px rgba(0,0,0,.28);
}
.mes_text .lhnv-time-pill{
  display:inline-flex;align-items:center;flex-wrap:wrap;gap:5px;padding:2px 9px;border-radius:12px;
  max-width:100%;box-sizing:border-box;white-space:normal;overflow-wrap:anywhere;word-break:break-word;
  background:rgba(0,242,255,.14);border:1px solid rgba(0,242,255,.35);
  color:#7ef8ff;font-weight:700;font-size:12px;
}
.mes_text .lhnv-time-seg{color:#cbd5e1;font-size:12.5px;}
.mes_text .lhnv-time-urgent{
  padding:2px 8px;border-radius:6px;background:rgba(255,68,68,.18);
  border:1px solid rgba(255,68,68,.5);color:#ff9494;font-weight:700;font-size:12px;
}

.mes_text .lhnv-card{
  --lhnv-acc:#38bdf8;
  margin:10px 0;border-radius:10px;overflow:visible;
  background:linear-gradient(180deg,#141824 0%,#0d1018 100%);
  border:1px solid rgba(255,255,255,.10);border-left:4px solid var(--lhnv-acc);
  color:#e2e8f0;font-size:13.5px;line-height:1.55;
  box-shadow:0 6px 20px rgba(0,0,0,.38);
}
.mes_text .lhnv-card-head{
  display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;
  padding:9px 13px;border-radius:9px 9px 0 0;
  background:linear-gradient(90deg,rgba(255,255,255,.045),rgba(255,255,255,.01));
  border-bottom:1px solid rgba(255,255,255,.08);
}
.mes_text .lhnv-card-title{
  display:flex;flex-wrap:wrap;align-items:center;gap:7px;font-weight:700;font-size:14px;
  color:var(--lhnv-acc);letter-spacing:.2px;min-width:0;margin-right:auto;
}
.mes_text .lhnv-card-sub{font-size:12px;color:#94a3b8;font-weight:500;overflow-wrap:anywhere;}
.mes_text .lhnv-card-body{padding:10px 13px;display:flex;flex-direction:column;gap:8px;min-width:0;}
.mes_text .lhnv-pill-group{
  display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-width:0;max-width:100%;
}

.mes_text .lhnv-pill{
  display:inline-flex;align-items:center;flex-wrap:wrap;gap:4px;padding:2px 9px;border-radius:12px;
  max-width:100%;box-sizing:border-box;text-align:left;
  font-size:11.5px;font-weight:700;line-height:1.35;
  white-space:normal;overflow-wrap:anywhere;word-break:break-word;
  background:rgba(148,163,184,.14);border:1px solid rgba(148,163,184,.3);color:#e2e8f0;
}
.mes_text .lhnv-pill-dmg{background:rgba(255,77,94,.16);border-color:rgba(255,77,94,.48);color:#ff9aa4;}
.mes_text .lhnv-pill-crit{background:rgba(255,215,0,.18);border-color:rgba(255,215,0,.58);color:#ffe45e;box-shadow:0 0 10px rgba(255,215,0,.18);}
.mes_text .lhnv-pill-ok{background:rgba(46,229,157,.15);border-color:rgba(46,229,157,.45);color:#6ef7be;}
.mes_text .lhnv-pill-bad{background:rgba(255,77,94,.15);border-color:rgba(255,77,94,.45);color:#ff8f9b;}
.mes_text .lhnv-pill-warn{background:rgba(255,159,26,.16);border-color:rgba(255,159,26,.45);color:#ffc069;}

.mes_text .lhnv-kv{
  display:grid;grid-template-columns:minmax(95px,auto) minmax(0,1fr);gap:4px 10px;
  padding:5px 8px;border-radius:6px;background:rgba(0,0,0,.22);
  border:1px solid rgba(255,255,255,.04);font-size:13px;
}
.mes_text .lhnv-k{color:#94a3b8;font-weight:600;}
.mes_text .lhnv-v{color:#e2e8f0;word-break:break-word;}
.mes_text .lhnv-subhead{
  display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 8px;
  margin-top:4px;padding:5px 9px;border-radius:6px;
  background:rgba(255,255,255,.04);border-left:3px solid var(--lhnv-acc);
  font-size:12.5px;font-weight:700;color:var(--lhnv-acc);letter-spacing:.2px;
}
.mes_text .lhnv-subhead-val{color:#f1f5f9;font-weight:600;}

.mes_text .lhnv-use-box{
  padding:7px 10px;border-radius:7px;background:rgba(255,255,255,.03);
  border:1px solid rgba(255,255,255,.07);font-size:13px;min-width:0;overflow-wrap:anywhere;word-break:break-word;
}
.mes_text .lhnv-use-lbl{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:#94a3b8;margin-bottom:2px;}

.mes_text .lhnv-bars{display:flex;flex-direction:column;gap:6px;}
.mes_text .lhnv-bar-row{display:grid;grid-template-columns:minmax(120px,230px) minmax(0,1fr) auto;align-items:center;gap:8px;font-size:12px;}
.mes_text .lhnv-bar-name{color:#cbd5e1;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.mes_text .lhnv-bar-track{position:relative;height:9px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden;border:1px solid rgba(255,255,255,.07);}
.mes_text .lhnv-bar-fill{position:absolute;left:0;top:0;bottom:0;border-radius:999px;transition:width .25s ease;}
.mes_text .lhnv-bar-hp .lhnv-bar-fill{background:linear-gradient(90deg,#ef4444,#f87171);}
.mes_text .lhnv-bar-ep .lhnv-bar-fill{background:linear-gradient(90deg,#0284c7,#38bdf8);}
.mes_text .lhnv-bar-ammo .lhnv-bar-fill{background:linear-gradient(90deg,#059669,#34d399);}
.mes_text .lhnv-bar-loss{position:absolute;top:0;bottom:0;background:repeating-linear-gradient(45deg,rgba(255,255,255,.22),rgba(255,255,255,.22) 3px,rgba(0,0,0,.15) 3px,rgba(0,0,0,.15) 6px);}
.mes_text .lhnv-bar-val{font-family:ui-monospace,Consolas,monospace;font-size:11.5px;color:#cbd5e1;white-space:nowrap;}

.mes_text .lhnv-callout{padding:7px 10px;border-radius:7px;font-size:13px;border:1px solid rgba(255,255,255,.08);background:rgba(0,0,0,.26);min-width:0;overflow-wrap:anywhere;word-break:break-word;}
.mes_text .lhnv-callout-hit{border-color:rgba(46,229,157,.32);background:rgba(46,229,157,.07);}
.mes_text .lhnv-callout-miss{border-color:rgba(255,77,94,.35);background:rgba(255,77,94,.08);}
.mes_text .lhnv-callout-state{border-color:rgba(255,209,71,.32);background:rgba(255,209,71,.07);color:#fde68a;}

.mes_text .lhnv-fold{
  border-radius:8px;background:rgba(0,0,0,.32);border:1px solid rgba(255,255,255,.09);overflow:hidden;
}
.mes_text .lhnv-fold[open]{overflow:visible;}
.mes_text .lhnv-sec-note{position:relative;display:inline;border-bottom:1px dotted var(--lhnv-note-col,#94a3b8);color:var(--lhnv-note-col,inherit);cursor:help;}
.mes_text .lhnv-sec-note::after{content:"✦";font-size:.72em;vertical-align:super;margin-left:1px;color:var(--lhnv-note-col,#cbd5e1);opacity:.85;}
.mes_text .lhnv-sec-bubble{display:none;position:absolute;left:0;bottom:calc(100% + 6px);z-index:9999;min-width:220px;max-width:340px;width:max-content;padding:8px 10px;border-radius:8px;background:#11141c;color:#dcdcdc;border:1px solid var(--lhnv-note-col,rgba(255,255,255,.78));box-shadow:0 8px 24px rgba(0,0,0,.68);font-size:12.5px;line-height:1.5;font-weight:400;font-style:normal;text-align:left;white-space:normal;pointer-events:none;}
.mes_text .lhnv-sec-note:hover>.lhnv-sec-bubble,.mes_text .lhnv-sec-note:focus-within>.lhnv-sec-bubble{display:block;}
.mes_text .lhnv-sec-o{background:#090b10;color:transparent;border-radius:3px;padding:0 3px;cursor:pointer;transition:color .15s,background .15s;border-bottom:1px dashed var(--lhnv-note-col,rgba(255,255,255,.3));}
.mes_text .lhnv-sec-o:hover,.mes_text .lhnv-sec-o:focus{color:#e2e8f0;background:rgba(255,255,255,.08);}
.mes_text .lhnv-sec-g{background:color-mix(in srgb,var(--lhnv-note-col,#ffd166) 24%,transparent);padding:0 3px;border-radius:3px;}
.mes_text .lhnv-sec-r{background:linear-gradient(90deg,#f59e0b,#ec4899,#8b5cf6,#38bdf8,#34d399);-webkit-background-clip:text;background-clip:text;color:transparent;font-weight:700;}
.mes_text .lhnv-sec-h{font-size:1.35em;font-weight:800;}.mes_text .lhnv-sec-b{font-size:1.15em;font-weight:600;}.mes_text .lhnv-sec-s{font-size:.86em;}.mes_text .lhnv-sec-t{font-size:.76em;opacity:.88;}
@keyframes lhnvShake{0%,100%{transform:translate(0,0);}25%{transform:translate(-1px,.5px);}75%{transform:translate(1px,-.5px);}}
@keyframes lhnvPulse{0%,100%{opacity:1;}50%{opacity:.58;}}
@keyframes lhnvWave{0%,100%{transform:translateY(0);}50%{transform:translateY(-2px);}}
.mes_text .lhnv-sec-k{display:inline-block;animation:lhnvShake .35s infinite;}
.mes_text .lhnv-sec-p{display:inline-block;animation:lhnvPulse 1.4s ease-in-out infinite;}
.mes_text .lhnv-sec-w{display:inline-block;animation:lhnvWave 1.6s ease-in-out infinite;}
.mes_text .lhnv-sec-f{opacity:.68;}
.mes_text .lhnv-fold>summary{
  cursor:pointer;list-style:none;padding:7px 10px;font-size:12.5px;font-weight:600;
  color:#cbd5e1;display:flex;align-items:center;justify-content:space-between;gap:8px;user-select:none;
}
.mes_text .lhnv-fold>summary::-webkit-details-marker{display:none;}
.mes_text .lhnv-fold>summary:hover{background:rgba(255,255,255,.04);color:#fff;}
.mes_text .lhnv-fold>summary::after{content:"▸ Mở";font-size:11.5px;color:#94a3b8;}
.mes_text .lhnv-fold[open]>summary::after{content:"▾ Thu gọn";}
.mes_text .lhnv-fold-body{padding:8px 10px 10px;border-top:1px dashed rgba(255,255,255,.10);display:flex;flex-direction:column;gap:6px;font-size:12.5px;}

.mes_text .lhnv-die{
  display:inline-flex;align-items:center;gap:3px;padding:1px 7px;border-radius:6px;
  font-family:ui-monospace,Consolas,monospace;font-weight:700;font-size:12px;vertical-align:baseline;
}
.mes_text .lhnv-die-P{background:rgba(255,209,71,.16);border:1px solid rgba(255,209,71,.48);color:#ffe074;}
.mes_text .lhnv-die-N{background:rgba(56,189,248,.16);border:1px solid rgba(56,189,248,.48);color:#7dd3fc;}
.mes_text .lhnv-die-E{background:rgba(255,77,94,.16);border:1px solid rgba(255,77,94,.48);color:#ff9aa4;}
.mes_text .lhnv-mod{
  display:inline-block;padding:1px 6px;border-radius:5px;font-size:11.5px;font-weight:600;
  background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);color:#cbd5e1;
}

.mes_text .lhnv-bich-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:4px;}
.mes_text .lhnv-bich-grid-3{grid-template-columns:repeat(3,minmax(0,1fr));}
.mes_text .lhnv-card[data-kind="skill_realm"] .lhnv-bich-opt{background:linear-gradient(180deg,rgba(56,189,248,.09),rgba(0,0,0,.38));border-color:rgba(56,189,248,.30);}
.mes_text .lhnv-card[data-kind="skill_realm"] .lhnv-bich-opt:hover{border-color:rgba(56,189,248,.82);box-shadow:0 4px 14px rgba(56,189,248,.20);}
.mes_text .lhnv-card[data-kind="skill_realm"] .lhnv-bich-opt.is-picked{border-color:#38bdf8;background:linear-gradient(180deg,rgba(56,189,248,.22),rgba(0,0,0,.44));box-shadow:0 0 0 1px rgba(56,189,248,.48),0 4px 16px rgba(56,189,248,.26);}
.mes_text .lhnv-card[data-kind="skill_realm"] .lhnv-bich-opt-title{color:#7dd3fc;}
.mes_text .lhnv-card[data-kind="skill_realm"] .lhnv-bich-opt-num{background:rgba(56,189,248,.22);border-color:rgba(56,189,248,.62);color:#e0f2fe;}
.mes_text .lhnv-bich-opt{
  text-align:left;cursor:pointer;touch-action:manipulation;padding:10px 11px;border-radius:8px;
  background:linear-gradient(180deg,rgba(255,215,0,.07),rgba(0,0,0,.35));
  border:1px solid rgba(255,215,0,.28);color:#e2e8f0;transition:transform .15s,border-color .15s,box-shadow .15s;
  display:flex;flex-direction:column;gap:4px;
}
.mes_text .lhnv-bich-opt:hover{transform:translateY(-1px);border-color:rgba(255,215,0,.78);box-shadow:0 4px 14px rgba(255,215,0,.18);}
.mes_text .lhnv-bich-opt.is-picked{border-color:#ffd700;background:linear-gradient(180deg,rgba(255,215,0,.20),rgba(0,0,0,.42));box-shadow:0 0 0 1px rgba(255,215,0,.45),0 4px 16px rgba(255,215,0,.25);}
.mes_text .lhnv-bich-opt-title{font-weight:700;font-size:13px;color:#ffe26a;display:flex;align-items:center;gap:6px;}
.mes_text .lhnv-bich-opt-num{
  display:inline-flex;align-items:center;justify-content:center;width:19px;height:19px;border-radius:50%;
  background:rgba(255,215,0,.22);border:1px solid rgba(255,215,0,.6);color:#fff1a8;font-size:11px;flex-shrink:0;
}
.mes_text .lhnv-bich-opt-desc{font-size:12.5px;color:#cbd5e1;line-height:1.45;}
.mes_text .lhnv-grade{padding:1px 7px;border-radius:5px;font-size:11px;font-weight:800;}
.mes_text .lhnv-grade-C{background:rgba(56,189,248,.18);border:1px solid #38bdf8;color:#7dd3fc;}
.mes_text .lhnv-grade-B{background:rgba(192,108,255,.20);border:1px solid #c06cff;color:#e0b0ff;}
.mes_text .lhnv-grade-A{background:rgba(255,159,26,.20);border:1px solid #ff9f1a;color:#ffd089;}
.mes_text .lhnv-grade-S{background:rgba(255,215,0,.22);border:1px solid #ffd700;color:#fff08a;}

@media (max-width:600px){
  .mes_text .lhnv-bich-grid,.mes_text .lhnv-bich-grid-3{grid-template-columns:1fr;}
  .mes_text .lhnv-bar-row{grid-template-columns:minmax(95px,145px) minmax(0,1fr) auto;gap:6px;}
  .mes_text .lhnv-kv{grid-template-columns:1fr;gap:2px;}
}


/* ═══ LÀM ĐẸP CẬP NHẬT BIẾN MVU (PHONG CÁCH ĐẤU LA · HỖ TRỢ TIỀN TỐ custom- CỦA SILLYTAVERN) ═══ */
.mes_text :is(.lhnv-upd,.custom-lhnv-upd){
  margin:.65em 0;border:1px solid var(--SmartThemeBorderColor,rgba(255,255,255,.16));
  border-left:3px solid var(--SmartThemeBorderColor,rgba(180,192,210,.55));
  border-radius:4px;padding:0;font-size:.92em;line-height:1.55;
  background:color-mix(in srgb,var(--SmartThemeBlurTintColor,#0d1016) 45%,rgba(12,14,18,.68));
  color:var(--SmartThemeBodyColor,#e5e7eb);overflow:hidden;
}
html[data-lhnv-chat-park]:not([data-lhnv-chat-park="default"]) .mes_text :is(.lhnv-upd,.custom-lhnv-upd){
  border-left-color:var(--cp-satin);
}
.mes_text :is(.lhnv-upd,.custom-lhnv-upd)>summary{
  cursor:pointer;display:flex;flex-wrap:wrap;gap:.3em .9em;align-items:baseline;
  padding:.42em .78em;list-style:none;user-select:none;
}
.mes_text :is(.lhnv-upd,.custom-lhnv-upd)>summary::-webkit-details-marker{display:none;}
.mes_text :is(.lhnv-upd,.custom-lhnv-upd)>summary::marker{display:none;content:"";}
.mes_text :is(.lhnv-upd,.custom-lhnv-upd)>summary::before{content:"▸";opacity:.7;margin-right:.1em;font-size:.92em;}
.mes_text :is(.lhnv-upd,.custom-lhnv-upd)[open]>summary::before{content:"▾";}
.mes_text :is(.lhnv-upd,.custom-lhnv-upd)>summary:hover{background:rgba(255,255,255,.04);}
.mes_text :is(.lhnv-upd-n,.custom-lhnv-upd-n){opacity:.72;font-size:.92em;}
.mes_text :is(.lhnv-upd,.custom-lhnv-upd)[data-error="true"] :is(.lhnv-upd-n,.custom-lhnv-upd-n):first-of-type{color:#f0a84a;opacity:1;}
.mes_text :is(.lhnv-upd-b,.custom-lhnv-upd-b){
  padding:.45em .78em .72em;
  border-top:1px dashed var(--SmartThemeBorderColor,rgba(255,255,255,.16));
}
.mes_text .lhnv-upd-rows{display:flex;flex-direction:column;gap:.16em;}
.mes_text .lhnv-upd-r{
  display:grid;grid-template-columns:minmax(7.4em,11.5em) minmax(0,1fr);
  gap:.2em .7em;padding:.14em 0;align-items:baseline;
}
.mes_text .lhnv-upd-r[data-keep="true"]{opacity:.48;}
.mes_text .lhnv-upd-k{font-weight:700;color:inherit;}
.mes_text .lhnv-upd-r[data-unknown="true"] .lhnv-upd-k{text-decoration:underline dotted;}
.mes_text .lhnv-upd-ops{
  margin:.55em 0 0;padding-left:1.75em;font-size:.92em;
  display:flex;flex-direction:column;gap:.24em;
}
.mes_text .lhnv-upd-ops li{word-break:break-word;overflow-wrap:anywhere;}
.mes_text .lhnv-op{
  display:inline-block;padding:0 5px;border-radius:3px;
  font-family:ui-monospace,Consolas,monospace;font-size:.88em;font-weight:600;
  border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);
  color:#f1f5f9;margin-right:4px;line-height:1.45;
}
.mes_text .lhnv-op-replace{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.22);color:#f3f4f6;}
.mes_text .lhnv-op-insert,.mes_text .lhnv-op-add{background:rgba(46,229,157,.13);border-color:rgba(46,229,157,.38);color:#8ff5c8;}
.mes_text .lhnv-op-delta{background:rgba(56,189,248,.13);border-color:rgba(56,189,248,.38);color:#9ad8fb;}
.mes_text .lhnv-op-remove{background:rgba(255,99,115,.13);border-color:rgba(255,99,115,.40);color:#ffadb6;}
.mes_text .lhnv-op-move{background:rgba(255,193,77,.13);border-color:rgba(255,193,77,.38);color:#ffd580;}
.mes_text .lhnv-upd-p{color:inherit;}
.mes_text .lhnv-upd-sep{opacity:.5;padding:0 .18em;}
.mes_text .lhnv-upd-v{opacity:.82;word-break:break-word;overflow-wrap:anywhere;}
.mes_text :is(.lhnv-upd-raw,.custom-lhnv-upd-raw){
  margin:.45em 0 0;white-space:pre-wrap;font-size:.86em;opacity:.82;
  font-family:ui-monospace,Consolas,monospace;max-height:300px;overflow-y:auto;
}
.mes_text :is(.lhnv-upd-pending,.custom-lhnv-upd-pending){
  display:flex;flex-wrap:wrap;align-items:center;gap:.5em;padding:.45em .78em;
}
.mes_text :is(.lhnv-upd-pending,.custom-lhnv-upd-pending) small{flex-basis:100%;opacity:.62;font-size:.88em;}
.mes_text :is(.lhnv-upd-dot,.custom-lhnv-upd-dot){
  width:.55em;height:.55em;border-radius:50%;background:currentColor;opacity:.65;
  animation:lhnvUpdPulse 1.2s ease-in-out infinite;
}
@keyframes lhnvUpdPulse{50%{opacity:.15;}}
@media (prefers-reduced-motion:reduce){.mes_text :is(.lhnv-upd-dot,.custom-lhnv-upd-dot){animation:none;}}
@media (max-width:600px){
  .mes_text .lhnv-upd-r{grid-template-columns:1fr;gap:.1em;}
}

/* ═══ ĐỒNG BỘ 6 LẠC VIÊN CHO KHỐI THÔNG BÁO TRONG CHAT (v1.4 · SOFT SANCTUARY) ═══ */
html[data-lhnv-chat-park="luanhoi"] {
  --cp-satin: #c96873; --cp-bright: #f0cfd3; --cp-border: rgba(201,104,115,.34);
  --cp-top: rgba(201,104,115,.62); --cp-head: linear-gradient(90deg, rgba(201,104,115,.15), rgba(20,21,27,.45) 75%);
  --cp-time-bg: linear-gradient(90deg, rgba(201,104,115,.14), rgba(18,19,25,.95) 60%);
  --cp-pill-bg: rgba(201,104,115,.16); --cp-glow: rgba(201,104,115,.16);
}
html[data-lhnv-chat-park="thanhvuc"] {
  --cp-satin: #c9ad86; --cp-bright: #f4e8d6; --cp-border: rgba(201,173,134,.34);
  --cp-top: rgba(201,173,134,.62); --cp-head: linear-gradient(90deg, rgba(201,173,134,.15), rgba(20,21,27,.45) 75%);
  --cp-time-bg: linear-gradient(90deg, rgba(201,173,134,.14), rgba(18,19,25,.95) 60%);
  --cp-pill-bg: rgba(201,173,134,.16); --cp-glow: rgba(201,173,134,.15);
}
html[data-lhnv-chat-park="thuvong"] {
  --cp-satin: #5eb8c9; --cp-bright: #d4f1f7; --cp-border: rgba(94,184,201,.34);
  --cp-top: rgba(94,184,201,.62); --cp-head: linear-gradient(90deg, rgba(94,184,201,.15), rgba(17,20,26,.45) 75%);
  --cp-time-bg: linear-gradient(90deg, rgba(94,184,201,.14), rgba(17,19,25,.95) 60%);
  --cp-pill-bg: rgba(94,184,201,.16); --cp-glow: rgba(94,184,201,.16);
}
html[data-lhnv-chat-park="thanhquang"] {
  --cp-satin: #d4b85b; --cp-bright: #f8efc8; --cp-border: rgba(212,184,91,.34);
  --cp-top: rgba(212,184,91,.62); --cp-head: linear-gradient(90deg, rgba(212,184,91,.15), rgba(20,21,27,.45) 75%);
  --cp-time-bg: linear-gradient(90deg, rgba(212,184,91,.14), rgba(18,19,25,.95) 60%);
  --cp-pill-bg: rgba(212,184,91,.16); --cp-glow: rgba(212,184,91,.15);
}
html[data-lhnv-chat-park="tuvong"] {
  --cp-satin: #a67cd4; --cp-bright: #e8dbf8; --cp-border: rgba(166,124,212,.36);
  --cp-top: rgba(166,124,212,.64); --cp-head: linear-gradient(90deg, rgba(166,124,212,.16), rgba(18,16,25,.5) 75%);
  --cp-time-bg: linear-gradient(90deg, rgba(166,124,212,.15), rgba(17,16,24,.96) 60%);
  --cp-pill-bg: rgba(166,124,212,.18); --cp-glow: rgba(166,124,212,.18);
}
html[data-lhnv-chat-park="thienkhai"] {
  --cp-satin: #6b91de; --cp-bright: #dbe7fc; --cp-border: rgba(114,148,228,.36);
  --cp-top: rgba(138,136,232,.66); --cp-head: linear-gradient(90deg, rgba(107,145,222,.16), rgba(168,125,232,.09) 48%, rgba(18,19,26,.48) 85%);
  --cp-time-bg: linear-gradient(90deg, rgba(107,145,222,.15), rgba(168,125,232,.08) 42%, rgba(17,19,25,.96) 76%);
  --cp-pill-bg: rgba(107,145,222,.18); --cp-glow: rgba(122,134,232,.18);
}

html[data-lhnv-chat-park]:not([data-lhnv-chat-park="default"]) .mes_text .lhnv-time-bar {
  background: var(--cp-time-bg);
  border-color: var(--cp-border);
  border-left-color: var(--cp-satin);
  box-shadow: 0 4px 14px rgba(0,0,0,.32), 0 0 14px var(--cp-glow);
}
html[data-lhnv-chat-park]:not([data-lhnv-chat-park="default"]) .mes_text .lhnv-time-pill {
  background: var(--cp-pill-bg);
  border-color: var(--cp-border);
  color: var(--cp-bright);
}
html[data-lhnv-chat-park]:not([data-lhnv-chat-park="default"]) .mes_text .lhnv-time-bar::after {
  content: "";
  margin-left: auto;
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  background-image: var(--lhnv-chat-emblem, none);
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
  opacity: .88;
  filter: drop-shadow(0 0 4px var(--cp-satin));
}

html[data-lhnv-chat-park]:not([data-lhnv-chat-park="default"]) .mes_text .lhnv-card {
  background: linear-gradient(180deg, #171820 0%, #111218 100%);
  border-right-color: var(--cp-border);
  border-bottom-color: var(--cp-border);
  border-top: 1.5px solid var(--cp-top);
  border-left: 4px solid var(--lhnv-acc);
  box-shadow: 0 6px 22px rgba(0,0,0,.42), 0 0 16px var(--cp-glow);
}
html[data-lhnv-chat-park]:not([data-lhnv-chat-park="default"]) .mes_text .lhnv-card[data-kind="sys"] {
  --lhnv-acc: var(--cp-satin) !important;
}
html[data-lhnv-chat-park]:not([data-lhnv-chat-park="default"]) .mes_text .lhnv-card-head {
  background: var(--cp-head);
  border-bottom-color: rgba(255,255,255,.07);
}
html[data-lhnv-chat-park]:not([data-lhnv-chat-park="default"]) .mes_text .lhnv-card-head::after {
  content: "";
  width: 19px;
  height: 19px;
  flex-shrink: 0;
  margin-left: 6px;
  background-image: var(--lhnv-chat-emblem, none);
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
  opacity: .86;
  filter: drop-shadow(0 0 4px var(--cp-satin));
}
html[data-lhnv-chat-park]:not([data-lhnv-chat-park="default"]) .mes_text .lhnv-kv {
  background: rgba(10, 11, 16, .62);
  border-color: rgba(255, 255, 255, .055);
}

/* === Chiến Trường Chiến Thuật (v1.9.0) === */
.mes_text .lhnv-tac-env{
  display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;
  padding:6px 10px;border-radius:7px;margin-bottom:8px;
  background:linear-gradient(90deg,rgba(56,189,248,.11),rgba(15,23,42,.65));
  border:1px solid rgba(56,189,248,.24);color:#cbd5e1;font-size:12px;line-height:1.4;
}
.mes_text .lhnv-tac-env-tag{
  font-size:10.5px;font-weight:800;letter-spacing:.4px;text-transform:uppercase;
  color:#7dd3fc;padding:1px 6px;border-radius:4px;
  background:rgba(56,189,248,.16);border:1px solid rgba(56,189,248,.32);flex-shrink:0;
}
.mes_text .lhnv-tac-sec{margin-top:9px;}
.mes_text .lhnv-tac-sec:first-child{margin-top:0;}
.mes_text .lhnv-tac-sec-title{
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  margin-bottom:6px;padding-bottom:3px;border-bottom:1px dashed rgba(148,163,184,.22);
  color:#e2e8f0;font-size:11.5px;font-weight:800;letter-spacing:.35px;text-transform:uppercase;
}
.mes_text .lhnv-tac-sec-meta{
  color:#94a3b8;font-size:10.5px;font-weight:600;text-transform:none;letter-spacing:0;
}
.mes_text .lhnv-tac-units{
  display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;
}
.mes_text .lhnv-tac-unit{
  position:relative;padding:8px 9px;border-radius:8px;
  background:rgba(15,23,42,.72);border:1px solid rgba(148,163,184,.18);
  border-left:3px solid #94a3b8;display:flex;flex-direction:column;gap:5px;
  min-width:0;box-sizing:border-box;
}
.mes_text .lhnv-tac-unit.is-ally{border-left-color:#10b981;background:linear-gradient(135deg,rgba(16,185,129,.10),rgba(15,23,42,.78) 65%);}
.mes_text .lhnv-tac-unit.is-enemy{border-left-color:#ef4444;background:linear-gradient(135deg,rgba(239,68,68,.11),rgba(15,23,42,.78) 65%);}
.mes_text .lhnv-tac-unit.is-neutral{border-left-color:#f59e0b;background:linear-gradient(135deg,rgba(245,158,11,.10),rgba(15,23,42,.78) 65%);}
.mes_text .lhnv-tac-u-head{
  display:flex;align-items:flex-start;justify-content:space-between;gap:6px;min-width:0;
}
.mes_text .lhnv-tac-u-name{
  font-size:12.5px;font-weight:800;color:#f8fafc;line-height:1.25;overflow-wrap:anywhere;
}
.mes_text .lhnv-tac-u-sub{
  font-size:10.5px;font-weight:600;color:#94a3b8;margin-left:4px;white-space:nowrap;
}
.mes_text .lhnv-tac-u-coord{
  flex-shrink:0;padding:1px 6px;border-radius:999px;font-size:10.5px;font-weight:700;
  font-family:ui-monospace,Consolas,monospace;color:#7dd3fc;
  background:rgba(56,189,248,.14);border:1px solid rgba(56,189,248,.32);
}
.mes_text .lhnv-tac-u-bar{
  display:grid;grid-template-columns:22px 1fr auto;align-items:center;gap:5px;font-size:10.5px;
}
.mes_text .lhnv-tac-u-blbl{color:#94a3b8;font-weight:700;}
.mes_text .lhnv-tac-u-track{
  height:6px;border-radius:999px;background:rgba(30,41,59,.95);overflow:hidden;
  border:1px solid rgba(255,255,255,.06);
}
.mes_text .lhnv-tac-u-fill{height:100%;border-radius:999px;transition:width .25s ease;}
.mes_text .lhnv-tac-u-fill.is-hp-ok{background:linear-gradient(90deg,#16a34a,#22c55e);}
.mes_text .lhnv-tac-u-fill.is-hp-mid{background:linear-gradient(90deg,#d97706,#f59e0b);}
.mes_text .lhnv-tac-u-fill.is-hp-low{background:linear-gradient(90deg,#b91c1c,#ef4444);}
.mes_text .lhnv-tac-u-fill.is-ep{background:linear-gradient(90deg,#0284c7,#38bdf8);}
.mes_text .lhnv-tac-u-bval{
  color:#e2e8f0;font-weight:700;font-family:ui-monospace,Consolas,monospace;white-space:nowrap;
}
.mes_text .lhnv-tac-u-foot{
  font-size:11px;color:#cbd5e1;line-height:1.35;overflow-wrap:anywhere;
  border-top:1px solid rgba(148,163,184,.12);padding-top:4px;
}
.mes_text .lhnv-tac-order{
  display:flex;flex-wrap:wrap;align-items:center;gap:5px 6px;
}
.mes_text .lhnv-tac-step{
  display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:7px;
  background:rgba(15,23,42,.78);border:1px solid rgba(148,163,184,.24);
  color:#e2e8f0;font-size:11.5px;line-height:1.3;max-width:100%;box-sizing:border-box;
  overflow-wrap:anywhere;
}
.mes_text .lhnv-tac-step.is-active{
  background:linear-gradient(90deg,rgba(16,185,129,.22),rgba(56,189,248,.14));
  border-color:rgba(52,211,153,.58);color:#ecfdf5;
  box-shadow:0 0 10px rgba(16,185,129,.20);
}
.mes_text .lhnv-tac-step-num{
  display:inline-flex;align-items:center;justify-content:center;
  padding:0 5px;min-width:20px;height:17px;border-radius:4px;
  font-size:10px;font-weight:800;font-family:ui-monospace,Consolas,monospace;
  background:rgba(148,163,184,.20);color:#fde68a;flex-shrink:0;
}
.mes_text .lhnv-tac-step.is-active .lhnv-tac-step-num{
  background:rgba(16,185,129,.34);color:#a7f3d0;
}
.mes_text .lhnv-tac-arrow{color:#64748b;font-weight:800;font-size:12px;}
.mes_text .lhnv-tac-map-wrap{
  overflow-x:auto;padding:6px;border-radius:9px;
  background:rgba(8,13,23,.88);border:1px solid rgba(56,189,248,.22);
}
.mes_text .lhnv-tac-grid{
  display:grid;
  grid-template-columns:repeat(var(--tac-cols,6),minmax(46px,1fr));
  grid-template-rows:repeat(var(--tac-rows,6),minmax(46px,auto));
  gap:3px;min-width:calc(var(--tac-cols,6) * 49px);
}
.mes_text .lhnv-tac-cell{
  position:relative;min-width:46px;min-height:46px;padding:12px 3px 3px;
  border-radius:5px;box-sizing:border-box;
  background:rgba(15,23,42,.72);border:1px solid rgba(148,163,184,.16);
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;
}
.mes_text .lhnv-tac-coord{
  position:absolute;top:2px;left:3px;font-size:8.5px;line-height:1;
  color:rgba(148,163,184,.62);font-family:ui-monospace,Consolas,monospace;pointer-events:none;
}
.mes_text .lhnv-tac-cell.is-obstacle{
  background:repeating-linear-gradient(-45deg,rgba(51,65,85,.72),rgba(51,65,85,.72) 5px,rgba(30,41,59,.88) 5px,rgba(30,41,59,.88) 10px);
  border-color:rgba(148,163,184,.42);
}
.mes_text .lhnv-tac-cell.is-hazard{
  background:rgba(168,85,247,.16);
  border:1px dashed rgba(192,132,252,.62);
}
.mes_text .lhnv-tac-cell.is-obstacle.is-hazard{
  background:repeating-linear-gradient(-45deg,rgba(126,34,206,.24),rgba(126,34,206,.24) 5px,rgba(30,41,59,.82) 5px,rgba(30,41,59,.82) 10px);
  border:1px dashed rgba(192,132,252,.72);
}
.mes_text .lhnv-tac-obs-tag{
  font-size:9px;color:#cbd5e1;text-align:center;line-height:1.15;
  max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600;
}
.mes_text .lhnv-tac-tok{
  display:inline-flex;align-items:center;justify-content:center;gap:2px;
  max-width:100%;padding:1px 5px;border-radius:999px;
  font-size:9.5px;font-weight:800;line-height:1.25;letter-spacing:.2px;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:help;
  box-shadow:0 1px 4px rgba(0,0,0,.45);
}
.mes_text .lhnv-tac-tok.is-ally{background:rgba(16,185,129,.90);color:#042f2e;border:1px solid #6ee7b7;}
.mes_text .lhnv-tac-tok.is-enemy{background:rgba(239,68,68,.90);color:#fef2f2;border:1px solid #fca5a5;}
.mes_text .lhnv-tac-tok.is-neutral{background:rgba(245,158,11,.90);color:#451a03;border:1px solid #fde68a;}
.mes_text .lhnv-tac-legend{
  display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin-top:6px;
  font-size:10.5px;color:#94a3b8;line-height:1.35;
}
.mes_text .lhnv-tac-lg-item{display:inline-flex;align-items:center;gap:4px;}
.mes_text .lhnv-tac-dot{width:9px;height:9px;border-radius:999px;display:inline-block;}
.mes_text .lhnv-tac-dot.is-ally{background:#10b981;}
.mes_text .lhnv-tac-dot.is-enemy{background:#ef4444;}
.mes_text .lhnv-tac-dot.is-neutral{background:#f59e0b;}
.mes_text .lhnv-tac-dot.is-obs{border-radius:2px;background:#475569;border:1px solid #94a3b8;}
.mes_text .lhnv-tac-dot.is-haz{border-radius:2px;background:rgba(168,85,247,.32);border:1px dashed #c084fc;}
.mes_text .lhnv-tac-notes{
  margin-top:5px;display:flex;flex-direction:column;gap:2px;font-size:11px;color:#cbd5e1;
}
`;

  function ensureStyle() {
    if (!D.head) return;
    let st = D.getElementById(STYLE_ID);
    if (!st) {
      st = D.createElement('style');
      st.id = STYLE_ID;
      st.textContent = CSS_TEXT;
      D.head.appendChild(st);
    } else if (st.textContent !== CSS_TEXT) {
      st.textContent = CSS_TEXT;
    }
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function decorateEscapedSegment(escapedText) {
    let html = String(escapedText || "");
    html = html.replace(/🎲\s*(?:\[([PEN])(\d+)\]|([PEN])(\d+))\s*([=:])\s*(?:\[(\d+)\]|(\d+))/g, (_, s1, i1, s2, i2, sep, v1, v2) => {
      const side = s1 || s2;
      const idx = i1 || i2;
      const val = v1 || v2;
      return `<span class="lhnv-die lhnv-die-${side}">🎲${side}${idx} ${sep} ${val}</span>`;
    });
    html = html.replace(/((?:Mod(?:\s+thuộc\s+tính)?|Kỹ năng|Trang bị|Môi trường|Chính Xác|Bạo Kích|Di chuyển)(?:\s*[:：]\s*(?:\[\s*[+\-−×x]?\d+(?:[.,]\d+)?(?:%|×|x)?\s*\]|[+\-−×x]?\d+(?:[.,]\d+)?(?:%|×|x)?)|\s+(?:\[\s*[+\-−×x]\d+(?:[.,]\d+)?(?:%|×|x)?\s*\]|[+\-−×x]\d+(?:[.,]\d+)?(?:%|×|x)?)))/gi, (m) => {
      return `<span class="lhnv-mod">${m}</span>`;
    });
    html = html.replace(/\s*(→|->)\s*/g, ' <span style="color:#7dd3fc;font-weight:700;">→</span> ');
    return html;
  }

  function wrapSecCode(code, color, innerHtml, inBubble) {
    const cAttr = color ? ` style="color:${color};"` : "";
    switch (code) {
      case "c": return color ? `<span style="color:${color};">${innerHtml}</span>` : innerHtml;
      case "l": return `<strong${cAttr}>${innerHtml}</strong>`;
      case "i": return `<em${cAttr}>${innerHtml}</em>`;
      case "m": return `<s${cAttr}>${innerHtml}</s>`;
      case "h": return `<span class="lhnv-sec-h"${cAttr}>${innerHtml}</span>`;
      case "b": return `<span class="lhnv-sec-b"${cAttr}>${innerHtml}</span>`;
      case "s": return `<span class="lhnv-sec-s"${cAttr}>${innerHtml}</span>`;
      case "t": return `<span class="lhnv-sec-t"${cAttr}>${innerHtml}</span>`;
      case "g": return `<span class="lhnv-sec-g"${color ? ` style="background:${color}38;color:${color};"` : ""}>${innerHtml}</span>`;
      case "o": return inBubble ? innerHtml : `<span class="lhnv-sec-o" tabindex="0"${color ? ` style="border-bottom-color:${color};"` : ""}>${innerHtml}</span>`;
      case "r": return `<span class="lhnv-sec-r">${innerHtml}</span>`;
      case "k": return `<span class="lhnv-sec-k"${cAttr}>${innerHtml}</span>`;
      case "p": return `<span class="lhnv-sec-p"${cAttr}>${innerHtml}</span>`;
      case "w": return inBubble ? (color ? `<span style="color:${color};">${innerHtml}</span>` : innerHtml) : `<span class="lhnv-sec-w"${cAttr}>${innerHtml}</span>`;
      case "f": return `<span class="lhnv-sec-f"${cAttr}>${innerHtml}</span>`;
      default: return innerHtml;
    }
  }

  function renderSecSegments(str, inBubble) {
    const src = String(str == null ? "" : str);
    if (!src.includes("§")) {
      if (inBubble && src.includes("\\n")) {
        return src.split("\\n").map((part) => decorateEscapedSegment(esc(part))).join("<br>");
      }
      return decorateEscapedSegment(esc(src));
    }
    const stack = [{ code: null, color: "", out: [] }];
    const top = () => stack[stack.length - 1];
    const popFrame = () => {
      const fr = stack.pop();
      top().out.push(wrapSecCode(fr.code, fr.color, fr.out.join(""), inBubble));
    };
    let i = 0;
    let plainBuf = "";
    const flushPlain = () => {
      if (!plainBuf) return;
      top().out.push(decorateEscapedSegment(esc(plainBuf)));
      plainBuf = "";
    };
    while (i < src.length) {
      if (inBubble && src[i] === "\\" && src[i + 1] === "n") {
        flushPlain();
        top().out.push("<br>");
        i += 2;
        continue;
      }
      if (src[i] === "§" && i + 1 < src.length && /^[chbstilmgkpwfron]$/.test(src[i + 1])) {
        const mCode = src[i + 1];
        const afterTag = src.slice(i + 2);
        const colM = afterTag.match(/^#([0-9a-fA-F]{6})/);
        const color = colM ? ("#" + colM[1]) : "";
        const step = 2 + (colM ? 7 : 0);
        if (mCode === "n") {
          flushPlain();
          if (inBubble) {
            i += step;
            continue;
          }
          const restAfterOpen = src.slice(i + step);
          const closeM = restAfterOpen.match(/§n/);
          const nlIdx = restAfterOpen.search(/\r?\n/);
          let innerEnd = closeM ? closeM.index : restAfterOpen.length;
          let advanceEnd = closeM ? (i + step + closeM.index + 2) : src.length;
          if (nlIdx >= 0 && (!closeM || nlIdx < closeM.index)) {
            innerEnd = nlIdx;
            advanceEnd = i + step + nlIdx;
          }
          const inner = restAfterOpen.slice(0, innerEnd);
          const pipeIdx = inner.indexOf("|");
          if (pipeIdx >= 0) {
            const titleHtml = renderSecSegments(inner.slice(0, pipeIdx), false);
            const bodyHtml = renderSecSegments(inner.slice(pipeIdx + 1), true);
            const noteStyle = color ? ` style="--lhnv-note-col:${color};"` : "";
            top().out.push(`<span class="lhnv-sec-note"${noteStyle} tabindex="0">${titleHtml}<span class="lhnv-sec-bubble">${bodyHtml}</span></span>`);
          } else {
            const titleHtml = renderSecSegments(inner, false);
            top().out.push(color ? `<span style="color:${color};">${titleHtml}</span>` : titleHtml);
          }
          i = advanceEnd;
          continue;
        }
        if (!color) {
          let foundIdx = -1;
          for (let sIdx = stack.length - 1; sIdx >= 1; sIdx--) {
            if (stack[sIdx].code === mCode) { foundIdx = sIdx; break; }
          }
          if (foundIdx >= 1) {
            flushPlain();
            while (stack.length - 1 >= foundIdx) popFrame();
            i += 2;
            continue;
          }
        }
        flushPlain();
        stack.push({ code: mCode, color, out: [] });
        i += step;
        continue;
      }
      plainBuf += src[i];
      i++;
    }
    flushPlain();
    while (stack.length > 1) popFrame();
    return stack[0].out.join("");
  }

  function renderRawSectionHtml(text) {
    const raw = String(text == null ? "" : text);
    if (!raw.includes("§")) return decorateEscapedSegment(esc(raw));
    return raw.split(/\r?\n/).map((ln) => renderSecSegments(ln, false)).join("<br>");
  }

  function formatInlineHtml(text) {
    const raw = String(text == null ? "" : text);
    if (raw.includes("§")) return renderRawSectionHtml(raw);
    return decorateEscapedSegment(esc(raw));
  }
  function detectMeta(headerText) {
    const clean = String(headerText || '').trim();
    for (const m of MODULE_META) {
      if (m.re.test(clean)) return { ...m, rawHeader: clean };
    }
    return null;
  }

  function stripRawSectionSyntax(s) {
    let cur = String(s || "").replace(/[\u200B-\u200F\u202A-\u202E\u2060\u00AD\uFEFF]/g, "");
    if (cur.includes("§")) {
      cur = cur.replace(/§n(?:#[0-9a-fA-F]{6})?([^|\r\n]*)\|[^\r\n]*?§n/g, "$1");
      cur = cur.replace(/§[chbstilmgkpwfron](?:#[0-9a-fA-F]{6})?/g, "");
    }
    return cur;
  }

  function isFloatingTooltipEl(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = String(el.tagName || "").toUpperCase();
    if (/^(?:SCRIPT|STYLE|DETAILS|SUMMARY|BR|OL|UL|LI|TABLE|TR|TD|TH|P|SECTION|ARTICLE|BLOCKQUOTE)$/.test(tag)) return false;
    const cls = typeof el.className === "string" ? el.className : "";
    if (/(?:^|\s)lhnv-sec-bubble(?:\s|$)/.test(cls)) return true;
    if (/(?:^|\s)lhnv-/.test(cls)) return false;
    const elTxt = String(el.textContent || "").trim();
    if (elTxt && BLOCK_HEAD_RE.test(elTxt)) return false;
    if (/(?:tooltip|tip-?(?:box|body|content|text|pop|card|bubble)|popup|popover|hover-?(?:card|box|tip)|note-?(?:box|body|content|pop|bubble)|annotation)/i.test(cls)) return true;
    const stAttr = typeof el.getAttribute === "function" ? (el.getAttribute("style") || "") : "";
    if (/(?:display\s*:\s*none|visibility\s*:\s*hidden|position\s*:\s*(?:absolute|fixed))/i.test(stAttr)) return true;
    if (/opacity\s*:\s*0(?:[;\s]|$)/i.test(stAttr) && /(?:position\s*:\s*(?:absolute|fixed)|pointer-events\s*:\s*none)/i.test(stAttr)) return true;
    try {
      const cs = HOST_W.getComputedStyle ? HOST_W.getComputedStyle(el) : null;
      if (cs) {
        if (cs.position === "absolute" || cs.position === "fixed") return true;
        if (cs.opacity === "0" && (cs.position === "absolute" || cs.position === "fixed" || cs.pointerEvents === "none")) return true;
        if (cs.display === "none") {
          const pEl = el.parentElement;
          const pTxt = pEl ? String(pEl.textContent || "").trim() : "";
          if (pEl && pTxt.length > elTxt.length) return true;
        }
        if (cs.visibility === "hidden") {
          const pEl = el.parentElement;
          const pCs = pEl ? HOST_W.getComputedStyle(pEl) : null;
          if (!pCs || pCs.visibility !== "hidden") {
            const pTxt = pEl ? String(pEl.textContent || "").trim() : "";
            if (pEl && pTxt.length > elTxt.length) return true;
          }
        }
      }
    } catch {}
    return false;
  }

  const UNSAFE_HTML_TAGS = /^(?:SCRIPT|STYLE|IFRAME|OBJECT|EMBED|LINK|META|FORM|NOSCRIPT|TEMPLATE|INPUT|TEXTAREA|SELECT|BUTTON)$/;
  const BLOCK_BREAK_TAGS = /^(?:DIV|P|LI|TR|SECTION|ARTICLE|BLOCKQUOTE|PRE|HEADER|FOOTER|H[1-6])$/;
  const RICH_INLINE_TAGS = /^(?:B|STRONG|I|EM|S|DEL|STRIKE|U|MARK|SMALL|SUB|SUP|RUBY|RT|RP|FONT|ABBR|A)$/;
  const VOID_SAFE_TAGS = /^(?:BR|HR|WBR)$/;

  function sanitizeAttrList(el) {
    const out = [];
    const seenAttrs = new Set();
    const pushA = (name, val) => {
      const lower = String(name || "").toLowerCase();
      if (!lower || seenAttrs.has(lower) || /^on/i.test(lower)) return;
      const allowed = /^(?:class|style|title|tabindex|role|dir|lang|alt)$/.test(lower)
        || lower.startsWith("data-")
        || lower.startsWith("aria-")
        || (lower === "href" && !/^\s*(?:javascript|data|vbscript)\s*:/i.test(String(val || "")));
      if (!allowed) return;
      let cleanVal = String(val == null ? "" : val);
      if (lower === "style") {
        cleanVal = cleanVal.replace(/(?:expression\s*\([^)]*\)|javascript\s*:[^;]*|behavior\s*:[^;]*|@import[^;]*;?)/gi, "");
      }
      seenAttrs.add(lower);
      out.push(`${lower}="${esc(cleanVal)}"`);
    };
    if (el.attributes && typeof el.attributes.length === "number") {
      for (let i = 0; i < el.attributes.length; i++) {
        const a = el.attributes[i];
        if (a && a.name != null) pushA(a.name, a.value);
      }
    } else {
      for (const k of ["class", "style", "title", "tabindex", "role", "href"]) {
        const v = typeof el.getAttribute === "function" ? el.getAttribute(k) : (k === "class" ? el.className : "");
        if (v) pushA(k, v);
      }
    }
    return out.length ? " " + out.join(" ") : "";
  }

  function serializeSafeNodeHtml(node, decorateText) {
    if (!node) return "";
    if (node.nodeType === 3) {
      const txt = String(node.textContent || "");
      if (!decorateText) return esc(txt);
      return txt.includes("§") ? renderRawSectionHtml(txt) : decorateEscapedSegment(esc(txt));
    }
    if (node.nodeType !== 1) return "";
    const tag = String(node.tagName || "SPAN").toUpperCase();
    if (UNSAFE_HTML_TAGS.test(tag)) return "";
    if (!/^[A-Z0-9-]+$/.test(tag)) return "";
    const lTag = tag.toLowerCase();
    const attrs = sanitizeAttrList(node);
    if (VOID_SAFE_TAGS.test(tag)) return `<${lTag}${attrs}>`;
    if (tag === "IMG") return "";
    const insideTip = isFloatingTooltipEl(node) ? false : decorateText;
    let inner = "";
    for (const ch of (node.childNodes || [])) inner += serializeSafeNodeHtml(ch, insideTip);
    return `<${lTag}${attrs}>${inner}</${lTag}>`;
  }

  function sanitizeRichHtml(html) {
    const raw = String(html == null ? "" : html);
    if (!/[<>]/.test(raw)) return formatInlineHtml(raw);
    if (D && typeof D.createElement === "function") {
      const tmp = D.createElement("div");
      tmp.innerHTML = raw;
      if (tmp.childNodes && tmp.childNodes.length) {
        let out = "";
        for (const ch of tmp.childNodes) out += serializeSafeNodeHtml(ch, true);
        if (out) return out;
      }
    }
    return raw
      .replace(/<(script|style|iframe|object|embed|link|meta|form|noscript|template)[^>]*>[\s\S]*?<\/\1>/gi, "")
      .replace(/<(script|style|iframe|object|embed|link|meta|form|noscript|template)\b[^>]*\/?>/gi, "")
      .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      .replace(/\s+href\s*=\s*(["'])\s*(?:javascript|data|vbscript)\s*:[^"']*\1/gi, "");
  }

  function elToRichLines(el) {
    const out = [];
    const richMap = new Map();
    if (!el) return { lines: out, richMap };
    const openInlineTags = [];
    let curRawPlain = "";
    let curHtml = "";
    let curHasRich = false;
    const flush = () => {
      const stripped = stripRawSectionSyntax(curRawPlain).replace(/\u00a0/g, " ");
      const rightTrimmed = stripped.replace(/\s+$/, "");
      if (rightTrimmed.trim()) {
        const normText = /^\s{2,}(?:\d+\.|•)\s/.test(rightTrimmed)
          ? ("  " + rightTrimmed.trimStart())
          : rightTrimmed.trimStart();
        out.push(normText);
        if (curHasRich) {
          let balanced = curHtml;
          for (let ti = openInlineTags.length - 1; ti >= 0; ti--) {
            balanced += `</${openInlineTags[ti].tag}>`;
          }
          const cleanedHtml = balanced.replace(/^\s+|\s+$/g, "");
          if (cleanedHtml && !richMap.has(normText)) richMap.set(normText, cleanedHtml);
        } else if (curRawPlain.includes("§")) {
          const trimmedRaw = curRawPlain.replace(/^\s+|\s+$/g, "");
          if (!richMap.has(normText)) richMap.set(normText, renderRawSectionHtml(trimmedRaw));
        }
      }
      curRawPlain = "";
      curHtml = openInlineTags.map((t) => `<${t.tag}${t.attrs}>`).join("");
      curHasRich = openInlineTags.length > 0;
    };
    const walkList = (listEl, nested) => {
      const isOl = listEl.tagName === "OL";
      const indent = nested ? "  " : "";
      let num = isOl ? Math.max(1, parseInt((typeof listEl.getAttribute === "function" ? listEl.getAttribute("start") : "") || "1", 10) || 1) : 1;
      for (const child of (listEl.children || [])) {
        if (child.tagName !== "LI") continue;
        flush();
        const prefix = isOl ? `${indent}${num++}. ` : `${indent}• `;
        curRawPlain += prefix;
        curHtml += esc(prefix);
        for (const gc of (child.childNodes || [])) walk(gc, true);
        flush();
      }
    };
    const walk = (node, inLi) => {
      if (!node) return;
      if (node.nodeType === 3) {
        const txt = String(node.textContent || "");
        const parts = txt.split(/\r?\n/);
        for (let k = 0; k < parts.length; k++) {
          if (k > 0) flush();
          const seg = parts[k];
          if (!seg) continue;
          curRawPlain += seg;
          curHtml += seg.includes("§") ? renderRawSectionHtml(seg) : decorateEscapedSegment(esc(seg));
        }
        return;
      }
      if (node.nodeType !== 1) return;
      const tag = String(node.tagName || "SPAN").toUpperCase();
      if (UNSAFE_HTML_TAGS.test(tag)) return;
      if (tag === "BR") { flush(); return; }
      if (isFloatingTooltipEl(node)) {
        curHasRich = true;
        curHtml += serializeSafeNodeHtml(node, false);
        return;
      }
      if (tag === "OL" || tag === "UL") {
        flush();
        walkList(node, !!inLi);
        flush();
        return;
      }
      if (BLOCK_BREAK_TAGS.test(tag)) {
        if (!(inLi && /^\s*(?:\d+\.|•)\s+$/.test(curRawPlain))) flush();
        for (const ch of (node.childNodes || [])) walk(ch, inLi);
        flush();
        return;
      }
      const attrs = sanitizeAttrList(node);
      const hasStyledAttrs = !!attrs || RICH_INLINE_TAGS.test(tag);
      if (hasStyledAttrs) {
        curHasRich = true;
        const lTag = tag.toLowerCase();
        openInlineTags.push({ tag: lTag, attrs });
        curHtml += `<${lTag}${attrs}>`;
        for (const ch of (node.childNodes || [])) walk(ch, inLi);
        openInlineTags.pop();
        curHtml += `</${lTag}>`;
      } else {
        for (const ch of (node.childNodes || [])) walk(ch, inLi);
      }
    };
    const rootTag = String(el.tagName || "").toUpperCase();
    if (rootTag === "OL" || rootTag === "UL") {
      walkList(el, false);
    } else {
      for (const ch of (el.childNodes || [])) walk(ch, false);
    }
    flush();
    return { lines: out, richMap };
  }

  function elToLines(el) {
    return elToRichLines(el).lines;
  }

  function textToRichLines(rawText) {
    const out = [];
    const richMap = new Map();
    for (const rawLine of String(rawText || "").replace(/\u00a0/g, " ").split(/\r?\n/)) {
      const stripped = stripRawSectionSyntax(rawLine).replace(/\s+$/, "");
      if (!stripped.trim()) continue;
      const norm = /^\s{2,}(?:\d+\.|•)\s/.test(stripped) ? ("  " + stripped.trimStart()) : stripped.trimStart();
      out.push(norm);
      if (rawLine.includes("§") && !richMap.has(norm)) {
        richMap.set(norm, renderRawSectionHtml(rawLine.trim()));
      }
    }
    return { lines: out, richMap };
  }

  function extractRichValHtml(lineHtml, keyStr) {
    const html = String(lineHtml || "");
    const key = String(keyStr || "").trim();
    if (!html || !key) return html;
    const chars = [];
    let i = 0;
    while (i < html.length) {
      if (html[i] === "<") {
        const gt = html.indexOf(">", i);
        if (gt < 0) break;
        i = gt + 1;
        continue;
      }
      if (html[i] === "&") {
        const semi = html.indexOf(";", i);
        if (semi > i && semi - i <= 8) {
          const ent = html.slice(i, semi + 1);
          const decoded = ent === "&amp;" ? "&" : ent === "&lt;" ? "<" : ent === "&gt;" ? ">" : ent === "&quot;" ? '"' : ent === "&#39;" ? "'" : "";
          if (decoded) { chars.push({ ch: decoded, start: i, end: semi + 1 }); i = semi + 1; continue; }
        }
      }
      chars.push({ ch: html[i], start: i, end: i + 1 });
      i++;
    }
    const visText = chars.map((c) => c.ch).join("");
    const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const m = visText.match(new RegExp("^\\s*" + escRe(key) + "\\s*[:：]\\s*"));
    if (!m) return html;
    const delCount = m[0].length;
    if (delCount === 0) return html;
    const removeRanges = [];
    for (let k = 0; k < delCount && k < chars.length; k++) {
      const c = chars[k];
      const prev = removeRanges[removeRanges.length - 1];
      if (prev && prev.end === c.start) prev.end = c.end;
      else removeRanges.push({ start: c.start, end: c.end });
    }
    let rebuilt = "";
    let cursor = 0;
    for (const r of removeRanges) {
      rebuilt += html.slice(cursor, r.start);
      cursor = r.end;
    }
    rebuilt += html.slice(cursor);
    for (let p = 0; p < 4; p++) {
      const next = rebuilt.replace(/<(span|b|strong|i|em|s|del|u|mark|small|font)\b[^>]*>\s*<\/\1>/gi, "");
      if (next === rebuilt) break;
      rebuilt = next;
    }
    return rebuilt.trim();
  }

  function fmtLineHtml(line, richMap) {
    if (richMap && richMap.has(line)) return richMap.get(line);
    return formatInlineHtml(line);
  }

  function fmtKvValHtml(key, val, richMap) {
    if (!richMap || !richMap.size) return formatInlineHtml(val);
    const parts = String(val == null ? "" : val).split("\n");
    return parts.map((part, idx) => {
      if (idx === 0) {
        for (const [kText, kHtml] of richMap.entries()) {
          const kv = splitKv(kText);
          if (kv && kv.key === key && kv.val === part) return extractRichValHtml(kHtml, key);
        }
      }
      return fmtLineHtml(part, richMap);
    }).join("<br>");
  }
  function splitKv(line) {
    const dropM = line.match(/^(Rớt\s*rương\b[^:：\n]{0,80}?)\s*[:：]\s*(.*)$/i);
    if (dropM) return { key: dropM[1].trim(), val: dropM[2].trim() };
    const m = line.match(/^([^:：\n]{1,36}?)\s*[:：]\s*(.*)$/);
    if (!m) return null;
    return { key: m[1].trim(), val: m[2].trim() };
  }

  function renderTimeBar(rawHeader, lines) {
    const wrap = D.createElement('div');
    wrap.className = 'lhnv-time-bar';
    const parts = [];
    for (const line of lines) {
      for (const seg of line.split(/\s*[｜|]\s*/)) {
        if (seg.trim()) parts.push(seg.trim());
      }
    }
    let delta = '';
    let range = '';
    let limit = '';
    let urgent = '';
    const extra = [];
    for (const p of parts) {
      if (/^Kết toán thời gian\s*[:：]/i.test(p)) delta = p.replace(/^Kết toán thời gian\s*[:：]\s*/i, '');
      else if (/^Thời hạn\s*[:：]/i.test(p)) limit = p;
      else if (/^(?:Thời gian .*còn lại\s*[:：]|Còn lại\b)/i.test(p)) limit = limit ? `${limit} · ${p}` : p;
      else if (/^\(?Tới hạn\s*[:：]/i.test(p)) urgent = p.replace(/^\(|\)$/g, '');
      else if (/^Năm\s+\d+.*(?:→|->)/.test(p) || /\d{1,2}:\d{2}\s*(?:→|->)/.test(p)) range = p;
      else extra.push(p);
    }
    const html = [`<span class="lhnv-time-pill">⏱ ${esc(delta || 'Thời gian')}</span>`];
    if (range) html.push(`<span class="lhnv-time-seg">${formatInlineHtml(range)}</span>`);
    if (limit) html.push(`<span class="lhnv-time-seg">⏳ ${formatInlineHtml(limit)}</span>`);
    for (const ex of extra) html.push(`<span class="lhnv-time-seg">${formatInlineHtml(ex)}</span>`);
    if (urgent) html.push(`<span class="lhnv-time-urgent">⚠️ ${esc(urgent)}</span>`);
    wrap.innerHTML = html.join('');
    return wrap;
  }

  function parseBarMetric(label, text) {
    const m = String(text || '').match(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)\s*(?:→|->)\s*(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)(?:\s*\(([^)]+)\))?/);
    if (!m) return null;
    const oldCur = Number(m[1]), oldMax = Number(m[2]);
    const newCur = Number(m[3]), newMax = Number(m[4]);
    if (!newMax || newMax <= 0) return null;
    const oldPct = Math.max(0, Math.min(100, (oldCur / (oldMax || newMax)) * 100));
    const newPct = Math.max(0, Math.min(100, (newCur / newMax) * 100));
    const diff = newCur - oldCur;
    const note = m[5] ? ` (${m[5]})` : (diff !== 0 ? ` (${diff > 0 ? '+' : ''}${diff})` : '');
    let cls = 'lhnv-bar-ammo';
    if (/^HP/i.test(label)) cls = 'lhnv-bar-hp';
    else if (/^EP/i.test(label)) cls = 'lhnv-bar-ep';
    return { label, cls, oldPct, newPct, text: `${newCur}/${newMax}${note}`, unchanged: diff === 0 && !m[5] };
  }

  function renderBarsHtml(bars) {
    if (!bars.length) return '';
    return `<div class="lhnv-bars">${bars.map((b) => {
      const lossHtml = b.oldPct > b.newPct
        ? `<div class="lhnv-bar-loss" style="left:${b.newPct.toFixed(1)}%;width:${(b.oldPct - b.newPct).toFixed(1)}%;"></div>`
        : '';
      return `<div class="lhnv-bar-row ${b.cls}">
        <span class="lhnv-bar-name" title="${esc(b.label)}">${esc(b.label)}</span>
        <div class="lhnv-bar-track"><div class="lhnv-bar-fill" style="width:${b.newPct.toFixed(1)}%;"></div>${lossHtml}</div>
        <span class="lhnv-bar-val">${esc(b.text)}</span>
      </div>`;
    }).join('')}</div>`;
  }

  function renderActionCard(meta, lines, richMap) {
    const card = D.createElement('div');
    card.className = 'lhnv-card';
    card.style.setProperty('--lhnv-acc', meta.color);

    const fields = {};
    const extraLines = [];
    const bars = [];
    let currentKey = '';

    for (const line of lines) {
      const kv = splitKv(line);
      if (kv) {
        currentKey = kv.key;
        if (/^(?:HP|EP)(?:\s*\([^)]+\)|\s+của\s+[^:：\n]{1,32})?$/i.test(kv.key)) {
          const bar = parseBarMetric(kv.key, kv.val);
          if (bar) { bars.push(bar); continue; }
        }
        if (/^Tiêu hao$/i.test(kv.key)) {
          const leftNotes = [];
          for (const seg of kv.val.split(/\s*[｜|]\s*/)) {
            const subM = seg.match(/^([^:：0-9]+?)[:：\s]+(\d+(?:\.\d+)?\s*\/\s*\d+.*)$/);
            const bar = subM ? parseBarMetric(subM[1].trim(), subM[2].trim()) : parseBarMetric('Tiêu hao', seg);
            if (bar) bars.push(bar);
            else if (seg.trim()) leftNotes.push(seg.trim());
          }
          if (leftNotes.length) fields[kv.key] = leftNotes.join(' ｜ ');
          continue;
        }
        fields[kv.key] = fields[kv.key] ? `${fields[kv.key]}\n${kv.val}` : kv.val;
      } else if (currentKey && !/^🎲/.test(line)) {
        fields[currentKey] += `\n${line}`;
      } else {
        extraLines.push(line);
      }
    }

    const resultText = fields['Kết toán'] || '';
    const critText = fields['Bạo kích'] || '';
    const critMultM = (critText + ' ' + resultText).match(/Bạo kích\s*\(?\s*[×x]\s*(\d+(?:\.\d+)?)\)?/i);
    const critMult = critMultM ? Number(critMultM[1]) : 0;
    const isCrit = critMult > 1 && !/Không bạo kích|trượt bạo/i.test(critText);
    const extractDmgBadge = (resStr, calcStr) => {
      const STOP_RE = /^(?:lên|vào|cho|từ|do|tại|khi|của|và|nhưng|bằng|qua|theo|sau|trước|kèm|khiến|làm|gây|bỏ|xuyên|trừ|cộng|giảm|tăng|tới|đến|trong|ngoài|đã|bị|được|mà|vì|nên|rồi|nếu|với|xuống|quanh|giữa|dư|gốc|nữa|lần|hiệp|mục|tiêu|địch|kẻ|thẳng)$/i;
      const cleanBadge = (num, rawTail) => {
        const cut = String(rawTail || '')
          .split(/[\n\r()\[\]{};,.。:：!！?？|｜=→—–\/+]|->/)[0]
          .replace(/[*_`~"'“”‘’]/g, '')
          .trim();
        const kept = [];
        const words = cut.split(/\s+/).filter(Boolean);
        for (let i = 0; i < words.length; i++) {
          const w = words[i];
          const prev = i > 0 ? words[i - 1] : "";
          const next = i + 1 < words.length ? words[i + 1] : "";
          const isCompound = (/^từ$/i.test(w) && (/^điện$/i.test(prev) || /^trường$/i.test(next)));
          if (!isCompound && (STOP_RE.test(w) || /^\d/.test(w))) break;
          kept.push(w);
          if (kept.length >= 4) break;
        }
        const badge = `${num} sát thương${kept.length ? ' ' + kept.join(' ') : ''}`.trim();
        return badge.length > 52 ? badge.slice(0, 49).trimEnd() + '…' : badge;
      };
      const stripParens = (s) => {
        let cur = String(s || '');
        for (let i = 0; i < 4; i++) {
          const next = cur.replace(/\([^()]*\)|\[[^\[\]]*\]/g, ' ');
          if (next === cur) break;
          cur = next;
        }
        return cur;
      };
      const findAll = (text) => {
        const src = String(text || '');
        const re = /(\d+(?:[.,]\d+)?)\s*sát thương([^\n\r()\[\]{};,.。:：!！?？|｜=→—–\/+]*)/gi;
        const out = [];
        let m;
        while ((m = re.exec(src)) !== null) {
          const val = Number(String(m[1]).replace(',', '.'));
          if (!Number.isFinite(val) || val <= 0) continue;
          const prev = src.slice(Math.max(0, m.index - 28), m.index);
          if (/(?:chặn|hấp\s*thụ|giảm|miễn|kháng|triệt\s*tiêu|hóa\s*giải|bù|tiêu\s*tán)\s*(?:được\s*|hết\s*|đi\s*)?$/i.test(prev)) continue;
          out.push({ num: m[1], tail: m[2] || '' });
        }
        return out;
      };
      const rMain = findAll(stripParens(resStr));
      if (rMain.length) return cleanBadge(rMain[0].num, rMain[0].tail);
      const rAll = findAll(resStr);
      if (rAll.length) return cleanBadge(rAll[0].num, rAll[0].tail);
      const cClean = stripParens(calcStr);
      const cMain = findAll(cClean);
      if (cMain.length) return cleanBadge(cMain[cMain.length - 1].num, cMain[cMain.length - 1].tail);
      const cAll = findAll(calcStr);
      if (cAll.length) return cleanBadge(cAll[cAll.length - 1].num, cAll[cAll.length - 1].tail);
      const cNoHp = cClean.replace(/\b(?:HP|EP|MP|Khiên|Giáp\s*ảo)[^|｜\n]*/gi, '');
      if (/sát thương|dmg|damage/i.test(cNoHp)) {
        const eqs = [...cNoHp.matchAll(/=\s*(\d+(?:[.,]\d+)?)(?![\d.,]*\s*%)/g)].filter((e) => Number(String(e[1]).replace(',', '.')) > 0);
        if (eqs.length) return `${eqs[eqs.length - 1][1]} sát thương`;
      }
      return '';
    };
    const dmgBadge = extractDmgBadge(resultText, fields['Phép tính'] || '');
    const dmgTitleAttr = fields['Phép tính'] ? ` title="${esc(fields['Phép tính'].replace(/\s+/g, ' ').trim())}"` : '';

    const pills = [];
    if (dmgBadge) pills.push(`<span class="lhnv-pill lhnv-pill-dmg"${dmgTitleAttr}>🩸 ${esc(dmgBadge)}</span>`);
    if (isCrit) pills.push(`<span class="lhnv-pill lhnv-pill-crit">⚡ BẠO KÍCH ×${esc(critMult)}</span>`);

    const headSubMatch = meta.rawHeader.match(/[｜|]\s*(.+)$/);
    const subTitle = headSubMatch ? `<span class="lhnv-card-sub">${esc(headSubMatch[1])}</span>` : '';

    const bodyParts = [];
    if (fields['Sử dụng']) {
      bodyParts.push(`<div class="lhnv-use-box"><div class="lhnv-use-lbl">Sử dụng</div><div>${fmtKvValHtml('Sử dụng', fields['Sử dụng'], richMap)}</div></div>`);
    }
    if (bars.length) bodyParts.push(renderBarsHtml(bars));

    if (fields['Trúng đích']) {
      const hitLine = fields['Trúng đích'];
      const arrowIdx = hitLine.search(/(?:→|->)(?!.*(?:→|->))/);
      const beforeArrow = arrowIdx >= 0 ? hitLine.slice(0, arrowIdx).trim() : hitLine.trim();
      const tailVerdict = arrowIdx >= 0 ? hitLine.slice(arrowIdx).replace(/^(?:→|->)s*/, '').trim() : '';
      const isMiss = /^(?:Trượt|Hụt|Thất\s*bại|Không\s*trúng|Bị\s*(?:né|đỡ|chặn))\b/i.test(tailVerdict)
        || (!/không\s*(?:thể|kịp)\s*(?:né|đỡ|chặn)/i.test(tailVerdict) && /(?:né(?:\s*tránh)?|đỡ|chặn)\s*thành\s*công/i.test(tailVerdict));
      const isHit = !isMiss && /(?:→|->)\s*Trúng\b/i.test(hitLine);
      const compactSide = (seg) => {
        const s = String(seg || '').replace(/\([^()\n]*\)/g, ' ').replace(/\s+/g, ' ').trim();
        if (!s) return '';
        const dcM = s.match(/\bDC\s*(\d+)/i);
        if (dcM && !/🎲/.test(s)) return `DC ${dcM[1]}`;
        const diceMatches = [...s.matchAll(/🎲\s*\[?([PEN]\d+)\]?\s*[=:]\s*(\d+)/gi)];
        const eqM = s.match(/=\s*([+\-]?\d+)\s*$/);
        const prefixText = diceMatches.length ? s.slice(0, diceMatches[0].index).replace(/[:：\-–—]+\s*$/, '').trim() : '';
        if (diceMatches.length) {
          const dLabel = diceMatches.map((m) => `🎲${m[1]}`).join('/');
          const totStr = eqM ? ` (${eqM[1]})` : ` = ${diceMatches[diceMatches.length - 1][2]}`;
          const lead = prefixText && prefixText.length <= 42 ? `${prefixText} · ` : '';
          return `${lead}${dLabel}${totStr}`;
        }
        return s.slice(0, 72);
      };
      const vsParts = beforeArrow.split(/\bvs\b/i);
      let hitSummary = '';
      if (vsParts.length >= 2) {
        const lhsS = compactSide(vsParts[0]);
        const rhsS = compactSide(vsParts.slice(1).join(' vs '));
        const vLabel = tailVerdict || (isMiss ? 'Trượt mục tiêu' : (isHit ? 'Trúng' : ''));
        hitSummary = `${lhsS} vs ${rhsS}${vLabel ? ' → ' + vLabel : ''}`;
      } else {
        const soloS = compactSide(beforeArrow);
        hitSummary = tailVerdict ? (soloS ? `${soloS} → ${tailVerdict}` : tailVerdict) : (soloS || 'Trúng đích');
      }
      const cls = isMiss ? 'lhnv-callout-miss' : (isHit ? 'lhnv-callout-hit' : '');
      const icon = isMiss ? '❌' : (isHit ? '🎯' : '⚔️');
      bodyParts.push(`<div class="lhnv-callout ${cls}"><strong>${icon} Trúng đích:</strong> ${formatInlineHtml(hitSummary)}</div>`);
    }
    if (fields['Kết toán']) {
      bodyParts.push(`<div class="lhnv-callout"><strong>📌 Kết toán:</strong> ${fmtKvValHtml('Kết toán', fields['Kết toán'], richMap)}</div>`);
    }
    if (fields['Trạng thái']) {
      bodyParts.push(`<div class="lhnv-callout lhnv-callout-state"><strong>💠 Trạng thái:</strong> ${fmtKvValHtml('Trạng thái', fields['Trạng thái'], richMap)}</div>`);
    }
    if (fields['Tiêu hao']) {
      bodyParts.push(`<div class="lhnv-kv"><span class="lhnv-k">⚡ Tiêu hao</span><span class="lhnv-v">${fmtKvValHtml('Tiêu hao', fields['Tiêu hao'], richMap)}</span></div>`);
    }

    // Folded by default (user preference #1): NO `open` attribute!
    const detailKeys = ['Lý do', 'Điều kiện', 'Trúng đích', 'Bạo kích', 'Phép tính'];
    const detailRows = [];
    for (const dk of detailKeys) {
      if (fields[dk]) {
        detailRows.push(`<div class="lhnv-kv"><span class="lhnv-k">${esc(dk)}</span><span class="lhnv-v">${fmtKvValHtml(dk, fields[dk], richMap)}</span></div>`);
      }
    }
    for (const [k, v] of Object.entries(fields)) {
      if (!['Sử dụng', 'Kết toán', 'Trạng thái', 'Tiêu hao', ...detailKeys].includes(k)) {
        detailRows.push(`<div class="lhnv-kv"><span class="lhnv-k">${esc(k)}</span><span class="lhnv-v">${fmtKvValHtml(k, v, richMap)}</span></div>`);
      }
    }
    for (const ex of extraLines) {
      detailRows.push(`<div style="color:#cbd5e1;">${fmtLineHtml(ex, richMap)}</div>`);
    }

    if (detailRows.length) {
      bodyParts.push(`<details class="lhnv-fold">
        <summary><span>🎲 Chi tiết xúc xắc &amp; công thức (${detailRows.length} mục)</span></summary>
        <div class="lhnv-fold-body">${detailRows.join('')}</div>
      </details>`);
    }

    const pillsHtml = pills.length ? `<div class="lhnv-pill-group">${pills.join('')}</div>` : '';
    card.innerHTML = `<div class="lhnv-card-head">
      <div class="lhnv-card-title"><span>${meta.icon}</span><span>NHẬT KÝ HÀNH ĐỘNG</span>${subTitle}</div>
      ${pillsHtml}
    </div><div class="lhnv-card-body">${bodyParts.join('')}</div>`;
    return card;
  }

  function renderRollCard(meta, lines, richMap) {
    const card = D.createElement('div');
    card.className = 'lhnv-card';
    card.style.setProperty('--lhnv-acc', meta.color);

    let title = 'Phán định';
    let mode = 'Thường';
    const rows = [];
    let verdictLine = '';
    let effectLine = '';

    for (const line of lines) {
      if (/^Phán định\s*[:：]/i.test(line)) {
        const segs = line.replace(/^Phán định\s*[:：]\s*/i, '').split(/\s*[｜|]\s*/);
        if (segs[0]) title = segs[0];
        if (segs[1]) mode = segs[1];
      } else if (/^Kết toán\s*[:：]/i.test(line)) {
        verdictLine = line.replace(/^Kết toán\s*[:：]\s*/i, '');
      } else if (/^Ảnh hưởng\s*[:：]/i.test(line)) {
        effectLine = line.replace(/^Ảnh hưởng\s*[:：]\s*/i, '');
      } else {
        rows.push(line);
      }
    }

    const modeCls = /Bất lợi/i.test(mode) ? 'lhnv-pill-bad' : (/Lợi thế/i.test(mode) ? 'lhnv-pill-ok' : 'lhnv-pill-warn');
    const vTail = verdictLine.includes('→') || verdictLine.includes('->')
      ? verdictLine.split(/(?:→|->)/).pop().trim()
      : verdictLine;
    const vHead = vTail.split(/[(\[—–,;]/)[0];
    const isNegWin = /không\s*(?:thành\s*công|đạt|vượt)|bất\s*thành/i.test(vHead);
    const isLose = isNegWin || /Thất bại|Thảm hại|Thảm họa/i.test(vHead);
    const isWin = !isLose && /Thành công|Vượt mức|Xuất sắc/i.test(vHead);

    // Inline math integrity audit (persists across F5 reloads — prevents fake green ✅ on cheated rolls!)
    const auditWarns = [];
    try {
      const joinedRows = rows.join(' ').replace(/−/g, '-');
      const vsSplit = joinedRows.split(/\bvs\b/i);
      const lhsRow = vsSplit[0] || '';
      const rhsRow = vsSplit.length > 1 ? vsSplit.slice(1).join(' vs ') : '';
      const pickChosenDie = (seg) => {
        const chM = seg.match(/chọn\s*(?:🎲\s*\[?[PEN]\d+\]?\s*[=:]\s*)?(\d+)/i);
        if (chM) return Number(chM[1]);
        const dM = seg.match(/🎲\s*\[?[PEN]\d+\]?\s*[=:]\s*(\d+)/i);
        return dM ? Number(dM[1]) : null;
      };
      const lhsChosen = pickChosenDie(lhsRow);
      const rhsChosen = rhsRow ? pickChosenDie(rhsRow) : null;
      const lhsEnvM = lhsRow.match(/Môi\s*trường\s*([+\-]?\d+)/i);
      const lhsEnv = lhsEnvM ? Number(lhsEnvM[1]) : 0;
      if (lhsEnv < -10 || lhsEnv > 10) {
        auditWarns.push(`Mod môi trường ${lhsEnv > 0 ? '+' + lhsEnv : lhsEnv} vượt ngưỡng ±10`);
      }
      let oppTotal = null;
      if (rhsRow && /🎲/.test(rhsRow)) {
        const oppClean = rhsRow.replace(/\([^()\n]*\)/g, ' ');
        const eqAll = [...oppClean.matchAll(/=\s*([+\-]?\d+)/g)];
        if (eqAll.length) oppTotal = Number(eqAll[eqAll.length - 1][1]);
        const afterDice = rhsRow.replace(/^[^=]*🎲\s*\[?[PEN]\d+\]?\s*[=:]\s*\d+/i, '').split('=')[0] || '';
        const termRe = /([+\-])\s*(?:(Mod(?:\s+thuộc\s*tính)?|Kỹ\s*năng|Trang\s*bị|Môi\s*trường|Địa\s*hình)\s*)?([+\-]?\d+)(?:\s*\(([^()\n]{0,160})\))?/gi;
        let tm, oppEnvSum = 0;
        while ((tm = termRe.exec(afterDice)) !== null) {
          const sign = tm[1] === '-' ? -1 : 1;
          const rawN = Number(tm[3]);
          const val = rawN < 0 ? rawN : sign * rawN;
          const tLbl = tm[2] || '';
          const tNote = tm[4] || '';
          const isEnvOnly = /môi\s*trường|địa\s*hình/i.test(tLbl)
            || /môi\s*trường|vật\s*chắn|che\s*chắn|khuất|bóng\s*tối|sương|địa\s*hình|tầm\s*nhìn|góc\s*bắn|mưa|bão|bê\s*tông|tường/i.test(tNote);
          if (isEnvOnly) {
            oppEnvSum += val;
            if (val < -10 || val > 10) auditWarns.push(`Mod môi trường/vật chắn đối kháng (${val > 0 ? '+' + val : val}) vượt ngưỡng ±10`);
          }
        }
        if (lhsEnv !== 0 && oppEnvSum !== 0 && (lhsEnv * oppEnvSum < 0) && Math.abs(lhsEnv - oppEnvSum) > 10) {
          auditWarns.push(`Tính đúp Mod môi trường 2 vế (ta ${lhsEnv > 0 ? '+' + lhsEnv : lhsEnv} & địch ${oppEnvSum > 0 ? '+' + oppEnvSum : oppEnvSum}, chênh ${Math.abs(lhsEnv - oppEnvSum)} > 10)`);
        }
      }
      if (verdictLine) {
        const vm2 = verdictLine.replace(/−/g, '-').match(/^\s*([+\-]?\d+)(?:\s*\([^()\n]{0,200}\))?(?:\s*vs\s*(?:(DC)\s*)?([+\-]?\d+)(?:\s*\([^()\n]{0,200}\))?)?\s*(?:→|->)/i);
        if (vm2) {
          const vTotal = Number(vm2[1]);
          const isDcKw = !!vm2[2];
          const statedTarget = vm2[3] !== undefined ? Number(vm2[3]) : null;
          if (oppTotal !== null && statedTarget === null) {
            auditWarns.push(`Giấu vế đối kháng "vs ${oppTotal}" trong dòng Kết toán`);
          }
          const target = statedTarget !== null ? statedTarget : oppTotal;
          const isOpposed = !isDcKw && (oppTotal !== null || (rhsRow && /🎲/.test(rhsRow)));
          if (target !== null && (isWin || isLose)) {
            const actHead = title.split(/\b(?:kẻ\s*địch|địch|mục\s*tiêu|đối\s*thủ|của\s+gã|của\s+hắn|của\s+tên|của\s+địch|lên\s+|vào\s+)\b/i)[0] || '';
            const isOffAct = /^\s*(?:bắn|chém|đâm|đánh|tấn\s*công|tung\s*đòn|phóng|oanh\s*tạc|xuyên|kích|trảm|quất|lao\s*tới\s*(?:chém|đâm|đánh)|áp\s*sát\s*(?:chém|đâm|đánh))/i.test(actHead);
            const lhsDef = !isOffAct && /(?:né(?:\s*tránh)?|che\s*chắn|ẩn\s*nấp|lùi\s*sau|đỡ\s*đòn|phòng\s*thủ|gạt\s*đòn|chống\s*đỡ|kháng\s*cự|che\s*góc\s*bắn|bảo\s*vệ)/i.test(actHead);
            let wins = isOpposed ? (lhsDef ? vTotal >= target : vTotal > target) : (vTotal >= target);
            const natCritL = lhsChosen !== null && lhsChosen >= 96;
            const natFumbL = lhsChosen !== null && lhsChosen <= 5;
            const natCritR = isOpposed && rhsChosen !== null && rhsChosen >= 96;
            const natFumbR = isOpposed && rhsChosen !== null && rhsChosen <= 5;
            if (natCritL && !natCritR) wins = true;
            else if (natFumbL && !natFumbR) wins = false;
            else if (natCritR && !natCritL) wins = false;
            else if (natFumbR && !natFumbL) wins = true;
            if (!wins && isWin) auditWarns.push(`Sai kết quả: ${vTotal} vs ${target} không đạt nhưng AI ghi Thành công`);
            else if (wins && isLose) auditWarns.push(`Sai kết quả: ${vTotal} vs ${target} đã đạt nhưng AI ghi Thất bại`);
          }
        }
      }
    } catch {}
    const hasAuditWarn = auditWarns.length > 0;

    const bodyParts = [];
    for (const r of rows) {
      if (richMap && richMap.has(r)) {
        bodyParts.push(`<div class="lhnv-use-box" style="line-height:1.8;">${fmtLineHtml(r, richMap)}</div>`);
      } else {
        const chips = r.split(/\s*[｜|]\s*/).map((c) => `<span style="display:inline;margin-right:6px;">${formatInlineHtml(c.trim())}</span>`).join('<span style="color:#475569;margin-right:6px;">|</span>');
        bodyParts.push(`<div class="lhnv-use-box" style="line-height:1.8;">${chips}</div>`);
      }
    }
    if (verdictLine) {
      const cls = (hasAuditWarn || isLose) ? 'lhnv-callout-miss' : (isWin ? 'lhnv-callout-hit' : '');
      const icon = hasAuditWarn ? '⚠️' : (isLose ? '❌' : (isWin ? '✅' : '⚖️'));
      bodyParts.push(`<div class="lhnv-callout ${cls}"><strong>${icon} Kết toán:</strong> ${fmtKvValHtml('Kết toán', verdictLine, richMap)}</div>`);
    }
    if (hasAuditWarn) {
      bodyParts.push(`<div class="lhnv-callout lhnv-callout-miss" data-lhlv-audit-warn="1" style="border-style:dashed;"><strong>🚨 Cảnh báo sai luật xúc xắc (nên reroll):</strong> ${esc(auditWarns.join(' · '))}</div>`);
    }
    if (effectLine) {
      bodyParts.push(`<div class="lhnv-kv"><span class="lhnv-k">📌 Ảnh hưởng</span><span class="lhnv-v">${fmtKvValHtml('Ảnh hưởng', effectLine, richMap)}</span></div>`);
    }

    const warnBadge = hasAuditWarn ? `<span class="lhnv-pill lhnv-pill-bad">⚠️ SAI TOÁN</span>` : '';
    card.innerHTML = `<div class="lhnv-card-head">
      <div class="lhnv-card-title"><span>${meta.icon}</span><span>${esc(title)}</span></div>
      <div class="lhnv-pill-group">${warnBadge}<span class="lhnv-pill ${modeCls}">${esc(mode)}</span></div>
    </div><div class="lhnv-card-body">${bodyParts.join('')}</div>`;
    return card;
  }

  function chooseBichOption(num, name, toastTitle) {
    const cleanName = String(name || '')
      .replace(/^\*{1,2}|\*{1,2}$/g, '')
      .split(/\s*[—–]\s*/)[0]
      .trim()
      .replace(/^\[+|\]+$/g, '')
      .trim() || String(name || '').trim();
    const text = `Tôi chọn phương án ${num}: ${cleanName}`;
    const ta = D.getElementById('send_textarea') || D.querySelector('textarea#send_textarea, textarea[name="text"]');
    if (ta) {
      const taProto = HOST_W.HTMLTextAreaElement?.prototype || (typeof HTMLTextAreaElement !== 'undefined' ? HTMLTextAreaElement.prototype : null);
      const setter = taProto ? Object.getOwnPropertyDescriptor(taProto, 'value')?.set : null;
      if (setter) setter.call(ta, text);
      else ta.value = text;
      const EvCtor = HOST_W.Event || (typeof Event !== 'undefined' ? Event : null);
      if (EvCtor) {
        ta.dispatchEvent(new EvCtor('input', { bubbles: true }));
        ta.dispatchEvent(new EvCtor('change', { bubbles: true }));
      }
      try {
        const jq = HOST_W.jQuery || HOST_W.$;
        if (typeof jq === 'function') jq(ta).trigger('input').trigger('change');
      } catch {}
      ta.focus?.();
    }
    try {
      const toast = HOST_W.toastr || (typeof toastr !== 'undefined' ? toastr : null);
      if (toast && typeof toast.info === 'function') toast.info(`Đã điền: "${text}" vào ô chat.`, toastTitle || '💎 Bích Chướng Thuộc Tính');
    } catch {}
  }

  function renderBichCard(meta, lines, richMap) {
    const isSkillRealm = meta.kind === 'skill_realm';
    const card = D.createElement('div');
    card.className = 'lhnv-card';
    card.style.setProperty('--lhnv-acc', meta.color);

    let summaryText = '';
    let grade = '';
    const options = [];
    for (const line of lines) {
      const expanded = line.split(/\s*[｜|]\s*(?=(?:\*{1,2})?[1-4]\.\s*)/);
      for (const seg of expanded) {
        const cleanSeg = seg.trim().replace(/^\*{1,2}(?=[1-4]\.)/, '').trim();
        const om = cleanSeg.match(/^([1-4])\.\s*([^:：\n]+?)\s*[:：]\s*(.+)$/);
        if (om) {
          const rawName = om[2].replace(/^\*{1,2}|\*{1,2}$/g, '').trim();
          const rawDesc = om[3].replace(/^\*{1,2}/, '').trim();
          options.push({ num: om[1], name: rawName, desc: rawDesc });
        } else if (seg.trim()) {
          summaryText += (summaryText ? '\n' : '') + seg.trim();
          if (!isSkillRealm) {
            const gm = seg.match(/Phẩm\s*Cấp\s*[:：]?\s*([CBAS])\b/i);
            if (gm) grade = gm[1].toUpperCase();
          }
        }
      }
    }

    let rightBadge = grade ? `<span class="lhnv-grade lhnv-grade-${grade}">Phẩm ${grade}</span>` : '';
    if (isSkillRealm && summaryText) {
      const realmMatch = summaryText.match(/\b(Nhập\s*Môn|Tinh\s*Thông|Đại\s*Sư|Tông\s*Sư|Cực\s*Đạo)\b/i);
      const slotMatch = summaryText.match(/(?:Ô(?:\s*đặc\s*tính)?\s*)?(\d\s*\/\s*5)/i);
      const pillText = [realmMatch ? realmMatch[1] : '', slotMatch ? slotMatch[1].replace(/\s+/g, '') : ''].filter(Boolean).join(' · ');
      if (pillText) {
        rightBadge = `<span class="lhnv-pill" style="background:rgba(56,189,248,.16);border-color:rgba(56,189,248,.45);color:#7dd3fc;">${esc(pillText)}</span>`;
      }
    }

    const body = D.createElement('div');
    body.className = 'lhnv-card-body';
    if (summaryText) {
      const sumDiv = D.createElement('div');
      sumDiv.style.cssText = `font-size:13px;color:${isSkillRealm ? '#bae6fd' : '#fde68a'};font-weight:600;`;
      sumDiv.innerHTML = (richMap && richMap.size) ? summaryText.split('\n').map((sp) => fmtLineHtml(sp, richMap)).join('<br>') : formatInlineHtml(summaryText);
      body.appendChild(sumDiv);
    }

    if (options.length) {
      const grid = D.createElement('div');
      grid.className = isSkillRealm && options.length === 3 ? 'lhnv-bich-grid lhnv-bich-grid-3' : 'lhnv-bich-grid';
      const toastTitle = isSkillRealm ? '⚔️ Cảnh Giới Kỹ Pháp' : '💎 Bích Chướng Thuộc Tính';
      for (const opt of options) {
        const btn = D.createElement('button');
        btn.type = 'button';
        btn.className = 'lhnv-bich-opt';
        btn.setAttribute('data-bich-num', opt.num);
        btn.setAttribute('data-bich-name', opt.name);
        btn.setAttribute('data-bich-toast', toastTitle);
        btn.innerHTML = `<div class="lhnv-bich-opt-title"><span class="lhnv-bich-opt-num">${esc(opt.num)}</span><span>${esc(opt.name)}</span></div>
          <div class="lhnv-bich-opt-desc">${fmtLineHtml(opt.desc, richMap)}</div>`;
        grid.appendChild(btn);
      }
      body.appendChild(grid);
    }

    card.innerHTML = `<div class="lhnv-card-head">
      <div class="lhnv-card-title"><span>${meta.icon}</span><span>${esc(meta.rawHeader)}</span></div>
      ${rightBadge}
    </div>`;
    card.appendChild(body);
    return card;
  }

  function stripListPrefixHtml(lineHtml, marker) {
    const escM = String(marker || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return String(lineHtml || "").replace(new RegExp("^\\s*" + escM + "\\s+"), "");
  }

  function renderGenericCard(meta, lines, richMap) {
    const card = D.createElement('div');
    card.className = 'lhnv-card';
    card.style.setProperty('--lhnv-acc', meta.color);

    const bodyParts = [];
    for (const line of lines) {
      const lineRich = richMap && richMap.has(line) ? richMap.get(line) : null;
      const subHead = line.match(BLOCK_HEAD_RE);
      if (subHead) {
        bodyParts.push(`<div style="font-weight:700;color:${meta.color};margin-top:4px;font-size:12.5px;">【${esc(subHead[1])}】${subHead[2] ? ' ' + esc(subHead[2]) : ''}</div>`);
        continue;
      }
      const bracketHead = line.match(/^\[([^\]\n:：]{2,42})\](?:\s*[:：]\s*(.*))?$/);
      if (bracketHead) {
        const valHtml = bracketHead[2] && bracketHead[2].trim()
          ? `<span class="lhnv-subhead-val">${lineRich ? extractRichValHtml(lineRich, "[" + bracketHead[1].trim() + "]") : formatInlineHtml(bracketHead[2].trim())}</span>`
          : '';
        bodyParts.push(`<div class="lhnv-subhead"><span>${esc(bracketHead[1].trim())}</span>${valHtml}</div>`);
        continue;
      }
      const nestedM = line.match(/^\s{2,}((?:\d+\.|•))\s+(.*)$/);
      if (nestedM) {
        const kvSub = nestedM[2].match(/^([^:：\n]{1,32}?)\s*[:：]\s*(.*)$/);
        let innerHtml;
        if (lineRich) {
          const noMark = stripListPrefixHtml(lineRich, nestedM[1]);
          innerHtml = kvSub ? `<strong style="color:#cbd5e1;">${esc(kvSub[1])}:</strong> ${extractRichValHtml(noMark, kvSub[1])}` : noMark;
        } else {
          innerHtml = kvSub ? `<strong style="color:#cbd5e1;">${esc(kvSub[1])}:</strong> ${formatInlineHtml(kvSub[2])}` : formatInlineHtml(nestedM[2]);
        }
        bodyParts.push(`<div style="padding:2px 4px 2px 20px;color:#cbd5e1;font-size:12.5px;display:flex;gap:6px;"><span style="color:${meta.color};font-weight:700;flex-shrink:0;">${esc(nestedM[1])}</span><span>${innerHtml}</span></div>`);
        continue;
      }
      const bulletM = line.match(/^•\s+(.*)$/);
      if (bulletM) {
        const kvBullet = bulletM[1].match(/^([^:：\n]{1,32}?)\s*[:：]\s*(.*)$/);
        let innerHtml;
        if (lineRich) {
          const noMark = stripListPrefixHtml(lineRich, "•");
          innerHtml = kvBullet ? `<strong style="color:#f1f5f9;">${esc(kvBullet[1])}:</strong> ${extractRichValHtml(noMark, kvBullet[1])}` : noMark;
        } else {
          innerHtml = kvBullet ? `<strong style="color:#f1f5f9;">${esc(kvBullet[1])}:</strong> ${formatInlineHtml(kvBullet[2])}` : formatInlineHtml(bulletM[1]);
        }
        bodyParts.push(`<div style="padding:3px 6px;color:#e2e8f0;font-size:13px;display:flex;gap:7px;"><span style="color:${meta.color};font-weight:700;flex-shrink:0;">•</span><span>${innerHtml}</span></div>`);
        continue;
      }
      const kv = splitKv(line);
      if (kv) {
        bodyParts.push(`<div class="lhnv-kv"><span class="lhnv-k">${esc(kv.key)}</span><span class="lhnv-v">${fmtKvValHtml(kv.key, kv.val, richMap)}</span></div>`);
      } else if (/^(?:💎|📜|⚔️|🛡️|💍|🧪|💰|📦|🔑|🎁|📖)/.test(line)) {
        bodyParts.push(`<div style="padding:4px 4px 1px;color:#f8fafc;font-weight:700;font-size:13.5px;margin-top:3px;">${fmtLineHtml(line, richMap)}</div>`);
      } else {
        bodyParts.push(`<div style="padding:2px 4px;color:#dbe4f0;">${fmtLineHtml(line, richMap)}</div>`);
      }
    }

    card.innerHTML = `<div class="lhnv-card-head">
      <div class="lhnv-card-title"><span>${meta.icon}</span><span>${esc(meta.rawHeader)}</span></div>
    </div><div class="lhnv-card-body">${bodyParts.join('')}</div>`;
    return card;
  }

  function clampTacDim(n, fallback) {
    const v = parseInt(n, 10);
    if (!Number.isFinite(v) || v <= 0) return fallback;
    return Math.max(3, Math.min(12, v));
  }

  function makeTacMonogram(name) {
    const clean = String(name || '').replace(/\[[^\]]*\]/g, '').trim();
    if (!clean) return '?';
    const words = clean.split(/\s+/).filter(Boolean);
    if (words.length >= 2) {
      return (words[0][0] + words[words.length - 1][0]).toUpperCase();
    }
    return clean.slice(0, 3).toUpperCase();
  }

  function parseSingleTacCoord(raw) {
    const s = String(raw || '');
    if (!s) return null;
    const patterns = [
      // Tọa độ: 3,4 | Vị trí (3,4) | Ô [3,4]
      /(?:Tọa\s*độ|Vị\s*trí|Ô)\s*[:：]?\s*[\(\[]?\s*(\d{1,2})\s*[,;]\s*(\d{1,2})\s*[\)\]]?/i,
      // (x=3, y=4) | (X:3, Y:4) | (X3, Y4) | [X3,Y4]
      /[\(\[]\s*[xX]\s*[:=]?\s*(\d{1,2})\s*[,;\s]+\s*[yY]\s*[:=]?\s*(\d{1,2})\s*[\)\]]/,
      // (3,4) | (3;4) | [3,4] | [3;4]
      /[\(\[]\s*(\d{1,2})\s*[,;]\s*(\d{1,2})\s*[\)\]]/,
    ];
    for (const re of patterns) {
      const m = s.match(re);
      if (m) {
        return { x: parseInt(m[1], 10), y: parseInt(m[2], 10), matched: m[0] };
      }
    }
    // Grid letter-number inside parens/brackets: (C4) | [B-2] | (A,5) -> A=1..L=12
    const alphaM = s.match(/[\(\[]\s*([A-La-l])\s*[-,]?\s*(\d{1,2})\s*[\)\]]/);
    if (alphaM) {
      const x = alphaM[1].toUpperCase().charCodeAt(0) - 64;
      const y = parseInt(alphaM[2], 10);
      return { x, y, matched: alphaM[0] };
    }
    return null;
  }

  function parseTacCoordOrRect(raw) {
    const cells = [];
    const s = String(raw || '');
    const rectM = s.match(/[\(\[]\s*(\d{1,2})\s*[,;]\s*(\d{1,2})\s*[-–—~]\s*(\d{1,2})\s*[,;]\s*(\d{1,2})\s*[\)\]]/);
    if (rectM) {
      let x1 = parseInt(rectM[1], 10), y1 = parseInt(rectM[2], 10);
      let x2 = parseInt(rectM[3], 10), y2 = parseInt(rectM[4], 10);
      if (x1 > x2) { const t = x1; x1 = x2; x2 = t; }
      if (y1 > y2) { const t = y1; y1 = y2; y2 = t; }
      for (let y = y1; y <= y2; y++) {
        for (let x = x1; x <= x2; x++) {
          if (cells.length < 144) cells.push({ x, y });
        }
      }
      return { cells, matched: rectM[0], label: `(${x1},${y1}-${x2},${y2})` };
    }
    const pt = parseSingleTacCoord(s);
    if (pt) {
      cells.push({ x: pt.x, y: pt.y });
      return { cells, matched: pt.matched, label: `(${pt.x},${pt.y})` };
    }
    return { cells, matched: '', label: '' };
  }

  function splitTacListItems(val) {
    const s = String(val || '').trim();
    if (!s) return [];
    if (s.includes(';') || s.includes('；')) {
      return s.split(/\s*[;；]\s*/).map((x) => x.trim()).filter(Boolean);
    }
    const coordPairs = s.match(/[\(\[][^\)\]]*\d\s*[,;]\s*\d[^\)\]]*[\)\]]/g);
    if (coordPairs && coordPairs.length >= 2) {
      return s.split(/,(?![^\(\[]*[\)\]])/).map((x) => x.trim()).filter(Boolean);
    }
    return [s];
  }

  function splitTacUnitEntries(raw) {
    const s = String(raw || '').trim();
    if (!s) return [];
    // Split on semicolon outside parens/brackets
    const semiParts = [];
    let depth = 0, buf = '';
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === '(' || ch === '[') depth++;
      else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
      if ((ch === ';' || ch === '；') && depth === 0) {
        if (buf.trim()) semiParts.push(buf.trim());
        buf = '';
      } else {
        buf += ch;
      }
    }
    if (buf.trim()) semiParts.push(buf.trim());
    if (semiParts.length >= 2) return semiParts;

    // Fallback: split on " / " or "," outside parens/brackets if 2+ coordinate tokens exist
    const coordRe = /[\(\[]\s*(?:[xX]\s*[:=]?\s*\d{1,2}\s*[,;\s]+\s*[yY]\s*[:=]?\s*\d{1,2}|\d{1,2}\s*[,;]\s*\d{1,2}|[A-La-l]\s*[-,]?\s*\d{1,2})\s*[\)\]]/g;
    const matches = s.match(coordRe);
    if (matches && matches.length >= 2) {
      const commaParts = [];
      depth = 0; buf = '';
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === '(' || ch === '[') depth++;
        else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
        const isSlashSep = depth === 0 && ch === '/' && s[i - 1] === ' ' && s[i + 1] === ' ';
        const isCommaSep = depth === 0 && ch === ',';
        if (isSlashSep || isCommaSep) {
          if (buf.trim()) commaParts.push(buf.trim());
          buf = '';
        } else {
          buf += ch;
        }
      }
      if (buf.trim()) commaParts.push(buf.trim());
      if (commaParts.length >= 2 && commaParts.every((p) => parseSingleTacCoord(p))) {
        return commaParts;
      }
    }
    return [s];
  }

  function stripTacKeyMd(line) {
    let s = String(line || '').trim();
    // Strip leading bullets/numbering only before checking bold keys
    s = s.replace(/^(?:[•\-*–+]\s+)/, '');
    // Unwrap "**Phe địch:** rest" or "**Phe địch**: rest"
    s = s.replace(/^\*{1,2}\s*([^:*：]+?)\s*([:：])\s*\*{1,2}\s*/, '$1$2 ');
    s = s.replace(/^\*{1,2}\s*([^:*：]+?)\s*\*{1,2}\s*([:：])\s*/, '$1$2 ');
    return s;
  }

  function parseTacUnitLine(raw, faction) {
    const text = String(raw || '').trim()
      .replace(/^(?:\d+[.)]|[•\-*–+])\s+/, '')
      .trim();
    if (!text) return null;
    const cleanText = text.replace(/\*\*/g, '');
    let segs = cleanText.split(/\s*[｜|]\s*/).map((s) => s.trim()).filter(Boolean);
    if (segs.length === 1 && /\s[-–—]\s/.test(segs[0])) {
      const dashSegs = segs[0].split(/\s+[-–—]\s+/).map((s) => s.trim()).filter(Boolean);
      if (dashSegs.length >= 2 && dashSegs.some((d) => /^(?:HP|EP|Lv\.?|Cấp|Tọa\s*độ|Vị\s*trí)/i.test(d))) {
        segs = dashSegs;
      }
    }
    let head = segs[0] || cleanText;
    let x = null, y = null;
    const cm = parseSingleTacCoord(head);
    if (cm) {
      x = cm.x;
      y = cm.y;
      head = head.replace(cm.matched, '').replace(/[\s·,:;\-–]+$/, '').trim();
    }
    let lv = '';
    let hp = null, ep = null;
    const extras = [];
    for (let i = 1; i < segs.length; i++) {
      const seg = segs[i];
      if (x === null) {
        const cm2 = parseSingleTacCoord(seg);
        if (cm2) {
          x = cm2.x;
          y = cm2.y;
          const rem = seg.replace(cm2.matched, '').replace(/^[\s·,:;\-–]+|[\s·,:;\-–]+$/g, '').trim();
          if (!rem) continue;
        }
      }
      const hpM = seg.match(/^HP\s*[:：]?\s*(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/i);
      if (hpM) {
        const cur = Number(hpM[1]), max = Number(hpM[2]);
        hp = { cur, max, pct: max > 0 ? Math.max(0, Math.min(100, (cur / max) * 100)) : 0, text: `${hpM[1]}/${hpM[2]}` };
        continue;
      }
      const hpPctM = seg.match(/^HP\s*[:：]?\s*(\d+(?:\.\d+)?)\s*%/i);
      if (hpPctM) {
        const pct = Math.max(0, Math.min(100, Number(hpPctM[1])));
        hp = { cur: pct, max: 100, pct, text: `${pct}%` };
        continue;
      }
      const epM = seg.match(/^EP\s*[:：]?\s*(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/i);
      if (epM) {
        const cur = Number(epM[1]), max = Number(epM[2]);
        ep = { cur, max, pct: max > 0 ? Math.max(0, Math.min(100, (cur / max) * 100)) : 0, text: `${epM[1]}/${epM[2]}` };
        continue;
      }
      const epPctM = seg.match(/^EP\s*[:：]?\s*(\d+(?:\.\d+)?)\s*%/i);
      if (epPctM) {
        const pct = Math.max(0, Math.min(100, Number(epPctM[1])));
        ep = { cur: pct, max: 100, pct, text: `${pct}%` };
        continue;
      }
      if (/^(?:Lv\.?\s*\d+|Cấp\s*\d+|Giai\b|T[0-9]|Nhất|Nhị|Tam|Tứ|Ngũ|Lục|Thất|Bát|Cửu)/i.test(seg)) {
        lv = lv ? `${lv} · ${seg}` : seg;
        continue;
      }
      extras.push(seg);
    }
    return {
      faction,
      name: head.replace(/^[•\-*–+]\s*/, '').replace(/\*\*/g, '').trim() || 'Đơn vị',
      lv,
      x,
      y,
      hp,
      ep,
      status: extras.join(' · '),
      raw: text
    };
  }

  function renderTacticalCard(meta, lines, richMap) {
    const card = D.createElement('div');
    card.className = 'lhnv-card';
    card.style.setProperty('--lhnv-acc', meta.color);

    let envText = '';
    const units = [];
    const orderSteps = [];
    let mapInfo = null;
    const obstacles = [];
    const hazards = [];
    const extraLines = [];
    let curFaction = null;

    for (const line of lines) {
      const trimmed = String(line || '').trim();
      if (!trimmed) continue;
      const keyLine = stripTacKeyMd(trimmed);

      const envM = keyLine.match(/^Môi trường\s*[:：]\s*(.*)$/i);
      if (envM) { curFaction = null; envText = envText ? `${envText} · ${envM[1].trim()}` : envM[1].trim(); continue; }

      const allyM = keyLine.match(/^(?:Phe ta|Đồng minh)\s*[:：]\s*(.*)$/i);
      if (allyM) {
        curFaction = 'ally';
        for (const piece of splitTacUnitEntries(allyM[1])) {
          const u = parseTacUnitLine(piece, 'ally');
          if (u) units.push(u);
        }
        continue;
      }
      const enemyM = keyLine.match(/^(?:Phe địch|Kẻ địch)\s*[:：]\s*(.*)$/i);
      if (enemyM) {
        curFaction = 'enemy';
        for (const piece of splitTacUnitEntries(enemyM[1])) {
          const u = parseTacUnitLine(piece, 'enemy');
          if (u) units.push(u);
        }
        continue;
      }
      const neuM = keyLine.match(/^Trung lập\s*[:：]\s*(.*)$/i);
      if (neuM) {
        curFaction = 'neutral';
        for (const piece of splitTacUnitEntries(neuM[1])) {
          const u = parseTacUnitLine(piece, 'neutral');
          if (u) units.push(u);
        }
        continue;
      }

      if (
        curFaction &&
        !/^(?:Thứ tự hành động|Bản đồ|Chướng ngại|Địa hình|Vùng hiệu ứng|Ghi chú|Lưu ý|Môi trường)\s*[:：]/i.test(keyLine) &&
        (
          /^(?:[•\-*–+]|\d+[.)])\s+/.test(trimmed) ||
          !!parseSingleTacCoord(trimmed) ||
          /[｜|].*\b(?:HP|EP|Lv\.?|Cấp)\b/i.test(trimmed)
        )
      ) {
        for (const piece of splitTacUnitEntries(trimmed)) {
          const u = parseTacUnitLine(piece, curFaction);
          if (u) units.push(u);
        }
        continue;
      }

      const ordM = keyLine.match(/^Thứ tự hành động\s*[:：]\s*(.*)$/i);
      if (ordM) {
        curFaction = null;
        const rawSteps = ordM[1].split(/\s*(?:->|→)\s*/).map((s) => s.trim()).filter(Boolean);
        for (const st of rawSteps) orderSteps.push(st);
        continue;
      }

      const mapM = keyLine.match(/^Bản đồ\s*[:：]\s*(.*)$/i);
      if (mapM) {
        curFaction = null;
        const segs = mapM[1].split(/\s*[｜|]\s*/).map((s) => s.trim()).filter(Boolean);
        let cols = 6, rows = 6, hasDim = false, scale = '', terrain = '';
        for (const seg of segs) {
          const dm = seg.match(/(\d+)\s*[×xX]\s*(\d+)/);
          if (dm && !hasDim) {
            cols = clampTacDim(dm[1], 6);
            rows = clampTacDim(dm[2], 6);
            hasDim = true;
            const rem = seg.replace(dm[0], '').trim();
            if (rem) terrain = terrain ? `${terrain} · ${rem}` : rem;
          } else if (/^\d+(?:[.,]\d+)?\s*(?:k?m|dặm|khu|tầng|hải lý)\s*\/\s*ô$/i.test(seg) || /(?:k?m|dặm|khu|tầng|hải lý)\s*\/\s*ô/i.test(seg)) {
            scale = scale ? `${scale} · ${seg}` : seg;
          } else {
            terrain = terrain ? `${terrain} · ${seg}` : seg;
          }
        }
        mapInfo = { cols, rows, hasDim, scale, terrain };
        continue;
      }

      const obsM = keyLine.match(/^Chướng ngại\s*[:：]\s*(.*)$/i);
      if (obsM) {
        curFaction = null;
        for (const item of splitTacListItems(obsM[1])) {
          const parsed = parseTacCoordOrRect(item);
          const name = (parsed.matched ? item.replace(parsed.matched, '') : item).replace(/^[\s\-–:]+|[\s\-–:]+$/g, '').trim() || 'Vật cản';
          obstacles.push({ name, cells: parsed.cells, label: parsed.label, raw: item });
        }
        continue;
      }

      const hazM = keyLine.match(/^(?:Địa hình|Vùng hiệu ứng)\s*[:：]\s*(.*)$/i);
      if (hazM) {
        curFaction = null;
        for (const item of splitTacListItems(hazM[1])) {
          const parsed = parseTacCoordOrRect(item);
          const rest = (parsed.matched ? item.replace(parsed.matched, ' ') : item).replace(/\s+/g, ' ').trim();
          const dashParts = rest.split(/\s*[-–—]\s*/);
          const name = (dashParts[0] || 'Vùng').trim();
          const effect = dashParts.slice(1).join(' - ').trim();
          hazards.push({ name, effect, cells: parsed.cells, label: parsed.label, raw: item });
        }
        continue;
      }

      curFaction = null;
      extraLines.push(trimmed);
    }

    const parts = [];

    if (envText) {
      parts.push(`<div class="lhnv-tac-env"><span class="lhnv-tac-env-tag">Môi trường</span><span>${formatInlineHtml(envText)}</span></div>`);
    }

    if (units.length) {
      const unitCardsHtml = units.map((u) => {
        const facCls = u.faction === 'ally' ? 'is-ally' : (u.faction === 'enemy' ? 'is-enemy' : 'is-neutral');
        const coordHtml = (u.x !== null && u.y !== null) ? `<span class="lhnv-tac-u-coord">(${u.x},${u.y})</span>` : '';
        const lvHtml = u.lv ? `<span class="lhnv-tac-u-sub">${esc(u.lv)}</span>` : '';
        let barsHtml = '';
        if (u.hp) {
          const hpCls = u.hp.pct < 25 ? 'is-hp-low' : (u.hp.pct < 50 ? 'is-hp-mid' : 'is-hp-ok');
          barsHtml += `<div class="lhnv-tac-u-bar"><span class="lhnv-tac-u-blbl">HP</span><div class="lhnv-tac-u-track"><div class="lhnv-tac-u-fill ${hpCls}" style="width:${u.hp.pct.toFixed(1)}%;"></div></div><span class="lhnv-tac-u-bval">${esc(u.hp.text)}</span></div>`;
        }
        if (u.ep) {
          barsHtml += `<div class="lhnv-tac-u-bar"><span class="lhnv-tac-u-blbl">EP</span><div class="lhnv-tac-u-track"><div class="lhnv-tac-u-fill is-ep" style="width:${u.ep.pct.toFixed(1)}%;"></div></div><span class="lhnv-tac-u-bval">${esc(u.ep.text)}</span></div>`;
        }
        const footHtml = u.status ? `<div class="lhnv-tac-u-foot">${formatInlineHtml(u.status)}</div>` : '';
        return `<div class="lhnv-tac-unit ${facCls}">
          <div class="lhnv-tac-u-head"><div class="lhnv-tac-u-name">${esc(u.name)}${lvHtml}</div>${coordHtml}</div>
          ${barsHtml}${footHtml}
        </div>`;
      }).join('');
      const allyN = units.filter((u) => u.faction === 'ally').length;
      const enemyN = units.filter((u) => u.faction === 'enemy').length;
      const neuN = units.filter((u) => u.faction === 'neutral').length;
      const cntMeta = [allyN ? `${allyN} ta` : '', enemyN ? `${enemyN} địch` : '', neuN ? `${neuN} trung lập` : ''].filter(Boolean).join(' · ');
      parts.push(`<div class="lhnv-tac-sec">
        <div class="lhnv-tac-sec-title"><span>⚔️ Đơn vị tham chiến</span><span class="lhnv-tac-sec-meta">${esc(cntMeta || `${units.length} đơn vị`)}</span></div>
        <div class="lhnv-tac-units">${unitCardsHtml}</div>
      </div>`);
    }

    if (orderSteps.length) {
      const stepsHtml = orderSteps.map((st, idx) => {
        const activeCls = idx === 0 ? 'is-active' : '';
        const arrow = idx < orderSteps.length - 1 ? '<span class="lhnv-tac-arrow">→</span>' : '';
        return `<span class="lhnv-tac-step ${activeCls}"><span class="lhnv-tac-step-num">#${idx + 1}</span><span>${formatInlineHtml(st)}</span></span>${arrow}`;
      }).join('');
      parts.push(`<div class="lhnv-tac-sec">
        <div class="lhnv-tac-sec-title"><span>⏱ Thứ tự hành động</span><span class="lhnv-tac-sec-meta">Theo Mẫn tiệp / ưu tiên</span></div>
        <div class="lhnv-tac-order">${stepsHtml}</div>
      </div>`);
    }

    const hasPositionedUnit = units.some((u) => u.x !== null && u.y !== null);
    if (mapInfo || obstacles.length || hazards.length || hasPositionedUnit) {
      // Shift 0-based coordinates (+1) across the entire tactical map when detected
      let hasZeroX = false, hasZeroY = false;
      units.forEach((u) => {
        if (u.x === 0) hasZeroX = true;
        if (u.y === 0) hasZeroY = true;
      });
      obstacles.forEach((o) => o.cells.forEach((c) => { if (c.x === 0) hasZeroX = true; if (c.y === 0) hasZeroY = true; }));
      hazards.forEach((h) => h.cells.forEach((c) => { if (c.x === 0) hasZeroX = true; if (c.y === 0) hasZeroY = true; }));
      const dx = hasZeroX ? 1 : 0;
      const dy = hasZeroY ? 1 : 0;

      let cols = mapInfo ? mapInfo.cols : 6;
      let rows = mapInfo ? mapInfo.rows : 6;
      const bump = (cx, cy) => {
        if (cx > cols && cx <= 12) cols = cx;
        if (cy > rows && cy <= 12) rows = cy;
      };
      units.forEach((u) => { if (u.x !== null && u.y !== null) bump(u.x + dx, u.y + dy); });
      obstacles.forEach((o) => o.cells.forEach((c) => bump(c.x + dx, c.y + dy)));
      hazards.forEach((h) => h.cells.forEach((c) => bump(c.x + dx, c.y + dy)));
      cols = clampTacDim(cols, 6);
      rows = clampTacDim(rows, 6);
      const clampCell = (v, maxV) => Math.max(1, Math.min(maxV, v));

      const obsMap = new Map();
      for (const o of obstacles) {
        for (const c of o.cells) {
          const rx = clampCell(c.x + dx, cols), ry = clampCell(c.y + dy, rows);
          const k = `${rx},${ry}`;
          if (!obsMap.has(k)) obsMap.set(k, []);
          obsMap.get(k).push(o);
        }
      }
      const hazMap = new Map();
      for (const h of hazards) {
        for (const c of h.cells) {
          const rx = clampCell(c.x + dx, cols), ry = clampCell(c.y + dy, rows);
          const k = `${rx},${ry}`;
          if (!hazMap.has(k)) hazMap.set(k, []);
          hazMap.get(k).push(h);
        }
      }
      const unitMap = new Map();
      const unpositionedUnits = [];
      for (const u of units) {
        if (u.x === null || u.y === null) {
          unpositionedUnits.push(u);
          continue;
        }
        const sx = u.x + dx, sy = u.y + dy;
        const rx = clampCell(sx, cols), ry = clampCell(sy, rows);
        const clamped = (rx !== sx || ry !== sy);
        const k = `${rx},${ry}`;
        if (!unitMap.has(k)) unitMap.set(k, []);
        unitMap.get(k).push(clamped ? { ...u, _origCoord: `(${u.x},${u.y})` } : u);
      }

      const cellHtmls = [];
      for (let r = 1; r <= rows; r++) {
        for (let c = 1; c <= cols; c++) {
          const k = `${c},${r}`;
          const oList = obsMap.get(k) || [];
          const hList = hazMap.get(k) || [];
          const uList = unitMap.get(k) || [];
          const cls = ['lhnv-tac-cell'];
          if (oList.length) cls.push('is-obstacle');
          if (hList.length) cls.push('is-hazard');
          const tipParts = [`Ô (${c},${r})`];
          if (oList.length) tipParts.push(`Chướng ngại: ${oList.map((o) => o.name).join(', ')}`);
          if (hList.length) tipParts.push(`Địa hình: ${hList.map((h) => h.effect ? `${h.name} (${h.effect})` : h.name).join(', ')}`);
          if (uList.length) tipParts.push(`Đơn vị: ${uList.map((u) => `${u.name}${u.hp ? ` [HP ${u.hp.text}]` : ''}`).join(', ')}`);

          let inner = `<span class="lhnv-tac-coord">${c},${r}</span>`;
          if (uList.length) {
            inner += uList.map((u) => {
              const fc = u.faction === 'ally' ? 'is-ally' : (u.faction === 'enemy' ? 'is-enemy' : 'is-neutral');
              const uTip = `${u.name}${u._origCoord ? ` [gốc ${u._origCoord}]` : ''}${u.lv ? ` (${u.lv})` : ''}${u.hp ? ` · HP ${u.hp.text}` : ''}${u.ep ? ` · EP ${u.ep.text}` : ''}${u.status ? ` · ${u.status}` : ''}`;
              return `<span class="lhnv-tac-tok ${fc}" title="${esc(uTip)}">${esc(makeTacMonogram(u.name))}</span>`;
            }).join('');
          } else if (oList.length) {
            inner += `<span class="lhnv-tac-obs-tag" title="${esc(oList[0].name)}">🧱 ${esc(oList[0].name)}</span>`;
          } else if (hList.length) {
            inner += `<span class="lhnv-tac-obs-tag" style="color:#d8b4fe;" title="${esc(hList[0].effect ? `${hList[0].name}: ${hList[0].effect}` : hList[0].name)}">✦ ${esc(hList[0].name)}</span>`;
          }
          cellHtmls.push(`<div class="${cls.join(' ')}" title="${esc(tipParts.join(' · '))}">${inner}</div>`);
        }
      }

      const mapMetaText = [`${cols}×${rows}`, mapInfo && mapInfo.scale ? mapInfo.scale : '', mapInfo && mapInfo.terrain ? mapInfo.terrain : ''].filter(Boolean).join(' · ');
      const notesHtml = [];
      if (obstacles.length) {
        notesHtml.push(`<div>🧱 <strong style="color:#cbd5e1;">Chướng ngại:</strong> ${obstacles.map((o) => esc(`${o.name}${o.label ? ' ' + o.label : ''}`)).join(' · ')}</div>`);
      }
      if (hazards.length) {
        notesHtml.push(`<div>✦ <strong style="color:#d8b4fe;">Địa hình:</strong> ${hazards.map((h) => esc(`${h.name}${h.label ? ' ' + h.label : ''}${h.effect ? ' — ' + h.effect : ''}`)).join(' · ')}</div>`);
      }
      if (unpositionedUnits.length) {
        notesHtml.push(`<div>📍 <strong style="color:#fde68a;">Chưa rõ tọa độ:</strong> ${unpositionedUnits.map((u) => esc(u.name)).join(', ')}</div>`);
      }

      parts.push(`<div class="lhnv-tac-sec">
        <div class="lhnv-tac-sec-title"><span>🗺️ Bản đồ chiến thuật</span><span class="lhnv-tac-sec-meta">${esc(mapMetaText)}</span></div>
        <div class="lhnv-tac-map-wrap"><div class="lhnv-tac-grid" style="--tac-cols:${cols};--tac-rows:${rows};">${cellHtmls.join('')}</div></div>
        <div class="lhnv-tac-legend">
          <span class="lhnv-tac-lg-item"><span class="lhnv-tac-dot is-ally"></span>Phe ta</span>
          <span class="lhnv-tac-lg-item"><span class="lhnv-tac-dot is-enemy"></span>Phe địch</span>
          <span class="lhnv-tac-lg-item"><span class="lhnv-tac-dot is-neutral"></span>Trung lập</span>
          <span class="lhnv-tac-lg-item"><span class="lhnv-tac-dot is-obs"></span>Chướng ngại</span>
          <span class="lhnv-tac-lg-item"><span class="lhnv-tac-dot is-haz"></span>Vùng hiệu ứng</span>
        </div>
        ${notesHtml.length ? `<div class="lhnv-tac-notes">${notesHtml.join('')}</div>` : ''}
      </div>`);
    }

    for (const ex of extraLines) {
      const kv = splitKv(ex);
      if (kv) {
        parts.push(`<div class="lhnv-kv"><span class="lhnv-k">${esc(kv.key)}</span><span class="lhnv-v">${fmtKvValHtml(kv.key, kv.val, richMap)}</span></div>`);
      } else {
        parts.push(`<div style="padding:2px 4px;color:#dbe4f0;">${fmtLineHtml(ex, richMap)}</div>`);
      }
    }

    card.innerHTML = `<div class="lhnv-card-head">
      <div class="lhnv-card-title"><span>${meta.icon}</span><span>${esc(meta.rawHeader)}</span></div>
    </div><div class="lhnv-card-body">${parts.join('')}</div>`;
    return card;
  }

  function buildCardElement(rawHeader, lines, richMap) {
    const meta = detectMeta(rawHeader);
    if (!meta) return null;
    let el = null;
    if (meta.kind === 'time') el = renderTimeBar(rawHeader, lines);
    else if (meta.kind === 'action') el = renderActionCard(meta, lines, richMap);
    else if (meta.kind === 'roll') el = renderRollCard(meta, lines, richMap);
    else if (meta.kind === 'tactical') el = renderTacticalCard(meta, lines, richMap);
    else if (meta.kind === 'bich' || meta.kind === 'skill_realm') el = renderBichCard(meta, lines, richMap);
    else el = renderGenericCard(meta, lines, richMap);
    if (el && el.setAttribute) el.setAttribute('data-kind', meta.kind);
    return el;
  }

  const streamCardCache = new Map();

  function buildStreamCardCacheKey(rawHeader, lines, richMap) {
    let richSig = '';
    if (richMap && richMap.size) {
      richSig = lines.map((ln) => (richMap.has(ln) ? richMap.get(ln) : '')).join('\x01');
    }
    return rawHeader + '\0' + lines.join('\n') + '\0' + richSig;
  }

  function safeBuildCard(rawHeader, lines, richMap, useStreamCache = false) {
    try {
      if (useStreamCache) {
        const key = buildStreamCardCacheKey(rawHeader, lines, richMap);
        const cached = streamCardCache.get(key);
        if (cached && typeof cached.cloneNode === 'function') {
          return cached.cloneNode(true);
        }
        const built = buildCardElement(rawHeader, lines, richMap);
        if (built && typeof built.cloneNode === 'function') {
          if (streamCardCache.size >= 64) {
            const firstKey = streamCardCache.keys().next().value;
            if (firstKey !== undefined) streamCardCache.delete(firstKey);
          }
          streamCardCache.set(key, built.cloneNode(true));
        }
        return built;
      }
      return buildCardElement(rawHeader, lines, richMap);
    } catch (err) {
      try { console.error('[LHNV Beautifier] buildCardElement failed:', rawHeader, err); } catch {}
      return null;
    }
  }

  const SKIP_TAGS = new Set(['DETAILS', 'PRE', 'CODE', 'SCRIPT', 'STYLE', 'TEXTAREA', 'TABLE', 'UL', 'OL', 'P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6']);
  const BLOCK_CHILD_TAGS = new Set(['P', 'DIV', 'UL', 'OL', 'SECTION', 'ARTICLE', 'BLOCKQUOTE', 'DETAILS', 'PRE', 'STORY_SCENE', 'LOCATOR', 'CONTENT', 'STORY', 'MAIN', 'ZW']);

  function isContainerToRecurse(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = el.tagName;
    if (SKIP_TAGS.has(tag) || el.classList?.contains('lhnv-card') || el.classList?.contains('lhnv-time-bar')) return false;
    if (tag === 'STORY_SCENE' || tag === 'ZW' || tag === 'CONTENT' || tag === 'STORY' || tag === 'MAIN' || tag === 'SECTION' || tag === 'ARTICLE' || tag === 'BLOCKQUOTE' || tag.includes('-') || tag.includes('_')) return true;
    for (const ch of el.children) {
      if (BLOCK_CHILD_TAGS.has(ch.tagName) || ch.tagName === 'ZW' || ch.tagName.includes('-') || ch.tagName.includes('_')) return true;
    }
    return false;
  }

  const KNOWN_FIELD_KEY_RE = /^(?:Loại biến động|Vật phẩm|Mô tả|Số lượng|Lý do|Sử dụng|Điều kiện|Trúng đích|Bạo kích|Phép tính|Kết toán|Trạng thái|Tiêu hao|HP|EP|Phán định|Ảnh hưởng|Hạ gục|Nhận được|Rớt ra|Rớt rương|Cửa sổ|Công cụ|Nguyên nhân|Tài nguyên|Thông tin|Hiệu ứng|Thuộc tính|Kỹ pháp|Kỹ năng|Nghề|Huyết thống|Nhiệm vụ|Tiến độ|Phần thưởng|Trừng phạt|Thời hạn|Mục tiêu|Tên|Cấp độ|Vị giai|Cường độ|Ghi chú|Tác dụng|Phẩm chất|Điểm số|Thiên phú|Trang bị|Chỉ số|Độ bền|Vị trí|Quan hệ|Danh hiệu|Điểm|Lạc Viên Tệ|Tinh thể|Cảnh giới|Tỷ lệ|Chi phí|Xác suất|Phạm vi|Cự ly|Còn lại|Kênh|Người gửi|Nội dung|Yêu cầu|Hướng|Bậc|Loại|Kết quả|Lưu ý|Cảnh báo)\b/i;

  function isSkippableSpacer(cand) {
    if (!cand) return false;
    if (cand.nodeType === 8) return true;
    if (cand.nodeType === 3) return !String(cand.textContent || '').trim();
    if (cand.nodeType === 1) {
      const tag = cand.tagName;
      if (tag === 'BR') return true;
      if (tag === 'P' || tag === 'DIV' || tag === 'SPAN') {
        if (cand.querySelector?.('img,table,details,pre,code,.lhnv-card,.lhnv-time-bar')) return false;
        return !elToLines(cand).length;
      }
    }
    return false;
  }

  function isContinuationNode(node, meta) {
    if (!node || (node.nodeType !== 1 && node.nodeType !== 3)) return false;
    const tag = node.nodeType === 1 ? node.tagName : '#TEXT';
    if (node.nodeType === 1 && (tag === 'DETAILS' || tag === 'PRE' || tag === 'CODE' || tag === 'LOCATOR' || tag === 'HR' || tag === 'BLOCKQUOTE' || /^H[1-6]$/.test(tag) || node.classList?.contains('lhnv-card') || node.classList?.contains('lhnv-time-bar'))) return false;
    const lines = node.nodeType === 1 ? elToLines(node) : textToRichLines(node.textContent || '').lines;
    if (lines.length && meta && meta.kind === 'stage_in') {
      const f0 = lines[0];
      if (!f0.match(BLOCK_HEAD_RE) && /[|｜]/.test(f0) && /(?:Cách\s*\d|Che\s*chắn|Chênh\s*lệch|Địch|Thù\s*địch|Đồng\s*minh|Trung\s*lập|Phe\b|Lv\.\s*\d)/i.test(f0)) return true;
    }
    if (!lines.length) return false;
    const first = lines[0];
    if (meta && meta.kind === 'time') {
      if (tag === 'OL' || tag === 'UL') return false;
      return /^(?:Kết toán thời gian\s*[:：]|Thời hạn\s*[:：]|Thời gian\b[^:：\n]{0,28}còn lại\s*[:：]|Còn lại\b|\(?Tới hạn\s*[:：]|Năm\s+\d+.*(?:→|->)|\d{1,2}:\d{2}\s*(?:→|->))/i.test(first);
    }
    if (tag === 'OL' || tag === 'UL') {
      if (!meta || meta.kind === 'stage_out') return false;
      const stripped = first.replace(/^(?:\d+\.|•)\s+/, '').trim();
      if (/^["“«「『]/.test(stripped)) return false;
      return true;
    }
    const headM = first.match(BLOCK_HEAD_RE);
    if (headM) {
      // Inline sub-blocks allowed inside Combat / Growth blocks
      return /Thông tin khai chiến|Kiểm định trưởng thành bổ sung/i.test(headM[1]);
    }
    if (meta && meta.kind !== 'stage_out' && /^\[[^\]\n:：]{2,42}\](?:\s*[:：]|$)/.test(first)) {
      return true;
    }
    if (/^Rớt\s*rương\b[^:：\n]{0,80}?[:：]|^🎲|^(?:HP|EP)(?:\s*\([^)]+\)|\s+của\s+[^:：\n]{1,32})?\s*[:：]/i.test(first)) {
      return true;
    }
    if (meta && meta.kind !== 'time' && meta.kind !== 'stage_out' && /^(?:💎|📜|⚔️|🛡️|💍|🧪|💰|📦|🔑|🎁|📖)\s+\S/.test(first)) {
      return true;
    }
    if (/^(?:\d{1,2}\.\s+|•\s+|-\s+)/.test(first)) {
      const stripped = first.replace(/^(?:\d{1,2}\.|•|-)\s+/, '').trim();
      return !/^["“«「『]/.test(stripped);
    }
    const kvM = first.match(/^([^:：\n]{1,40}?)\s*[:：]\s*(.*)$/);
    if (!kvM) return false;
    const kvKey = kvM[1].trim();
    const kvVal = kvM[2].trim();
    if (/^["“«「『]/.test(kvVal)) return false;
    if (/\b(?:hỏi|đáp|trả lời|nói|thì thầm|lẩm bẩm|quát|cười|cất tiếng|gọi|nhắn|hồi đáp|phản hồi|bảo|kể|thét|gầm|nhắc nhở|lên tiếng|vang lên|vọng lại)\b/i.test(kvKey)) return false;
    if (/^(?:Lạc Viên|Nhạc Viên|Hệ thống Lạc Viên|Hệ thống|Khế Ước Giả|Liệp Sát Giả|Tài Quyết Giả|Tôi|Ta|Ngươi|Hắn|Cô|Nàng|Anh|Em|Cậu|Gã|Y|Ông|Bà|Người chơi)\b/i.test(kvKey)) return false;
    if (lines.length === 1 && first.length > 220 && !KNOWN_FIELD_KEY_RE.test(kvKey)) return false;
    return true;
  }

  function upgradeLegacyDivs(mesText) {
    const legacyDivs = [...mesText.querySelectorAll('div[style*="border-left"]')].filter(
      (div) => !div.closest('.lhnv-card, .lhnv-time-bar, details')
    );
    for (const div of legacyDivs) {
      const { lines, richMap } = elToRichLines(div);
      if (!lines.length) continue;
      const hm = lines[0].match(BLOCK_HEAD_RE);
      if (!hm) continue;
      const bodyLines = hm[2] && hm[2].trim() ? [hm[2].trim(), ...lines.slice(1)] : lines.slice(1);
      const el = safeBuildCard(hm[1], bodyLines, richMap);
      if (el) div.replaceWith(el);
    }
  }

  const streamBlockSeen = new WeakMap();
  const streamMesSeen = new WeakMap();
  let inStreamScan = false;

  function getTrailingBlockMeta(el) {
    if (!el) return null;
    const lines = el.nodeType === 1 ? elToLines(el) : textToRichLines(el.textContent || '').lines;
    for (let idx = lines.length - 1; idx >= 0; idx--) {
      const m = lines[idx].match(BLOCK_HEAD_RE);
      if (m) return detectMeta(m[1]);
    }
    return null;
  }

  function isTailStableBreak(children, nextIdx, lastMeaningfulIdx, trailingMeta) {
    if (nextIdx < 0 || nextIdx > lastMeaningfulIdx) return false;
    const nextEl = children[nextIdx];
    if (!nextEl) return false;
    if (trailingMeta && isContinuationNode(nextEl, trailingMeta)) return false;
    if (nextIdx === lastMeaningfulIdx || nextEl.classList?.contains('st-v8-stream-tail')) {
      const tailTrim = String(nextEl.textContent || '').trim();
      if (!tailTrim) return false;
      if (/^[\s*_]*【[^】\n]*$/.test(tailTrim)) return false;
      if (!BLOCK_HEAD_RE.test(tailTrim)) {
        if (tailTrim.length < 12) return false;
        if (tailTrim.length < 45 && !/[\n:：,.!?。！？…"“«「『]/.test(tailTrim)) return false;
      }
    }
    return true;
  }

  function findNextMeaningfulIdx(children, startIdx, lastMeaningfulIdx) {
    for (let k = startIdx; k <= lastMeaningfulIdx; k++) {
      if (!isSkippableSpacer(children[k])) return k;
    }
    return -1;
  }

  function upgradePlainBlocks(container, opts = null) {
    const isStreaming = Boolean(opts && opts.streaming);
    const isStreamingTail = Boolean(isStreaming && opts.isTailBranch);
    const children = [...container.childNodes];
    let lastMeaningfulIdx = children.length - 1;
    if (isStreaming) {
      lastMeaningfulIdx = -1;
      for (let k = children.length - 1; k >= 0; k--) {
        if (!isSkippableSpacer(children[k])) { lastMeaningfulIdx = k; break; }
      }
      if (lastMeaningfulIdx < 0) return;
    }
    for (let i = 0; i < children.length; i++) {
      const node = children[i];
      if (!node || !node.parentNode) continue;
      if (node.nodeType === 1) {
        const tag = node.tagName;
        if (tag === 'DETAILS' || tag === 'PRE' || tag === 'CODE' || tag === 'SCRIPT' || tag === 'STYLE' || tag === 'LOCATOR' || node.classList?.contains('lhnv-card') || node.classList?.contains('lhnv-time-bar')) continue;
        if (isStreaming && node.classList?.contains('st-v8-stream-block')) {
          const bText = node.textContent || '';
          if (bText.indexOf('【') === -1) continue;
          const bSig = node.childElementCount + ':' + bText.length + ':' + node.querySelectorAll('.lhnv-card,.lhnv-time-bar').length;
          if (streamBlockSeen.get(node) === bSig) continue;
          const nextIdx = findNextMeaningfulIdx(children, i + 1, lastMeaningfulIdx);
          if (isTailStableBreak(children, nextIdx, lastMeaningfulIdx, getTrailingBlockMeta(node))) {
            upgradePlainBlocks(node, null);
            const afterSig = node.childElementCount + ':' + (node.textContent || '').length + ':' + node.querySelectorAll('.lhnv-card,.lhnv-time-bar').length;
            streamBlockSeen.set(node, afterSig);
          }
          continue;
        }
        if (isContainerToRecurse(node) || (isStreaming && node.classList?.contains('st-v8-stream-tail'))) {
          if (isStreaming) {
            const childIsTail = isStreamingTail && (i === lastMeaningfulIdx || node.classList?.contains('st-v8-stream-tail'));
            upgradePlainBlocks(node, { streaming: true, isTailBranch: childIsTail });
          } else {
            upgradePlainBlocks(node);
          }
          continue;
        }
      }
      if (isStreamingTail && i >= lastMeaningfulIdx) break;
      const quickTxt = node.textContent || '';
      if (quickTxt.indexOf('【') === -1) continue;

      const { lines, richMap } = node.nodeType === 1 ? elToRichLines(node) : textToRichLines(quickTxt);
      if (!lines.length) continue;

      const hm = lines[0].match(BLOCK_HEAD_RE);
      const meta = hm ? detectMeta(hm[1]) : null;
      if (!hm || !meta) {
        const firstIdx = lines.findIndex((ln, idx) => idx > 0 && (() => { const m = ln.match(BLOCK_HEAD_RE); return !!(m && detectMeta(m[1])); })());
        if (firstIdx < 0) continue;
        const chunks = [];
        let curHead = null, curLines = [];
        for (let k = firstIdx; k < lines.length; k++) {
          const sm = lines[k].match(BLOCK_HEAD_RE);
          if (sm && detectMeta(sm[1]) && (!curHead || !/Thông tin khai chiến|Kiểm định trưởng thành bổ sung/i.test(sm[1]))) {
            if (curHead) chunks.push({ head: curHead, lines: curLines });
            curHead = sm[1];
            curLines = sm[2]?.trim() ? [sm[2].trim()] : [];
          } else if (curHead) {
            curLines.push(lines[k]);
          }
        }
        if (curHead) chunks.push({ head: curHead, lines: curLines });
        const consumed2 = [node], pendingWs2 = [];
        let j2 = i + 1;
        const lastChunk = chunks[chunks.length - 1];
        const lastMeta = lastChunk ? detectMeta(lastChunk.head) : null;
        while (lastChunk && lastMeta && j2 < children.length) {
          const cand = children[j2];
          if (isSkippableSpacer(cand)) { pendingWs2.push(cand); j2++; continue; }
          if (isContinuationNode(cand, lastMeta)) {
            if (isStreamingTail && j2 >= lastMeaningfulIdx) { j2 = children.length + 1; break; }
            const cr = cand.nodeType === 1 ? elToRichLines(cand) : textToRichLines(cand.textContent || '');
            lastChunk.lines.push(...cr.lines);
            for (const [rk, rv] of cr.richMap.entries()) { if (!richMap.has(rk)) richMap.set(rk, rv); }
            while (pendingWs2.length) consumed2.push(pendingWs2.shift());
            consumed2.push(cand);
            j2++;
            continue;
          }
          break;
        }
        if (isStreamingTail && !isTailStableBreak(children, j2, lastMeaningfulIdx, null)) continue;
        const frag = D.createDocumentFragment();
        const leadEl = D.createElement(node.nodeType === 1 && node.tagName === 'DIV' ? 'div' : 'p');
        leadEl.innerHTML = lines.slice(0, firstIdx).map((ln) => fmtLineHtml(ln, richMap)).join('<br>');
        frag.appendChild(leadEl);
        for (const ch of chunks) {
          const cm = detectMeta(ch.head);
          const cardEl = (ch.lines.length || cm?.kind === 'stage_out') ? safeBuildCard(ch.head, ch.lines, richMap, isStreaming) : null;
          if (cardEl) frag.appendChild(cardEl);
          else {
            const fb = D.createElement('p');
            fb.innerHTML = ['【' + esc(ch.head) + '】', ...ch.lines.map((ln) => fmtLineHtml(ln, richMap))].join('<br>');
            frag.appendChild(fb);
          }
        }
        node.replaceWith(frag);
        for (let k = 1; k < consumed2.length; k++) consumed2[k].remove();
        i = j2 - pendingWs2.length - 1;
        continue;
      }

      const bodyLines = [];
      if (hm[2] && hm[2].trim()) bodyLines.push(hm[2].trim());
      let hasInlineMulti = false;
      for (let k = 1; k < lines.length; k++) {
        const subM = lines[k].match(BLOCK_HEAD_RE);
        if (subM && detectMeta(subM[1]) && !/Thông tin khai chiến|Kiểm định trưởng thành bổ sung/i.test(subM[1])) {
          // Single <p> contains multiple 【...】 blocks? Check tail stability before replacing!
          hasInlineMulti = true;
          const allInline = [hm[2]?.trim(), ...lines.slice(1)].filter(Boolean);
          let lastSubHead = hm[1];
          for (const ln of allInline) {
            const sm = ln.match(BLOCK_HEAD_RE);
            if (sm && detectMeta(sm[1]) && !/Thông tin khai chiến|Kiểm định trưởng thành bổ sung/i.test(sm[1])) lastSubHead = sm[1];
          }
          if (isStreamingTail) {
            const nextIdx = findNextMeaningfulIdx(children, i + 1, lastMeaningfulIdx);
            if (!isTailStableBreak(children, nextIdx, lastMeaningfulIdx, detectMeta(lastSubHead))) {
              bodyLines.length = 0;
              break;
            }
          }
          const rebuilt = [];
          let curHead = hm[1];
          let curLines = [];
          for (const ln of allInline) {
            const sm = ln.match(BLOCK_HEAD_RE);
            if (sm && detectMeta(sm[1]) && !/Thông tin khai chiến|Kiểm định trưởng thành bổ sung/i.test(sm[1])) {
              const cardEl = safeBuildCard(curHead, curLines, richMap, isStreaming);
              if (cardEl) rebuilt.push(cardEl);
              curHead = sm[1];
              curLines = sm[2]?.trim() ? [sm[2].trim()] : [];
            } else {
              curLines.push(ln);
            }
          }
          const lastEl = safeBuildCard(curHead, curLines, richMap, isStreaming);
          if (lastEl) rebuilt.push(lastEl);
          if (rebuilt.length) {
            const frag = D.createDocumentFragment();
            rebuilt.forEach((x) => frag.appendChild(x));
            node.replaceWith(frag);
          }
          bodyLines.length = 0;
          break;
        }
        bodyLines.push(lines[k]);
      }
      if (hasInlineMulti || !node.parentNode) continue;

      const consumed = [node];
      const pendingWs = [];
      let j = i + 1;
      let hitTypingCont = false;
      while (j < children.length) {
        const cand = children[j];
        if (isSkippableSpacer(cand)) {
          pendingWs.push(cand);
          j++;
          continue;
        }
        const INLINE_TAG_RE = /^(?:SPAN|I|EM|B|STRONG|SUP|SUB|MARK|U|S|DEL|A|FONT|SMALL|ABBR)$/;
        const prevConsumed = consumed[consumed.length - 1];
        const prevIsInline = prevConsumed && (prevConsumed.nodeType === 3 || (prevConsumed.nodeType === 1 && INLINE_TAG_RE.test(prevConsumed.tagName)));
        const candIsInline = cand && (cand.nodeType === 3 || (cand.nodeType === 1 && INLINE_TAG_RE.test(cand.tagName)));
        const isSameLineInline = pendingWs.length === 0 && prevIsInline && candIsInline && bodyLines.length > 0
          && !/\n\s*$/.test(prevConsumed.textContent || '')
          && !/^\s*\n/.test(cand.textContent || '')
          && !BLOCK_HEAD_RE.test((cand.textContent || '').trim());
        if (isSameLineInline) {
          if (isStreamingTail && j >= lastMeaningfulIdx) { hitTypingCont = true; break; }
          const cr = cand.nodeType === 1 ? elToRichLines(cand) : textToRichLines(cand.textContent || '');
          if (cr.lines.length) {
            const oldLast = bodyLines[bodyLines.length - 1];
            const oldHtml = richMap.get(oldLast) || formatInlineHtml(oldLast);
            const addText = cr.lines[0];
            const addHtml = cr.richMap.get(addText) || (cand.nodeType === 1 ? serializeSafeNodeHtml(cand, true) : formatInlineHtml(addText));
            const needSpace = oldLast && addText && !/[\s(\[“«「『]$/.test(oldLast) && !/^[\s)\],.;:!?…”»」』]/.test(addText);
            const sep = needSpace ? ' ' : '';
            const merged = (oldLast + sep + addText).trim();
            bodyLines[bodyLines.length - 1] = merged;
            richMap.set(merged, oldHtml + sep + addHtml);
            for (let x = 1; x < cr.lines.length; x++) {
              bodyLines.push(cr.lines[x]);
              if (cr.richMap.has(cr.lines[x])) richMap.set(cr.lines[x], cr.richMap.get(cr.lines[x]));
            }
          }
          consumed.push(cand);
          j++;
          continue;
        }
        if (isContinuationNode(cand, meta)) {
          if (isStreamingTail && j >= lastMeaningfulIdx) { hitTypingCont = true; break; }
          const cr = cand.nodeType === 1 ? elToRichLines(cand) : textToRichLines(cand.textContent || '');
          bodyLines.push(...cr.lines);
          for (const [rk, rv] of cr.richMap.entries()) { if (!richMap.has(rk)) richMap.set(rk, rv); }
          while (pendingWs.length) consumed.push(pendingWs.shift());
          consumed.push(cand);
          j++;
          continue;
        }
        break;
      }

      if (hitTypingCont) continue;
      if (isStreamingTail && !isTailStableBreak(children, j, lastMeaningfulIdx, null)) continue;
      if (!bodyLines.length && meta.kind !== 'stage_out') continue;
      const built = safeBuildCard(hm[1], bodyLines, richMap, isStreaming);
      if (!built) continue;
      node.replaceWith(built);
      for (let k = 1; k < consumed.length; k++) consumed[k].remove();
      i = j - pendingWs.length - 1;
    }
  }

  let isGenerating = false;
  let genStartedAt = 0;
  let lastMutationAt = 0;
  let scanTimer = null;
  let mo = null;
  let observedChatEl = null;
  const stops = [];
  let seen = new WeakMap();

  function isReallyGenerating() {
    try {
      if (D.body && D.body.dataset && D.body.dataset.generating === 'true') return true;
    } catch {}
    try {
      const stCtx = HOST_W.SillyTavern?.getContext?.();
      if (stCtx && stCtx.isStreaming === true) return true;
      if (stCtx && stCtx.streamingProcessor && !stCtx.streamingProcessor.isFinished && !stCtx.streamingProcessor.isStopped) return true;
    } catch {}
    try {
      if (HOST_W.is_send_press === true) return true;
    } catch {}
    try {
      const stopBtn = D.getElementById('mes_stop');
      if (stopBtn) {
        const cs = HOST_W.getComputedStyle ? HOST_W.getComputedStyle(stopBtn) : null;
        const visible = (!cs || (cs.display !== 'none' && cs.visibility !== 'hidden'))
          && (stopBtn.offsetParent !== null || (typeof stopBtn.getClientRects === 'function' && stopBtn.getClientRects().length > 0));
        if (visible) return true;
      }
    } catch {}
    if (!isGenerating) return false;
    if (Date.now() - Math.max(genStartedAt, lastMutationAt) > 12000) {
      isGenerating = false;
      genStartedAt = 0;
      lastMutationAt = 0;
      return false;
    }
    return true;
  }


  // ═══ LÀM ĐẸP CẬP NHẬT BIẾN MVU (PHONG CÁCH ĐẤU LA) ═══
  const LHNV_ANALYSIS_KEYS = new Set([
    'Thời gian và thế giới',
    'Nhân vật chính và chỉ số',
    'Nghề nghiệp và huyết thống',
    'Kỹ năng và buff',
    'Trang bị, túi đồ và tiền tệ',
    'Nhiệm vụ và mạo hiểm đoàn',
    'Hồ sơ nhân vật',
    'Thế lực, danh hiệu và cột mốc',
    'Chiến đấu',
    'Rương báu',
    'Đời sống tình dục',
  ]);
  const LHNV_OP_LABEL = {
    replace: 'Đổi thành',
    insert: 'Thêm mới',
    add: 'Thêm mới',
    delta: 'Cộng/Trừ',
    remove: 'Xóa',
    move: 'Di chuyển',
    copy: 'Sao chép',
  };
  const LHNV_MVU_FULL_RE = /<update(?:variable)?>([\s\S]*?)<\/update(?:variable)?>/gi;
  const LHNV_KEEP_RE = /^(?:giữ\s*nguyên|không\s*đổi|không\s*có\s*thay\s*đổi|không\s*thay\s*đổi)\b/iu;

  function decodeJsonPointerParts(p) {
    return String(p || '').split('/').slice(1).map((x) => x.replace(/~1/g, '/').replace(/~0/g, '~'));
  }

  function decodeJsonPointer(p) {
    return decodeJsonPointerParts(p).join(' › ');
  }

  function extractMvuTag(body, tag) {
    const re = new RegExp('<' + tag + '\\b[^>]*>([\\s\\S]*?)(?:<\\/' + tag + '>|$)', 'i');
    const m = re.exec(body);
    return m ? m[1].trim() : '';
  }

  function extractBracketArray(text) {
    const start = text.indexOf('[');
    if (start < 0) return null;
    let depth = 0, inStr = false, esc = false;
    for (let i = start; i < text.length; i++) {
      const ch = text[i];
      if (inStr) {
        if (esc) esc = false;
        else if (ch === '\\') esc = true;
        else if (ch === '"') inStr = false;
        continue;
      }
      if (ch === '"') inStr = true;
      else if (ch === '[') depth += 1;
      else if (ch === ']') {
        depth -= 1;
        if (depth === 0) return { start, end: i + 1, json: text.slice(start, i + 1) };
      }
    }
    return { start, end: text.length, json: text.slice(start) };
  }

  function parseMvuUpdateBlock(rawBody) {
    const body = String(rawBody || '').trim();
    let analysisText = extractMvuTag(body, 'analysis');
    let patchText = extractMvuTag(body, 'JSONPatch');
    if (!analysisText && !patchText && body) {
      const arr = extractBracketArray(body);
      if (arr) {
        analysisText = body.slice(0, arr.start).replace(/<\/?(?:analysis|JSONPatch|jsonpatch)>/gi, '').trim();
        patchText = arr.json.trim();
      } else {
        analysisText = body.replace(/<\/?(?:analysis|JSONPatch|jsonpatch)>/gi, '').trim();
      }
    }
    const rows = analysisText
      ? analysisText.split(/\r?\n/u).map((l) => l.trim()).filter((l) => l && !/^\/\//.test(l) && !/^#/.test(l)).map((l) => {
          let sepIdx = l.indexOf('|');
          const fullIdx = l.indexOf('｜');
          if (fullIdx >= 0 && (sepIdx < 0 || fullIdx < sepIdx)) sepIdx = fullIdx;
          if (sepIdx > 0) {
            const k = l.slice(0, sepIdx).trim();
            const v = l.slice(sepIdx + 1).trim();
            return [k, v, LHNV_KEEP_RE.test(v)];
          }
          const cIdx = l.indexOf(':');
          if (cIdx > 0 && cIdx < 40) {
            const k = l.slice(0, cIdx).trim();
            const v = l.slice(cIdx + 1).trim();
            if (LHNV_ANALYSIS_KEYS.has(k) || /^\p{L}/u.test(k)) return [k, v, LHNV_KEEP_RE.test(v)];
          }
          return ['', l, LHNV_KEEP_RE.test(l)];
        })
      : [];

    let ops = null, error = '';
    if (patchText) {
      let cleanJson = patchText.replace(/^\s*`{3,}(?:json)?\s*/i, '').replace(/\s*`{3,}\s*$/i, '').trim();
      try {
        const parsed = JSON.parse(cleanJson);
        if (Array.isArray(parsed)) ops = parsed;
        else error = 'JSONPatch không phải là mảng';
      } catch (e1) {
        try {
          const relaxed = cleanJson.replace(/,\s*([}\]])/g, '$1');
          const parsed2 = JSON.parse(relaxed);
          if (Array.isArray(parsed2)) ops = parsed2;
          else error = 'JSONPatch không phải là mảng';
        } catch (e2) {
          error = 'JSONPatch lỗi cú pháp: ' + (e1 && e1.message ? e1.message : String(e1));
        }
      }
    } else {
      error = 'Không có JSONPatch';
    }
    return { rows, ops, error, rawBody: body };
  }

  function mvuFullVal(v) {
    try { return typeof v === 'string' ? v : JSON.stringify(v); } catch { return String(v); }
  }

  function mvuShortVal(v, maxLen = 240) {
    const s = mvuFullVal(v);
    return s && s.length > maxLen ? s.slice(0, maxLen) + '…' : s;
  }

  function makeMvuEl(tag, attrs, kids) {
    const n = D.createElement(tag);
    if (attrs) {
      for (const k of Object.keys(attrs)) {
        const v = attrs[k];
        if (v == null || v === false) continue;
        if (k === 'text') n.textContent = String(v);
        else n.setAttribute(k, v === true ? '' : String(v));
      }
    }
    if (Array.isArray(kids)) {
      for (const c of kids) {
        if (c == null || c === false) continue;
        n.appendChild(typeof c === 'string' ? D.createTextNode(c) : c);
      }
    }
    return n;
  }

  function appendPathEl(parent, pointer) {
    const parts = decodeJsonPointerParts(pointer);
    parts.forEach((seg, idx) => {
      if (idx > 0) parent.appendChild(makeMvuEl('span', { class: 'lhnv-upd-sep', text: '›' }));
      parent.appendChild(D.createTextNode(seg));
    });
  }

  function buildMvuCard(rawBody, wasOpen = false) {
    const r = parseMvuUpdateBlock(rawBody);
    const changes = r.ops ? r.ops.length : 0;
    const kept = r.rows.filter((row) => row[2]).length;
    const changedCats = r.rows.length - kept;

    const sumKids = [
      makeMvuEl('b', { text: 'Cập nhật biến' }),
      makeMvuEl('span', { class: 'lhnv-upd-n', text: r.error ? r.error : (changes ? 'Sửa đổi ' + changes + ' chỗ' : 'Không có sửa đổi') }),
    ];
    if (r.rows.length) {
      sumKids.push(makeMvuEl('span', { class: 'lhnv-upd-n', text: changedCats + ' mục có thay đổi' }));
    }
    const summary = makeMvuEl('summary', null, sumKids);

    const bodyKids = [];
    if (r.rows.length) {
      const rowEls = r.rows.map(([k, v, isKeep]) => makeMvuEl('div', {
        class: 'lhnv-upd-r',
        'data-keep': isKeep ? 'true' : null,
        'data-unknown': k && !LHNV_ANALYSIS_KEYS.has(k) ? 'true' : null,
      }, [
        makeMvuEl('span', { class: 'lhnv-upd-k', text: k || '—' }),
        makeMvuEl('span', { text: v }),
      ]));
      bodyKids.push(makeMvuEl('div', { class: 'lhnv-upd-rows' }, rowEls));
    }
    if (r.ops && r.ops.length) {
      const opEls = r.ops.map((o) => {
        const opRaw = String((o && o.op) || '').toLowerCase();
        const opCls = LHNV_OP_LABEL[opRaw] ? 'lhnv-op lhnv-op-' + opRaw : 'lhnv-op';
        const opTxt = LHNV_OP_LABEL[opRaw] || String((o && o.op) || '?');
        const liKids = [makeMvuEl('code', { class: opCls, text: opTxt }), ' '];
        const pathEl = makeMvuEl('span', { class: 'lhnv-upd-p' });
        if (opRaw === 'move' && o && o.from) {
          appendPathEl(pathEl, o.from);
          liKids.push(pathEl);
          const dstEl = makeMvuEl('span', { class: 'lhnv-upd-p' });
          dstEl.appendChild(D.createTextNode(' → '));
          appendPathEl(dstEl, o.path || o.to || '');
          liKids.push(dstEl);
        } else {
          appendPathEl(pathEl, o && (o.path || o.from || ''));
          liKids.push(pathEl);
        }
        if (opRaw !== 'remove' && opRaw !== 'move' && o && Object.prototype.hasOwnProperty.call(o, 'value')) {
          const valShown = (opRaw === 'delta' && typeof o.value === 'number' && o.value > 0)
            ? ('+' + o.value)
            : mvuShortVal(o.value);
          liKids.push(makeMvuEl('span', {
            class: 'lhnv-upd-v',
            title: mvuFullVal(o.value),
            text: ' = ' + valShown,
          }));
        }
        return makeMvuEl('li', null, liKids);
      });
      bodyKids.push(makeMvuEl('ol', { class: 'lhnv-upd-ops' }, opEls));
    }
    if (r.error || (!r.rows.length && !(r.ops && r.ops.length))) {
      bodyKids.push(makeMvuEl('pre', { class: 'lhnv-upd-raw', text: r.rawBody }));
    }

    return makeMvuEl('details', {
      class: 'lhnv-upd',
      'data-lhnv-upd': 'done',
      'data-error': r.error ? 'true' : null,
      open: wasOpen ? true : null,
    }, [summary, makeMvuEl('div', { class: 'lhnv-upd-b' }, bodyKids)]);
  }

  function buildMvuPendingEl() {
    return makeMvuEl('div', { class: 'lhnv-upd lhnv-upd-pending', 'data-lhnv-upd': 'pending-done', role: 'status' }, [
      makeMvuEl('span', { class: 'lhnv-upd-dot', 'aria-hidden': 'true' }),
      makeMvuEl('b', { text: 'Đang cập nhật biến…' }),
      makeMvuEl('small', { text: 'Sau khi tạo xong mà vẫn dừng ở đây nghĩa là khối cập nhật viết chưa hoàn chỉnh (thiếu thẻ đóng), lượt này biến sẽ không cập nhật.' }),
    ]);
  }

  function getRawMvuBlocksForMes(mes) {
    try {
      const idRaw = mes?.getAttribute?.('mesid');
      if (idRaw == null || idRaw === '') return [];
      const mesId = Number(idRaw);
      if (!Number.isInteger(mesId) || mesId < 0) return [];
      const stCtx = HOST_W.SillyTavern?.getContext?.();
      const msg = stCtx?.chat?.[mesId];
      const candidates = [msg?.mes, msg?.extra?.display_text].filter((s) => typeof s === 'string' && s);
      for (const raw of candidates) {
        const out = [];
        let m;
        LHNV_MVU_FULL_RE.lastIndex = 0;
        while ((m = LHNV_MVU_FULL_RE.exec(raw)) !== null) out.push(m[1]);
        if (out.length) return out;
      }
      return [];
    } catch {
      return [];
    }
  }

  function findLegacyMvuWrapper(detailsEl) {
    const p = detailsEl?.parentElement;
    if (p && p.tagName === 'DIV' && p.children?.length === 1 && /width\s*:\s*80%/i.test(p.getAttribute?.('style') || '')) {
      return p;
    }
    return detailsEl;
  }

  function removeAdjacentLegacyStyle(target, markers) {
    try {
      const next = target?.nextElementSibling;
      if (!next || next.tagName !== 'STYLE') return;
      const txt = next.textContent || '';
      const list = Array.isArray(markers) ? markers : [markers];
      if (list.some((mk) => txt.includes(mk))) next.remove();
    } catch {}
  }

  function dedupeEls(list) {
    const seen = new Set();
    const out = [];
    for (const el of list) {
      if (el && !seen.has(el)) { seen.add(el); out.push(el); }
    }
    return out;
  }

  const MVU_RAW_SEL = 'details.lhnv-upd:not([data-lhnv-upd="done"]), details.custom-lhnv-upd:not([data-lhnv-upd="done"]), details[data-lhnv-upd="raw"]';
  const MVU_LEG_FULL_SEL = 'details.thinking-description, details.custom-thinking-description';
  const MVU_LEG_PEND_SEL = 'details.loading-details, details.custom-loading-details';
  const MVU_NEW_PEND_SEL = 'div.custom-lhnv-upd-pending:not([data-lhnv-upd="pending-done"]), div.lhnv-upd-pending:not([data-lhnv-upd="pending-done"]), [data-lhnv-upd="pending"]:not([data-lhnv-upd="pending-done"])';
  const MVU_PENDING_ANY_SEL = MVU_RAW_SEL + ', ' + MVU_LEG_FULL_SEL + ', ' + MVU_LEG_PEND_SEL + ', ' + MVU_NEW_PEND_SEL;

  function upgradeMvuBlocks(mes, mesText) {
    if (!mesText || typeof mesText.querySelectorAll !== 'function') return 0;
    const rawBlocks = getRawMvuBlocksForMes(mes);
    let upgraded = 0;

    // 1. New & SillyTavern custom-* prefixed full blocks (with or without data-lhnv-upd)
    const newNodes = dedupeEls(Array.from(mesText.querySelectorAll(MVU_RAW_SEL)));
    newNodes.forEach((el, i) => {
      const rawEl = el.querySelector?.('.lhnv-upd-raw, .custom-lhnv-upd-raw, pre');
      const bodyEl = rawEl || el.querySelector?.('.lhnv-upd-b, .custom-lhnv-upd-b, div');
      const fallback = bodyEl ? (bodyEl.textContent || '') : (el.textContent || '');
      const rawBody = (i < rawBlocks.length && rawBlocks[i]) ? rawBlocks[i] : fallback;
      const card = buildMvuCard(rawBody, el.hasAttribute?.('open'));
      el.replaceWith(card);
      upgraded += 1;
    });

    // 2. Legacy full blocks: details.thinking-description / details.custom-thinking-description
    const legacyFull = dedupeEls(Array.from(mesText.querySelectorAll(MVU_LEG_FULL_SEL))).filter((el) => {
      const sum = el.querySelector?.('summary');
      return /Cập\s*Nhật\s*Biến/i.test(sum?.textContent || '');
    });
    legacyFull.forEach((el, i) => {
      const target = findLegacyMvuWrapper(el);
      removeAdjacentLegacyStyle(target, ['.thinking-description', '.custom-thinking-description']);
      const bodyDiv = el.querySelector?.('div');
      const fallback = bodyDiv ? (bodyDiv.textContent || '') : '';
      const useIdx = newNodes.length + i;
      const rawBody = (useIdx < rawBlocks.length && rawBlocks[useIdx]) ? rawBlocks[useIdx] : fallback;
      const card = buildMvuCard(rawBody, el.hasAttribute?.('open'));
      target.replaceWith(card);
      upgraded += 1;
    });

    // 3. Pending blocks: legacy loading-details / custom-loading-details & new custom-lhnv-upd-pending
    const legacyPend = dedupeEls(Array.from(mesText.querySelectorAll(MVU_LEG_PEND_SEL))).filter((el) => {
      const sum = el.querySelector?.('summary');
      return /Đang\s*Cập\s*Nhật\s*Biến/i.test(sum?.textContent || '');
    });
    const newPend = dedupeEls(Array.from(mesText.querySelectorAll(MVU_NEW_PEND_SEL)));
    const allPend = dedupeEls(legacyPend.concat(newPend));
    allPend.forEach((el, i) => {
      const isLegacy = legacyPend.includes(el);
      const target = isLegacy ? findLegacyMvuWrapper(el) : el;
      if (isLegacy) removeAdjacentLegacyStyle(target, ['.loading-details', '.custom-loading-details']);
      const useIdx = newNodes.length + legacyFull.length + i;
      if (useIdx < rawBlocks.length && rawBlocks[useIdx]) {
        target.replaceWith(buildMvuCard(rawBlocks[useIdx], false));
      } else {
        target.replaceWith(buildMvuPendingEl());
      }
      upgraded += 1;
    });

    return upgraded;
  }

  function processMessageEl(mes, force = false) {
    if (!mes) return;
    const mesText = mes.querySelector?.('.mes_text');
    if (!mesText) return;
    const hasPendingMvu = !!mesText.querySelector?.(MVU_PENDING_ANY_SEL);
    const sigNow = () => mesText.querySelectorAll('*').length + ':' + (mesText.textContent || '').length + ':' + mesText.querySelectorAll('.lhnv-card,.lhnv-time-bar,.lhnv-upd[data-lhnv-upd="done"],.lhnv-upd[data-lhnv-upd="pending-done"]').length;
    const sig = sigNow();
    if (!force && !hasPendingMvu && seen.get(mesText) === sig) return;
    ensureStyle();
    upgradeMvuBlocks(mes, mesText);
    upgradeLegacyDivs(mesText);
    upgradePlainBlocks(mesText);
    if (mo) { try { mo.takeRecords(); } catch {} }
    seen.set(mesText, sigNow());
  }

    function findStreamingTargetMessage(chatEl) {
    if (!chatEl) return null;
    const ch = chatEl.children;
    if (ch && ch.length) {
      for (let i = ch.length - 1; i >= 0; i--) {
        const el = ch[i];
        if (el && el.classList?.contains('mes')) {
          return el.getAttribute('is_user') === 'true' ? null : el;
        }
      }
    }
    return chatEl.querySelector?.('.mes.last_mes:not([is_user="true"])') || null;
  }

  let streamScanTimer = null;
  let streamScanRaf = 0;

  function clearStreamScanTimer() {
    if (streamScanTimer) { clearTimeout(streamScanTimer); streamScanTimer = null; }
    if (streamScanRaf && typeof HOST_W.cancelAnimationFrame === 'function') {
      try { HOST_W.cancelAnimationFrame(streamScanRaf); } catch {}
    }
    streamScanRaf = 0;
  }

  function scanStreamingActiveMessage() {
    if (!ENABLE_LIVE_STREAM_BEAUTIFY || inStreamScan) return false;
    const chatEl = D.getElementById('chat');
    const lastMes = findStreamingTargetMessage(chatEl);
    if (!lastMes) return false;
    const mesText = lastMes.querySelector?.('.mes_text');
    if (!mesText) return false;
    // Standard SillyTavern overwrites the entire mesText.innerHTML on every streamed chunk,
    // so replacing <p> nodes mid-stream causes rapid strobe flickering between plain text and cards.
    // Only perform live mid-stream beautification when incremental .st-v8-stream-block containers are present.
    if (!mesText.querySelector?.('.st-v8-stream-block')) return false;
    const fullTxt = mesText.textContent || '';
    if (fullTxt.indexOf('【') === -1) return false;
    const sigBefore = mesText.querySelectorAll('*').length + ':' + fullTxt.length + ':' + mesText.querySelectorAll('.lhnv-card,.lhnv-time-bar').length;
    if (streamMesSeen.get(mesText) === sigBefore) return false;
    inStreamScan = true;
    try {
      ensureStyle();
      upgradePlainBlocks(mesText, { streaming: true, isTailBranch: true });
      if (mo) { try { mo.takeRecords(); } catch {} }
      const sigAfter = mesText.querySelectorAll('*').length + ':' + (mesText.textContent || '').length + ':' + mesText.querySelectorAll('.lhnv-card,.lhnv-time-bar').length;
      streamMesSeen.set(mesText, sigAfter);
      return sigAfter !== sigBefore;
    } catch (err) {
      try { console.error('[LHNV Beautifier] scanStreamingActiveMessage failed:', err); } catch {}
      return false;
    } finally {
      inStreamScan = false;
    }
  }

  function scheduleStreamScan() {
    if (streamScanTimer || streamScanRaf) return;
    streamScanTimer = setTimeout(() => {
      streamScanTimer = null;
      const run = () => {
        streamScanRaf = 0;
        if (ENABLE_LIVE_STREAM_BEAUTIFY && isReallyGenerating()) scanStreamingActiveMessage();
      };
      if (typeof HOST_W.requestAnimationFrame === 'function') {
        streamScanRaf = HOST_W.requestAnimationFrame(run);
      } else {
        run();
      }
    }, 45);
  }

  function ensureObserver() {
    const chatEl = D.getElementById('chat');
    if (!chatEl) return;
    if (mo && observedChatEl === chatEl) return;
    if (mo) { try { mo.disconnect(); } catch {} mo = null; }
    const MO = HOST_W.MutationObserver || (typeof MutationObserver !== 'undefined' ? MutationObserver : null);
    if (MO) {
      mo = new MO((records) => {
        if (isGenerating) lastMutationAt = Date.now();
        if (!isReallyGenerating()) {
          scheduleScan(60);
        } else if (ENABLE_LIVE_STREAM_BEAUTIFY) {
          const targetMes = findStreamingTargetMessage(chatEl);
          const targetMesText = targetMes?.querySelector?.('.mes_text') || null;
          if (!targetMesText || !targetMesText.querySelector?.('.st-v8-stream-block')) return;
          let relevant = !Array.isArray(records) || records.length === 0;
          if (!relevant && targetMesText) {
            for (const rec of records) {
              const t = rec?.target;
              if (!t) continue;
              if (t === chatEl || t === targetMes || t === targetMesText || targetMesText.contains?.(t) || (t.contains && t.contains(targetMesText))) {
                relevant = true;
                break;
              }
            }
          }
          if (relevant) scheduleStreamScan();
        }
      });
      mo.observe(chatEl, { childList: true, subtree: true, characterData: true });
      observedChatEl = chatEl;
    }
  }

  function scanAll() {
    if (isReallyGenerating()) { scheduleScan(500); return; }
    ensureObserver();
    const chatEl = D.getElementById('chat');
    if (!chatEl) return;
    const list = chatEl.querySelectorAll('.mes:not([is_user="true"])');
    for (const mes of list) {
      try { processMessageEl(mes); } catch (err) { try { console.error('[LHNV Beautifier] processMessageEl failed:', err); } catch {} }
    }
  }

  function forceRescan() {
    clearStreamScanTimer();
    isGenerating = false;
    genStartedAt = 0;
    lastMutationAt = 0;
    seen = new WeakMap();
    streamCardCache.clear();
    ensureStyle();
    ensureObserver();
    const chatEl = D.getElementById('chat');
    if (!chatEl) return 0;
    const list = chatEl.querySelectorAll('.mes:not([is_user="true"])');
    for (const mes of list) {
      try { processMessageEl(mes, true); } catch (err) { try { console.error('[LHNV Beautifier] forceRescan message failed:', err); } catch {} }
    }
    return list.length;
  }

  function scheduleScan(delay = 40) {
    if (scanTimer) clearTimeout(scanTimer);
    scanTimer = setTimeout(() => {
      scanTimer = null;
      scanAll();
    }, delay);
  }

  function bindEvents() {
    const E = (typeof tavern_events !== 'undefined' && tavern_events) || HOST_W.tavern_events || HOST_W.TavernHelper?.tavern_events || {};
    const evOn = typeof eventOn === 'function' ? eventOn : (HOST_W.eventOn || HOST_W.TavernHelper?.eventOn);
    const on = (ev, fn) => {
      if (!ev || typeof evOn !== 'function') return;
      try {
        const ret = evOn(ev, fn);
        if (ret && typeof ret.stop === 'function') stops.push(() => ret.stop());
      } catch {}
    };

    on(E.GENERATION_STARTED || 'generation_started', (type, _opts, dryRun) => {
      if (dryRun || type === 'quiet') return;
      isGenerating = true;
      genStartedAt = Date.now();
      lastMutationAt = genStartedAt;
    });
    on(E.GENERATION_ENDED || 'generation_ended', () => { clearStreamScanTimer(); isGenerating = false; genStartedAt = 0; lastMutationAt = 0; streamCardCache.clear(); scheduleScan(30); });
    on(E.GENERATION_STOPPED || 'generation_stopped', () => { clearStreamScanTimer(); isGenerating = false; genStartedAt = 0; lastMutationAt = 0; streamCardCache.clear(); scheduleScan(30); });
    on(E.MESSAGE_RECEIVED || 'message_received', () => { clearStreamScanTimer(); isGenerating = false; genStartedAt = 0; lastMutationAt = 0; streamCardCache.clear(); scheduleScan(40); });
    on(E.CHARACTER_MESSAGE_RENDERED || 'character_message_rendered', () => { clearStreamScanTimer(); isGenerating = false; genStartedAt = 0; lastMutationAt = 0; scheduleScan(20); });
    on(E.MESSAGE_UPDATED || 'message_updated', () => scheduleScan(20));
    on(E.MESSAGE_EDITED || 'message_edited', () => scheduleScan(20));
    on(E.MESSAGE_SWIPED || 'message_swiped', () => { clearStreamScanTimer(); streamCardCache.clear(); scheduleScan(40); });
    on(E.MORE_MESSAGES_LOADED || 'more_messages_loaded', () => scheduleScan(40));
    on(E.CHAT_CHANGED || 'chat_changed', () => { clearStreamScanTimer(); isGenerating = false; genStartedAt = 0; streamCardCache.clear(); syncChatParkTheme(); scheduleScan(80); });
    try {
      const mvuObj = typeof Mvu !== 'undefined' ? Mvu : HOST_W.Mvu;
      if (mvuObj?.events?.VARIABLE_UPDATE_ENDED) {
        on(mvuObj.events.VARIABLE_UPDATE_ENDED, () => scheduleScan(80));
      }
    } catch {}

    const onBichClick = (e) => {
      const btn = e?.target && typeof e.target.closest === 'function' ? e.target.closest('.lhnv-bich-opt') : null;
      if (!btn) return;
      e.preventDefault?.();
      e.stopPropagation?.();
      const num = btn.getAttribute('data-bich-num')
        || btn.querySelector?.('.lhnv-bich-opt-num')?.textContent?.trim()
        || '';
      const titleEl = btn.querySelector?.('.lhnv-bich-opt-title');
      const titleSpans = titleEl ? titleEl.querySelectorAll?.('span') : null;
      const name = btn.getAttribute('data-bich-name')
        || (titleSpans && titleSpans.length > 1 ? titleSpans[titleSpans.length - 1].textContent?.trim() : '')
        || '';
      if (!num && !name) return;
      const grid = btn.closest?.('.lhnv-bich-grid');
      if (grid && typeof grid.querySelectorAll === 'function') {
        grid.querySelectorAll('.lhnv-bich-opt.is-picked').forEach((el) => el.classList?.remove('is-picked'));
      }
      const toastTitle = btn.getAttribute('data-bich-toast') || '';
      btn.classList?.add('is-picked');
      chooseBichOption(num, name, toastTitle);
    };
    D.addEventListener('click', onBichClick, true);
    stops.push(() => { try { D.removeEventListener('click', onBichClick, true); } catch {} });

    ensureObserver();
  }

  const stopFn = function () {
    clearStreamScanTimer();
    if (scanTimer) { clearTimeout(scanTimer); scanTimer = null; }
    if (mo) { try { mo.disconnect(); } catch {} mo = null; }
    observedChatEl = null;
    streamCardCache.clear();
    try { delete HOST_W.__lhnvBeautifierRescan; } catch {}
    try { delete SELF_W.__lhnvBeautifierRescan; } catch {}
    while (stops.length) {
      try { stops.pop()(); } catch {}
    }
  };
  const testApi = { processMessageEl, scanAll, forceRescan, scanStreamingActiveMessage, findStreamingTargetMessage, isTailStableBreak, buildCardElement, elToLines, elToRichLines, formatInlineHtml, sanitizeRichHtml, extractRichValHtml, isReallyGenerating, isContinuationNode, isSkippableSpacer, parseMvuUpdateBlock, buildMvuCard, upgradeMvuBlocks, CSS_TEXT };

  HOST_W.__lhnvBeautifierStop = stopFn;
  SELF_W.__lhnvBeautifierStop = stopFn;
  HOST_W.__lhnvBeautifierRescan = forceRescan;
  SELF_W.__lhnvBeautifierRescan = forceRescan;
  HOST_W.__lhnvBeautifierTest = testApi;
  SELF_W.__lhnvBeautifierTest = testApi;


  // ---------- đồng bộ giao diện 6 Lạc Viên cho khối thông báo trong chat ----------
  function normalizeParkKey(raw) {
    const s = String(raw || '').trim().toLowerCase();
    if (!s || s === 'default' || s === 'custom' || s.indexOf('tùy chỉnh') !== -1 || s.indexOf('vui lòng') !== -1 || s.indexOf('đang chờ') !== -1) return 'default';
    if (s === 'luanhoi' || s.indexOf('luân hồi') !== -1 || s.indexOf('luan hoi') !== -1) return 'luanhoi';
    if (s === 'thanhvuc' || s.indexOf('thánh vực') !== -1 || s.indexOf('thanh vuc') !== -1) return 'thanhvuc';
    if (s === 'thuvong' || s.indexOf('thủ vọng') !== -1 || s.indexOf('thu vong') !== -1) return 'thuvong';
    if (s === 'thanhquang' || s.indexOf('thánh quang') !== -1 || s.indexOf('thanh quang') !== -1) return 'thanhquang';
    if (s === 'tuvong' || s.indexOf('tử vong') !== -1 || s.indexOf('tu vong') !== -1) return 'tuvong';
    if (s === 'thienkhai' || s.indexOf('thiên khải') !== -1 || s.indexOf('thien khai') !== -1) return 'thienkhai';
    return 'default';
  }
  function resolveFallbackParkKey() {
    try {
      const mode = (HOST_W.localStorage || SELF_W.localStorage)?.getItem('lhlv-lacan-mode:v2');
      if (mode === 'default') return 'default';
    } catch {}
    try {
      if (HOST_W.__LHLV_EFFECTIVE_THEME) return normalizeParkKey(HOST_W.__LHLV_EFFECTIVE_THEME);
    } catch {}
    try {
      const ctx = HOST_W.SillyTavern?.getContext?.();
      const chat = Array.isArray(ctx?.chat) ? ctx.chat : [];
      for (let i = 0; i < Math.min(chat.length, 6); i++) {
        const raw = String(chat[i]?.mes || chat[i]?.message || '');
        const mm = raw.match(/>\s*Lạc Viên Trực Thuộc\s*[:：]\s*([^\n<]+)/);
        if (mm && mm[1] && !/Vui lòng|Đang chờ/i.test(mm[1])) return normalizeParkKey(mm[1]);
      }
      const last = chat[chat.length - 1];
      const sw = Number.isInteger(last?.swipe_id) ? last.swipe_id : 0;
      const mv = Array.isArray(last?.variables) ? (last.variables[sw] || last.variables[0]) : null;
      const p = mv?.stat_data?.['Nhân vật chính']?.['Thông tin cơ bản']?.['Lạc Viên trực thuộc'];
      if (p) return normalizeParkKey(p);
    } catch {}
    return 'default';
  }
  function syncChatParkTheme(explicitKey) {
    try {
      const key = explicitKey ? normalizeParkKey(explicitKey) : resolveFallbackParkKey();
      D.documentElement.setAttribute('data-lhnv-chat-park', key);
      const artMap = HOST_W.__LHLV_PARK_ART || HOST_W.__LHNV_PARK_ART || null;
      const artUrl = (key !== 'default' && artMap && artMap[key]) ? artMap[key] : '';
      D.documentElement.style.setProperty('--lhnv-chat-emblem', artUrl ? ('url("' + artUrl + '")') : 'none');
    } catch {}
  }
  const onThemeSyncEv = (e) => { syncChatParkTheme(e?.detail?.themeKey || ''); };
  try {
    HOST_W.addEventListener('lhlv-theme-changed', onThemeSyncEv);
    HOST_W.addEventListener('lhnv-park-changed', onThemeSyncEv);
    stops.push(() => {
      try { HOST_W.removeEventListener('lhlv-theme-changed', onThemeSyncEv); } catch {}
      try { HOST_W.removeEventListener('lhnv-park-changed', onThemeSyncEv); } catch {}
    });
  } catch {}

  ensureStyle();
  syncChatParkTheme();
  bindEvents();
  scheduleScan(50);
})();


// LHNV-REMOTE-END
