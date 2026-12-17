/* ==========================================================
   Daara Mafatikhoul Bishri - js/site.js
   Script commun à toutes les pages.
   ========================================================== */
(function () {
    'use strict';

    window.dzReady = true;

    var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* Données de contact (à remplacer par les vraies) */
    var WA_NUMBER = '221770000000';
    var EMAIL = 'contact@daara-bishri.sn';

    function $(sel, root) { return (root || document).querySelector(sel); }
    function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

    /* ---------- 1. En-tête : menu mobile, sous-menu, ombre au défilement ---------- */

    function initHeader() {
        var header = $('.dz-header');
        if (!header) return;

        var toggler = $('.dz-toggler', header);
        var ddList = $all('.dz-dd', header);

        function setMenu(open) {
            header.classList.toggle('menu-open', open);
            if (toggler) {
                toggler.setAttribute('aria-expanded', String(open));
                toggler.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
            }
            if (!open) closeDropdowns();
        }

        function closeDropdowns(except) {
            ddList.forEach(function (dd) {
                if (dd === except) return;
                dd.classList.remove('open');
                var b = $('.dz-dd-btn', dd);
                if (b) b.setAttribute('aria-expanded', 'false');
            });
        }

        if (toggler) {
            toggler.addEventListener('click', function (e) {
                e.stopPropagation();
                setMenu(!header.classList.contains('menu-open'));
            });
        }

        ddList.forEach(function (dd) {
            var btn = $('.dz-dd-btn', dd);
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                var open = !dd.classList.contains('open');
                closeDropdowns(dd);
                dd.classList.toggle('open', open);
                btn.setAttribute('aria-expanded', String(open));
            });
        });

        $all('.dz-menu a', header).forEach(function (a) {
            a.addEventListener('click', function () { setMenu(false); });
        });

        document.addEventListener('click', function (e) {
            if (!header.contains(e.target)) {
                setMenu(false);
                closeDropdowns();
            }
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                setMenu(false);
                closeDropdowns();
            }
        });

        window.addEventListener('resize', function () {
            if (window.innerWidth >= 1100) setMenu(false);
        });
    }

    /* ---------- 2. Défilement : ombre, barre de progression, bouton retour ---------- */

    function initScroll() {
        var header = $('.dz-header');
        var bar = document.createElement('div');
        bar.className = 'dz-progress';
        bar.setAttribute('aria-hidden', 'true');
        document.body.appendChild(bar);

        var topBtn = $('#haut-page');
        if (!topBtn) {
            topBtn = document.createElement('button');
            topBtn.id = 'haut-page';
            topBtn.type = 'button';
            topBtn.setAttribute('aria-label', 'Retour en haut');
            topBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>';
            document.body.appendChild(topBtn);
        }

        var heroBg = $('.dz-hero-bg');
        var ticking = false;

        function update() {
            var y = window.pageYOffset || document.documentElement.scrollTop;
            var max = document.documentElement.scrollHeight - window.innerHeight;
            if (header) header.classList.toggle('scrolled', y > 10);
            bar.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';
            topBtn.classList.toggle('show', y > 500);
            if (heroBg && !REDUCE && y < window.innerHeight) {
                heroBg.style.marginTop = (y * 0.18) + 'px';
            }
            ticking = false;
        }

        window.addEventListener('scroll', function () {
            if (!ticking) {
                ticking = true;
                window.requestAnimationFrame(update);
            }
        }, { passive: true });

        topBtn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: REDUCE ? 'auto' : 'smooth' });
        });

        update();
    }

    /* ---------- 3. Apparition au défilement ---------- */

    function initReveal() {
        var els = $all('.reveal');
        if (!els.length) return;

        if (REDUCE || !('IntersectionObserver' in window)) {
            els.forEach(function (el) { el.classList.add('visible'); });
            return;
        }

        /* Décalage automatique entre les éléments d'un même groupe */
        $all('.dz-stagger').forEach(function (group) {
            $all('.reveal', group).forEach(function (el, i) {
                el.style.setProperty('--d', (i * 0.12) + 's');
            });
        });

        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (!en.isIntersecting) return;
                en.target.classList.add('visible');
                io.unobserve(en.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        els.forEach(function (el) { io.observe(el); });
    }

    /* ---------- 4. Images manquantes : on garde le fond décoratif ---------- */

    function initImages() {
        function mark(img) {
            var media = img.closest('.dz-card-media, .dz-portrait');
            if (media) media.classList.add('no-img');
            img.style.display = 'none';
        }
        $all('.dz-card-media img, .dz-portrait img').forEach(function (img) {
            img.addEventListener('error', function () { mark(img); });
            if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) mark(img);
        });
    }

    /* ---------- 5. Carrousel de la page Kaggu ---------- */

    function initCarousel() {
        var root = $('.dz-slides');
        if (!root) return;

        var slides = $all('.dz-slide', root);
        var dots = $all('.dz-dots button', root);
        var current = 0;
        var timer = null;

        function show(n) {
            current = (n + slides.length) % slides.length;
            slides.forEach(function (s, k) {
                s.classList.toggle('active', k === current);
                s.setAttribute('aria-hidden', k === current ? 'false' : 'true');
            });
            dots.forEach(function (d, k) {
                d.classList.toggle('active', k === current);
                d.setAttribute('aria-current', k === current ? 'true' : 'false');
            });
        }
        function play() {
            if (REDUCE || timer) return;
            timer = setInterval(function () { show(current + 1); }, 6000);
        }
        function stop() {
            clearInterval(timer);
            timer = null;
        }

        var prev = $('.dz-prev', root);
        var next = $('.dz-next', root);
        if (prev) prev.addEventListener('click', function () { show(current - 1); });
        if (next) next.addEventListener('click', function () { show(current + 1); });
        dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); }); });

        root.addEventListener('mouseenter', stop);
        root.addEventListener('mouseleave', play);
        root.addEventListener('focusin', stop);
        root.addEventListener('focusout', play);
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) stop(); else play();
        });

        var x0 = null;
        root.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
        root.addEventListener('touchend', function (e) {
            if (x0 === null) return;
            var dx = e.changedTouches[0].clientX - x0;
            if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
            x0 = null;
        });

        show(0);
        play();
    }

    /* ---------- 6. FAQ : une seule question ouverte à la fois ---------- */

    function initFaq() {
        var items = $all('.dz-faq details');
        items.forEach(function (d) {
            d.addEventListener('toggle', function () {
                if (!d.open) return;
                items.forEach(function (o) { if (o !== d) o.open = false; });
            });
        });
    }

    /* ---------- 7. Formulaire de contact ---------- */

    function initContactForm() {
        var form = $('#form-contact');
        if (!form) return;

        var fields = {
            nom: $('#nom', form),
            email: $('#email', form),
            sujet: $('#sujet', form),
            message: $('#message', form)
        };
        var merci = $('#merci');

        function check(el) {
            var v = el.value.trim();
            var ok = !!v;
            if (el === fields.email) ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
            el.closest('.dz-field').classList.toggle('invalid', !ok);
            el.setAttribute('aria-invalid', String(!ok));
            return ok;
        }

        Object.keys(fields).forEach(function (k) {
            var el = fields[k];
            el.addEventListener('blur', function () { check(el); });
            el.addEventListener('input', function () {
                if (el.closest('.dz-field').classList.contains('invalid')) check(el);
            });
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var ok = Object.keys(fields).map(function (k) { return check(fields[k]); }).every(Boolean);
            if (!ok) {
                var bad = $('.dz-field.invalid input, .dz-field.invalid select, .dz-field.invalid textarea', form);
                if (bad) bad.focus();
                if (merci) merci.classList.remove('show');
                return;
            }

            var mode = (e.submitter && e.submitter.value) || 'mail';
            var nom = fields.nom.value.trim();
            var mail = fields.email.value.trim();
            var sujet = fields.sujet.value;
            var msg = fields.message.value.trim();
            var texte = msg + '\n\n' + nom + '\n' + mail;

            if (mode === 'wa') {
                var wa = 'Bonjour, ' + sujet + '\n\n' + texte;
                window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(wa), '_blank', 'noopener');
            } else {
                window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(sujet + ' - ' + nom) +
                    '&body=' + encodeURIComponent(texte);
            }

            if (merci) merci.classList.add('show');
            form.reset();
        });
    }

    /* ---------- 8. Soutenir le Daara avec Wave ---------- */

    function initWave() {
        var box = $('#soutenir');
        if (!box) return;

        var link = (box.getAttribute('data-wave-link') || '').trim();
        var numero = (box.getAttribute('data-wave-numero') || '').trim();
        var btns = $all('.montant', box);
        var autre = $('#autre-montant', box);
        var pay = $('#btn-wave', box);
        var msg = $('#wave-msg', box);
        var copier = $('#copier-num', box);
        var montant = 0;

        function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
        function say(text, err) {
            msg.textContent = text;
            msg.classList.toggle('err', !!err);
        }

        btns.forEach(function (b) {
            b.addEventListener('click', function () {
                btns.forEach(function (o) { o.classList.remove('active'); });
                b.classList.add('active');
                montant = parseInt(b.getAttribute('data-m'), 10) || 0;
                autre.value = '';
                say('Montant choisi : ' + fmt(montant) + ' F');
            });
        });

        autre.addEventListener('input', function () {
            btns.forEach(function (o) { o.classList.remove('active'); });
            montant = parseInt(autre.value, 10) || 0;
            say(montant >= 100 ? 'Montant choisi : ' + fmt(montant) + ' F' : '');
        });

        pay.addEventListener('click', function (e) {
            e.preventDefault();
            if (montant < 100) {
                say('Choisissez un montant (100 F minimum).', true);
                return;
            }
            if (link) {
                var url = link + (link.indexOf('?') === -1 ? '?' : '&') + 'amount=' + montant;
                window.open(url, '_blank', 'noopener');
                say('Redirection vers Wave...');
            } else {
                say('Le lien de paiement Wave n\u2019est pas encore configuré. Envoyez ' + fmt(montant) +
                    ' F au numéro Wave ci-dessous.', true);
            }
        });

        copier.addEventListener('click', function () {
            var brut = numero.replace(/\s/g, '');
            function ok() {
                var old = copier.textContent;
                copier.textContent = 'Copié';
                setTimeout(function () { copier.textContent = old; }, 1600);
            }
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(brut).then(ok, function () { say('Copie impossible.', true); });
            } else {
                var t = document.createElement('textarea');
                t.value = brut;
                document.body.appendChild(t);
                t.select();
                try { document.execCommand('copy'); ok(); } catch (err) { say('Copie impossible.', true); }
                document.body.removeChild(t);
            }
        });

        /* Mise en évidence quand on arrive par le lien #soutenir */
        function flash() {
            if (location.hash === '#soutenir') {
                box.classList.remove('flash');
                void box.offsetWidth;
                box.classList.add('flash');
            }
        }
        window.addEventListener('hashchange', flash);
        flash();
    }

    /* ---------- Démarrage ---------- */

    function start() {
        initHeader();
        initScroll();
        initReveal();
        initImages();
        initCarousel();
        initFaq();
        initContactForm();
        initWave();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();
