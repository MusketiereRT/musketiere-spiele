/* Patch-Wand-Hinweis: steht in allen Missionen unter jedem Spendenknopf.
   Findet die Spendenlinks selbst (auch später eingeblendete) und folgt dem Sprachumschalter. */
(function () {
  var T = {
    de: ["Wer spendet, wird Teil unserer ", "Patch-Wand", ", mit einem eigenen Patch, den es nirgends zu kaufen gibt."],
    en: ["Donors become part of our ", "patch wall", ", with a patch of their own that you can't buy anywhere."]
  };
  var ICON = '<svg viewBox="0 0 200 220" aria-hidden="true"><path d="M22 18H178V118C178 166 142 192 100 208C58 192 22 166 22 118Z" fill="#09147C" stroke="#FFD500" stroke-width="16"/><path d="M100 160C66 136 54 120 54 103C54 89 65 80 77 80C86 80 92 85 100 92C108 85 114 80 123 80C135 80 146 89 146 103C146 120 134 136 100 160Z" fill="#F4F1EA"/></svg>';
  function lang() { return /^en/i.test(document.documentElement.lang || "") ? "en" : "de"; }
  function fill(el) {
    var t = T[lang()];
    el.innerHTML = "";
    var i = document.createElement("span"); i.className = "pwh-i"; i.innerHTML = ICON; el.appendChild(i);
    var s = document.createElement("span");
    s.appendChild(document.createTextNode(t[0]));
    var a = document.createElement("a"); a.href = "/patch/"; a.target = "_blank"; a.rel = "noopener"; a.textContent = t[1];
    s.appendChild(a); s.appendChild(document.createTextNode(t[2])); el.appendChild(s);
  }
  function tone(el) { /* helle Fenster: dunkle Schrift, Link in Musketier-Blau; dunkle Fenster: wie bisher */
    var n = el.parentElement, c = null;
    while (n && n !== document.documentElement) { var b = getComputedStyle(n).backgroundColor, m = b && b.match(/rgba?\(([^)]+)\)/); if (m) { var v = m[1].split(",").map(parseFloat); if (v.length < 4 || v[3] > .5) { c = v; break; } } n = n.parentElement; }
    var light = c ? (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) > 150 : false;
    el.classList.toggle("pwh-lt", light);
  }
  function scan() {
    var links = document.querySelectorAll('a[href*="donate.raisenow.io"]');
    for (var k = 0; k < links.length; k++) {
      var a = links[k]; if (a.getAttribute("data-pw")) continue; a.setAttribute("data-pw", "1");
      var row = a.parentElement; if (!row || !row.parentNode) continue;
      var h = document.createElement("div"); h.className = "pwh"; h.setAttribute("translate", "no"); fill(h);
      row.parentNode.insertBefore(h, row.nextSibling); tone(h);
    }
  }
  var css = document.createElement("style");
  css.textContent = ".pwh{display:flex;align-items:center;gap:8px;margin:8px 0 2px;font:600 14px/1.35 Barlow,Arial,sans-serif;color:#ffd479;text-align:left}" +
    ".pwh a{color:#fff;text-decoration:underline;text-underline-offset:2px}.pwh.pwh-lt{color:#6b4a00}.pwh.pwh-lt a{color:#09147C}.pwh-i{flex:none;width:22px;height:24px;display:inline-block}.pwh-i svg{width:100%;height:100%;display:block}";
  document.head.appendChild(css);
  var queued = false;
  function soon() { if (queued) return; queued = true; setTimeout(function () { queued = false; scan(); }, 200); }
  function start() {
    scan();
    new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
    new MutationObserver(function () { var all = document.querySelectorAll(".pwh"); for (var i = 0; i < all.length; i++) { fill(all[i]); tone(all[i]); } })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
