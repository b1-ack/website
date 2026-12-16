const api = 'https://api.b1ack.net';
const form = document.querySelector('#lookup');
const input = document.querySelector('#target');
const report = document.querySelector('#report');
const message = document.querySelector('#status');
const locale = document.documentElement.lang;
const translations = {
    en: {
        registration: "Registration",
        dates: "Dates",
        servers: "Nameservers",
        statusLabel: "Domain status",
        contacts: "Contacts",
        certificates: "Certificates",
        network: "Network",
        loading: "Search in progress…",
        invalid: "Enter a valid domain or IP address.",
        missing: "No registration record found.",
        unavailable: "Service unavailable. Try again later.",
        partial: "Registration data is unavailable. Showing the available results.",
        created: "Created",
        updated: "Updated",
        expires: "Expires",
        registrar: "Registrar",
        country: "Country",
        nameLabel: "Name",
        address: "Address",
        refresh: "Refresh",
        empty: "No records",
        failed: "Unavailable",
        hideContacts: "Hide contacts",
        showContacts: "Show contacts",
        issuer: "Issuer",
        validFrom: "Valid from",
        validTo: "Valid until",
        organization: "Organization",
        phone: "Phone",
        registry: "Registration data",
        certNote: "Public certificate log, not a live TLS check.",
        domainLabel: "Domain",
        subdomainTitle: "Subdomains",
        dbUpdated: "Registry updated",
        stateLabel: "Status",
        typeLabel: "Type",
    },
    ru: {
        registration: "Регистрация",
        dates: "Важные даты",
        servers: "Серверы имён",
        statusLabel: "Статус домена",
        contacts: "Контакты",
        certificates: "Сертификаты",
        network: "Сеть",
        loading: "Идёт поиск…",
        invalid: "Введите корректный домен или IP-адрес.",
        missing: "Регистрационная запись не найдена.",
        unavailable: "Сервис недоступен. Попробуйте позже.",
        partial: "Данные о регистрации недоступны. Показаны только полученные сведения.",
        created: "Создан",
        updated: "Обновлён",
        expires: "Истекает",
        registrar: "Регистратор",
        country: "Страна",
        nameLabel: "Имя",
        address: "Адрес",
        refresh: "Обновить",
        empty: "Нет записей",
        failed: "Недоступно",
        hideContacts: "Скрыть контакты",
        showContacts: "Показать контакты",
        issuer: "Издатель",
        validFrom: "Действует с",
        validTo: "Действует до",
        organization: "Организация",
        phone: "Телефон",
        registry: "Данные реестра",
        certNote: "Данные из открытого журнала. Текущий сертификат сервера может отличаться.",
        domainLabel: "Домен",
        subdomainTitle: "Поддомены",
        dbUpdated: "Обновление базы RDAP",
        stateLabel: "Статус",
        typeLabel: "Тип",
    },
    de: {
        registration: "Registrierung",
        dates: "Wichtige Daten",
        servers: "Nameserver",
        statusLabel: "Domainstatus",
        contacts: "Kontakte",
        certificates: "Zertifikate",
        network: "Netzwerk",
        loading: "Suche läuft…",
        invalid: "Gültige Domain oder IP-Adresse eingeben.",
        missing: "Kein Eintrag gefunden.",
        unavailable: "Dienst nicht verfügbar. Bitte später erneut versuchen.",
        partial: "Registrierungsdaten sind nicht verfügbar. Die verfügbaren Ergebnisse werden angezeigt.",
        created: "Erstellt",
        updated: "Aktualisiert",
        expires: "Ablauf",
        registrar: "Registrar",
        country: "Land",
        nameLabel: "Name",
        address: "Adresse",
        refresh: "Aktualisieren",
        empty: "Keine Einträge",
        failed: "Nicht verfügbar",
        hideContacts: "Kontakte ausblenden",
        showContacts: "Kontakte anzeigen",
        issuer: "Aussteller",
        validFrom: "Gültig ab",
        validTo: "Gültig bis",
        organization: "Organisation",
        phone: "Telefon",
        registry: "Registerdaten",
        certNote: "Öffentliches Zertifikatsprotokoll, keine Live-TLS-Prüfung.",
        domainLabel: "Domain",
        subdomainTitle: "Subdomains",
        dbUpdated: "RDAP-Aktualisierung",
        stateLabel: "Status",
        typeLabel: "Typ",
    },
    fr: {
        registration: "Enregistrement",
        dates: "Dates clés",
        servers: "Serveurs de noms",
        statusLabel: "Statut du domaine",
        contacts: "Contacts",
        certificates: "Certificats",
        network: "Réseau",
        loading: "Recherche en cours…",
        invalid: "Saisissez un domaine ou une adresse IP valide.",
        missing: "Aucun enregistrement trouvé.",
        unavailable: "Service indisponible. Réessayez plus tard.",
        partial: "Les données d’enregistrement sont indisponibles. Seuls les résultats disponibles sont affichés.",
        created: "Création",
        updated: "Modification",
        expires: "Expiration",
        registrar: "Bureau d’enregistrement",
        country: "Pays",
        nameLabel: "Nom",
        address: "Adresse",
        refresh: "Actualiser",
        empty: "Aucun résultat",
        failed: "Indisponible",
        hideContacts: "Masquer les contacts",
        showContacts: "Afficher les contacts",
        issuer: "Émetteur",
        validFrom: "Valide depuis",
        validTo: "Valide jusqu’au",
        organization: "Organisation",
        phone: "Téléphone",
        registry: "Données du registre",
        certNote: "Journal public des certificats, sans vérification TLS en direct.",
        domainLabel: "Domaine",
        subdomainTitle: "Sous-domaines",
        dbUpdated: "Mise à jour RDAP",
        stateLabel: "Statut",
        typeLabel: "Type",
    },
    ka: {
        registration: "რეგისტრაცია",
        dates: "მნიშვნელოვანი თარიღები",
        servers: "სახელთა სერვერები",
        statusLabel: "დომენის სტატუსი",
        contacts: "კონტაქტები",
        certificates: "სერტიფიკატები",
        network: "ქსელი",
        loading: "მიმდინარეობს ძიება…",
        invalid: "შეიყვანეთ სწორი დომენი ან IP მისამართი.",
        missing: "ჩანაწერი ვერ მოიძებნა.",
        unavailable: "სერვისი მიუწვდომელია. სცადეთ მოგვიანებით.",
        partial: "რეგისტრაციის მონაცემები მიუწვდომელია. ნაჩვენებია მხოლოდ მიღებული ინფორმაცია.",
        created: "შეიქმნა",
        updated: "განახლდა",
        expires: "ვადა იწურება",
        registrar: "რეგისტრატორი",
        country: "ქვეყანა",
        nameLabel: "სახელი",
        address: "მისამართი",
        refresh: "განახლება",
        empty: "ჩანაწერები არ არის",
        failed: "მიუწვდომელია",
        hideContacts: "კონტაქტების დამალვა",
        showContacts: "კონტაქტების ჩვენება",
        issuer: "გამცემი",
        validFrom: "მოქმედებს",
        validTo: "ვადა",
        organization: "ორგანიზაცია",
        phone: "ტელეფონი",
        registry: "რეესტრის მონაცემები",
        certNote: "საჯარო ჟურნალის მონაცემები. სერვერის მიმდინარე სერტიფიკატი შეიძლება განსხვავდებოდეს.",
        domainLabel: "დომენი",
        subdomainTitle: "ქვედომენები",
        dbUpdated: "RDAP განახლდა",
        stateLabel: "სტატუსი",
        typeLabel: "ტიპი",
    },
};
const {
    registration, dates, servers, statusLabel, contacts, certificates, network,
    loading, invalid, missing, unavailable, partial, created, updated, expires,
    registrar, country, nameLabel, address, refresh, empty, failed,
    hideContacts, showContacts,
    issuer, validFrom, validTo, organization, phone, registry, certNote,
    subdomainTitle, domainLabel, dbUpdated, stateLabel, typeLabel,
} = translations[locale];

