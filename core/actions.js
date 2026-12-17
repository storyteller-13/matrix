/**
 * Delegated click handling for markup controls.
 * <button data-action="openNotesWindow" data-arg="..."> calls window.openNotesWindow("...").
 * Replaces inline onclick attributes so the CSP can forbid inline script.
 * Apps that bind their own listener and stop propagation (BaseApp dock items) are not double-fired.
 */

(function () {
    function handleAction(e) {
        const el = e.target instanceof Element ? e.target.closest('[data-action]') : null;
        if (!el) return;
        const fn = window[el.dataset.action];
        if (typeof fn !== 'function') return;
        e.preventDefault();
        if (el.dataset.arg !== undefined) {
            fn(el.dataset.arg);
        } else {
            fn();
        }
    }

    /**
     * index.html marks what starts hidden with class="is-boot-hidden" instead of style="display: none;",
     * so the CSP needs no 'unsafe-inline' for styles. The apps read `el.style.display === 'none'`
     * to know what is open, so before any of them runs (this is main.js's first import) the class
     * becomes that same inline display, set through the CSSOM, which the CSP allows.
     */
    function applyBootHidden(root = document) {
        for (const el of root.querySelectorAll('.is-boot-hidden')) {
            el.style.display = 'none';
            el.classList.remove('is-boot-hidden');
        }
    }

    applyBootHidden();
    document.addEventListener('click', handleAction);
    window.Actions = { handleAction, applyBootHidden };
})();
