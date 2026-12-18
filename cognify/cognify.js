(function () {
    var STORAGE_KEY = 'cognify-theme';
    var meta = document.querySelector('meta[name="theme-color"]');

    function preferredTheme() {
        var stored = null;
        try { stored = localStorage.getItem(STORAGE_KEY); } catch (error) {}
        if (stored === 'light' || stored === 'dark') return stored;
        var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        return prefersDark ? 'dark' : 'light';
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        if (meta) meta.setAttribute('content', theme === 'light' ? '#f5f5f7' : '#000000');
        var toggle = document.getElementById('cognify-theme-toggle');
        if (toggle) {
            toggle.setAttribute('aria-label', theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
            toggle.textContent = theme === 'light' ? 'Dark' : 'Light';
        }
    }

    function setTheme(theme) {
        applyTheme(theme);
        try { localStorage.setItem(STORAGE_KEY, theme); } catch (error) {}
    }

    applyTheme(preferredTheme());

    function initReveal() {
        var nodes = document.querySelectorAll('.cognify-reveal');
        if (!nodes.length) return;
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            nodes.forEach(function (node) { node.classList.add('is-in'); });
            return;
        }
        if (!('IntersectionObserver' in window)) {
            nodes.forEach(function (node) { node.classList.add('is-in'); });
            return;
        }
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-in');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });
        nodes.forEach(function (node) { observer.observe(node); });
    }

    document.addEventListener('DOMContentLoaded', function () {
        applyTheme(preferredTheme());
        var toggle = document.getElementById('cognify-theme-toggle');
        if (toggle) {
            toggle.addEventListener('click', function () {
                var next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
                setTheme(next);
            });
        }
        initReveal();
    });
}());