function element(parent, tag, text, style) {
    const node = document.createElement(tag);
    if (style) node.className = style;
    if (text != null) node.textContent = text;
    parent.append(node);
    return node;
}

function card(parent, title, wide = false) {
    const section = element(parent, 'section', null, wide ? 'card wide' : 'card');
    element(section, 'h3', title, 'card-title');
    return section;
}

function appendLinks(parent, values) {
    values.forEach((value, index) => {
        if (index) parent.append(', ');
        element(parent, 'button', value, 'ip-link').onclick = () => search(value);
    });
}

function table(parent, title, rows, wide = false) {
    const entries = rows.filter(([, value]) => value != null && value !== '');
    if (!entries.length) return;
    const list = element(card(parent, title, wide), 'dl');
    for (const [key, value] of entries) {
        const row = element(list, 'div');
        element(row, 'dt', key);
        const cell = element(row, 'dd');
        if (!Array.isArray(value)) cell.textContent = value;
        else if (!value.length) cell.textContent = empty;
        else appendLinks(cell, value);
    }
}

function date(value) {
    const time = new Date(value);
    return isNaN(time) ? value : time.toLocaleString(locale);
}

function contactRows(entity) {
    const labels = { fn: nameLabel, org: organization, email: 'Email', tel: phone, adr: address, url: 'URL' };
    return (entity.vcardArray?.[1] || []).filter(([key]) => Object.hasOwn(labels, key))
        .map(([key, params, , value]) => [labels[key], Array.isArray(value)
            ? value.flat().filter(Boolean).join(', ') || params?.label : value]);
}

