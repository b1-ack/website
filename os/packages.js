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
    let catalog;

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

    async function localPackages(signal) {
        if (catalog) return catalog;
        const response = await fetch('../deb/packages.list', { signal });
        if (!response.ok) throw new Error();
        const text = await response.text();
        const rows = text.split(/^Package: /m).slice(1).map(block => ({
            name: block.split(/\r?\n/, 1)[0].trim(),
            version: block.match(/^Version: (.+)$/m)?.[1],
            arch: block.match(/^Architecture: (.+)$/m)?.[1],
            component: block.match(/^Component: (.+)$/m)?.[1],
            directory: block.match(/^Directory: (.+)$/m)?.[1].trim(),
            filename: block.match(/^(?:Filename|Path): (.+)$/m)?.[1],
            description: block.match(/^Description: (.+)$/m)?.[1],
            maintainer: block.match(/^Maintainer: (.+)$/m)?.[1]
        }));
        if (!rows.length) throw new Error();
        catalog = rows;
        return rows;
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
        const info = packages?.[row.name]?.unstable?.[row.version];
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
                if (!signal.aborted) content.textContent = labels.error + ' Debian Sid';
            } finally {
                loading = false;
            }
        }
        details.addEventListener('toggle', onToggle);
    }

    function packageRow(row, sid, signal) {
        const details = element('details', '');
        const summary = element('summary', '');
        for (const value of [row.name, row.version, row.arch, row.component]) {
            summary.append(element('span', value || '—'));
        }
        const info = element('dl', '');
        for (const [label, value] of [
            [repo.getAttribute('aria-label'), sid ? 'Debian Sid' : 'B1ackOS'],
            [labels.directory, sid ? labels.loading : row.directory],
            [labels.file, sid ? null : (row.filename || (row.directory ? null : labels.missing))],
            [field.options[1].text, row.maintainer],
            [labels.description, row.description]
        ]) {
            if (!value) continue;
            const content = element('dd', value);
            if (sid && label === labels.directory) {
                lazyDebianDirectory(details, content, row, signal);
            } else if (label === labels.directory) {
                const link = element('a', value);
                link.href = '../deb/' + value.replace(/\/+$/, '') + '/';
                content.replaceChildren(link);
            }
            info.append(element('dt', label), content);
        }
        if (sid) {
            const link = element('a', 'Debian Sid');
            link.href = 'https://packages.debian.org/sid/' + encodeURIComponent(row.name);
            const value = element('dd', '');
            value.append(link);
            info.append(element('dt', labels.link), value);
        }
        details.append(summary, info);
        return details;
    }

    // Match the whole name when a wildcard is present. All other characters are literal.
    function namePattern(query) {
        const parts = query.split(/\*+/);
        const prefix = parts.shift();
        const suffix = parts.pop();
        return name => {
            if (!name.startsWith(prefix) || !name.endsWith(suffix)) return false;
            let cursor = prefix.length;
            for (const part of parts) {
                const position = name.indexOf(part, cursor);
                if (position < 0) return false;
                cursor = position + part.length;
            }
            return cursor <= name.length - suffix.length;
        };
    }

    // Cache the archive index for this page only. Madison filters it to unstable.
    let maintainerIndex;
    async function searchArchive(params, offset, signal, matches) {
        if (!maintainerIndex) {
            const response = await fetch('https://mirrors.xtom.com/debian/indices/Maintainers.gz', { signal });
            if (!response.ok) throw new Error();
            const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
            maintainerIndex = await new Response(stream).text();
        }

        const byName = params.get('field') === 'name';
        const names = new Map();
        let next = null;
        let skipped = 0;
        for (const [, name, maintainer] of maintainerIndex.matchAll(/^([a-z0-9.+-]+)[ \t]+(.+)$/gm)) {
            if (!matches(byName ? name : maintainer.toLowerCase())) continue;
            if (skipped++ < offset) continue;
            if (names.size === 40) {
                next = offset + names.size;
                break;
            }
            names.set(name, maintainer);
        }
        const rows = [];
        if (!names.size) return { rows, next };
        const filters = new URLSearchParams({ package: [...names.keys()].join(' '), s: 'unstable', f: 'json' });
        const versions = await fetch('https://api.ftp-master.debian.org/madison?' + filters, { signal });
        if (!versions.ok) throw new Error();
        const [packages] = await versions.json();
        for (const [name, maintainer] of names) {
            for (const [version, info] of Object.entries(packages?.[name]?.unstable || {})) {
                rows.push({ name, version, maintainer, component: info.component, arch: info.architectures.join(' ') });
            }
        }
        return { rows, next };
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
        let remaining;
        let next = params.get('q') && repo.value !== 'local' ? 0 : null;
        const includeLocal = repo.value !== 'sid';
        const errors = [];
        const selected = params.get('arch');

        const term = params.get('q');
        const wildcard = params.get('field') === 'name' && term.includes('*');
        const matches = wildcard ? namePattern(term) : value => value.includes(term);
        // Debian's web search does not interpret shell patterns.
        let useArchive = wildcard;
        async function sidPage() {
            if (!useArchive) {
                try {
                    const query = new URLSearchParams(params);
                    query.set('offset', next);
                    const response = await fetch('https://api.b1ack.net/packages?' + query, { signal });
                    if (!response.ok) throw new Error();
                    return await response.json();
                } catch (error) {
                    if (signal.aborted || next) throw error;
                    useArchive = true;
                }
            }
            return searchArchive(params, next, signal, matches);
        }

        // Insert late results without rebuilding expanded rows.
        function insert(batch, sid) {
            for (const row of batch) {
                const item = packageRow(row, sid, signal);
                item.dataset.name = row.name;
                let low = 0;
                let high = rows.childElementCount;
                while (low < high) {
                    const middle = (low + high) >> 1;
                    if (rows.children[middle].dataset.name <= row.name) low = middle + 1;
                    else high = middle;
                }
                rows.insertBefore(item, rows.children.item(low));
            }
        }

        async function loadLocal() {
            if (!remaining) {
                const local = await localPackages(signal);
                remaining = supportedRows(local, selected).filter(row =>
                    matches((row[params.get('field')] || '').toLowerCase())
                );
            }
            insert(remaining.splice(0, 30), false);
        }

        async function loadSid() {
            const data = await sidPage();
            insert(supportedRows(data.rows, selected), true);
            next = data.next ?? null;
        }

        async function load() {
            observer.disconnect();
            status.textContent = labels.loading;
            const jobs = [];
            if (includeLocal && (!remaining || remaining.length)) {
                jobs.push(loadLocal().catch(() => {
                    remaining = [];
                    errors.push(labels.error + ' B1ackOS');
                }));
            }
            if (next !== null) {
                jobs.push(loadSid().catch(() => {
                    next = null;
                    errors.push(labels.error + ' Debian Sid');
                }));
            }
            await Promise.all(jobs);
            if (signal.aborted) return;
            status.textContent = errors.join(' · ');
            if (next !== null || remaining?.length) observer.observe(end);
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
