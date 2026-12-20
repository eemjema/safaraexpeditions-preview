/* Behaviour of the design pages: header, menu drawer, section bar, tabs, tour filter, price calculator, viewer, film, forms, reveal.
 * Each piece is a small connect() so it can become a Stimulus controller in the Sulu site. */
(function () {
    var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

    var top = $('.top');
    function solid() { if (top) { top.classList.toggle('solid', window.scrollY > 40 || top.hasAttribute('data-always')); } }
    window.addEventListener('scroll', solid, {passive: true});
    solid();

    var drawer = $('#drawer');
    function openDrawer(on) {
        if (!drawer) { return; }
        drawer.classList.toggle('open', on);
        drawer.setAttribute('aria-hidden', on ? 'false' : 'true');
        document.body.classList.toggle('locked', on);
    }
    $$('[data-drawer]').forEach(function (b) { b.addEventListener('click', function () { openDrawer(true); }); });
    $$('[data-drawer-close]').forEach(function (b) { b.addEventListener('click', function () { openDrawer(false); }); });

    var links = $$('.sbar a[href^="#"], .rail a[href^="#"]');
    var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    function spy() {
        var y = window.scrollY + 150, cur = null, best = -1;
        targets.forEach(function (t) {
            var at = t ? t.getBoundingClientRect().top + window.scrollY : -1;
            if (t && at <= y && at > best) { best = at; cur = t.id; }
        });
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2 && targets.length) {
            var last = targets.filter(Boolean).sort(function (a, b) { return a.offsetTop - b.offsetTop; }).pop();
            if (last) { cur = last.id; }
        }
        links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + cur); });
    }
    window.addEventListener('scroll', spy, {passive: true});
    spy();

    $$('[data-tabs]').forEach(function (box) {
        var tabs = $$('[data-t]', box), panes = $$('[data-p]', box);
        function show(k) {
            tabs.forEach(function (t) { t.classList.toggle('on', t.getAttribute('data-t') === k); });
            panes.forEach(function (p) { p.hidden = p.getAttribute('data-p') !== k; });
        }
        tabs.forEach(function (t) { t.addEventListener('click', function () { show(t.getAttribute('data-t')); }); });
        $$('[data-step]', box).forEach(function (b) {
            b.addEventListener('click', function () {
                var keys = tabs.map(function (t) { return t.getAttribute('data-t'); }), on = $('[data-t].on', box), i = keys.indexOf(on ? on.getAttribute('data-t') : keys[0]);
                show(keys[(i + parseInt(b.getAttribute('data-step'), 10) + keys.length) % keys.length]);
            });
        });
        if (tabs[0]) { show(tabs[0].getAttribute('data-t')); }
    });

    $$('[data-filter]').forEach(function (box) {
        var btns = $$('[data-f]', box), cards = $$('[data-g]', box), none = $('.fnone', box);
        function show(f) {
            var n = 0;
            btns.forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-f') === f); });
            cards.forEach(function (c) { var on = f === 'all' || c.getAttribute('data-g') === f; c.classList.toggle('out', !on); if (on) { n++; c.classList.add('in'); } });
            if (none) { none.hidden = n > 0; }
        }
        btns.forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-f')); history.replaceState(null, '', b.getAttribute('data-f') === 'all' ? location.pathname : '#g-' + b.getAttribute('data-f')); }); });
        var m = location.hash.match(/^#g-(\w+)/);
        if (m) { show(m[1]); setTimeout(function () { box.scrollIntoView(); }, 50); }
    });

    $$('[data-calc]').forEach(function (box) {
        var prices = JSON.parse(box.getAttribute('data-calc')), out = $('output', box), n = 2;
        function fmt(v) { return 'USD ' + v.toLocaleString('en-US'); }
        function draw() {
            var p = prices[Math.min(n, prices.length) - 1];
            out.value = n; out.textContent = n;
            $('[data-pp]', box).textContent = fmt(p) + ' per person for ' + n + (n === 1 ? ' traveller' : ' travellers');
            $('[data-tot]', box).textContent = fmt(p * n);
            $$('tr[data-n]').forEach(function (r) { r.classList.toggle('on', parseInt(r.getAttribute('data-n'), 10) === Math.min(n, prices.length)); });
        }
        $$('[data-d]', box).forEach(function (b) { b.addEventListener('click', function () { n = Math.max(1, Math.min(12, n + parseInt(b.getAttribute('data-d'), 10))); draw(); }); });
        draw();
    });

    var lb = document.createElement('div'), list = [], at = 0, timer = null;
    lb.className = 'lb';
    lb.innerHTML = '<button class="x" aria-label="Close">Close ✕</button><button class="pv" aria-label="Previous">‹</button><img alt=""><div class="cap"><b></b><span></span></div><button class="nx" aria-label="Next">›</button>';
    document.body.appendChild(lb);
    function draw() {
        var it = list[at], im = $('img', lb), clone = im.cloneNode();
        clone.src = it.src; im.parentNode.replaceChild(clone, im);
        $('.cap b', lb).textContent = it.cap; $('.cap span', lb).textContent = it.exif;
    }
    function open(items, i, film) {
        list = items; at = i; lb.classList.toggle('film', !!film); draw(); lb.classList.add('open'); document.body.classList.add('locked');
        clearInterval(timer);
        if (film) { timer = setInterval(function () { at = (at + 1) % list.length; draw(); }, 3200); }
    }
    function close() { lb.classList.remove('open'); document.body.classList.remove('locked'); clearInterval(timer); }
    function step(k) { if (lb.classList.contains('open') && list.length) { at = (at + k + list.length) % list.length; draw(); } }
    $('.x', lb).addEventListener('click', close);
    $('.pv', lb).addEventListener('click', function () { step(-1); });
    $('.nx', lb).addEventListener('click', function () { step(1); });
    lb.addEventListener('click', function (ev) { if (ev.target === lb) { close(); } });
    document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape') { close(); openDrawer(false); }
        if (ev.key === 'ArrowRight') { step(1); }
        if (ev.key === 'ArrowLeft') { step(-1); }
    });
    var views = $$('a.view');
    var items = views.map(function (a) { return {src: a.getAttribute('href'), cap: a.getAttribute('data-cap') || '', exif: a.getAttribute('data-exif') || ''}; });
    views.forEach(function (a, i) { a.addEventListener('click', function (ev) { ev.preventDefault(); open(items, i, false); }); });
    $$('[data-film]').forEach(function (b) {
        b.addEventListener('click', function (ev) {
            ev.preventDefault();
            var fs = JSON.parse(b.getAttribute('data-film')).map(function (f) { return {src: f[0], cap: f[1], exif: 'The season film plays here. Stand-in: a slideshow until the reel arrives.'}; });
            open(fs, 0, true);
        });
    });

    $$('[data-form]').forEach(function (f) {
        f.addEventListener('submit', function (ev) { ev.preventDefault(); f.classList.add('done'); $('.sent', f).hidden = false; });
    });

    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) {
            es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
        }, {rootMargin: '0px 0px -8% 0px'});
        $$('.reveal').forEach(function (el) { io.observe(el); });
    } else {
        $$('.reveal').forEach(function (el) { el.classList.add('in'); });
    }
})();
