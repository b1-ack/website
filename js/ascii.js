(() => {
    const byId = id => document.getElementById(id);
    const art = byId('art');
    const preview = byId('preview');
    const file = byId('file');
    const input = byId('text');
    const drop = byId('drop');
    const sliders = document.querySelectorAll('.studio input[type=range]');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const state = {};
    let image, request = 0, frame;

    // Scale only the preview. The original character grid stays intact for copying.
    function fitPreview() {
        if (preview.hidden || !art.offsetWidth || !art.offsetHeight) return;
        const scale = Math.min(1, preview.clientWidth / art.offsetWidth,
            preview.clientHeight / art.offsetHeight);
        art.style.setProperty('--fit', scale);
    }

    const observer = new ResizeObserver(fitPreview);
    observer.observe(preview);
    observer.observe(art);

    function select(key, value) {
        state[key] = value;
        document.querySelectorAll('[data-' + key + ']').forEach(button => {
            const active = button.dataset[key] === value;
            button.classList.toggle('active', active);
            button.setAttribute('aria-pressed', active);
        });
    }

    function drawText() {
        const source = document.createElement('canvas');
        const pen = source.getContext('2d');
        const lines = input.value.trim().split('\n');
        const font = 'bold 80px sans-serif';
        pen.font = font;
        const width = Math.max(...lines.map(line => pen.measureText(line).width)) + 20;
        const height = lines.length * 104;
        const scale = Math.min(1, 4096 / Math.max(width, height));
        source.width = Math.ceil(width * scale);
        source.height = Math.ceil(height * scale);
        pen.scale(scale, scale);
        pen.font = font;
        pen.fillStyle = 'white';
        lines.forEach((line, i) => pen.fillText(line, 10, 80 + i * 104));
        return source;
    }

    function convert(source) {
        const dots = state.mode === 'braille';
        const columns = +byId('width').value;
        const rows = Math.max(1, Math.min(500, Math.round(columns * source.height / source.width / 2)));
        canvas.width = columns * (dots ? 2 : 1);
        canvas.height = rows * (dots ? 4 : 1);
        ctx.fillStyle = 'black';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        const gain = (100 + +byId('contrast').value) / (101 - byId('contrast').value);
        const offset = byId('brightness').value * 2.55;
        const invert = byId('invert').checked;
        const ramp = ' .:-=+*#%@';
        // Unicode Braille dots in row-major order, two columns by four rows.
        const masks = [1, 8, 2, 16, 4, 32, 64, 128];
        const color = state.style === 'color';
        const colors = { matrix: '#12ee78', amber: '#ffb327' };
        preview.style.background = color || colors[state.style] ? '#0a0a0a' : '';
        art.style.color = colors[state.style] || '';
        const fragment = document.createDocumentFragment();
        for (let y = 0; y < rows; y++) {
            let line = '';
            for (let x = 0; x < columns; x++) {
                let bits = 0, char, r = 0, g = 0, b = 0;
                const count = dots ? 8 : 1;
                for (let k = 0; k < count; k++) {
                    const index = 4 * (dots
                        ? (4 * y + (k >> 1)) * canvas.width + 2 * x + k % 2
                        : y * columns + x);
                    const red = pixels[index], green = pixels[index + 1], blue = pixels[index + 2];
                    const luminance = .299 * red + .587 * green + .114 * blue;
                    let value = Math.max(0, Math.min(255, (luminance - 128) * gain + 128 + offset));
                    if (invert) value = 255 - value;
                    if (dots) {
                        if (value >= 128) bits |= masks[k];
                    } else {
                        char = ramp[Math.round(value / 255 * (ramp.length - 1))];
                    }
                    const shift = value - luminance;
                    r += red + shift;
                    g += green + shift;
                    b += blue + shift;
                }
                if (dots) char = String.fromCharCode(0x2800 + bits);
                if (color) {
                    const span = document.createElement('span');
                    span.style.color = 'rgb(' + [r, g, b].map(v => Math.round(v / count)).join(',') + ')';
                    span.textContent = char;
                    fragment.append(span);
                } else line += char;
            }
            fragment.append(line + (y < rows - 1 ? '\n' : ''));
        }
        art.replaceChildren(fragment);
    }

    function render() {
        const textMode = state.source === 'text';
        byId('image-panel').hidden = textMode;
        byId('text-panel').hidden = !textMode;
        const source = textMode ? input.value.trim() && drawText() : image;
        preview.hidden = byId('copy').hidden = !source;
        byId('empty').hidden = !!source;
        byId('empty').querySelector('strong').hidden = textMode;
        byId('choose').textContent = textMode ? input.placeholder : chooseLabel;
        if (source) convert(source);
        else art.replaceChildren();
    }

    function update() {
        sliders.forEach(slider => slider.parentElement.querySelector('output').value = slider.value);
        art.style.fontSize = byId('size').value + 'px';
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(render);
    }

    function preset(style) {
        select('style', style);
        select('mode', style === 'dots' ? 'braille' : 'ascii');
        byId('contrast').value = style === 'dots' ? 80 : 0;
        byId('width').value = style === 'color' ? 200 : 120;
        byId('brightness').value = 0;
        byId('invert').checked = false;
    }

    async function load(source) {
        const id = ++request;
        const local = source instanceof Blob;
        const error = byId('error');
        error.textContent = '';
        let url;
        try {
            const next = new Image();
            if (local) url = URL.createObjectURL(source);
            else {
                if (!/^https?:\/\//i.test(source)) throw new Error();
                next.crossOrigin = 'anonymous';
                next.referrerPolicy = 'no-referrer';
                url = source;
            }
            next.src = url;
            await next.decode();
            if (id !== request) return;
            if (!next.width || !next.height) throw new Error();
            image = next;
            select('source', 'image');
            update();
        } catch {
            if (id === request) error.textContent = error.dataset.message;
        } finally {
            if (local && url) URL.revokeObjectURL(url);
        }
    }

    const chooseLabel = byId('choose').textContent;
    byId('choose').onclick = () => state.source === 'text' ? input.focus() : file.click();
    drop.onclick = () => file.click();
    file.onchange = () => {
        if (file.files.length) load(file.files[0]);
        file.value = '';
    };
    drop.ondragover = event => {
        event.preventDefault();
        drop.classList.add('drag');
    };
    drop.ondragleave = () => drop.classList.remove('drag');
    drop.ondrop = event => {
        event.preventDefault();
        drop.classList.remove('drag');
        if (event.dataTransfer.files.length) load(event.dataTransfer.files[0]);
    };
    document.addEventListener('paste', event => {
        const item = Array.from(event.clipboardData.files).find(item => item.type.startsWith('image/'));
        if (item) {
            event.preventDefault();
            load(item);
        }
    });
    byId('load').onsubmit = event => {
        event.preventDefault();
        load(byId('url').value.trim());
    };
    byId('clear').onclick = () => {
        request++;
        byId('url').value = byId('error').textContent = '';
        byId('url').focus();
    };
    document.querySelectorAll('.choices button').forEach(button => {
        button.onclick = () => {
            const [key, value] = Object.entries(button.dataset)[0];
            if (key === 'style') preset(value);
            else {
                if (key === 'source') request++;
                if (key === 'mode' && state.style === 'dots' && value !== 'braille') preset('classic');
                select(key, value);
            }
            update();
        };
    });
    sliders.forEach(slider => slider.oninput = update);
    input.oninput = byId('invert').oninput = update;
    const notice = byId('notice');
    notice.onanimationend = () => notice.textContent = '';
    byId('copy').onclick = async () => {
        try {
            await navigator.clipboard.writeText(art.textContent);
            notice.textContent = notice.dataset.ok;
        } catch {
            notice.textContent = notice.dataset.fail;
        }
        notice.getAnimations().forEach(animation => animation.currentTime = 0);
    };

    function reset() {
        request++;
        image = null;
        input.value = byId('url').value = byId('error').textContent = '';
        byId('size').value = 8;
        select('source', 'image');
        preset('classic');
        document.querySelector('.options-scroll').scrollTop = 0;
        update();
    }
    byId('reset').onclick = reset;
    reset();
})();
