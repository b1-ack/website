(() => {
    const root = document.getElementById('speedtest');
    const t = root.dataset;
    const meter = document.getElementById('meter');
    const results = document.getElementById('results');
    const status = document.getElementById('status');
    const dial = document.querySelector('#dial svg');
    const labels = Array.from(document.querySelectorAll('#dial span'), el => el.textContent);
    const units = Array.from(document.querySelectorAll('#dial small'), el => el.textContent);
    const values = document.querySelectorAll('#dial strong');
    const [start, copy, share, save] = document.querySelectorAll('#actions button');
    const notice = document.getElementById('notice');
    const locale = document.documentElement.lang;
    const format = new Intl.NumberFormat(locale, {maximumFractionDigits: 2});
    const number = n => Number.isFinite(n) ? format.format(n) : '—';
    const size = n => n >= 1e6 ? n / 1e6 + ' ' + t.mb : n / 1000 + ' ' + t.kb;
    const title = meter.querySelector('h1').textContent;
    let engine, current, phase, samples, ticks = [];

    function element(parent, tag, text, className) {
        const el = document.createElement(tag);
        if (text != null) el.textContent = text;
        if (className) el.className = className;
        parent.append(el);
        return el;
    }

    // Follow the capsule clockwise, leaving a gap for the two end labels.
    function drawDial() {
        const {width: w, height: h} = dial.getBoundingClientRect();
        if (!w || !h) return;
        const radius = h / 2 - 2;
        const straight = w - h;
        const gap = Math.min(w / 6, straight / 2);
        const length = 2 * (straight - gap) + 2 * Math.PI * radius;
        const count = Math.max(40, Math.round(length / 90) * 10);
        ticks = [];
        dial.replaceChildren();
        function svg(tag, attrs) {
            const node = document.createElementNS(dial.namespaceURI, tag);
            for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
            dial.append(node);
            return node;
        }
        for (let i = 0; i <= count; i++) {
            const distance = Math.min(i, count - i) / count * length - straight / 2 + gap;
            const angle = Math.min(Math.PI, Math.max(0, distance / radius));
            const x = h / 2 + Math.max(0, -distance, distance - Math.PI * radius);
            const dx = Math.sin(angle), dy = Math.cos(angle);
            const point = offset => {
                const left = x - (radius - offset) * dx;
                return [i > count / 2 ? w - left : left, h / 2 + (radius - offset) * dy];
            };
            const [x1, y1] = point(0);
            const [x2, y2] = point(h * (i % 10 ? .064 : .1));
            ticks.push(svg('line', {x1, y1, x2, y2}));
            if (i === 0 || i === count || i === count / 2) {
                const [x, y] = point(h * .16);
                svg('text', {x, y: y + 4, 'text-anchor': 'middle'}).textContent =
                    i === 0 ? '0' : i === count ? '1000' : '100';
            }
        }
        lightDial();
    }

    function lightDial() {
        const speed = current?.values[phase === 'upload' ? 1 : 0] || 0;
        const fraction = speed <= 100 ? speed / 200 : .5 + Math.log10(speed / 100) / 2;
        ticks.forEach((line, i) => line.classList.toggle('lit', i < fraction * ticks.length));
    }
    new ResizeObserver(drawDial).observe(dial);

    const server = document.getElementById('server');
    let serverRequest = 0;
    const localCities = {
        ru: { SOF: 'София', TBS: 'Тбилиси', IST: 'Стамбул', FRA: 'Франкфурт', WAW: 'Варшава', AMS: 'Амстердам', CDG: 'Париж', LHR: 'Лондон' },
        ge: { SOF: 'სოფია', TBS: 'თბილისი', IST: 'სტამბოლი', FRA: 'ფრანკფურტი', WAW: 'ვარშავა', AMS: 'ამსტერდამი', CDG: 'პარიზი', LHR: 'ლონდონი' },
        de: { TBS: 'Tiflis', WAW: 'Warschau' },
        fr: { TBS: 'Tbilissi', FRA: 'Francfort', WAW: 'Varsovie', LHR: 'Londres' }
    };

    async function getServerCode() {
        // Probe the same upload endpoint used by the measurement engine.
        try {
            const response = await fetch('https://speed.cloudflare.com/__up?bytes=1', {
                method: 'POST', body: '0', cache: 'no-store', signal: AbortSignal.timeout(3000)
            });
            const code = response.headers.get('cf-meta-colo');
            if (response.ok && /^[A-Z]{3}$/.test(code)) return code;
        } catch { /* Some networks block uploads. Try Cloudflare trace instead. */ }

        const response = await fetch('https://speed.cloudflare.com/cdn-cgi/trace', {
            cache: 'no-store', signal: AbortSignal.timeout(5000)
        });
        if (response.ok) return (await response.text()).match(/^colo=([A-Z]{3})$/m)?.[1];
    }

    async function locateServer() {
        const request = ++serverRequest;
        const label = server.querySelector('span');
        label.textContent = '—';
        server.hidden = false;
        try {
            const code = await getServerCode();
            if (!code || request !== serverRequest) return;
            label.textContent = code;
            // City codes from https://www.cloudflarestatus.com/api/v2/components.json
            const locations = await fetch('../js/speedtest-locations.json');
            const location = (await locations.json())[code];
            if (!location || request !== serverRequest) return;
            const [city, country] = location;
            const region = new Intl.DisplayNames([locale], {type: 'region'}).of(country);
            label.textContent = (localCities[locale]?.[code] || city) + ', ' + region + ' (' + code + ')';
        } catch { /* Location is optional and must not delay the test. */ }
    }

    function card(key, label, wide = false) {
        // Keep the animated section mounted while measurements refresh.
        let panel = results.querySelector('[data-card="' + key + '"]');
        if (!panel) {
            // Only wait for cards that actually have a running reveal.
            const remaining = Array.from(results.children).flatMap(el => el.getAnimations())
                .filter(animation => animation.animationName === 'speed-card-in')
                .map(animation => animation.effect.getComputedTiming().endTime - animation.currentTime);
            panel = element(results, 'section', null, wide ? 'card wide' : 'card');
            panel.dataset.card = key;
            panel.style.animationDelay = Math.max(0, ...remaining) + 'ms';
        }
        panel.replaceChildren();
        element(panel, 'h2', label, 'card-title');
        return panel;
    }

    function row(panel, label, value) {
        const line = element(panel, 'div', null, 'row');
        element(line, 'span', label);
        element(line, 'b', value);
    }

    function plot(panel, points) {
        if (points.length < 2) return;
        const canvas = element(panel, 'canvas', null, 'plot');
        canvas.width = 1000;
        canvas.height = 200;
        const ctx = canvas.getContext('2d');
        const peak = Math.max(1, ...points);
        ctx.strokeStyle = ctx.fillStyle = getComputedStyle(panel).color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        points.forEach((p,i) => ctx.lineTo(6 + i * 988 / Math.max(1,points.length - 1), 194 - p / peak * 184));
        ctx.stroke();
        ctx.lineTo(994,200);
        ctx.lineTo(6,200);
        ctx.globalAlpha = .08;
        ctx.fill();
    }

    new MutationObserver(() => {
        for (const canvas of results.querySelectorAll('canvas')) {
            const ctx = canvas.getContext('2d');
            ctx.globalCompositeOperation = 'source-in';
            ctx.globalAlpha = 1;
            ctx.fillStyle = getComputedStyle(root).color;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
    }).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});

    function detail(panel, label, points, unit) {
        if (!points.length) return;
        const block = element(panel, 'details');
        element(block, 'summary', label + ' (' + points.length + ')');
        element(block, 'p', points.map(number).join(' · ') + ' ' + unit);
        samples.push(...points.map(p => [label, p, unit]));
    }

    function render(r, done, failed = false) {
        const s = r.getSummary();
        const down = r.getDownloadBandwidthPoints(), up = r.getUploadBandwidthPoints();
        const speeds = [s.download, s.upload].map((bps,i) =>
            (bps ?? (i ? up : down).at(-1)?.bps) / 1e6);
        current = {values: [...speeds, s.latency], time: Date.now()};
        values.forEach((el,i) => el.textContent = number(current.values[i]));
        lightDial();
        const opened = Array.from(results.querySelectorAll('details[open]'), el => el.dataset.key);
        samples = [];
        [down, up].forEach((points,i) => {
            if (!points.length) return;
            const panel = card(i ? 'upload' : 'download', labels[i]);
            plot(panel, points.map(p => p.bps));
            for (const bytes of new Set(points.map(p => p.bytes))) {
                detail(panel, labels[i] + ' · ' + size(bytes),
                    points.filter(p => p.bytes === bytes).map(p => p.bps / 1e6), units[i]);
            }
        });
        const pings = [r.getUnloadedLatencyPoints(), r.getDownLoadedLatencyPoints(), r.getUpLoadedLatencyPoints()];
        if (pings.some(points => points.length) && (done || failed || up.length || results.querySelector('[data-card="latency"]'))) {
            const latency = card('latency', labels[2], true);
            const modes = element(latency, 'div', null, 'latency-modes');
            const jitters = [s.jitter, s.downLoadedJitter, s.upLoadedJitter];
            [s.latency, s.downLoadedLatency, s.upLoadedLatency].forEach((ms,i) => {
                const label = [t.idle, ...labels][i];
                const mode = element(modes, 'div');
                row(mode, label, number(pings[i].length ? ms : null) + ' ' + units[2]);
                row(mode, t.jitter, number(jitters[i]) + ' ' + units[2]);
                detail(mode, label, pings[i], units[2]);
            });
            row(latency, t.loss, s.packetLoss == null ? t.unavailable : number(s.packetLoss * 100) + '%');
        }
        results.querySelectorAll('details').forEach(el => {
            el.dataset.key = el.firstChild.textContent.split(' (')[0];
            el.open = opened.includes(el.dataset.key);
        });
        if (!done) return;
        const scores = r.getScores();
        if (!Object.keys(scores).length) return;
        const quality = card('quality', t.quality, true);
        for (const key of ['streaming','gaming','rtc']) {
            const score = scores[key]?.classificationIdx;
            row(quality, t[key], score == null ? t.unavailable : '★'.repeat(score + 1) + '☆'.repeat(4 - score));
        }
    }

    function button(label, path) {
        start.querySelector('span').textContent = label;
        start.querySelector('path').setAttribute('d', path);
    }

    function finish(message) {
        engine = null;
        phase = null;
        start.disabled = false;
        status.textContent = message;
        button(t.retry, 'M3 11a9 9 0 1 1 2 7M3 4v7h7');
    }

    start.onclick = async () => {
        if (engine) {
            if (engine.isRunning) {
                engine.pause();
                button(t.resume, 'M6 4v16l14-8z');
                status.textContent = t.pause;
            } else {
                engine.play();
                button(t.pause, 'M8 5v14M16 5v14');
                status.textContent = phaseLabel();
            }
            return;
        }
        start.disabled = true;
        current = null;
        locateServer();
        meter.classList.add('running');
        status.textContent = '…';
        [copy, share, save].forEach(el => el.hidden = true);
        values.forEach(el => el.textContent = '—');
        results.replaceChildren();
        lightDial();
        try {
            const {default: SpeedTest} = await import('https://cdn.jsdelivr.net/npm/@cloudflare/speedtest@1.17.0/dist/speedtest.js');
            const test = new SpeedTest({
                autoStart: false,
                logAimApiUrl: null,
                abortRequestDuration: 15000,
                abortTestDuration: 120000,
                measurements: [
                    {type:'latency', numPackets:20},
                    ...[100000, 1000000, 10000000, 25000000].flatMap((bytes,i) =>
                        ['download','upload'].map(type => ({
                            type, bytes, count: [8,6,4,2][i], bypassMinDuration: i === 0
                        })))
                ]
            });
            engine = test;
            test.onPhaseChange = ({measurement}) => {
                phase = measurement.type;
                status.textContent = phaseLabel() + (measurement.bytes ? ' · ' + size(measurement.bytes) : '');
            };
            test.onResultsChange = () => {
                if (engine === test) render(test.results, false);
            };
            test.onFinish = r => {
                if (engine !== test) return;
                phase = null;
                render(r, true);
                if (!current.values.every(Number.isFinite) || !r.getUploadBandwidthPoints().length ||
                    !r.getDownloadBandwidthPoints().length || !r.getUnloadedLatencyPoints().length) {
                    return finish(t.error);
                }
                copy.hidden = share.hidden = save.hidden = false;
                finish(new Date(current.time).toLocaleTimeString(locale));
            };
            // Cloudflare continues after recoverable errors and calls onFinish for fatal ones.
            test.onError = () => {
                if (engine === test) render(test.results, false, true);
            };
            start.disabled = false;
            button(t.pause, 'M8 5v14M16 5v14');
            test.play();
        } catch { finish(t.error); }
    };

    function phaseLabel() {
        return labels[['download','upload','latency'].indexOf(phase)] || '';
    }

    function summary() {
        return [title, ...labels.map((label,i) => label + ' ' + number(current.values[i]) + ' ' + units[i])].join('\n');
    }
    notice.onanimationend = () => notice.textContent = '';
    copy.onclick = async () => {
        try {
            await navigator.clipboard.writeText(summary());
            notice.textContent = '✓ ' + t.copied;
        } catch { notice.textContent = t.failed; }
    };
    share.onclick = async () => {
        const text = summary();
        if (!navigator.share) {
            window.open('mailto:?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(text + '\n' + location.href), '_self');
            return;
        }
        try { await navigator.share({title, text, url: location.href}); }
        catch (err) { if (err.name !== 'AbortError') copy.click(); }
    };
    save.onclick = () => {
        const rows = [
            ...labels.map((label,i) => [t.current + ' · ' + label, current.values[i], units[i]]),
            ...samples.map(([label,value,unit]) => [t.measurements + ' · ' + label, value, unit])
        ];
        const csv = rows.map(row => row.map(v => typeof v === 'string' ? JSON.stringify(v) : v).join(',')).join('\r\n');
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob(['\uFEFF',csv], {type:'text/csv;charset=utf-8'}));
        link.download = 'speedtest.csv';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    };
})();
