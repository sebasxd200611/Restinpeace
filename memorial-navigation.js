(() => {
    const pages = Array.from(document.querySelectorAll('main section'));
    const nav = document.querySelectorAll('nav a');
    const forest = document.querySelector('a[href$="funnyforesthunt/"]');

    const bench = document.getElementById('bench');
    const originalTitle = document.title;
    const pagePath = id => bench ? (id === 'msn' ? '/missingyou' : '/') : location.pathname;

    function showPage() {
        // Keep old bookmarks working, including the original forest links.
        const hash = location.hash.slice(1);
        if (['entrada', 'cruce', 'izquierda', 'derecha'].includes(hash)) {
            location.replace(forest.href + '#' + hash);
            return;
        }
        const id = hash || (bench && location.pathname === '/missingyou' ? 'msn' : history.state?.page);
        const current = pages.find(page => page.id === id) || pages[0];
        if (hash || history.state?.page !== current.id || location.pathname !== pagePath(current.id)) {
            history.replaceState({ page: current.id }, '', pagePath(current.id) + location.search);
        }
        document.title = current.id === 'msn' ? 'missing you' : originalTitle;
        for (const page of pages) page.hidden = page !== current;
        for (const link of nav) {
            if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        }
        window.scrollTo(0, 0);
    }

    for (const link of document.querySelectorAll('a[href^="#"], #bench')) {
        const page = link === bench ? 'msn' : link.hash.slice(1);
        if (!pages.some(section => section.id === page)) continue;
        link.addEventListener('click', event => {
            if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey
                || event.shiftKey || event.altKey) return;
            event.preventDefault();
            if (history.state?.page !== page) history.pushState({ page }, '', pagePath(page) + location.search);
            showPage();
        });
    }

    window.addEventListener('popstate', showPage);
    window.addEventListener('hashchange', () => {
        if (location.hash) showPage();
    });
    showPage();
})();