function addPingFlag(parent, country) {
    const code = country.toLowerCase();
    const flag = element(parent, 'img');
    flag.alt = '';
    const unknown = '../img/icons/flags/unknown.svg';
    flag.onerror = () => {
        flag.onerror = null;
        flag.src = unknown;
    };
    flag.src = /^[a-z]{2}$/.test(code) ? '../img/icons/flags/' + code + '.svg' : unknown;
}

async function showPing(panels, host, signal) {
    const [place, result, yes, no, rateLimit] = {
        ru: ['Страна, город', 'Результат', 'Есть ответ', 'Нет ответа', 'Лимит проверок Globalping исчерпан. Попробуйте позже.'],
        en: ['Country, city', 'Result', 'Reply', 'No reply', 'Globalping limit reached. Try again later.'],
        de: ['Land, Stadt', 'Ergebnis', 'Antwort', 'Keine Antwort', 'Globalping-Limit erreicht. Bitte später erneut versuchen.'],
        fr: ['Pays, ville', 'Résultat', 'Réponse', 'Sans réponse', 'Limite Globalping atteinte. Réessayez plus tard.'],
        ka: ['ქვეყანა, ქალაქი', 'შედეგი', 'პასუხია', 'პასუხი არ არის', 'Globalping-ის ლიმიტი ამოიწურა. სცადეთ მოგვიანებით.']
    }[locale];
    const section = element(panels, 'div', null, 'card wide ping-results');
    const progress = element(section, 'p', loading);
    progress.setAttribute('role', 'status');
    const stop = AbortSignal.any([signal, AbortSignal.timeout(35000)]);
    const endpoint = 'https://api.globalping.io/v1/measurements';
    const waiting = new Map();
    async function request(path, options = {}) {
        const response = await fetch(endpoint + path, {
            signal: stop, credentials: 'omit', referrerPolicy: 'no-referrer', ...options
        });
        if (!response.ok) throw response;
        return response.json();
    }
    try {
        const { id } = await request('', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                type: 'ping', target: host, limit: 20, inProgressUpdates: true,
                measurementOptions: { packets: 4, ipVersion: host.includes(':') ? 6 : 4 }
            })
        });
        if (!id) throw new Error();
        const grid = element(section, 'table');
        const header = element(element(grid, 'thead'), 'tr');
        for (const label of [place, result, 'RTT min / avg / max (ms)', 'IP']) {
            element(header, 'th', label).scope = 'col';
        }
        const body = element(grid, 'tbody');
        const regions = new Intl.DisplayNames([locale], { type: 'region' });
        const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
        function addRow(node, { country: code, city }) {
            const row = element(body, 'tr');
            const location = element(row, 'td');
            let name = code;
            addPingFlag(location, code || '');
            if (/^[a-z]{2}$/i.test(code)) {
                name = regions.of(code.toUpperCase()) || code;
            }
            element(location, 'span', [name, city].filter(Boolean).join(', '));
            const status = element(row, 'td');
            const loader = element(status, 'span', null, 'ping-loader');
            loader.setAttribute('role', 'img');
            loader.setAttribute('aria-label', loading);
            for (let i = 0; i < 10; i++) {
                element(loader, 'span').style.animationDelay = (i * 100 - 1000) + 'ms';
            }
            waiting.set(node, {
                status,
                rtt: element(row, 'td', '—'),
                ip: element(row, 'td', '—')
            });
        }
        let count = 0;
        while (true) {
            await new Promise(resolve => setTimeout(resolve, 1000));
            stop.throwIfAborted();
            const measurement = await request('/' + encodeURIComponent(id), { cache: 'no-cache' });
            const { results, status: state } = measurement;
            while (count < results.length) {
                addRow(count, results[count].probe);
                count++;
            }
            for (const [node, { status, rtt, ip }] of waiting) {
                const reply = results[node]?.result;
                if (state === 'in-progress' && (!reply || reply.status === 'in-progress')) continue;
                waiting.delete(node);
                ip.textContent = reply?.resolvedAddress || '—';
                if (reply?.status !== 'finished' || !reply.stats?.total) {
                    status.textContent = failed;
                    continue;
                }
                const { rcv, total, min, avg, max } = reply.stats;
                status.textContent = (rcv ? '✓ ' + yes : '✕ ' + no) + ' ' + rcv + '/' + total;
                if (rcv && [min, avg, max].every(Number.isFinite)) {
                    rtt.textContent = [min, avg, max].map(number.format).join(' / ');
                }
            }
            if (state !== 'in-progress') {
                if (!count || state !== 'finished') throw new Error();
                break;
            }
            progress.textContent = (count - waiting.size) + ' / ' + (measurement.probesCount || count);
        }
        progress.remove();
    } catch (error) {
        if (signal.aborted) return;
        progress.textContent = error?.status === 429 ? rateLimit : 'Globalping · ' + failed;
        for (const { status } of waiting.values()) status.textContent = failed;
    }
}

