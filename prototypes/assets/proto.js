/*
 * proto.js — 第六阶段原型脚本（T016）。无外部依赖，只做演示用交互；第八阶段不复用。
 *
 * 页面约定（详见 docs/13 §5.8）：
 *   <head> 内：<script src="../assets/proto.js" defer></script>
 *   <body data-page="P-S01" data-page-title="学习工作台" data-doc="docs/13 §7.1"
 *         data-device="phone|desktop" data-audience="student|parent|admin">
 *   状态块：<section data-state="default">…</section>，可写多个：data-state="empty error"
 *   状态中文名（可选）：<meta name="proto-states" content="default=正常;loading=加载中;empty=空">
 *   URL 参数：?state=<名称>  ?frame=1|0（手机外框）
 *
 * 其他交互钩子：
 *   data-open="元素id" / data-close="元素id"   显示 / 隐藏元素（抽屉、弹窗、面板）
 *   data-single-select                          子元素 .is-active 单选（标签页、胶囊、分段控件）
 *     子元素可带 data-panel="元素id"，切换时显示对应面板、隐藏同组其他面板
 *   .choices[data-choice="single|multi"]        答题选项选中态
 *   data-toast="文字"                            点击弹出 Toast
 *   data-viewer + data-zoom="in|out|reset"      图片查看缩放演示
 *   data-answer（答题输入框）+ data-numpad（数字键盘），见 docs/13 §6
 *   图标：<svg class="icon"><use href="#i-home"></use></svg>，图形由本脚本注入
 */
