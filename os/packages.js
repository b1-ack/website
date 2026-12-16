(() => {
    const form = document.getElementById('lookup');
    const input = document.getElementById('target');
    const field = document.getElementById('field');
    const arch = document.getElementById('arch');
    const repo = document.getElementById('repo');
    const results = document.getElementById('results');
    const labels = results.dataset;
    const lookup = form.closest('.lookup');
    let request;
    const repositories = Object.fromEntries(Array.from(repo.options).filter(option => option.value).map(option => [option.value, option.text]));

    const architectures = ['amd64', 'arm64', 'i386'];
    for (const value of architectures) {
        arch.add(new Option(value, value));
    }

    function supportedRows(rows, selected) {
        const filtered = [];
        for (const row of rows) {
            const available = row.arch?.split(/\s+/) || [];
            const supported = architectures.filter(a => available.includes('all') || available.includes(a));
            if (supported.length && (!selected || supported.includes(selected))) {
                filtered.push({ ...row, arch: supported.join(' ') });
            }
        }
        return filtered;
    }

    function element(tag, text) {
        const node = document.createElement(tag);
        node.textContent = text;
        return node;
    }

    async function debianDirectory(row, signal) {
        const params = new URLSearchParams({ package: row.name, s: 'unstable', f: 'json' });
        const response = await fetch('https://api.ftp-master.debian.org/madison?' + params, { signal });
        if (!response.ok) throw new Error();
        const [packages] = await response.json();
        const info = packages?.[row.name]?.[row.component === 'main' ? 'unstable' : 'unstable/' + row.component]?.[row.version];
        if (!info?.source || !info.component) return null;

        const source = info.source;
        const prefix = source.startsWith('lib') ? source.slice(0, 4) : source[0];
        return `pool/${info.component}/${prefix}/${source}/`;
    }

    function lazyDebianDirectory(details, content, row, signal) {
        let loading = false;
        async function onToggle() {
            if (!details.open || loading || signal.aborted) return;
            loading = true;
            content.textContent = labels.loading;
            try {
                const path = await debianDirectory(row, signal);
                if (path) {
                    const link = element('a', path);
                    link.href = 'https://deb.debian.org/debian/' + path;
                    content.replaceChildren(link);
                } else {
                    content.textContent = labels.missing;
                }
                details.removeEventListener('toggle', onToggle);
            } catch {
                if (!signal.aborted) content.textContent = labels.error + ' ' + repositories.sid;
            } finally {
                loading = false;
            }
        }
        details.addEventListener('toggle', onToggle);
    }

    function packageRow(row, source, signal) {
        const base = source === 'dmo' ? 'https://www.deb-multimedia.org/' : '../deb/';
        const sid = source === 'sid';
        const details = element('details', '');
        const summary = element('summary', '');
        for (const value of [row.name, row.version, row.arch, row.component]) {
            summary.append(element('span', value || '—'));
        }
        summary.firstElementChild.append(element('small', repositories[source]));
        const info = element('dl', '');
        for (const [label, value] of [
            [repo.getAttribute('aria-label'), repositories[source]],
            [labels.directory, sid ? labels.loading : row.directory],
            [labels.file, sid ? null : (row.files || (row.directory ? null : labels.missing))],
            [field.options[1].text, row.maintainer],
            [labels.description, row.description]
        ]) {
            if (!value) continue;
            const content = element('dd', value);
            if (sid && label === labels.directory) {
                lazyDebianDirectory(details, content, row, signal);
            } else if (row.files && label === labels.file) {
                content.replaceChildren();
                for (const [architecture, path] of Object.entries(row.files)) {
                    if (arch.value && architecture !== 'all' && architecture !== arch.value) continue;
                    const link = element('a', path.split('/').pop());
                    link.href = base + path;
                    content.append(link, ' ');
                }
            } else if (label === labels.directory) {
                const link = element('a', value);
                link.href = base + value.replace(/\/+$/, '') + '/';
                content.replaceChildren(link);
            }
            info.append(element('dt', label), content);
        }
        if (sid) {
            const link = element('a', repositories.sid);
            link.href = 'https://packages.debian.org/sid/' + encodeURIComponent(row.name);
            const value = element('dd', '');
            value.append(link);
            info.append(element('dt', labels.link), value);
        }
        details.append(summary, info);
        return details;
    }

    function showResults(params, signal) {
        const section = element('section', '');
        const grid = element('div', '');
        grid.className = 'packages';
        const columns = element('div', '');
        columns.className = 'columns';
        for (const label of [field.options[0].text, labels.version, labels.arch, labels.component]) {
            columns.append(element('span', label));
        }
        const rows = element('div', '');
        grid.append(columns, rows);
        const status = element('p', '');
        status.setAttribute('role', 'status');
        const end = element('div', '');
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting && !signal.aborted) load();
        });
        signal.addEventListener('abort', () => observer.disconnect(), { once: true });
        section.append(grid, status, end);
        results.append(section);
        const term = params.get('q');
        const sources = repo.value ? [repo.value] : term ? Object.keys(repositories) : ['local'];
        const offsets = new Map(sources.map(source => [source, 0]));
        const errors = [];

        // Insert late results without rebuilding expanded rows.
        function insert(batch, source) {
            for (const row of batch) {
                const item = packageRow(row, source, signal);
                item.dataset.name = (row.name === term ? '0' : '1') + row.name;
                let low = 0;
                let high = rows.childElementCount;
                while (low < high) {
                    const middle = (low + high) >> 1;
                    if (rows.children[middle].dataset.name <= item.dataset.name) low = middle + 1;
                    else high = middle;
                }
                rows.insertBefore(item, rows.children.item(low));
            }
        }

        async function loadPage(source, offset) {
            const query = new URLSearchParams(params);
            query.set('repo', source);
            query.set('offset', offset);
            try {
                const response = await fetch('https://api.b1ack.net/packages?' + query, { signal });
                if (!response.ok) throw new Error();
                const data = await response.json();
                if (signal.aborted) return;
                insert(supportedRows(data.rows, params.get('arch')), source);
                if (data.next == null) offsets.delete(source);
                else offsets.set(source, data.next);
            } catch {
                offsets.delete(source);
                errors.push(labels.error + ' ' + repositories[source]);
            }
        }

        async function load() {
            observer.disconnect();
            status.textContent = labels.loading;
            await Promise.all([...offsets].map(([source, offset]) => loadPage(source, offset)));
            if (signal.aborted) return;
            status.textContent = errors.join(' · ');
            if (offsets.size) observer.observe(end);
            else if (!rows.childElementCount && !errors.length) status.textContent = labels.empty;
        }
        load();
    }

    const filters = [field, arch, repo];

    function syncLanguages() {
        for (const link of document.querySelectorAll('.nav-lang-btn')) {
            link.setAttribute("href", link.pathname + location.search + location.hash);
        }
    }

    function saveSearch(clear = false) {
        const url = new URL(location.href);
        url.searchParams.delete('all');
        url.hash = '';
        if (!clear) {
            const term = input.value.trim();
            if (!term) url.searchParams.set('all', '');
            const options = new URLSearchParams();
            for (const select of filters) {
                if (select.selectedIndex > 0) options.set(select.id, select.value);
            }
            url.hash = encodeURIComponent(term) + (options.size ? '?' + options : '');
        }
        if (url.href !== location.href) history.pushState(null, '', url);
        syncLanguages();
    }

    function updateField() {
        input.placeholder = field.selectedOptions[0].text;
        input.setAttribute('aria-label', input.placeholder);
        input.setCustomValidity('');
    }

    function restoreSearch() {
        const [term, options] = location.hash.slice(1).split('?', 2);
        const params = new URLSearchParams(options);
        for (const select of filters) {
            select.value = params.get(select.id) || '';
            if (select.selectedIndex < 0) select.selectedIndex = 0;
        }
        updateField();
        try {
            input.value = decodeURIComponent(term);
        } catch {
            input.value = term;
        }
        syncLanguages();
        if (input.value.trim() || new URLSearchParams(location.search).has('all')) {
            search(false);
        } else {
            request?.abort();
            results.replaceChildren();
            lookup.classList.remove('submitted');
        }
    }

    function search(save = true) {
        request?.abort();
        results.replaceChildren();
        const q = input.value.trim().toLowerCase();
        if (!q && repo.value === 'sid') {
            input.setCustomValidity(input.dataset.required);
            input.reportValidity();
            lookup.classList.remove('submitted');
            return;
        }
        if (save) saveSearch();
        request = new AbortController();
        lookup.classList.add('submitted');
        const params = new URLSearchParams({ q, arch: arch.value, field: field.value });
        showResults(params, request.signal);
    }

    input.oninput = () => input.setCustomValidity('');
    window.addEventListener('popstate', restoreSearch);
    restoreSearch();

    form.onsubmit = event => {
        event.preventDefault();
        search();
    };
    for (const select of filters) {
        select.onchange = () => {
            updateField();
            if (lookup.classList.contains('submitted')) search();
        };
    }
    document.getElementById('browse').onclick = () => {
        input.value = '';
        repo.value = '';
        arch.value = '';
        input.setCustomValidity('');
        search();
    };
    document.getElementById('clear-target').onclick = () => {
        request?.abort();
        input.value = '';
        results.replaceChildren();
        lookup.classList.remove('submitted');
        saveSearch(true);
        input.focus();
    };
})();
