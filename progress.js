(() => {
    const completionKey = 'restinpeace:hidenseek:completedAt';
    const selectionKey = 'restinpeace:activeChapter';
    const chapter = document.createElement('select');
    chapter.id = 'story-chapter';
    chapter.lang = 'en';
    chapter.setAttribute('aria-label', 'Choose chapter');
    chapter.style.cssText = `
        position:fixed; z-index:10; cursor:pointer; color-scheme:dark;
        top:calc(env(safe-area-inset-top, 0px) + 6px);
        right:calc(env(safe-area-inset-right, 0px) + 8px);
        font:13px monospace; color:#e1d7f1; border:1px solid #76668d;
        background:#100e26eb; padding:6px; min-height:34px;
    `;
    const host = document.getElementById('view')?.closest('main') || document.body;
    const root = document.documentElement;
    let completed = false;
    let selected = 2;

    function render() {
        const unlocked = completed ? 2 : 1;
        const active = selected >= 1 && selected <= unlocked && Number.isInteger(selected)
            ? selected : unlocked;
        root.dataset.chapter = String(active);
        if (unlocked === 1) {
            chapter.remove();
            return;
        }
        if (chapter.options.length !== unlocked) {
            chapter.replaceChildren();
            for (let n = 1; n <= unlocked; n++) chapter.add(new Option('Chapter ' + n, String(n)));
        }
        chapter.value = String(active);
        if (!chapter.isConnected) host.append(chapter);
    }
    function refresh() {
        try {
            completed = Number(localStorage.getItem(completionKey)) > 0;
            selected = Number(localStorage.getItem(selectionKey));
        } catch {} // Keep using the current session if storage is blocked.
        render();
    }
    chapter.addEventListener('keydown', event => event.stopPropagation());
    chapter.addEventListener('change', () => {
        selected = Number(chapter.value);
        try { localStorage.setItem(selectionKey, chapter.value); } catch {}
        render();
    });
    window.addEventListener('hidenseek:finished', () => {
        if (completed) return;
        completed = true;
        selected = 2;
        try {
            localStorage.setItem(selectionKey, '2');
            localStorage.setItem(completionKey, String(Date.now()));
        } catch {}
        render();
    });
    window.addEventListener('storage', event => {
        if ([completionKey, selectionKey, null].includes(event.key)) refresh();
    });
    window.addEventListener('pageshow', refresh);
    refresh();
})();