(function () {
  "use strict";

  /* ---------------- 图标（自绘，24×24 线框，随项目许可） ---------------- */
  var ICONS = {
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    book: '<path d="M5 4h13v15H7a2 2 0 0 0-2 2z"/><path d="M5 21V4"/><path d="M9 9h5M9 13h5"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    pencil: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/>',
    todo: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 12l3 3 5-6"/>',
    chart: '<path d="M4 4v16h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
    report: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 12h7M9 16h7"/>',
    "chevron-left": '<path d="M15 5l-7 7 7 7"/>',
    "chevron-right": '<path d="M9 5l7 7-7 7"/>',
    "chevron-down": '<path d="M5 9l7 7 7-7"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    alert: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17h.01"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    "wifi-off": '<path d="M3 3l18 18"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><path d="M5 12.5a10 10 0 0 1 5-2.6M14 10a10 10 0 0 1 5 2.5"/><path d="M12 20h.01"/>',
    image: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M21 16l-5-5-8 8"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    "zoom-in": '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M11 8v6M8 11h6"/>',
    "zoom-out": '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M8 11h6"/>',
    backspace: '<path d="M8 5h12v14H8l-6-7z"/><path d="M12 9l5 6M17 9l-5 6"/>',
    keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    upload: '<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4 4 0 0 1-1 9"/><path d="M12 12v8M9 15l3-3 3 3"/>',
    more: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    print: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
    code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4-2v-4z"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>'
  };
  var SVG_NS = "http://www.w3.org/2000/svg";

  function injectIcons() {
    var sprite = document.createElementNS(SVG_NS, "svg");
    sprite.setAttribute("aria-hidden", "true");
    sprite.style.display = "none";
    var html = "";
    Object.keys(ICONS).forEach(function (k) {
      html += '<symbol id="i-' + k + '" viewBox="0 0 24 24">' + ICONS[k] + "</symbol>";
    });
    sprite.innerHTML = html;
    document.body.insertBefore(sprite, document.body.firstChild);
  }

  function icon(name, cls) {
    return '<svg class="icon' + (cls ? " " + cls : "") + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  }

  /* ---------------- URL 参数 ---------------- */
  var params = new URLSearchParams(location.search);
  function setParam(k, v) {
    if (v === null || v === undefined || v === "") params.delete(k);
    else params.set(k, v);
    var q = params.toString();
    history.replaceState(null, "", location.pathname + (q ? "?" + q : "") + location.hash);
  }

  /* ---------------- 状态切换 ---------------- */
  function collectStates() {
    var labels = {};
    var order = [];
    var meta = document.querySelector('meta[name="proto-states"]');
    if (meta) {
      meta.content.split(";").forEach(function (pair) {
        var kv = pair.split("=");
        var k = kv[0].trim();
        if (!k) return;
        labels[k] = (kv[1] || k).trim();
        if (order.indexOf(k) < 0) order.push(k);
      });
    }
    document.querySelectorAll("[data-state]").forEach(function (el) {
      el.getAttribute("data-state").split(/\s+/).forEach(function (s) {
        if (s && order.indexOf(s) < 0) order.push(s);
      });
    });
    return { order: order, labels: labels };
  }

  function applyState(name) {
    document.querySelectorAll("[data-state]").forEach(function (el) {
      var list = el.getAttribute("data-state").split(/\s+/);
      el.hidden = list.indexOf(name) < 0;
    });
    document.body.setAttribute("data-current-state", name);
  }

  /* ---------------- 手机外框 ---------------- */
  var phone;
  function wrapPhone(bar) {
    phone = document.createElement("div");
    phone.className = "proto-phone";
    var nodes = Array.prototype.slice.call(document.body.childNodes);
    nodes.forEach(function (n) {
      if (n === bar || (n.tagName && n.tagName.toLowerCase() === "script")) return;
      if (n.nodeType === 1 && n.getAttribute("aria-hidden") === "true" && n.tagName.toLowerCase() === "svg") return;
      phone.appendChild(n);
    });
    document.body.appendChild(phone);
  }
  function setFrame(on) {
    document.body.classList.toggle("proto-framed", on);
  }

  /* ---------------- 原型工具条 ---------------- */
  function buildBar() {
    var b = document.body.dataset;
    var bar = document.createElement("div");
    bar.className = "proto-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "原型工具条（非产品界面）");
    var title = [b.page, b.pageTitle].filter(Boolean).join(" ");
    bar.innerHTML =
      '<span class="proto-bar__id">原型 · ' + (title || document.title) + "</span>" +
      (b.doc ? '<span class="proto-bar__doc">' + b.doc + "</span>" : "") +
      '<span class="proto-bar__ctl"></span>';
    var ctl = bar.querySelector(".proto-bar__ctl");

    var st = collectStates();
    if (st.order.length) {
      var sel = document.createElement("select");
      sel.setAttribute("aria-label", "切换页面状态");
      st.order.forEach(function (s) {
        var o = document.createElement("option");
        o.value = s;
        o.textContent = st.labels[s] ? st.labels[s] + "（" + s + "）" : s;
        sel.appendChild(o);
      });
      var want = params.get("state");
      var cur = st.order.indexOf(want) >= 0 ? want : (st.order.indexOf("default") >= 0 ? "default" : st.order[0]);
      sel.value = cur;
      applyState(cur);
      sel.addEventListener("change", function () {
        applyState(sel.value);
        setParam("state", sel.value === "default" ? null : sel.value);
      });
      ctl.appendChild(sel);
    }

    if (b.device === "phone") {
      var fb = document.createElement("button");
      fb.type = "button";
      var on = params.has("frame") ? params.get("frame") === "1" : window.innerWidth >= 768;
      var sync = function () { fb.textContent = on ? "去掉手机外框" : "手机外框 375"; setFrame(on); };
      fb.addEventListener("click", function () { on = !on; sync(); setParam("frame", on ? "1" : "0"); });
      ctl.appendChild(fb);
      document.body.insertBefore(bar, document.body.firstChild);
      wrapPhone(bar);
      sync();
    } else {
      document.body.insertBefore(bar, document.body.firstChild);
    }
  }

  /* ---------------- 通用交互 ---------------- */
  function showToast(text) {
    var t = document.createElement("div");
    t.className = "toast";
    t.setAttribute("role", "status");
    t.textContent = text;
    (phone && document.body.classList.contains("proto-framed") ? phone : document.body).appendChild(t);
    setTimeout(function () { t.remove(); }, 2000);
  }

  function bindCommon() {
    document.addEventListener("click", function (e) {
      var el;
      if ((el = e.target.closest("[data-open]"))) {
        var t = document.getElementById(el.getAttribute("data-open"));
        if (t) t.hidden = false;
      }
      if ((el = e.target.closest("[data-close]"))) {
        var c = document.getElementById(el.getAttribute("data-close"));
        if (c) c.hidden = true;
      }
      if ((el = e.target.closest("[data-toast]"))) showToast(el.getAttribute("data-toast"));

      var group = e.target.closest("[data-single-select]");
      if (group) {
        var item = e.target.closest("[data-single-select] > *");
        if (item && item.parentElement === group) {
          Array.prototype.forEach.call(group.children, function (ch) {
            var active = ch === item;
            ch.classList.toggle("is-active", active);
            if (ch.hasAttribute("aria-selected")) ch.setAttribute("aria-selected", active ? "true" : "false");
            var p = ch.getAttribute("data-panel");
            if (p && document.getElementById(p)) document.getElementById(p).hidden = !active;
          });
        }
      }

      var choice = e.target.closest(".choices > .choice");
      if (choice) {
        var box = choice.parentElement;
        if (box.getAttribute("data-choice") === "multi") {
          choice.classList.toggle("is-selected");
        } else {
          Array.prototype.forEach.call(box.children, function (ch) { ch.classList.toggle("is-selected", ch === choice); });
        }
      }

      var z = e.target.closest("[data-zoom]");
      if (z) {
        var v = z.closest("[data-viewer]");
        var img = v && v.querySelector(".viewer__img");
        if (img) {
          var s = parseFloat(img.getAttribute("data-scale") || "1");
          var mode = z.getAttribute("data-zoom");
          s = mode === "in" ? Math.min(s * 1.5, 4) : mode === "out" ? Math.max(s / 1.5, 1) : 1;
          img.setAttribute("data-scale", String(s));
          img.style.transform = "scale(" + s + ")";
        }
      }
    });
  }

  /* ---------------- 答题输入与数字键盘（docs/13 §6） ----------------
   * 模型：items = [{t:"text",v:"12.5"} | {t:"frac",s:["",""]} | {t:"mixed",s:["","",""]} | {t:"unit",v:"元"}]
   * 光标：pos = {i, k}；k 为 null（文本末尾）、0..n（分数槽位）或 "after"（结构体之后）
   * 原型简化：光标只停在各段末尾；正式实现（第八阶段）支持段内移动。
   */
  var models = new WeakMap();
  var activeAnswer = null;

  function model(el) {
    var m = models.get(el);
    if (!m) { m = { items: [], pos: { i: -1, k: null } }; models.set(el, m); }
    return m;
  }

  function positions(m) {
    var p = [{ i: -1, k: null }];
    m.items.forEach(function (it, i) {
      if (it.t === "text") p.push({ i: i, k: null });
      else if (it.t === "unit") p.push({ i: i, k: "after" });
      else { it.s.forEach(function (_, k) { p.push({ i: i, k: k }); }); p.push({ i: i, k: "after" }); }
    });
    return p;
  }
  function posIndex(m) {
    var ps = positions(m);
    for (var n = 0; n < ps.length; n++) if (ps[n].i === m.pos.i && ps[n].k === m.pos.k) return n;
    return ps.length - 1;
  }

  // 先选了单位再输数字时，数字要落在单位前面：把光标挪到单位之前的那一段末尾
  function leaveUnit(m) {
    var cur = m.items[m.pos.i];
    if (!cur || cur.t !== "unit") return;
    var prev = m.items[m.pos.i - 1];
    if (!prev) m.pos = { i: -1, k: null };
    else m.pos = { i: m.pos.i - 1, k: prev.t === "text" ? null : "after" };
  }
  function insertText(m, ch) {
    leaveUnit(m);
    var it = m.items[m.pos.i];
    if (it && typeof m.pos.k === "number") { it.s[m.pos.k] += ch; return; }
    if (it && it.t === "text") { it.v += ch; return; }
    var next = m.items[m.pos.i + 1];
    if (next && next.t === "text") { next.v = ch + next.v; m.pos = { i: m.pos.i + 1, k: null }; return; }
    m.items.splice(m.pos.i + 1, 0, { t: "text", v: ch });
    m.pos = { i: m.pos.i + 1, k: null };
  }

  function insertStruct(m, type) {
    leaveUnit(m);
    var it = m.items[m.pos.i];
    if (it && typeof m.pos.k === "number") return; // 槽位内不嵌套
    var item = type === "frac" ? { t: "frac", s: ["", ""] } : { t: "mixed", s: ["", "", ""] };
    // 带分数：若光标前是纯整数文本，把它作为整数部分
    if (type === "mixed" && it && it.t === "text" && /^\d+$/.test(it.v)) {
      item.s[0] = it.v;
      m.items.splice(m.pos.i, 1, item);
      m.pos = { i: m.pos.i, k: 1 };
      return;
    }
    // 分数：若光标前是纯整数文本，把它作为分子
    if (type === "frac" && it && it.t === "text" && /^\d+$/.test(it.v)) {
      item.s[0] = it.v;
      m.items.splice(m.pos.i, 1, item);
      m.pos = { i: m.pos.i, k: 1 };
      return;
    }
    m.items.splice(m.pos.i + 1, 0, item);
    m.pos = { i: m.pos.i + 1, k: 0 };
  }

  function setUnit(m, u) {
    m.items = m.items.filter(function (it) { return it.t !== "unit"; });
    m.items.push({ t: "unit", v: u });
    m.pos = { i: m.items.length - 1, k: "after" };
  }

  function backspace(m) {
    var it = m.items[m.pos.i];
    if (!it) return;
    if (it.t === "text") {
      it.v = it.v.slice(0, -1);
      if (!it.v) { m.items.splice(m.pos.i, 1); m.pos = { i: m.pos.i - 1, k: null }; normalizePos(m); }
      return;
    }
    if (it.t === "unit") { m.items.splice(m.pos.i, 1); m.pos = { i: m.pos.i - 1, k: null }; normalizePos(m); return; }
    if (m.pos.k === "after") { m.pos = { i: m.pos.i, k: it.s.length - 1 }; }
    var k = m.pos.k;
    if (it.s[k]) { it.s[k] = it.s[k].slice(0, -1); return; }
    if (it.s.every(function (x) { return !x; })) { m.items.splice(m.pos.i, 1); m.pos = { i: m.pos.i - 1, k: null }; normalizePos(m); return; }
    if (k > 0) m.pos = { i: m.pos.i, k: k - 1 };
  }

  function normalizePos(m) {
    var it = m.items[m.pos.i];
    if (!it) { m.pos = { i: -1, k: null }; return; }
    if (it.t !== "text") m.pos = { i: m.pos.i, k: "after" };
  }

  function move(m, d) {
    var ps = positions(m);
    var n = Math.max(0, Math.min(ps.length - 1, posIndex(m) + d));
    m.pos = { i: ps[n].i, k: ps[n].k };
  }

  function serialize(m) {
    return m.items.map(function (it) {
      if (it.t === "text") return it.v;
      if (it.t === "unit") return " " + it.v;
      if (it.t === "frac") return (it.s[0] || "?") + "/" + (it.s[1] || "?");
      return (it.s[0] || "?") + " " + (it.s[1] || "?") + "/" + (it.s[2] || "?");
    }).join("").trim();
  }

  function esc(s) { return s.replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }

  function renderAnswer(el) {
    var m = model(el);
    var focused = el === activeAnswer;
    var caret = focused ? '<span class="answer-caret"></span>' : "";
    var html = "";
    if (focused && m.pos.i === -1) html += caret;
    m.items.forEach(function (it, i) {
      var here = focused && m.pos.i === i;
      if (it.t === "text") { html += "<span>" + esc(it.v) + "</span>" + (here ? caret : ""); return; }
      if (it.t === "unit") { html += '<span class="answer-input__unit">' + esc(it.v) + "</span>" + (here ? caret : ""); return; }
      var slot = function (k) {
        var cur = here && m.pos.k === k;
        return '<span class="answer-slot' + (it.s[k] ? "" : " is-empty") + (cur ? " is-current" : "") + '">' + esc(it.s[k]) + (cur ? caret : "") + "</span>";
      };
      var frac = function (a, b) { return '<span class="frac"><span class="frac__num">' + slot(a) + '</span><span class="frac__den">' + slot(b) + "</span></span>"; };
      html += it.t === "frac" ? frac(0, 1) : '<span class="mixed">' + slot(0) + frac(1, 2) + "</span>";
      if (here && m.pos.k === "after") html += caret;
    });
    if (!m.items.length && !focused) html = '<span class="answer-input__placeholder">' + esc(el.getAttribute("data-placeholder") || "点此作答") + "</span>";
    el.innerHTML = html;
    el.classList.toggle("is-focused", focused);
    var pv = document.querySelector('[data-answer-preview="' + el.id + '"]');
    if (pv) pv.textContent = "提交值：" + (serialize(m) || "（空）");
  }

  var NUMPAD_KEYS = [
    ["1", "1"], ["2", "2"], ["3", "3"], ["back", icon("backspace") + '<span class="sr-only">退格</span>', "fn"],
    ["4", "4"], ["5", "5"], ["6", "6"], ["frac", '<span class="frac"><span class="frac__num">□</span><span class="frac__den">□</span></span>分数', "fn"],
    ["7", "7"], ["8", "8"], ["9", "9"], ["mixed", "带分数", "fn"],
    [".", "."], ["0", "0"], ["%", "%"], ["abc", icon("keyboard") + "abc", "fn"],
    ["left", icon("chevron-left") + '<span class="sr-only">光标左移</span>', "fn"], ["right", icon("chevron-right") + '<span class="sr-only">光标右移</span>', "fn"],
    ["done", "完成", "confirm"]
  ];
  var EXPR_STRIP = ["a", "b", "x", "²", "+", "−", "×", "÷", "(", ")", ":", "="];

  function renderNumpad(pad) {
    var target = activeAnswer;
    var strip = "";
    if (target) {
      var kind = target.getAttribute("data-strip") || "none";
      if (kind === "units") {
        strip = (target.getAttribute("data-units") || "").split(",").filter(Boolean).map(function (u) {
          return '<button type="button" class="chip" data-key="unit:' + u + '">' + u + "</button>";
        }).join("");
      } else if (kind === "expr") {
        strip = EXPR_STRIP.map(function (c) { return '<button type="button" class="chip" data-key="ch:' + c + '">' + c + "</button>"; }).join("");
      }
    }
    if (pad.getAttribute("data-mode") === "system") {
      pad.innerHTML =
        '<div class="stack stack--sm"><p class="t-hint">已切换到系统键盘（原型里用下面的输入框代替）。汉字、字母用系统键盘输入。</p>' +
        '<input class="input" data-native placeholder="系统键盘输入">' +
        '<div class="numpad__grid"><button type="button" class="numpad__key numpad__key--fn numpad__key--wide" data-key="num">123 数字键盘</button>' +
        '<button type="button" class="numpad__key numpad__key--confirm numpad__key--wide" data-key="done">完成</button></div></div>';
      return;
    }
    pad.innerHTML =
      (strip ? '<div class="numpad__strip" aria-label="' + (target.getAttribute("data-strip") === "units" ? "单位" : "符号") + '">' + strip + "</div>" : "") +
      '<div class="numpad__grid">' +
      NUMPAD_KEYS.map(function (k) {
        var cls = "numpad__key" + (k[2] ? " numpad__key--" + k[2] : "") + (k[0] === "done" ? " numpad__key--wide" : "");
        return '<button type="button" class="' + cls + '" data-key="' + k[0] + '">' + k[1] + "</button>";
      }).join("") +
      "</div>";
  }

  function bindNumpad() {
    var pads = document.querySelectorAll("[data-numpad]");
    var answers = document.querySelectorAll("[data-answer]");
    if (!answers.length) return;
    answers.forEach(function (a) {
      a.setAttribute("tabindex", "0");
      a.setAttribute("role", "textbox");
      a.setAttribute("inputmode", "none"); // 正式实现：阻止系统键盘弹出
      renderAnswer(a);
    });
    var focus = function (a) {
      var prev = activeAnswer;
      activeAnswer = a;
      if (prev && prev !== a) renderAnswer(prev);
      renderAnswer(a);
      pads.forEach(function (p) {
        if (!p.getAttribute("data-numpad") || p.getAttribute("data-numpad") === a.id || p.hasAttribute("data-shared")) {
          p.hidden = false;
          p.setAttribute("data-mode", "num");
          renderNumpad(p);
        }
      });
    };
    document.addEventListener("click", function (e) {
      var a = e.target.closest("[data-answer]");
      if (a) { focus(a); return; }
      var key = e.target.closest("[data-numpad] [data-key]");
      if (!key || !activeAnswer) return;
      var pad = key.closest("[data-numpad]");
      var m = model(activeAnswer);
      var k = key.getAttribute("data-key");
      // 系统键盘模式：切回数字键盘或点“完成”时，把输入框里的内容写回答案框
      var nat = pad.querySelector("[data-native]");
      if (nat && nat.value && (k === "num" || k === "done")) { insertText(m, nat.value); nat.value = ""; }
      if (/^[0-9.%]$/.test(k)) insertText(m, k);
      else if (k.indexOf("ch:") === 0) insertText(m, k.slice(3));
      else if (k.indexOf("unit:") === 0) setUnit(m, k.slice(5));
      else if (k === "frac" || k === "mixed") insertStruct(m, k);
      else if (k === "back") backspace(m);
      else if (k === "left") move(m, -1);
      else if (k === "right") move(m, 1);
      else if (k === "abc") { pad.setAttribute("data-mode", "system"); renderNumpad(pad); var n = pad.querySelector("[data-native]"); if (n) n.focus(); return; }
      else if (k === "num") { pad.setAttribute("data-mode", "num"); renderNumpad(pad); renderAnswer(activeAnswer); return; }
      else if (k === "done") {
        var a2 = activeAnswer; activeAnswer = null; renderAnswer(a2);
        if (pad.hasAttribute("data-autohide")) pad.hidden = true;
        return;
      }
      renderAnswer(activeAnswer);
    });
    document.addEventListener("keydown", function (e) {
      if (!activeAnswer || e.target !== activeAnswer) return;
      var m = model(activeAnswer);
      if (/^[0-9.%]$/.test(e.key)) insertText(m, e.key);
      else if (e.key === "/") insertStruct(m, "frac");
      else if (e.key === "Backspace") backspace(m);
      else if (e.key === "ArrowLeft") move(m, -1);
      else if (e.key === "ArrowRight") move(m, 1);
      else return;
      e.preventDefault();
      renderAnswer(activeAnswer);
    });
  }

  /* ---------------- 启动 ---------------- */
  function init() {
    injectIcons();
    buildBar();
    bindCommon();
    bindNumpad();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.Proto = { applyState: applyState, toast: showToast, icon: icon };
})();
