/* =========================================================
   ねこ2048 — 12種の手描き風ねこイラスト（インラインSVG）
   viewBox は全種 0 0 100 100
   ========================================================= */
(function (root) {
  'use strict';

  var INK = '#4b3729';
  var ST = 'stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
  var THIN = 'fill="none" stroke="' + INK + '" stroke-width="1.9" stroke-linecap="round"';

  var seq = 0;
  function uid() { return 'nc' + (++seq); }

  // 余白を詰めた窓で描く（タイルの中で大きく見せる）
  function wrap(inner) {
    return '<svg viewBox="8 4 84 84" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' + inner + '</svg>';
  }

  /* ---------- 共通パーツ ---------- */

  function whiskers(color, y1, y2) {
    y1 = y1 || 60; y2 = y2 || 66;
    return '<g fill="none" stroke="' + (color || '#8a7361') + '" stroke-width="1.7" stroke-linecap="round" opacity="0.92">' +
      '<path d="M25 ' + y1 + ' L10 ' + (y1 - 4) + '"/>' +
      '<path d="M25 ' + y2 + ' L10.5 ' + y2 + '"/>' +
      '<path d="M75 ' + y1 + ' L90 ' + (y1 - 4) + '"/>' +
      '<path d="M75 ' + y2 + ' L89.5 ' + y2 + '"/>' +
      '</g>';
  }

  function noseMouth(opts) {
    opts = opts || {};
    var y = opts.y || 63;
    var nose = opts.nose || '#cf7b7b';
    var line = opts.line || INK;
    var w = opts.w || 3.6;
    return '<path d="M' + (50 - w) + ' ' + y + ' h' + (w * 2) + ' l-' + w + ' 3.4 z" fill="' + nose + '" stroke="' + nose + '" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<path d="M50 ' + (y + 3.4) + ' q-3.4 5 -7 1.6" fill="none" stroke="' + line + '" stroke-width="1.9" stroke-linecap="round"/>' +
      '<path d="M50 ' + (y + 3.4) + ' q3.4 5 7 1.6" fill="none" stroke="' + line + '" stroke-width="1.9" stroke-linecap="round"/>';
  }

  function eyesSimple(o) {
    o = o || {};
    var cx = o.cx || 9.5, cy = o.cy || 56, rx = o.rx || 3.3, ry = o.ry || 4.1;
    var c = o.color || INK;
    var shine = o.shine !== false ? '#ffffff' : 'rgba(255,255,255,.85)';
    return '<ellipse cx="' + (50 - cx) + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + c + '"/>' +
      '<ellipse cx="' + (50 + cx) + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + c + '"/>' +
      (shine ? '<circle cx="' + (50 - cx + 1.3) + '" cy="' + (cy - 1.6) + '" r="1.2" fill="' + shine + '"/>' +
               '<circle cx="' + (50 + cx + 1.3) + '" cy="' + (cy - 1.6) + '" r="1.2" fill="' + shine + '"/>' : '');
  }

  function catEars(fill, inner, shape) {
    var s = shape || 'normal';
    if (s === 'small') {
      return '<path d="M34 43 Q31 22 42 26 Q50 30 49 38 Z" fill="' + fill + '" ' + ST + '/>' +
        '<path d="M66 43 Q69 22 58 26 Q50 30 51 38 Z" fill="' + fill + '" ' + ST + '/>' +
        '<path d="M37.5 38 Q36.2 28.5 42 31 Q45.4 33.2 45.4 38 Z" fill="' + inner + '"/>' +
        '<path d="M62.5 38 Q63.8 28.5 58 31 Q54.6 33.2 54.6 38 Z" fill="' + inner + '"/>';
    }
    if (s === 'tall') {
      return '<path d="M30 40 L17 6 L49 24 Z" fill="' + fill + '" ' + ST + '/>' +
        '<path d="M70 40 L83 6 L51 24 Z" fill="' + fill + '" ' + ST + '/>' +
        '<path d="M27 34 L19 14 L38 25 Z" fill="' + inner + '"/>' +
        '<path d="M73 34 L81 14 L62 25 Z" fill="' + inner + '"/>';
    }
    if (s === 'round') {
      return '<path d="M28 40 Q24 16 38 22 Q47 27 46 36 Z" fill="' + fill + '" ' + ST + '/>' +
        '<path d="M72 40 Q76 16 62 22 Q53 27 54 36 Z" fill="' + fill + '" ' + ST + '/>' +
        '<path d="M33 35 Q31.5 24 38 27.5 Q43 30.5 42.5 35 Z" fill="' + inner + '"/>' +
        '<path d="M67 35 Q68.5 24 62 27.5 Q57 30.5 57.5 35 Z" fill="' + inner + '"/>';
    }
    return '<path d="M27 39 L22 12 L47 27 Z" fill="' + fill + '" ' + ST + '/>' +
      '<path d="M73 39 L78 12 L53 27 Z" fill="' + fill + '" ' + ST + '/>' +
      '<path d="M31.5 34.5 L28 19.5 L41.5 28.5 Z" fill="' + inner + '"/>' +
      '<path d="M68.5 34.5 L72 19.5 L58.5 28.5 Z" fill="' + inner + '"/>';
  }

  function head(fill, cy, rx, ry) {
    cy = cy || 57.5; rx = rx || 26; ry = ry || 23.5;
    return '<ellipse cx="50" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" ' + ST + '/>';
  }
  function headOutline(cy, rx, ry) {
    cy = cy || 57.5; rx = rx || 26; ry = ry || 23.5;
    return '<ellipse cx="50" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="none" ' + ST + '/>';
  }

  /* ---------- 各ねこ ---------- */

  // 2: こねこ
  function kitten() {
    var id = uid();
    return wrap(
      '<defs><clipPath id="' + id + '"><ellipse cx="50" cy="58" rx="26" ry="23.5"/></clipPath></defs>' +
      catEars('#f8e8ce', '#f0bdbe', 'small') +
      head('#fdf4e3', 58, 26, 23.5) +
      '<g clip-path="url(#' + id + ')"><ellipse cx="50" cy="83" rx="30" ry="11" fill="#f9ecd4"/></g>' +
      headOutline(58, 26, 23.5) +
      '<path d="M46 36 q3.4 -5.4 7 0.4" fill="none" stroke="#e0c7a3" stroke-width="2.4" stroke-linecap="round"/>' +
      '<ellipse cx="40.5" cy="57" rx="4.4" ry="5.1" fill="#453429"/>' +
      '<ellipse cx="59.5" cy="57" rx="4.4" ry="5.1" fill="#453429"/>' +
      '<circle cx="42.2" cy="55" r="1.7" fill="#fff"/>' +
      '<circle cx="61.2" cy="55" r="1.7" fill="#fff"/>' +
      '<circle cx="39" cy="59.4" r="0.8" fill="#fff" opacity=".8"/>' +
      '<circle cx="58" cy="59.4" r="0.8" fill="#fff" opacity=".8"/>' +
      '<ellipse cx="30.5" cy="65.5" rx="3.6" ry="2.3" fill="#f3b7b2" opacity=".62"/>' +
      '<ellipse cx="69.5" cy="65.5" rx="3.6" ry="2.3" fill="#f3b7b2" opacity=".62"/>' +
      noseMouth({ y: 63, nose: '#d98a8a' }) +
      whiskers('#a08a75')
    );
  }

  // 4: 茶トラ
  function tabby() {
    var id = uid();
    return wrap(
      '<defs><clipPath id="' + id + '"><ellipse cx="50" cy="57.5" rx="26" ry="23.5"/></clipPath></defs>' +
      catEars('#f0b878', '#e0a08f', 'normal') +
      head('#f9d39d') +
      '<g clip-path="url(#' + id + ')">' +
        '<g fill="none" stroke="#d98a45" stroke-width="3.2" stroke-linecap="round">' +
          '<path d="M42.5 37 q2.6 7 0.4 12"/>' +
          '<path d="M50 34.5 q0 8 0 12.5"/>' +
          '<path d="M57.5 37 q-2.6 7 -0.4 12"/>' +
          '<path d="M28 44 q-3 4 -3.6 8"/>' +
          '<path d="M72 44 q3 4 3.6 8"/>' +
          '<path d="M25 56 h8"/><path d="M25 63.5 h7"/>' +
          '<path d="M75 56 h-8"/><path d="M75 63.5 h-7"/>' +
        '</g>' +
        '<ellipse cx="50" cy="66" rx="10.5" ry="7.5" fill="#fff8ea"/>' +
      '</g>' +
      headOutline() +
      eyesSimple({ cy: 56, color: '#5d7f4d', rx: 3.2, ry: 4 }) +
      noseMouth({ y: 63.5, nose: '#c9716f' }) +
      whiskers('#a3846a')
    );
  }

  // 8: ハチワレ
  function hachiware() {
    var id = uid();
    return wrap(
      '<defs><clipPath id="' + id + '"><ellipse cx="50" cy="57.5" rx="26" ry="23.5"/></clipPath></defs>' +
      catEars('#4f4a58', '#d9a0a6', 'normal') +
      head('#fffdf6') +
      '<g clip-path="url(#' + id + ')">' +
        '<path d="M13 64 Q11 18 50 18 Q89 18 87 64 Q79 53 67 47 Q57.5 42.5 50 36 Q42.5 42.5 33 47 Q21 53 13 64 Z" fill="#4f4a58"/>' +
        '<path d="M50 36 Q42.5 42.5 33 47 Q26 50.5 20 57" fill="none" stroke="#fffdf6" stroke-width="1.4" opacity=".55"/>' +
      '</g>' +
      headOutline() +
      eyesSimple({ cy: 57, color: '#3f3a48' }) +
      noseMouth({ y: 64, nose: '#d4868a' }) +
      whiskers('#9a8b7c')
    );
  }

  // 16: 三毛猫
  function calico() {
    var id = uid();
    return wrap(
      '<defs><clipPath id="' + id + '"><ellipse cx="50" cy="57.5" rx="26" ry="23.5"/></clipPath></defs>' +
      '<path d="M27 39 L22 12 L47 27 Z" fill="#eeb072" ' + ST + '/>' +
      '<path d="M73 39 L78 12 L53 27 Z" fill="#5d535c" ' + ST + '/>' +
      '<path d="M31.5 34.5 L28 19.5 L41.5 28.5 Z" fill="#e7b7a8"/>' +
      '<path d="M68.5 34.5 L72 19.5 L58.5 28.5 Z" fill="#d3b6bd"/>' +
      head('#fffdf6') +
      '<g clip-path="url(#' + id + ')">' +
        '<path d="M14 52 Q20 26 42 34 Q47 48 36 60 Q22 62 14 52 Z" fill="#eeb072"/>' +
        '<path d="M86 54 Q76 28 58 38 Q56 54 66 64 Q80 62 86 54 Z" fill="#5d535c"/>' +
        '<path d="M47 33 Q53 30 55 36 Q50 40 45 37 Z" fill="#5d535c" opacity=".8"/>' +
      '</g>' +
      headOutline() +
      eyesSimple({ cy: 56.5, color: '#42372f' }) +
      noseMouth({ y: 63, nose: '#d98a8a' }) +
      whiskers('#9a8b7c')
    );
  }

  // 32: 黒猫
  function blackCat() {
    var id = uid();
    return wrap(
      '<defs><clipPath id="' + id + '"><ellipse cx="50" cy="57.5" rx="26" ry="23.5"/></clipPath></defs>' +
      catEars('#4a4353', '#7b6a80', 'normal') +
      head('#4a4353') +
      '<g clip-path="url(#' + id + ')">' +
        '<ellipse cx="50" cy="84" rx="30" ry="10" fill="#3d3747"/>' +
      '</g>' +
      headOutline() +
      '<ellipse cx="40.5" cy="56" rx="4" ry="4.6" fill="#dbe07f"/>' +
      '<ellipse cx="59.5" cy="56" rx="4" ry="4.6" fill="#dbe07f"/>' +
      '<ellipse cx="40.5" cy="56" rx="1.2" ry="3.4" fill="#2c2633"/>' +
      '<ellipse cx="59.5" cy="56" rx="1.2" ry="3.4" fill="#2c2633"/>' +
      '<circle cx="42" cy="54.2" r="1.1" fill="#fff" opacity=".9"/>' +
      '<circle cx="61" cy="54.2" r="1.1" fill="#fff" opacity=".9"/>' +
      noseMouth({ y: 63.5, nose: '#c98a93', line: '#f2e6d8' }) +
      whiskers('#f4ecdc')
    );
  }

  // 64: ペルシャ
  function persian() {
    var id = uid();
    return wrap(
      '<defs><clipPath id="' + id + '"><ellipse cx="50" cy="58" rx="20" ry="18"/></clipPath></defs>' +
      '<ellipse cx="30" cy="36" rx="7.5" ry="8.5" fill="#f0dfe6" ' + ST + '/>' +
      '<ellipse cx="70" cy="36" rx="7.5" ry="8.5" fill="#f0dfe6" ' + ST + '/>' +
      '<ellipse cx="30" cy="37" rx="3.6" ry="4" fill="#dcb9c4"/>' +
      '<ellipse cx="70" cy="37" rx="3.6" ry="4" fill="#dcb9c4"/>' +
      '<path d="M50 22 C64 22 76 30 79 44 C88 47 90 58 82 64 C82 76 68 84 50 84 C32 84 18 76 18 64 C10 58 12 47 21 44 C24 30 36 22 50 22 Z" fill="#f4e6ec" ' + ST + '/>' +
      head('#fbf2f6', 58, 20, 18) +
      '<g clip-path="url(#' + id + ')">' +
        '<ellipse cx="50" cy="74" rx="22" ry="9" fill="#f6e9ef"/>' +
      '</g>' +
      headOutline(58, 20, 18) +
      '<path d="M35.5 55.5 q4.6 3.8 9 0" fill="none" stroke="' + INK + '" stroke-width="2.1" stroke-linecap="round"/>' +
      '<path d="M55.5 55.5 q4.6 3.8 9 0" fill="none" stroke="' + INK + '" stroke-width="2.1" stroke-linecap="round"/>' +
      '<ellipse cx="31.5" cy="63" rx="3.4" ry="2.2" fill="#f0bcc6" opacity=".6"/>' +
      '<ellipse cx="68.5" cy="63" rx="3.4" ry="2.2" fill="#f0bcc6" opacity=".6"/>' +
      noseMouth({ y: 61.5, nose: '#d5949c', w: 3 }) +
      whiskers('#b6a1a9', 64, 70)
    );
  }

  // 128: ベンガル
  function bengal() {
    var id = uid();
    function rosette(x, y, r) {
      return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#c98f4e"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.5) + '" fill="#7d5227"/>';
    }
    return wrap(
      '<defs><clipPath id="' + id + '"><ellipse cx="50" cy="57.5" rx="26" ry="23.5"/></clipPath></defs>' +
      catEars('#eec089', '#c98f7f', 'round') +
      head('#f5d7a3') +
      '<g clip-path="url(#' + id + ')">' +
        rosette(30, 46, 3.4) + rosette(70, 46, 3.4) +
        rosette(26, 58, 2.8) + rosette(74, 58, 2.8) +
        rosette(36, 38, 2.4) + rosette(64, 38, 2.4) +
        rosette(50, 35, 2.2) +
        rosette(31, 70, 2.2) + rosette(69, 70, 2.2) +
        '<ellipse cx="50" cy="67" rx="10" ry="7" fill="#fff4dd"/>' +
      '</g>' +
      headOutline() +
      '<ellipse cx="40.5" cy="56" rx="3.9" ry="4.5" fill="#7fae6a" stroke="' + INK + '" stroke-width="1.6"/>' +
      '<ellipse cx="59.5" cy="56" rx="3.9" ry="4.5" fill="#7fae6a" stroke="' + INK + '" stroke-width="1.6"/>' +
      '<ellipse cx="40.5" cy="56" rx="1.1" ry="3.2" fill="#3a2d21"/>' +
      '<ellipse cx="59.5" cy="56" rx="1.1" ry="3.2" fill="#3a2d21"/>' +
      '<circle cx="42" cy="54" r="1.1" fill="#fff"/>' +
      '<circle cx="61" cy="54" r="1.1" fill="#fff"/>' +
      '<path d="M34 47 q6 -2 10 1" fill="none" stroke="#b98545" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M66 47 q-6 -2 -10 1" fill="none" stroke="#b98545" stroke-width="1.6" stroke-linecap="round"/>' +
      noseMouth({ y: 64, nose: '#b5635f' }) +
      whiskers('#a3846a')
    );
  }

  // 256: サーバル
  function serval() {
    var id = uid();
    return wrap(
      '<defs><clipPath id="' + id + '"><ellipse cx="50" cy="59" rx="25" ry="22"/></clipPath></defs>' +
      '<path d="M29 41 L18 9 L49 25 Z" fill="#e6c288" ' + ST + '/>' +
      '<path d="M71 41 L82 9 L51 25 Z" fill="#e6c288" ' + ST + '/>' +
      '<path d="M26.5 35 L20 13 L39 26 Z" fill="#3a3129"/>' +
      '<path d="M73.5 35 L80 13 L61 26 Z" fill="#3a3129"/>' +
      '<path d="M30 32 L26 17 L38 25 Z" fill="#d8a06f" opacity=".9"/>' +
      head('#eac78e', 59, 25, 22) +
      '<g clip-path="url(#' + id + ')">' +
        '<ellipse cx="50" cy="68" rx="13" ry="9" fill="#fdf3dd"/>' +
        '<g fill="#3a3129">' +
          '<ellipse cx="29" cy="48" rx="2.2" ry="2.6"/>' +
          '<ellipse cx="71" cy="48" rx="2.2" ry="2.6"/>' +
          '<ellipse cx="26" cy="60" rx="1.9" ry="2.2"/>' +
          '<ellipse cx="74" cy="60" rx="1.9" ry="2.2"/>' +
          '<ellipse cx="42" cy="36" rx="1.8" ry="2.2"/>' +
          '<ellipse cx="58" cy="36" rx="1.8" ry="2.2"/>' +
          '<ellipse cx="50" cy="33" rx="1.6" ry="2"/>' +
        '</g>' +
      '</g>' +
      '<path d="M41.5 61 q-1.4 6 0.4 9.6" fill="none" stroke="#3a3129" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M58.5 61 q1.4 6 -0.4 9.6" fill="none" stroke="#3a3129" stroke-width="2.2" stroke-linecap="round"/>' +
      headOutline(59, 25, 22) +
      '<ellipse cx="40" cy="55" rx="4.6" ry="4.2" fill="#fdf6e6"/>' +
      '<ellipse cx="60" cy="55" rx="4.6" ry="4.2" fill="#fdf6e6"/>' +
      '<ellipse cx="40" cy="55" rx="2.6" ry="3.6" fill="#cf9c3c" stroke="' + INK + '" stroke-width="1.3"/>' +
      '<ellipse cx="60" cy="55" rx="2.6" ry="3.6" fill="#cf9c3c" stroke="' + INK + '" stroke-width="1.3"/>' +
      '<ellipse cx="40" cy="55" rx="1" ry="2.8" fill="#2f271f"/>' +
      '<ellipse cx="60" cy="55" rx="1" ry="2.8" fill="#2f271f"/>' +
      noseMouth({ y: 65, nose: '#c4706c', line: '#4b3729' }) +
      whiskers('#fdf3dd', 62, 68)
    );
  }

  // 512: ヒョウ
  function leopard() {
    var id = uid();
    function ring(x, y, r) {
      return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#e6b96f" opacity=".7"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="#6f4a1e" stroke-width="2.4"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.3) + '" fill="#6f4a1e"/>';
    }
    return wrap(
      '<defs><clipPath id="' + id + '"><ellipse cx="50" cy="57.5" rx="26" ry="23.5"/></clipPath></defs>' +
      catEars('#f7dc9f', '#c99a86', 'round') +
      head('#fbe8b8') +
      '<g clip-path="url(#' + id + ')">' +
        ring(29, 44, 5) + ring(71, 44, 5) +
        ring(24, 60, 4.2) + ring(76, 60, 4.2) +
        ring(40, 35, 3.4) + ring(60, 35, 3.4) +
        ring(33, 72, 3.6) + ring(67, 72, 3.6) +
        '<ellipse cx="50" cy="67" rx="11.5" ry="7.6" fill="#fffaf0"/>' +
      '</g>' +
      headOutline() +
      '<ellipse cx="40" cy="55.5" rx="4" ry="4.4" fill="#e8b552" stroke="' + INK + '" stroke-width="1.5"/>' +
      '<ellipse cx="60" cy="55.5" rx="4" ry="4.4" fill="#e8b552" stroke="' + INK + '" stroke-width="1.5"/>' +
      '<ellipse cx="40" cy="55.5" rx="1.2" ry="3.3" fill="#3a2d21"/>' +
      '<ellipse cx="60" cy="55.5" rx="1.2" ry="3.3" fill="#3a2d21"/>' +
      '<circle cx="41.6" cy="53.6" r="1" fill="#fff"/>' +
      '<circle cx="61.6" cy="53.6" r="1" fill="#fff"/>' +
      noseMouth({ y: 64.5, nose: '#b5635f' }) +
      whiskers('#fdf3dd', 62, 68)
    );
  }

  // 1024: トラ
  function tiger() {
    var id = uid();
    return wrap(
      '<defs><clipPath id="' + id + '"><ellipse cx="50" cy="57.5" rx="26" ry="23.5"/></clipPath></defs>' +
      catEars('#eea45f', '#d99a86', 'normal') +
      head('#eda45e') +
      '<g clip-path="url(#' + id + ')">' +
        '<g fill="none" stroke="#3a2f26" stroke-width="3.2" stroke-linecap="round">' +
          '<path d="M42 35.5 q2.6 7 0.6 11"/>' +
          '<path d="M50 33.5 q0 8 0 12"/>' +
          '<path d="M58 35.5 q-2.6 7 -0.6 11"/>' +
          '<path d="M29 43 q-3 4 -3.8 8"/>' +
          '<path d="M71 43 q3 4 3.8 8"/>' +
          '<path d="M25 55 h8.5"/><path d="M25 63 h7.5"/>' +
          '<path d="M75 55 h-8.5"/><path d="M75 63 h-7.5"/>' +
        '</g>' +
        '<ellipse cx="50" cy="67" rx="11.5" ry="7.6" fill="#fff6e6"/>' +
        '<ellipse cx="36" cy="45" rx="3.6" ry="2.6" fill="#fff6e6" opacity=".9"/>' +
        '<ellipse cx="64" cy="45" rx="3.6" ry="2.6" fill="#fff6e6" opacity=".9"/>' +
      '</g>' +
      headOutline() +
      '<ellipse cx="40" cy="56" rx="3.4" ry="4.2" fill="#4f6b3a"/>' +
      '<ellipse cx="60" cy="56" rx="3.4" ry="4.2" fill="#4f6b3a"/>' +
      '<ellipse cx="40" cy="56" rx="1.1" ry="3" fill="#2a2318"/>' +
      '<ellipse cx="60" cy="56" rx="1.1" ry="3" fill="#2a2318"/>' +
      '<circle cx="41.5" cy="54.2" r="1" fill="#fff"/>' +
      '<circle cx="61.5" cy="54.2" r="1" fill="#fff"/>' +
      noseMouth({ y: 64.5, nose: '#b5635f' }) +
      whiskers('#fdf3dd', 62, 68)
    );
  }

  // 2048: ライオン
  function lion() {
    return wrap(
      '<path d="M50 10 C57 10 62 14 65 18 C72 15 80 19 81 27 C88 29 91 37 87 44 C92 50 90 59 83 62 C84 70 77 77 69 76 C66 83 57 86 51 82 C45 86 36 83 33 76 C25 77 18 70 19 62 C12 59 10 50 15 44 C11 37 14 29 21 27 C22 19 30 15 37 18 C40 14 45 10 50 10 Z" fill="#d99a4c" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M50 18 C58 18 65 24 66 31 C63 26 57 24 50 24 C43 24 37 26 34 31 C35 24 42 18 50 18 Z" fill="#e8ad63" opacity=".7"/>' +
      '<ellipse cx="31" cy="34" rx="6.5" ry="6" fill="#eab96c" ' + ST + '/>' +
      '<ellipse cx="69" cy="34" rx="6.5" ry="6" fill="#eab96c" ' + ST + '/>' +
      '<ellipse cx="31" cy="34.5" rx="3" ry="2.6" fill="#c98f6a"/>' +
      '<ellipse cx="69" cy="34.5" rx="3" ry="2.6" fill="#c98f6a"/>' +
      '<ellipse cx="50" cy="56" rx="21" ry="20" fill="#f0c67e" ' + ST + '/>' +
      '<ellipse cx="50" cy="66" rx="11" ry="8" fill="#fdf1d6"/>' +
      '<ellipse cx="50" cy="45" rx="9" ry="5" fill="#fbdda8" opacity=".8"/>' +
      '<ellipse cx="41" cy="54" rx="3.4" ry="4" fill="#8a5a20"/>' +
      '<ellipse cx="59" cy="54" rx="3.4" ry="4" fill="#8a5a20"/>' +
      '<circle cx="42.6" cy="52.4" r="1.2" fill="#fff"/>' +
      '<circle cx="60.6" cy="52.4" r="1.2" fill="#fff"/>' +
      '<path d="M35 47.5 q4 -3.4 8 -0.6" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M57 46.9 q4 -2.8 8 0.6" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/>' +
      noseMouth({ y: 64, nose: '#b5635f', line: '#4b3729' }) +
      '<g fill="none" stroke="#fff3da" stroke-width="1.7" stroke-linecap="round" opacity=".95">' +
        '<path d="M31 62 L20 60"/><path d="M31 68 L21 69"/>' +
        '<path d="M69 62 L80 60"/><path d="M69 68 L79 69"/>' +
      '</g>' +
      '<path d="M38 21 L44.5 10 L50 18 L55.5 10 L62 21 L59 27 L41 27 Z" fill="#f4c74f" stroke="#8a6a2a" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<circle cx="44.5" cy="22.5" r="1.6" fill="#e0705f"/>' +
      '<circle cx="50" cy="23.5" r="1.8" fill="#5c8fb8"/>' +
      '<circle cx="55.5" cy="22.5" r="1.6" fill="#e0705f"/>'
    );
  }

  // 4096: 伝説の猫
  function legendary() {
    var id = uid();
    var aura = uid();
    function star(x, y, r, fill, op) {
      return '<path d="M' + x + ' ' + (y - r) + ' l' + (r * 0.32) + ' ' + (r * 0.68) + ' l' + (r * 0.68) + ' ' + (r * 0.32) +
        ' l-' + (r * 0.68) + ' ' + (r * 0.32) + ' l-' + (r * 0.32) + ' ' + (r * 0.68) +
        ' l-' + (r * 0.32) + ' -' + (r * 0.68) + ' l-' + (r * 0.68) + ' -' + (r * 0.32) +
        ' l' + (r * 0.68) + ' -' + (r * 0.32) + ' Z" fill="' + fill + '" opacity="' + (op || 1) + '"/>';
    }
    return wrap(
      '<defs>' +
        '<clipPath id="' + id + '"><ellipse cx="50" cy="57.5" rx="26" ry="23.5"/></clipPath>' +
        '<radialGradient id="' + aura + '"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".85"/>' +
          '<stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      '<circle cx="50" cy="54" r="40" fill="url(#' + aura + ')"/>' +
      '<ellipse cx="50" cy="20" rx="21" ry="6.5" fill="none" stroke="#e5bf5f" stroke-width="2.6" opacity=".85"/>' +
      star(20, 26, 3.4, '#efc85f', .85) +
      star(82, 32, 2.8, '#efc85f', .8) +
      star(74, 14, 2.2, '#f6d98a', .9) +
      catEars('#fffdf4', '#f3d79a', 'normal') +
      '<path d="M30 39 L26 22 L39 29 Z" fill="#f3d79a"/>' +
      '<path d="M70 39 L74 22 L61 29 Z" fill="#f3d79a"/>' +
      head('#fffdf4') +
      '<g clip-path="url(#' + id + ')">' +
        '<ellipse cx="50" cy="84" rx="30" ry="10" fill="#fff8e2"/>' +
        '<path d="M20 44 Q34 34 44 42" fill="none" stroke="#f0d9a2" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M80 44 Q66 34 56 42" fill="none" stroke="#f0d9a2" stroke-width="2.4" stroke-linecap="round"/>' +
      '</g>' +
      headOutline() +
      '<path d="M50 40 l1.9 4.2 4.4 .5 -3.3 2.9 .9 4.4 -3.9 -2.3 -3.9 2.3 .9 -4.4 -3.3 -2.9 4.4 -.5 Z" fill="#eab94a"/>' +
      '<ellipse cx="40" cy="56" rx="4.2" ry="4.8" fill="#3d3226"/>' +
      '<ellipse cx="60" cy="56" rx="4.2" ry="4.8" fill="#3d3226"/>' +
      star(40, 56, 2.2, '#ffeaa0') +
      star(60, 56, 2.2, '#ffeaa0') +
      '<ellipse cx="30.5" cy="64" rx="3.4" ry="2.2" fill="#f2c8bd" opacity=".7"/>' +
      '<ellipse cx="69.5" cy="64" rx="3.4" ry="2.2" fill="#f2c8bd" opacity=".7"/>' +
      noseMouth({ y: 63.5, nose: '#d99aa0' }) +
      whiskers('#c9b58c') +
      star(26, 13, 2.2, '#f0c65c', .95) +
      star(50, 8, 2.8, '#f0c65c') +
      star(72, 12, 1.8, '#f6d98a', .9)
    );
  }

  /* ---------- 図鑑データ ---------- */

  var LIST = [
    { v: 2,    name: 'こねこ',   color: '#fdf5e6', ink: '#4b3729', desc: 'まだよちよち。でも目はもう相棒。', draw: kitten },
    { v: 4,    name: '茶トラ',   color: '#fbe3bc', ink: '#4b3729', desc: '日だまりのにおいがする。',           draw: tabby },
    { v: 8,    name: 'ハチワレ', color: '#e9e6dd', ink: '#4b3729', desc: '八割れの白いマスク。',               draw: hachiware },
    { v: 16,   name: '三毛猫',   color: '#fbe8d4', ink: '#4b3729', desc: '三色そろって、ちょっと気まぐれ。',   draw: calico },
    { v: 32,   name: '黒猫',     color: '#ded7e9', ink: '#fdf3e4', desc: '夜のすきまから こんばんは。',        draw: blackCat },
    { v: 64,   name: 'ペルシャ', color: '#f8ecf4', ink: '#4b3729', desc: 'ふわふわの おじょうさま。',          draw: persian },
    { v: 128,  name: 'ベンガル', color: '#fbe7c2', ink: '#4b3729', desc: '水も泳ぐ 小さなジャガー。',          draw: bengal },
    { v: 256,  name: 'サーバル', color: '#f4e2c6', ink: '#4b3729', desc: '耳がアンテナ。走ると速い。',          draw: serval },
    { v: 512,  name: 'ヒョウ',   color: '#fce7b0', ink: '#4b3729', desc: '木の上で うたた寝。',                 draw: leopard },
    { v: 1024, name: 'トラ',     color: '#fbd3a0', ink: '#4b3729', desc: '森の ぬしの 風格。',                  draw: tiger },
    { v: 2048, name: 'ライオン', color: '#ffe49c', ink: '#4b3729', desc: '百獣の王、降臨。',                    draw: lion },
    { v: 4096, name: '伝説の猫', color: '#fff6d9', ink: '#4b3729', desc: '星をまとう、めったに出会えない猫。', draw: legendary }
  ];

  var index = {};
  LIST.forEach(function (m, i) { index[m.v] = { meta: m, i: i }; });
  var LAST = LIST[LIST.length - 1];

  root.Cat2048Cats = {
    LIST: LIST,
    byValue: function (v) {
      if (index[v]) return index[v].meta;
      // 4096 を超えたら（8192...）伝説の猫の絵を使い回す
      if (v > LAST.v) {
        return { v: v, name: LAST.name, color: LAST.color, ink: LAST.ink, desc: LAST.desc };
      }
      return null;
    },
    indexOf: function (v) {
      if (index[v]) return index[v].i;
      if (v > LAST.v) return LIST.length - 1;
      return -1;
    },
    svg: function (v) {
      if (index[v]) return index[v].meta.draw();
      if (v > LAST.v) return LAST.draw();
      return '';
    }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
