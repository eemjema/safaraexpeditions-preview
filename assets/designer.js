/* DESIGNER BAR: designer furniture, not the product.
 * A 28px bar injected at the top of every direction: back to the landing page, jumps between the five, the Screens viewer,
 * and the review palette and type pair (assets/palettes.js). Nothing of it is in a page's markup. Inside Screens the frame is the product only. */
(function () {
    /* ?vh=900 pins full-screen sections to that height, for tall review screenshots; ?shot hides this bar. */
    var Q = new URLSearchParams(location.search), VH = parseInt(Q.get('vh'), 10);
    if (VH) {
        var pin = document.createElement('style');
        pin.textContent = '.home,.ch{height:' + VH + 'px!important;min-height:0!important}.d-c .home{height:' + (VH - 76) + 'px!important}.d-d .home{height:auto!important}' +
            '.d-d .home>.ph{height:' + Math.round(VH * .62) + 'px!important}body:not(.d-d) .phead{height:' + Math.round(VH * .68) + 'px!important;min-height:0!important}' +
            '.d-b .phead{height:' + Math.round(VH * .86) + 'px!important}.d-d .phead>.ph{height:' + Math.round(VH * .48) + 'px!important}';
        document.head.appendChild(pin);
    }
    if (Q.has('shot')) {
        var all = document.createElement('style');
        all.textContent = '.reveal{opacity:1!important;transform:none!important;transition:none!important}';
        document.head.appendChild(all);
    }
    if (window.self !== window.top || Q.has('shot')) { return; }
    var SRC = (document.currentScript && document.currentScript.src) || '';
    var HOME = [["a-utulivu", "A \u00b7 Utulivu"], ["b-filamu", "B \u00b7 Filamu"], ["c-herufi", "C \u00b7 Herufi"], ["d-njia-nne", "D \u00b7 Njia Nne"], ["e-lenzi", "E \u00b7 Lenzi"]], PAGES = [["index.html", "Home"], ["safaris.html", "Safaris"], ["safari.html", "A safari"], ["photography.html", "Photography"], ["journal.html", "Journal"], ["journal-post.html", "A journal post"], ["agents.html", "Agents and brands"], ["about.html", "About"], ["contact.html", "Plan your safari"]];
    var css = '.gt-dbar{position:relative;z-index:1000;height:28px;display:flex;align-items:center;gap:14px;padding:0 14px;' +
        'background:#0f0f0e;color:#9b978d;font:10.5px/1 ui-monospace,"SF Mono",Menlo,monospace;letter-spacing:.08em;' +
        'text-transform:uppercase;overflow-x:auto;scrollbar-width:none;white-space:nowrap}' +
        '.gt-dbar::-webkit-scrollbar{display:none}' +
        '.gt-dbar a{color:#9b978d;text-decoration:none}.gt-dbar a:hover{color:#f3efe6}' +
        '.gt-dbar .gt-b{color:#f3efe6;font-weight:600}.gt-dbar .gt-d{color:#d49a7e;border:1px dashed #d49a7e88;padding:3px 6px;border-radius:4px}' +
        '.gt-dbar .gt-on{color:#f3efe6;border-bottom:1px solid #d49a7e;padding-bottom:2px}.gt-dbar .gt-sp{flex:1}' +
        '.gt-sel{display:inline-flex;align-items:center;gap:6px}.gt-sel select{font:inherit;letter-spacing:.02em;text-transform:none;color:#f3efe6;' +
        'background:#1c1b19;border:1px solid #3a3833;border-radius:4px;padding:2px 4px;max-width:230px}' +
        '.gt-sel i{width:30px;height:10px;border-radius:2px;box-shadow:0 0 0 1px #3a3833}.drawer,.lb{top:28px!important}';

    function select(kind, label, list) {
        var cur = document.documentElement.getAttribute('data-' + kind) || 'default';
        return '<label class="gt-sel"><span>' + label + '</span><select data-kind="' + kind + '"><option value="default">Direction default</option>' +
            list.map(function (p) {
                return '<option value="' + p.key + '"' + (cur === p.key ? ' selected' : '') + '>' + p.name + ' · ' + p.source + '</option>';
            }).join('') + '</select>' + (kind === 'palette' ? '<i></i>' : '') + '</label>';
    }

    function swatch(bar) {
        var cur = document.documentElement.getAttribute('data-palette'), i = bar.querySelector('.gt-sel i');
        var p = (window.GT_PALETTES || []).filter(function (x) { return x.key === cur; })[0];
        i.style.display = p ? 'inline-block' : 'none';
        if (p) { i.style.background = 'linear-gradient(90deg,' + p.swatch[0] + ' 0 34%,' + p.swatch[1] + ' 34% 67%,' + p.swatch[2] + ' 67%)'; }
    }

    document.addEventListener('DOMContentLoaded', function () {
        var style = document.createElement('style');
        style.textContent = css;
        document.head.appendChild(style);
        var root = SRC.replace(/assets\/designer\.js.*$/, '');
        var parts = location.pathname.split('/'), here = parts.pop() || 'index.html', dir = parts.pop();
        var bar = document.createElement('div');
        bar.className = 'gt-dbar';
        bar.innerHTML = '<a class="gt-b" href="' + root + 'index.html">← All five designs</a><span class="gt-d">Review</span>' +
            HOME.map(function (h) {
                return '<a href="' + root + 'variants/' + h[0] + '/' + here + '"' + (dir === h[0] ? ' class="gt-on"' : '') + ' title="This page in ' + h[1] + '">' + h[1] + '</a>';
            }).join('') + '<label class="gt-sel"><span>Page</span><select data-page>' + PAGES.map(function (p) {
                return '<option value="' + p[0] + '"' + (p[0] === here ? ' selected' : '') + '>' + p[1] + '</option>';
            }).join('') + '</select></label>' +
            '<a href="' + root + 'screens.html?p=variants/' + dir + '/' + here + '">Screens</a><span class="gt-sp"></span>' +
            select('palette', 'Palette', window.GT_PALETTES || []) + select('font', 'Type', window.GT_FONTS || []);
        document.body.insertBefore(bar, document.body.firstChild);
        swatch(bar);
        bar.querySelector('[data-page]').addEventListener('change', function (ev) { location.href = ev.target.value; });
        Array.prototype.forEach.call(bar.querySelectorAll('select[data-kind]'), function (sel) {
            sel.addEventListener('change', function () {
                window.GT_set(sel.getAttribute('data-kind'), sel.value, true);
                swatch(bar);
            });
        });
    });
})();