function currentTab() {
    return location.hash.split('/')[1] || 'whois';
}

function setReportUrl(host, tab, replace = false) {
    const hash = '#' + host + '/' + tab;
    if (location.hash !== hash) {
        if (replace) history.replaceState(null, '', hash);
        else history.pushState(null, '', hash);
    }
    for (const link of document.querySelectorAll('.nav-lang-btn')) link.hash = hash;
}

let activeReport;

function render(data, host, lookupError = '') {
    const { hosts: hostRecords, subdomains: published, ptr, ...rdap } = data;
    const subdomains = Array.isArray(published) ? published.filter(item => item?.host) : [];
    const hosts = Array.isArray(hostRecords) ? hostRecords.filter(Boolean) : [];
    const domain = data.ldhName || data.unicodeName;
    const entities = data.entities || [];
    const provider = entities.find(item => item.roles?.includes('registrar'));
    const ns = (data.nameservers || []).map(item => [item.ldhName || item.unicodeName,
        Object.values(item.ipAddresses || {}).flat().join(', ') || 'NS']);
    const events = { registration: created, 'last changed': updated, expiration: expires, 'last update of RDAP database': dbUpdated };
    const dateRows = (data.events || []).map(event => [events[event.eventAction] || event.eventAction, date(event.eventDate)]);
    const status = Array.isArray(data.status) ? data.status.join('\n') : data.status;
    element(report, 'h2', host);
    const nav = element(report, 'div', null, 'report-nav');
    const panels = element(report, 'div', null, 'panels');
    function dns() {
        for (const item of hosts) {
            table(panels, item.host, [['IPv4', item.ipv4 ?? failed], ['IPv6', item.ipv6 ?? failed]]);
        }
        if (ptr !== undefined) table(panels, 'Reverse DNS', [['PTR', ptr ?? failed]], true);
        table(panels, servers, ns);
        if (subdomains.length) {
            const list = element(card(panels, subdomainTitle, true), 'dl');
            for (const item of subdomains) {
                const row = element(list, 'div');
                const title = element(row, 'dt');
                element(title, 'button', item.host, 'ip-link').onclick = () => search(item.host);
                const cell = element(row, 'dd');
                for (const [label, values] of [['IPv4', item.ipv4], ['IPv6', item.ipv6]]) {
                    const line = element(cell, 'div', label + ': ');
                    if (!values?.length) line.append(values ? empty : failed);
                    appendLinks(line, values || []);
                }
            }
        }
    }
    function tls() {
        element(card(panels, 'Certificate Transparency', true), 'p', certNote);
        for (const item of hosts) {
            if (!item.certificates?.length) element(card(panels, item.host), 'p', item.certificates ? empty : failed);
            for (const cert of item.certificates || []) {
                table(panels, item.host, [['DNS', cert.names?.join(', ')], [issuer, cert.issuer],
                    [validFrom, date(cert.from)], [validTo, date(cert.to)], ['SHA-256', cert.sha256]]);
            }
        }
    }
    function summary() {
        if (lookupError) element(panels, 'p', lookupError, 'card wide');
        if (domain) {
            table(panels, registration, [[domainLabel, domain], ['ID', data.handle],
                [registrar, provider && contactRows(provider).find(([key]) => key === nameLabel)?.[1]],
                ['IANA ID', provider?.publicIds?.[0]?.identifier], ['WHOIS', data.port43 || provider?.port43],
                ['RDAP', data.links?.find(link => link.rel === 'related')?.href]]);
        } else if (data.startAddress) {
            table(panels, network, [['IP', host], [nameLabel, data.name], ['ID', data.handle],
                [address, data.startAddress + ' – ' + data.endAddress], [country, data.country],
                ['CIDR', data.cidr0_cidrs?.map(c => (c.v4prefix || c.v6prefix) + '/' + c.length).join(', ')],
                [stateLabel, status], [typeLabel, data.type]]);
        }
        table(panels, dates, dateRows);
        dns();
        if (domain) table(panels, statusLabel, [[stateLabel, status], ['DNSSEC', data.secureDNS?.delegationSigned]]);
        for (const note of data.remarks || []) element(card(panels, note.title || registry), 'p', note.description?.join(' '));
        if (entities.length) {
            const group = element(panels, 'details', null, 'card wide');
            const toggle = element(group, 'summary', showContacts);
            group.ontoggle = () => { toggle.textContent = group.open ? hideContacts : showContacts; };
            function contact(entity) {
                table(group, entity.roles?.join(', ') || contacts, [['ID', entity.handle], ...contactRows(entity)]);
                entity.entities?.forEach(contact);
            }
            entities.forEach(contact);
        }
    }
    const lookupSignal = pending.signal;
    let pingController;
    const tabs = new Map();
    function view(key, label, draw) {
        const button = element(nav, 'button', label, 'generate-btn');
        button.onclick = () => selectTab(key);
        tabs.set(key, () => {
            for (const item of nav.querySelectorAll('button:not(.reload)')) item.setAttribute('aria-pressed', String(item === button));
            pingController?.abort();
            panels.replaceChildren();
            draw();
        });
        return button;
    }
    function selectTab(key, replace = false) {
        if (!tabs.has(key)) key = 'whois';
        setReportUrl(host, key, replace);
        tabs.get(key)();
    }
    view('whois', 'Whois', summary);
    view('rdap', 'RDAP', () => element(card(panels, registry, true), 'pre', lookupError || JSON.stringify(rdap, null, 2)));
    if (hosts.length || ns.length || subdomains.length || ptr !== undefined) view('dns', 'DNS', dns);
    if (hosts.length) {
        view('certificates', certificates, tls);
    }
    view('ping', 'Ping', () => {
        pingController = new AbortController();
        showPing(panels, host, AbortSignal.any([lookupSignal, pingController.signal]));
    }).classList.add('ping');
    const reload = element(nav, 'button', null, 'generate-btn reload');
    reload.title = refresh;
    reload.setAttribute('aria-label', refresh);
    reload.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/></svg>';
    reload.onclick = () => lookup(host);
    activeReport = { host, selectTab };
    selectTab(currentTab(), true);
}

function hostname(value) {
    const input = value.trim().replace(/^(?:[a-z][a-z0-9+.-]*:)?\/\//i, '').split(/[/?#]/)[0];
    if (!input || /[\s@%\\]/.test(input)) throw new Error();
    const bare = !input.startsWith('[') && input.split(':').length > 2;
    const host = new URL('https://' + (bare ? '[' + input + ']' : input)).hostname.replace(/\.$/, '');
    if (host.startsWith('[')) return host.slice(1, -1);
    if (!host.includes('.') || host.length > 253 || !host.split('.').every(
        part => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(part))) throw new Error();
    if (/^[\d.]+$/.test(host) && host !== input.replace(/:\d+$/, '').replace(/\.$/, '')) throw new Error();
    return host;
}

async function dnsRecords(host, type, signal) {
    try {
        const response = await fetch('https://dns.google/resolve?name=' + encodeURIComponent(host) + '&type=' + type, {
            signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store'
        });
        if (!response.ok) return null;
        const data = await response.json();
        if (data.Status === 3) return [];
        if (data.Status !== 0) return null;
        const code = { A: 1, AAAA: 28, PTR: 12 }[type];
        return [...new Set((data.Answer || []).filter(row => row.type === code).map(row => row.data.replace(/\.$/, '')))];
    } catch {
        return null;
    }
}

function reverseName(ip) {
    if (/^\d+(?:\.\d+){3}$/.test(ip)) return ip.split('.').reverse().join('.') + '.in-addr.arpa';
    if (!ip.includes(':')) return null;
    const [left, right = []] = ip.split('::').map(side => side ? side.split(':') : []);
    const groups = [...left, ...Array(8 - left.length - right.length).fill('0'), ...right];
    return groups.map(group => group.padStart(4, '0')).join('').split('').reverse().join('.') + '.ip6.arpa';
}

const lookupSection = form.closest('.lookup');
let pending;
async function lookup(host) {
    activeReport = null;
    lookupSection.classList.add('submitted');
    pending?.abort();
    const controller = new AbortController();
    pending = controller;
    input.value = host;
    report.replaceChildren();
    message.textContent = loading;
    const timeout = AbortSignal.timeout(18000);
    try {
        const reverse = reverseName(host);
        const [response, ptr] = await Promise.all([
            fetch(api + '/whois/' + host + '?format=json', {
                signal: AbortSignal.any([controller.signal, timeout]), cache: 'no-store'
            }).catch(() => null),
            reverse ? dnsRecords(reverse, 'PTR', AbortSignal.any([controller.signal, AbortSignal.timeout(4000)])) : undefined
        ]);
        const payload = await response?.json().catch(() => null);
        const data = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
        if (reverse) data.ptr = ptr;
        if (pending !== controller) return;
        message.textContent = response?.ok ? '' : response?.status === 404 ? missing :
            response?.status === 400 ? invalid : unavailable;
        const hasRecord = data.objectClassName || data.ldhName || data.unicodeName ||
            data.startAddress || data.nameservers?.length || data.events?.length || data.entities?.length;
        const hasResults = data.hosts?.length || data.subdomains?.length || ptr?.length;
        if (reverse || hasRecord || hasResults) {
            if (hasResults && !hasRecord) message.textContent = partial;
            render(data, host);
        } else {
            const reason = message.textContent || (payload === data && !Object.keys(data).length ? missing : unavailable);
            message.textContent = '';
            render({}, host, reason);
        }
    } catch {
        if (pending === controller) message.textContent = unavailable;
    }
}

function search(value, remember = true) {
    let host;
    try {
        host = hostname(value);
    } catch {
        pending?.abort();
        pending = null;
        message.textContent = invalid;
        input.focus();
        return;
    }
    if (remember) saveSearch(host);
    const tab = currentTab();
    if (!remember && activeReport?.host === host && pending) {
        activeReport.selectTab(tab, true);
        return;
    }
    setReportUrl(host, tab, !remember);
    lookup(host);
}

function restore() {
    if (location.hash) {
        try { search(decodeURIComponent(location.hash.slice(1).split('/')[0]), false); }
        catch { message.textContent = invalid; }
    } else {
        pending?.abort();
        pending = null;
        activeReport = null;
        input.value = message.textContent = '';
        for (const link of document.querySelectorAll('.nav-lang-btn')) link.hash = '';
        lookupSection.classList.remove('submitted');
        report.replaceChildren();
    }
}

document.querySelector('#clear-target').onclick = () => {
    input.value = '';
    input.focus();
};

form.onsubmit = event => {
    event.preventDefault();
    search(input.value);
};
const historyKey = 'Whois History';
const recent = document.querySelector('#recent');
const myIp = document.querySelector('#my-ip');
const copyStatus = document.querySelector('#copy-status');
const [copyHint, copied, copyError] = {
    en: ['Copy and search', 'Copied', 'Could not copy'],
    ru: ['Скопировать и найти', 'Скопировано', 'Не удалось скопировать'],
    de: ['Kopieren und suchen', 'Kopiert', 'Kopieren fehlgeschlagen'],
    fr: ['Copier et rechercher', 'Copié', 'Échec de la copie'],
    ka: ['კოპირება და ძიება', 'დაკოპირდა', 'კოპირება ვერ მოხერხდა']
}[locale];

function readSearches() {
    try {
        const saved = JSON.parse(localStorage.getItem(historyKey));
        return Array.isArray(saved) ? saved.filter(item => typeof item === 'string').slice(0, 10) : [];
    } catch {
        return [];
    }
}

let searches = readSearches();
function showSearches() {
    recent.replaceChildren();
    for (const host of searches) {
        if (host !== myIp.textContent) element(recent, 'button', host).title = copyHint;
    }
}

function saveSearch(host) {
    searches = [host, ...searches.filter(item => item !== host)].slice(0, 10);
    try {
        localStorage.setItem(historyKey, JSON.stringify(searches));
    } catch {
    }
    showSearches();
}

let copyTimer;
async function copyHost(host) {
    try {
        await navigator.clipboard.writeText(host);
        copyStatus.textContent = '✓ ' + copied + '!';
    } catch {
        copyStatus.textContent = copyError;
    }
    const anchor = [myIp, ...recent.children].find(button => button.textContent === host && !button.parentElement.hidden);
    if (!anchor) {
        copyStatus.textContent = '';
        return;
    }
    copyStatus.style.top = (anchor.offsetTop - 35) + 'px';
    copyStatus.style.left = (anchor.offsetLeft + anchor.offsetWidth / 2) + 'px';
    for (const animation of copyStatus.getAnimations()) animation.currentTime = 0;
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { copyStatus.textContent = ''; }, 2000);
}

recent.onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    const host = button.textContent;
    copyHost(host);
    search(host);
};
myIp.onclick = () => {
    input.value = myIp.textContent;
    input.focus();
    copyHost(input.value);
};
showSearches();
fetch(api + '/ip', { cache: 'no-store' }).then(response => {
    if (!response.ok) throw new Error();
    return response.json();
}).then(({ ip }) => {
    if (typeof ip !== 'string' || !/^[a-f0-9:.]+$/i.test(ip)) return;
    const value = hostname(ip);
    if (!value.includes(':') && !/^\d+(?:\.\d+){3}$/.test(value)) return;
    myIp.textContent = value;
    myIp.parentElement.hidden = false;
    showSearches();
}).catch(() => {});
window.addEventListener('hashchange', restore);
restore();
