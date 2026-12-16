(() => {
    const language = document.documentElement.lang;
    const translations = {
        en: ['Size','Type','Modified','Dimensions','Duration','Title','Author','Description','Edit metadata','Remove metadata','Download','Save','Cancel','Remove file','Select up to 20 files.','Reading files…','Could not process this file.','Only file properties are available.','No removable tags found.','Files in ZIP','Clear field','Album','Year','Copyright','Software','Camera','Model','Date taken','Latitude','Longitude','Reading only','Metadata removed','Changes saved'],
        ru: ['Размер','Тип','Изменён','Разрешение','Длительность','Название','Автор','Описание','Изменить метаданные','Удалить метаданные','Скачать','Сохранить','Отмена','Убрать файл','Можно выбрать до 20 файлов.','Чтение файлов…','Не удалось обработать файл.','Доступны только свойства файла.','Удаляемых тегов не найдено.','Файлов в ZIP','Очистить поле','Альбом','Год','Авторские права','Программа','Камера','Модель','Дата съёмки','Широта','Долгота','Только просмотр','Метаданные удалены','Изменения сохранены'],
        de: ['Größe','Typ','Geändert','Auflösung','Dauer','Titel','Autor','Beschreibung','Metadaten bearbeiten','Metadaten entfernen','Herunterladen','Speichern','Abbrechen','Datei entfernen','Maximal 20 Dateien auswählen.','Dateien werden gelesen…','Datei konnte nicht verarbeitet werden.','Nur Dateieigenschaften verfügbar.','Keine entfernbaren Tags gefunden.','Dateien im ZIP','Feld leeren','Album','Jahr','Urheberrecht','Software','Kamera','Modell','Aufnahmedatum','Breitengrad','Längengrad','Nur Lesen','Metadaten entfernt','Änderungen gespeichert'],
        fr: ['Taille','Type','Modifié le','Résolution','Durée','Titre','Auteur','Description','Modifier les métadonnées','Supprimer les métadonnées','Télécharger','Enregistrer','Annuler','Retirer le fichier','Sélectionnez 20 fichiers au maximum.','Lecture des fichiers…','Impossible de traiter ce fichier.','Seules les propriétés du fichier sont disponibles.','Aucune balise à supprimer.','Fichiers dans le ZIP','Effacer le champ','Album','Année','Droits d’auteur','Logiciel','Appareil','Modèle','Date de prise de vue','Latitude','Longitude','Lecture seule','Métadonnées supprimées','Modifications enregistrées'],
        ka: ['ზომა','ტიპი','შეცვლილია','გარჩევადობა','ხანგრძლივობა','სათაური','ავტორი','აღწერა','მეტამონაცემების შეცვლა','მეტამონაცემების წაშლა','ჩამოტვირთვა','შენახვა','გაუქმება','ფაილის ამოღება','აირჩიეთ მაქსიმუმ 20 ფაილი.','ფაილების წაკითხვა…','ფაილის დამუშავება ვერ მოხერხდა.','ხელმისაწვდომია მხოლოდ ფაილის თვისებები.','წასაშლელი ტეგები ვერ მოიძებნა.','ფაილები ZIP-ში','ველის გასუფთავება','ალბომი','წელი','საავტორო უფლებები','პროგრამა','კამერა','მოდელი','გადაღების თარიღი','განედი','გრძედი','მხოლოდ ნახვა','მეტამონაცემები წაიშალა','ცვლილებები შენახულია']
    };
    const keys = 'Size Type Modified Dimensions Duration Title Author Description edit erase download save cancel remove limit reading error basic none count clear Album Year Copyright Software Make Model DateTimeOriginal latitude longitude readonly erased saved'.split(' ');
    const t = Object.fromEntries(keys.map((key, i) => [key, translations[language][i]]));
    const fieldNames = {
        en: 'Width|Height|Bit depth|Colour type|Compression|Filter|Interlacing|Comment|Created|Modified|Encoder|Orientation|Exposure time|Focal length|Aperture|Flash|Resolution|Keywords|Last editor|Pages|Application|Company|Revision|Location',
        ru: 'Ширина|Высота|Глубина цвета|Тип цвета|Сжатие|Фильтр|Чересстрочность|Комментарий|Создан|Изменён|Кодировщик|Ориентация|Выдержка|Фокусное расстояние|Диафрагма|Вспышка|Разрешение|Ключевые слова|Последний редактор|Страницы|Приложение|Организация|Редакция|Местоположение',
        de: 'Breite|Höhe|Farbtiefe|Farbtyp|Komprimierung|Filter|Zeilensprung|Kommentar|Erstellt|Geändert|Encoder|Ausrichtung|Belichtungszeit|Brennweite|Blende|Blitz|Auflösung|Schlüsselwörter|Zuletzt bearbeitet von|Seiten|Anwendung|Firma|Version|Standort',
        fr: 'Largeur|Hauteur|Profondeur de couleur|Type de couleur|Compression|Filtre|Entrelacement|Commentaire|Création|Modification|Encodeur|Orientation|Temps de pose|Distance focale|Ouverture|Flash|Résolution|Mots-clés|Dernier éditeur|Pages|Application|Société|Révision|Lieu',
        ka: 'სიგანე|სიმაღლე|ფერის სიღრმე|ფერის ტიპი|შეკუმშვა|ფილტრი|გადაჯაჭვულობა|კომენტარი|შექმნილია|შეცვლილია|კოდერი|ორიენტაცია|ექსპოზიციის დრო|ფოკუსური მანძილი|დიაფრაგმა|განათება|გარჩევადობა|საკვანძო სიტყვები|ბოლო რედაქტორი|გვერდები|აპლიკაცია|კომპანია|რედაქცია|ადგილმდებარეობა'
    };
    const fieldKeys = 'ImageWidth ImageHeight BitDepth ColorType Compression Filter Interlace Comment CreationDate ModDate Encoder Orientation ExposureTime FocalLength FNumber Flash Resolution Keywords lastModifiedBy Pages Application Company revision Location'.split(' ');
    fieldNames[language].split('|').forEach((name,i) => t[fieldKeys[i]] = name);
    const aliases = {
        COM:'Comment', Artist:'Author', ImageDescription:'Description', TSSE:'Encoder', created:'CreationDate',
        'date:create':'CreationDate', 'date:modify':'ModDate', 'date:timestamp':'ModDate', '©xyz':'Location',
        GPSLatitude:'latitude', GPSLongitude:'longitude', GPSLatitudeRef:'latitude', GPSLongitudeRef:'longitude'
    };
    function fieldLabel(key) {
        const name = Object.hasOwn(aliases,key) ? aliases[key] : key;
        const match = Object.keys(t).find(k => k.toLowerCase() === name.toLowerCase());
        return match ? t[match] : key;
    }
    const libraries = {};
    function load(name) {
        return libraries[name] ||= new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = '../js/vendor/' + name + '.js';
            script.onload = resolve;
            script.onerror = reject;
            document.head.append(script);
        });
    }

    const utf8 = new TextEncoder();
    const decode = (bytes, encoding = 'utf-8') => new TextDecoder(encoding).decode(bytes).replace(/\0+$/, '');
    const ascii = (bytes, start, length) => String.fromCharCode(...bytes.subarray(start, start + length));
    const view = bytes => new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
    function check(condition) {
        if (!condition) throw new Error();
    }
    function binary(bytes) {
        let result = '';
        for (let i = 0; i < bytes.length; i += 8192) result += ascii(bytes, i, 8192);
        return result;
    }
    function join(parts) {
        const bytes = new Uint8Array(parts.reduce((size, part) => size + part.length, 0));
        let offset = 0;
        for (const part of parts) {
            bytes.set(part, offset);
            offset += part.length;
        }
        return bytes;
    }
    function number(value, little = false) {
        const result = new Uint8Array(4);
        view(result).setUint32(0, value, little);
        return result;
    }

    // Keep compressed image data intact. Only remove metadata segments.
    function jpeg(bytes, result) {
        const parts = [bytes.subarray(0, 2)];
        let offset = 2;
        while (bytes[offset] === 255) {
            const marker = bytes[offset + 1];
            if (marker === 218) {
                parts.push(bytes.subarray(offset));
                if (result.tags.size) result.clean = () => new Blob(parts);
                return;
            }
            const end = offset + 2 + view(bytes).getUint16(offset + 2);
            check(end <= bytes.length && end > offset + 3);
            if ([225, 237, 254].includes(marker)) {
                result.tags.add(({225:'EXIF / XMP',237:'IPTC',254:'COM'})[marker]);
                if (marker === 254) result.fields.COM = decode(bytes.subarray(offset + 4, end));
            } else parts.push(bytes.subarray(offset, end));
            offset = end;
        }
        check(false);
    }

    async function exifEditor(bytes, result, writeWebp) {
        await load('piexifjs-1.0.6');
        const exif = !bytes.length ? {'0th':{}, Exif:{}, GPS:{}, Interop:{}, '1st':{}, thumbnail:null} : piexif.load((writeWebp ? 'Exif\0\0' : '') + binary(bytes));
        const tags = exif['0th'];
        const ids = {Title:40091, Author:40093, Description:40092};
        const aliases = {Title:270, Author:315};
        const values = {};
        for (const [key, id] of Object.entries(ids)) {
            values[key] = tags[id] ? decode(Uint8Array.from(tags[id]), 'utf-16le') : tags[aliases[key]] || '';
            delete result.fields[piexif.TAGS.Image[id].name];
        }
        result.values = values;
        result.edit = changes => {
            const copy = structuredClone(exif);
            const data = copy['0th'];
            for (const [key, id] of Object.entries(ids)) {
                if (values[key] === changes[key]) continue;
                delete data[id];
                delete data[aliases[key]];
                if (!changes[key]) continue;
                // XP fields use UTF-16LE, including the terminating null.
                const chars = changes[key] + '\0';
                data[id] = [];
                for (let i = 0; i < chars.length; i++) {
                    const code = chars.charCodeAt(i);
                    data[id].push(code & 255, code >> 8);
                }
            }
            const serialized = piexif.dump(copy);
            if (writeWebp) return writeWebp(Uint8Array.from(serialized.slice(6), c => c.charCodeAt(0)));
            const output = piexif.insert(serialized, binary(bytes));
            return new Blob([Uint8Array.from(output, c => c.charCodeAt(0))]);
        };
    }

    function pngText(key, value) {
        const body = join([utf8.encode('iTXt' + key), new Uint8Array(5), utf8.encode(value)]);
        let crc = -1;
        for (const byte of body) {
            crc ^= byte;
            for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
        }
        return join([number(body.length - 4), body, number(~crc)]);
    }
    async function chunks(bytes, result, png) {
        const start = png ? 8 : 12;
        const blocks = [];
        const data = view(bytes);
        for (let i = start; i < bytes.length;) {
            const size = data.getUint32(i + (png ? 0 : 4), !png);
            const type = ascii(bytes, i + (png ? 4 : 0), 4);
            const end = i + 8 + size + (png ? 4 : size % 2);
            check(end <= bytes.length);
            const tag = (png ? ['tEXt','iTXt','zTXt','tIME','eXIf'] : ['EXIF','XMP ']).includes(type);
            const block = {type, tag, bytes:bytes.subarray(i, end)};
            if (tag) result.tags.add(type);
            if (png && /^(iTXt|tEXt|zTXt)$/.test(type)) {
                const payload = bytes.subarray(i + 8, end - 4);
                const split = payload.indexOf(0);
                check(split > 0 && split <= 79);
                block.key = ascii(payload, 0, split);
                let pos = split + 1;
                const compressed = type === 'zTXt' || (type === 'iTXt' && payload[pos] === 1);
                if (type === 'iTXt') {
                    pos = payload.indexOf(0, pos + 2) + 1;
                    pos = payload.indexOf(0, pos) + 1;
                } else if (compressed) pos++;
                let text = payload.subarray(pos);
                if (compressed) {
                    await load('fflate-0.8.2');
                    text = fflate.unzlibSync(text, {out:new Uint8Array(1048576)});
                }
                result.fields[block.key] = decode(text, type === 'iTXt' ? 'utf-8' : 'latin1');
            }
            if (!png && type === 'EXIF') {
                const pos = i + (ascii(bytes,i+8,4) === 'Exif' ? 14 : 8);
                block.exif = bytes.slice(pos,i+8+size);
                Object.assign(result.fields, await exifr.parse(block.exif, {translateValues:false}).catch(() => null));
            }
            blocks.push(block);
            i = end;
            if (png && type === 'IEND') break;
        }
        if (png) {
            check(blocks.at(-1)?.type === 'IEND');
            result.values = {Title:'', Author:'', Description:''};
            for (const block of blocks) {
                if (block.key && block.key !== 'XML:com.adobe.xmp') result.values[block.key] = result.fields[block.key];
            }
            result.edit = values => new Blob([bytes.subarray(0, start),
                ...blocks.filter(b => !Object.hasOwn(values, b.key) && b.type !== 'IEND').map(b => b.bytes),
                ...Object.entries(values).filter(([,v]) => v).map(([k,v]) => pngText(k,v)), blocks.at(-1).bytes]);
        }
        // A simple WebP needs a canvas header before it can carry EXIF.
        if (!png && blocks.length === 1 && ['VP8 ','VP8L'].includes(blocks[0].type)) {
            const lossless = blocks[0].type === 'VP8L';
            const bits = data.getUint32(21,true);
            const width = lossless ? bits & 16383 : (data.getUint16(26,true) & 16383)-1;
            const height = lossless ? (bits >>> 14) & 16383 : (data.getUint16(28,true) & 16383)-1;
            const header = new Uint8Array(18);
            header.set(utf8.encode('VP8X'));
            header[4] = 10;
            header[8] = lossless && (bits & 0x10000000) ? 16 : 0;
            view(header).setUint16(12,width,true);
            view(header).setUint16(15,height,true);
            blocks.unshift({type:'VP8X',bytes:header});
        }
        if (!png && blocks[0]?.type === 'VP8X') {
            const original = blocks.find(b => b.exif);
            await exifEditor(original?.exif || new Uint8Array(), result, exif => {
                const parts = blocks.filter(b => !b.exif).map(b => b.bytes);
                parts[0] = parts[0].slice();
                parts[0][8] |= 8;
                parts.push(utf8.encode('EXIF'), number(exif.length,true), exif, new Uint8Array(exif.length%2));
                return new Blob(['RIFF',number(4+parts.reduce((n,b) => n+b.length,0),true),'WEBP',...parts]);
            }).catch(() => {});
        }
        if (result.tags.size) result.clean = () => {
            const parts = blocks.filter(b => !b.tag).map(b => b.bytes);
            if (png) return new Blob([bytes.subarray(0, start), ...parts]);
            if (blocks[0].type === 'VP8X') {
                parts[0] = parts[0].slice();
                parts[0][8] &= ~12;
            }
            return new Blob(['RIFF', number(4 + parts.reduce((n,p) => n + p.length, 0), true), 'WEBP', ...parts]);
        };
    }

    function gif(bytes, result) {
        // Walk GIF sub-blocks without decoding or recompressing animation frames.
        const tableSize = flags => flags & 128 ? 3 << ((flags & 7)+1) : 0;
        let offset = 13 + tableSize(bytes[10]);
        const parts = [bytes.subarray(6,offset)];
        const comments = [];
        while (offset < bytes.length && bytes[offset] !== 59) {
            const start = offset;
            const kind = bytes[offset++];
            check(kind === 33 || kind === 44);
            const comment = kind === 33 && bytes[offset] === 254;
            if (kind === 44) offset += 10 + tableSize(bytes[offset+8]);
            else offset++;
            const chunks = [];
            while (bytes[offset]) {
                const size = bytes[offset++];
                if (comment) chunks.push(bytes.subarray(offset,offset+size));
                offset += size;
            }
            check(offset < bytes.length);
            offset++;
            if (comment) comments.push(decode(join(chunks)));
            else parts.push(bytes.subarray(start,offset));
        }
        check(bytes[offset] === 59);
        result.values = {Comment:comments.join('\n')};
        result.edit = ({Comment}) => {
            const text = utf8.encode(Comment);
            const extra = [];
            if (text.length) {
                extra.push(Uint8Array.of(33,254));
                for (let i = 0; i < text.length; i += 255) {
                    const chunk = text.subarray(i,i+255);
                    extra.push(Uint8Array.of(chunk.length),chunk);
                }
                extra.push(Uint8Array.of(0));
            }
            return new Blob(['GIF89a',...parts,...extra,';']);
        };
        if (comments.length) {
            result.tags.add(t.Comment);
            result.clean = () => result.edit({Comment:''});
        }
    }

    async function photo(file, bytes, result, format) {
        await load('exifr-7.1.3');
        const fields = await exifr.parse(bytes, {tiff:true, xmp:true, iptc:true, icc:true, translateValues:false}).catch(() => null);
        Object.assign(result.fields, fields);
        if (format === 'jpeg') {
            jpeg(bytes, result);
            await exifEditor(bytes, result).catch(() => {});
        } else if (format === 'png' || format === 'webp') await chunks(bytes, result, format === 'png');
        const bitmap = await createImageBitmap(file).catch(() => null);
        if (bitmap) {
            result.fields.Dimensions = bitmap.width + ' × ' + bitmap.height;
            bitmap.close();
        }
    }

    async function pdf(bytes, result) {
        await load('pdf-lib-1.17.1');
        const {PDFDocument, PDFName, PDFHexString} = PDFLib;
        const open = () => PDFDocument.load(bytes, {updateMetadata:false});
        const doc = await open();
        const info = doc.context.lookup(doc.context.trailerInfo.Info);
        const metadata = PDFName.of('Metadata');
        const names = {Title:'Title', Author:'Author', Subject:'Description'};
        result.values = {Title:'', Author:'', Description:''};
        if (info) {
            for (const [key, value] of info.entries()) {
                const name = key.decodeText();
                const text = doc.context.lookup(value)?.decodeText?.();
                if (text) result.values[names[name] || name] = text;
            }
            if (info.keys().length) result.tags.add('PDF Info');
        }
        if (doc.catalog.has(metadata)) result.tags.add('XMP');
        async function write(values) {
            const output = await open();
            const context = output.context;
            const ref = context.trailerInfo.Info;
            if (ref) context.delete(ref);
            delete context.trailerInfo.Info;
            // Remove the stream itself as well as the reference to it.
            const stream = output.catalog.get(metadata);
            if (stream) context.delete(stream);
            output.catalog.delete(metadata);
            if (values) {
                const dict = context.obj({});
                for (const [name, value] of Object.entries(values)) {
                    if (value) dict.set(PDFName.of(name === 'Description' ? 'Subject' : name), PDFHexString.fromText(value));
                }
                context.trailerInfo.Info = context.register(dict);
            }
            return new Blob([await output.save({addDefaultPage:false})]);
        }
        result.edit = write;
        if (result.tags.size) result.clean = () => write(null);
    }

    async function office(bytes, result) {
        await load('fflate-0.8.2');
        let total = 0;
        const entries = fflate.unzipSync(bytes, {filter(entry) {
            total += entry.originalSize;
            check(total <= 256 * 1024 * 1024);
            return true;
        }});
        const odf = !!entries['meta.xml'];
        const core = odf ? 'meta.xml' : 'docProps/core.xml';
        const parse = name => {
            const doc = new DOMParser().parseFromString(decode(entries[name]), 'application/xml');
            check(!doc.querySelector('parsererror'));
            return doc;
        };
        const body = ['word/document.xml','ppt/slides/slide1.xml','xl/sharedStrings.xml','xl/worksheets/sheet1.xml','content.xml'].find(path => entries[path]);
        if (body) {
            const nodes = parse(body).getElementsByTagNameNS('*',odf ? 'p' : body.endsWith('sheet1.xml') ? 'v' : 't');
            const lines = [];
            for (let i = 0; i < Math.min(nodes.length,300); i++) lines.push(nodes[i].textContent);
            result.excerpt = lines.join(' ').slice(0,16384);
        }
        if (!entries[core]) {
            result.basic = true;
            return;
        }
        const properties = odf ? [core] : [core,'docProps/app.xml','docProps/custom.xml'];
        const root = doc => odf ? doc.getElementsByTagNameNS('*','meta')[0] : doc.documentElement;
        const names = {title:'Title', creator:'Author', description:'Description'};
        result.values = {Title:'', Author:'', Description:''};
        for (const path of properties) {
            if (!entries[path]) continue;
            for (const node of root(parse(path)).children) {
                const key = node.getAttribute('name') || node.localName;
                if (node.textContent) {
                    result.tags.add(path);
                    const name = names[key] || key;
                    if (path === core && !node.childElementCount && !node.hasAttribute('meta:name')) result.values[name] = node.textContent;
                    else result.fields[key] = node.textContent;
                }
            }
        }
        function write(values) {
            const files = {...entries};
            for (const path of properties) {
                if (!entries[path]) continue;
                const doc = parse(path);
                const parent = root(doc);
                if (!values) parent.replaceChildren();
                else if (path === core) {
                    for (const [key, value] of Object.entries(values)) {
                        if (result.values[key] === value) continue;
                        const tag = Object.keys(names).find(k => names[k] === key) || key;
                        let node = Array.from(parent.children).find(n => n.localName === tag);
                        if (!value) node?.remove();
                        else {
                            if (!node) {
                                node = doc.createElementNS('http://purl.org/dc/elements/1.1/', 'dc:' + tag);
                                parent.append(node);
                            }
                            node.textContent = value;
                        }
                    }
                }
                files[path] = utf8.encode(new XMLSerializer().serializeToString(doc));
            }
            if (odf) files.mimetype = [entries.mimetype, {level:0}];
            return new Blob([fflate.zipSync(files)]);
        }
        result.edit = write;
        if (result.tags.size) result.clean = () => write(null);
    }

    // ID3v2.3 uses big-endian frame sizes. ID3v2.4 uses syncsafe integers.
    const syncSize = (bytes, i) => bytes[i]*2097152 + bytes[i+1]*16384 + bytes[i+2]*128 + bytes[i+3];
    const syncBytes = n => Uint8Array.of(n>>21 & 127, n>>14 & 127, n>>7 & 127, n & 127);
    function mp3(bytes, result) {
        const ids = {TIT2:'Title', TPE1:'Author', TALB:'Album', TYER:'Year', TDRC:'Year', TCOP:'Copyright'};
        const frames = [];
        let start = 0, end = bytes.length;
        const version = bytes[3];
        let editable = true;
        if (ascii(bytes, 0, 3) === 'ID3') {
            start = 10 + syncSize(bytes, 6);
            check(start <= end && version >= 2 && version <= 4);
            result.tags.add('ID3v2');
            editable = version >= 3 && !bytes[5];
            for (let i = 10; editable && i + 10 <= start && bytes[i];) {
                const id = ascii(bytes, i, 4);
                const size = version === 4 ? syncSize(bytes, i+4) : view(bytes).getUint32(i+4);
                const next = i + 10 + size;
                check(next <= start);
                if (id.startsWith('T') && !bytes[i+9]) {
                    const encoding = ['latin1','utf-16le','utf-16be','utf-8'][bytes[i+10]];
                    result.fields[ids[id] || id] = decode(bytes.subarray(i+11,next), encoding);
                } else result.fields[id] = size.toLocaleString(language) + ' B';
                frames.push({id, data:bytes.subarray(i,next)});
                i = next;
            }
            if (version === 4 && bytes[5] & 16) start += 10;
        }
        if (ascii(bytes, end-128, 3) === 'TAG') {
            end -= 128;
            result.tags.add('ID3v1');
            for (const [i, key] of ['Title','Author','Album','Year'].entries()) {
                const pos = end + 3 + i*30;
                result.fields[key] ||= decode(bytes.subarray(pos,pos+(i === 3 ? 4 : 30)), 'latin1').trim();
            }
        }
        check(start < end && bytes[start] === 255 && (bytes[start+1] & 224) === 224);
        const audio = bytes.subarray(start,end);
        if (result.tags.size) result.clean = () => new Blob([audio]);
        if (!editable) return;
        result.values = {};
        for (const key of Object.values(ids)) result.values[key] = result.fields[key] || '';
        result.edit = values => {
            const parts = frames.filter(f => !ids[f.id]).map(f => {
                if (version === 4) return f.data;
                const frame = f.data.slice();
                frame.set(syncBytes(frame.length-10),4);
                return frame;
            });
            for (const [key, value] of Object.entries(values)) {
                if (!value) continue;
                const id = key === 'Year' ? 'TDRC' : Object.keys(ids).find(i => ids[i] === key);
                const payload = join([Uint8Array.of(3), utf8.encode(value)]);
                parts.push(join([utf8.encode(id), syncBytes(payload.length), new Uint8Array(2), payload]));
            }
            const body = join(parts);
            return new Blob(['ID3', Uint8Array.of(4,0,0), syncBytes(body.length), body, audio]);
        };
    }

    function wave(bytes, result) {
        const parts = [], other = [];
        const names = {INAM:'Title', IART:'Author', ICMT:'Description', IPRD:'Album', ICRD:'Year', ICOP:'Copyright', ISFT:'Software'};
        const values = {Title:'',Author:'',Description:''};
        for (let i = 12; i + 8 <= bytes.length;) {
            const id = ascii(bytes,i,4);
            const size = view(bytes).getUint32(i+4,true);
            const end = i+8+size;
            check(end <= bytes.length);
            const block = bytes.subarray(i,end+size%2);
            if (id === 'LIST' && ascii(bytes,i+8,4) === 'INFO') {
                result.tags.add(id);
                for (let j = i+12; j+8 <= end;) {
                    const length = view(bytes).getUint32(j+4,true);
                    check(j+8+length <= end);
                    const key = ascii(bytes,j,4);
                    values[names[key] || key] = decode(bytes.subarray(j+8,j+8+length));
                    j += length+8+length%2;
                }
            } else if (['bext','iXML','id3 ','ID3 ','XMP '].includes(id)) {
                result.tags.add(id);
                other.push(block);
                if (id === 'iXML') result.fields[id] = decode(bytes.subarray(i+8,end));
            } else parts.push(block);
            i = end+size%2;
        }
        function chunk(id, data) {
            return join([utf8.encode(id),number(data.length,true),data,new Uint8Array(data.length%2)]);
        }
        function write(changes) {
            const blocks = [...parts];
            if (changes) {
                blocks.push(...other);
                const info = [utf8.encode('INFO')];
                for (const [key,value] of Object.entries(changes)) {
                    const id = Object.keys(names).find(k => names[k] === key) || key;
                    if (value) info.push(chunk(id,utf8.encode(value+'\0')));
                }
                if (info.length > 1) blocks.push(chunk('LIST',join(info)));
            }
            return new Blob(['RIFF',number(4+blocks.reduce((n,p) => n+p.length,0),true),'WAVE',...blocks]);
        }
        result.values = values;
        result.edit = write;
        if (result.tags.size) result.clean = () => write(null);
    }

    function flac(bytes, result) {
        const parts = [];
        const comments = [];
        const values = {Title:'',Author:'',Description:''};
        const names = {TITLE:'Title', ARTIST:'Author', ALBUM:'Album', DATE:'Year', DESCRIPTION:'Description', COPYRIGHT:'Copyright'};
        let i = 4, last = false;
        while (!last) {
            last = !!(bytes[i] & 128);
            const type = bytes[i] & 127;
            const end = i + 4 + (view(bytes).getUint32(i) & 0xffffff);
            check(end <= bytes.length);
            if (type === 4) {
                result.tags.add('Vorbis');
                let pos = i+4;
                function string() {
                    const size = view(bytes).getUint32(pos,true);
                    pos += 4+size;
                    check(pos <= end);
                    return decode(bytes.subarray(pos-size,pos));
                }
                result.fields.Software = string();
                const count = view(bytes).getUint32(pos,true);
                pos += 4;
                for (let n = 0; n < count; n++) {
                    const line = string();
                    const split = line.indexOf('=');
                    if (split <= 0) continue;
                    const key = line.slice(0,split).toUpperCase();
                    const value = line.slice(split+1);
                    if (names[key]) values[names[key]] = value;
                    else {
                        result.fields[key] = value;
                        comments.push(line);
                    }
                }
            } else if (type === 6) {
                result.tags.add('PICTURE');
                parts.push(bytes.slice(i,end));
            }
            else parts.push(bytes.slice(i,end));
            i = end;
        }
        check(parts.length && (parts[0][0] & 127) === 0);
        for (const part of parts) part[0] &= 127;
        result.values = values;
        result.edit = changes => {
            const lines = [...comments];
            for (const [key,value] of Object.entries(changes)) {
                const tag = Object.keys(names).find(k => names[k] === key);
                if (value) lines.push(tag + '=' + value);
            }
            const encode = text => {
                const bytes = utf8.encode(text);
                return join([number(bytes.length,true),bytes]);
            };
            const body = join([encode('B1ack'),number(lines.length,true),...lines.map(encode)]);
            check(body.length <= 0xffffff);
            return new Blob(['fLaC',...parts,number(0x84000000 + body.length),body,bytes.subarray(i)]);
        };
        if (result.tags.size) result.clean = () => {
            const blocks = parts.filter(part => part[0] !== 6);
            blocks.at(-1)[0] |= 128;
            return new Blob(['fLaC',...blocks,bytes.subarray(i)]);
        };
    }

    // Use Blob slices for large movies. Replacing atoms with equal-sized free
    // atoms keeps sample offsets valid without loading the media into memory.
    async function movie(file, result) {
        const ranges = [], boxes = [], items = [];
        let fragmented = false;
        const names = {'©nam':'Title','©ART':'Author','©alb':'Album','©day':'Year','©too':'Software','©cmt':'Description'};
        async function scan(start, end, parent = '') {
            for (let i = start; i+8 <= end;) {
                const header = new Uint8Array(await file.slice(i,i+16).arrayBuffer());
                const type = ascii(header,4,4);
                const size = view(header).getUint32(0);
                const content = i + (size === 1 ? 16 : 8);
                const next = size === 1 ? i + Number(view(header).getBigUint64(8)) : size ? i+size : end;
                check(next >= content && next <= end);
                if (type === 'moof' || type === 'mvex') fragmented = true;
                if (['moov','udta','meta','ilst'].includes(type) && next === i+size) boxes.push({type,i,next});
                if (parent.endsWith('ilst')) items.push({type,i,next});
                if (type === 'moov' && !parent || type === 'trak' && parent === 'moov') {
                    await scan(content,next,type);
                } else if (['udta','meta','ilst'].includes(type) && !parent.includes(type)) {
                    if (!/udta|meta|ilst/.test(parent)) {
                        ranges.push([i,next]);
                        result.tags.add(type);
                    }
                    await scan(content + (type === 'meta' ? 4 : 0),next,parent+'/'+type);
                } else if (parent.endsWith('ilst') || type.startsWith('©')) {
                    const value = new Uint8Array(await file.slice(content,Math.min(next,content+65536)).arrayBuffer());
                    if (ascii(value,4,4) === 'data' && type !== 'covr') result.fields[names[type] || type] = decode(value.subarray(16));
                    else if (type.startsWith('©')) result.fields[names[type] || type] = decode(value.subarray(4));
                }
                i = next;
            }
        }
        await scan(0,file.size);
        // Only rewrite a standard iTunes tag list with 32-bit box sizes.
        // For fast-start files keep media offsets stable by padding the old moov.
        const layout = boxes.map(b => b.type).join('/');
        if (!fragmented && (layout === 'moov/udta/meta/ilst' || layout === 'moov')) {
            const [moov,,,list] = boxes;
            result.values = {Title:'',Author:'',Description:''};
            for (const key of Object.values(names)) {
                if (Object.hasOwn(result.fields,key)) result.values[key] = result.fields[key];
            }
            result.edit = values => {
                const parts = items.filter(item => !names[item.type]).map(item => file.slice(item.i,item.next));
                for (const [key,value] of Object.entries(values)) {
                    if (!value) continue;
                    const id = Object.keys(names).find(k => names[k] === key);
                    const text = utf8.encode(value);
                    parts.push(new Blob([number(24+text.length),Uint8Array.from(id,c => c.charCodeAt(0)),
                        number(16+text.length),'data',number(1),number(0),text]));
                }
                const updated = [];
                if (list) {
                    const delta = parts.reduce((n,part) => n+part.size,0) - (list.next-list.i-8);
                    for (const [index,box] of boxes.entries()) {
                        const end = boxes[index+1]?.i ?? list.i+8;
                        updated.push(number(box.next-box.i+delta),file.slice(box.i+4,end));
                    }
                    updated.push(...parts,file.slice(list.next,moov.next));
                } else {
                    // A cleaned movie no longer has a tag container.
                    const atom = (type, ...content) => {
                        const body = new Blob(content);
                        return new Blob([number(body.size+8),type,body]);
                    };
                    const handler = atom('hdlr',number(0),number(0),'mdirappl',new Uint8Array(9));
                    const tags = atom('udta',atom('meta',number(0),handler,atom('ilst',...parts)));
                    updated.push(number(moov.next-moov.i+tags.size),file.slice(moov.i+4,moov.next),tags);
                }
                const prefix = [file.slice(0,moov.i)];
                if (moov.next !== file.size) {
                    const size = moov.next-moov.i;
                    check(size < 256*1024*1024);
                    prefix.push(number(size),'free',new Uint8Array(size-8),file.slice(moov.next));
                }
                return new Blob([...prefix,...updated]);
            };
        }
        if (ranges.length) result.clean = () => {
            const parts = [];
            let cursor = 0;
            for (const [start,end] of ranges) {
                check(end-start < 256*1024*1024);
                parts.push(file.slice(cursor,start),number(end-start),'free',new Uint8Array(end-start-8));
                cursor = end;
            }
            return new Blob([...parts,file.slice(cursor)]);
        };
    }

    async function mediaInfo(file, fields) {
        const media = document.createElement('video');
        media.preload = 'metadata';
        const url = URL.createObjectURL(file);
        try {
            await new Promise(resolve => {
                const timer = setTimeout(resolve, 4000);
                media.onloadedmetadata = media.onerror = () => {
                    clearTimeout(timer);
                    resolve();
                };
                media.src = url;
            });
            if (media.videoWidth) fields.Dimensions = media.videoWidth + ' × ' + media.videoHeight;
            if (Number.isFinite(media.duration)) {
                const s = Math.round(media.duration);
                fields.Duration = [Math.floor(s/3600), Math.floor(s/60)%60, s%60].map(n => String(n).padStart(2,'0')).join(':');
            }
        } finally {
            URL.revokeObjectURL(url);
        }
    }
    function svg(bytes, result) {
        const doc = new DOMParser().parseFromString(decode(bytes), 'image/svg+xml');
        const root = doc.documentElement;
        check(root.localName === 'svg');
        const fields = {Title:'title', Description:'desc'};
        result.values = {};
        for (const [key,tag] of Object.entries(fields)) {
            result.values[key] = root.querySelector(':scope > ' + tag)?.textContent || '';
        }
        const metadata = root.querySelectorAll('metadata');
        if (metadata.length) result.fields.RDF = Array.from(metadata, node => node.textContent.trim()).join(' ');
        function write(values) {
            const copy = root.cloneNode(true);
            if (!values) copy.querySelectorAll('metadata').forEach(node => node.remove());
            for (const [key,tag] of Object.entries(fields)) {
                if (values && values[key] === result.values[key]) continue;
                copy.querySelectorAll(':scope > ' + tag).forEach(node => node.remove());
                if (values?.[key]) {
                    const node = doc.createElementNS(root.namespaceURI,tag);
                    node.textContent = values[key];
                    copy.prepend(node);
                }
            }
            return new Blob([new XMLSerializer().serializeToString(copy)]);
        }
        result.edit = write;
        if (metadata.length || Object.values(result.values).some(Boolean)) {
            result.tags.add('SVG');
            result.clean = () => write(null);
        }
    }

    // The last ZIP record stores the archive comment outside the compressed entries.
    async function zipComment(file, result) {
        const tail = new Uint8Array(await file.slice(-65557).arrayBuffer());
        const data = view(tail);
        for (let i = tail.length-22; i >= 0; i--) {
            if (data.getUint32(i,true) !== 0x06054b50 || i+22+data.getUint16(i+20,true) !== tail.length) continue;
            const comment = tail.subarray(i+22);
            result.values = {Comment:decode(comment)};
            result.edit = ({Comment}) => {
                const text = utf8.encode(Comment);
                check(text.length <= 65535);
                return new Blob([file.slice(0,file.size-comment.length-2),number(text.length,true).subarray(0,2),text]);
            };
            if (comment.length) {
                result.tags.add(t.Comment);
                result.clean = () => result.edit({Comment:''});
            }
            return;
        }
        check(false);
    }

    async function read(file) {
        const fields = Object.create(null);
        fields.Type = file.type || file.name.split('.').pop() || '—';
        fields.Size = file.size.toLocaleString(language) + ' B';
        fields.Modified = new Date(file.lastModified).toLocaleString(language);
        const result = {fields, tags:new Set()};
        try {
            const head = new Uint8Array(await file.slice(0,16).arrayBuffer());
            const signature = ascii(head,0,4);
            const format = head[0] === 255 && head[1] === 216 ? 'jpeg' :
                signature === '\x89PNG' ? 'png' : ascii(head,8,4) === 'WEBP' ? 'webp' : '';
            if (/^(video|audio)\//.test(file.type)) await mediaInfo(file, fields);
            if (ascii(head,4,4) === 'ftyp' && !file.type.startsWith('image/')) await movie(file,result);
            else {
                const bytes = async () => new Uint8Array(await file.arrayBuffer());
                if (file.type === 'image/svg+xml' || /\.svg$/i.test(file.name)) svg(await bytes(),result);
                else if (signature.startsWith('PK') && /\.zip$/i.test(file.name)) await zipComment(file,result);
                else if (signature === 'GIF8') gif(await bytes(),result);
                else if (format || file.type.startsWith('image/')) await photo(file,await bytes(),result,format);
                else if (signature === '%PDF') await pdf(await bytes(),result);
                else if (signature.startsWith('PK') && /\.(docx|xlsx|pptx|odt|ods|odp)$/i.test(file.name)) await office(await bytes(),result);
                else if (signature.startsWith('ID3') || /\.mp3$/i.test(file.name)) mp3(await bytes(),result);
                else if (signature === 'fLaC') flac(await bytes(),result);
                else if (signature === 'RIFF' && ascii(head,8,4) === 'WAVE') wave(await bytes(),result);
                else result.basic = true;
            }
        } catch {
            result.failed = true;
            delete result.clean;
            delete result.edit;
        }
        return result;
    }

    const $ = id => document.getElementById(id);
    const picker = $('files'), drop = $('drop'), results = $('results');
    const reset = $('reset'), batch = $('batch'), status = $('status');
    const icons = {
        edit:'M12 20h9M16 4l4 4M4 16 17 3a2.8 2.8 0 0 1 4 4L8 20l-5 1z',
        erase:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
        download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
        save:'M4 12l5 5L20 6',
        remove:'M6 6l12 12M18 6 6 18'
    };
    function element(tag, className = '', text = '') {
        const node = document.createElement(tag);
        node.className = className;
        node.textContent = text;
        return node;
    }
    function icon(button, name, title) {
        button.className = 'icon-btn';
        button.title = title;
        button.setAttribute('aria-label',title);
        button.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + icons[name] + '"/></svg>';
        return button;
    }
    function action(name, handler, label = t[name]) {
        const button = icon(element('button'),name,label);
        button.type = 'button';
        button.onclick = handler;
        button.disabled = !handler;
        return button;
    }
    function download(file, name) {
        const link = element('a');
        link.href = URL.createObjectURL(file);
        link.download = name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href),60000);
    }
    const entries = [];
    let busy = false;
    function refresh() {
        drop.hidden = entries.length >= 20;
        drop.classList.toggle('empty', !entries.length);
        picker.disabled = busy;
        reset.hidden = !entries.length;
        const available = entries.filter(item => item.data?.clean || item.cleaned || item.data?.edit).length;
        batch.hidden = entries.length < 2 || entries.some(item => !item.data) || !available;
        counter.hidden = batch.hidden;
        counter.textContent = t.count + ' ' + available + ' / ' + entries.length;
        for (const button of document.querySelectorAll('main button:not([data-locked])')) button.disabled = busy;
    }
    async function run(task) {
        if (busy) return;
        busy = true;
        refresh();
        status.textContent = t.reading;
        try {
            await task();
            status.textContent = '';
        } catch {
            status.textContent = t.error;
        } finally {
            busy = false;
            refresh();
        }
    }
    function remove(item) {
        entries.splice(entries.indexOf(item),1);
        item.release?.();
        item.node.remove();
        status.textContent = '';
        refresh();
    }
    let readers = 0;
    async function readNext() {
        const item = entries.find(entry => !entry.data && !entry.loading);
        if (!item || readers >= 3) return;
        readers++;
        item.loading = true;
        try {
            item.data = await read(item.file);
            if (entries.includes(item)) card(item);
        } finally {
            readers--;
            refresh();
            readNext();
        }
    }
    function add(files) {
        if (busy) return;
        status.textContent = '';
        if (entries.length + files.length > 20) {
            status.textContent = t.limit;
            return;
        }
        for (const file of files) {
            const node = element('div','file-row');
            const item = {file,node,expanded:!entries.length};
            entries.push(item);
            node.append(element('span','',file.name + ' · ' + t.reading),action('remove', () => remove(item)));
            results.append(node);
            readNext();
        }
        refresh();
    }
    function display(value) {
        if (value instanceof Date) return value.toLocaleString(language);
        if (ArrayBuffer.isView(value)) return value.byteLength.toLocaleString(language) + ' B';
        if (typeof value === 'object') return JSON.stringify(value);
        return String(value);
    }
    const [filename, previewError] = {
        en:['File name','Preview unavailable'],
        ru:['Имя файла','Предпросмотр недоступен'],
        de:['Dateiname','Keine Vorschau verfügbar'],
        fr:['Nom du fichier','Aperçu indisponible'],
        ka:['ფაილის სახელი','წინასწარი ნახვა მიუწვდომელია']
    }[language];

    function preview(item, target) {
        const {file, data} = item;
        const type = file.type.split('/')[0];
        const tag = type === 'image' ? 'img' : ['audio','video'].includes(type) ? type :
            file.type === 'application/pdf' && !data.failed ? 'iframe' : null;
        if (!tag) {
            const text = element('pre');
            if (data.excerpt) text.textContent = data.excerpt;
            else if (type === 'text' || /\.(json|md|csv|xml|txt)$/i.test(file.name)) {
                file.slice(0,16384).text().then(value => text.textContent = value,
                    () => text.textContent = previewError);
            } else {
                target.textContent = previewError;
                return;
            }
            target.append(text);
            return;
        }
        const media = element(tag);
        media.title = file.name;
        if (tag === 'img') media.alt = file.name;
        if (tag === 'audio' || tag === 'video') {
            media.controls = true;
            media.preload = 'metadata';
            media.playsInline = true;
        }
        const url = URL.createObjectURL(file);
        media.onerror = () => target.textContent = previewError;
        media.src = url;
        target.append(media);
        item.release = () => {
            media.onerror = null;
            media.pause?.();
            media.remove();
            URL.revokeObjectURL(url);
            item.release = null;
        };
    }

    function card(item, message = '') {
        item.release?.();
        const {file, data} = item;
        const container = element('article','card');
        const heading = element('div','card-header');
        const tools = element('div','tools');
        const form = element('form','editor');
        const details = element('div');
        const notice = element('p','notice');
        notice.setAttribute('role','status');
        notice.textContent = message || (data.failed ? t.error : data.basic ? t.basic :
            data.clean ? [...data.tags].join(' · ') : data.edit || item.cleaned ? t.none : t.readonly);
        const title = element('h2');
        const toggle = element('button','disclosure');
        toggle.type = 'button';
        toggle.title = file.name;
        toggle.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
        toggle.append(element('span','',file.name));
        title.append(toggle);
        heading.append(title,tools);
        const content = element('div','file-content');
        const viewer = element('div','preview');
        const info = element('div','file-info');
        info.append(form,details,notice);
        content.append(viewer,info);
        form.hidden = true;
        container.append(heading,content);
        function expand(open) {
            item.expanded = open;
            toggle.setAttribute('aria-expanded',String(open));
            content.hidden = !open;
            if (open && !viewer.hasChildNodes()) preview(item,viewer);
            if (!open) {
                item.release?.();
                viewer.replaceChildren();
            }
        }
        toggle.onclick = () => expand(!item.expanded);
        expand(item.expanded);
        item.node.replaceWith(container);
        item.node = container;
        const fields = {...data.fields,...data.values};
        for (const [key, value] of Object.entries(fields)) {
            if (value == null || value === '') continue;
            if (key === 'Artist' && fields.Author === value || key === 'ImageDescription' && fields.Title === value) continue;
            if (key.startsWith('GPSLatitude') && fields.latitude != null || key.startsWith('GPSLongitude') && fields.longitude != null) continue;
            const row = element('div','info-item');
            row.append(element('div','info-label',fieldLabel(key)),element('div','info-value',display(value)));
            details.append(row);
        }
        function change(write, cleaned) {
            expand(true);
            run(async () => {
                const blob = await write();
                const copy = new File([blob],file.name,{type:file.type});
                const updated = await read(copy);
                check(!updated.failed);
                item.file = copy;
                item.data = updated;
                item.cleaned = cleaned;
                card(item,cleaned ? t.erased : t.saved);
            });
        }
        function edit() {
            expand(true);
            form.hidden = false;
            details.hidden = true;
            notice.textContent = data.edit ? '' : t.basic;
            const inputs = new Map();
            const editable = data.edit ? data.values : {[filename]:file.name};
            for (const [key, value] of Object.entries(editable)) {
                const label = element('label');
                const input = element('input');
                input.value = value;
                if (!data.edit) input.required = true;
                inputs.set(key,input);
                const clear = action('remove', e => {
                    e.preventDefault();
                    input.value = '';
                    input.focus();
                },t.clear);
                label.append(element('span','',fieldLabel(key)),input,clear);
                form.append(label);
            }
            form.onsubmit = e => {
                e.preventDefault();
                const values = Object.fromEntries([...inputs].map(([key,input]) => [key,input.value]));
                if (data.edit) change(() => data.edit(values),false);
                else {
                    const name = values[filename].trim().replace(/[\\/]/g,'_');
                    if (!name || /^\.{1,2}$/.test(name)) {
                        notice.textContent = t.error;
                        return;
                    }
                    item.file = new File([file],name,{type:file.type,lastModified:file.lastModified});
                    card(item,t.saved);
                }
            };
            tools.replaceChildren(action('save',() => form.requestSubmit()), action('remove',() => card(item),t.cancel));
            form.querySelector('input')?.focus();
        }
        const pencil = action('edit',edit,data.edit ? t.edit : filename);
        const trash = action('erase',data.clean ? () => change(data.clean,true) : null);
        if (trash.disabled) trash.dataset.locked = '';
        tools.append(pencil,trash,action('download',() => download(file,file.name)),action('remove',() => remove(item)));
    }

    picker.onchange = () => {
        add(picker.files);
        picker.value = '';
    };
    for (const type of ['dragover','drop']) {
        window.addEventListener(type, event => {
            if (event.dataTransfer.types.includes('Files')) event.preventDefault();
        });
    }
    drop.ondragover = event => {
        event.preventDefault();
        drop.classList.add('drag');
    };
    drop.ondragleave = () => drop.classList.remove('drag');
    drop.ondrop = event => {
        event.preventDefault();
        drop.classList.remove('drag');
        add(event.dataTransfer.files);
    };
    icon(reset,'remove',reset.textContent);
    reset.onclick = () => {
        for (const item of entries) item.release?.();
        entries.length = 0;
        results.replaceChildren();
        status.textContent = '';
        refresh();
    };
    const counter = element('span','zip-count');
    batch.after(counter);
    icon(batch,'download',batch.textContent);
    batch.onclick = () => run(async () => {
        await load('fflate-0.8.2');
        const names = new Set();
        const parts = [];
        let size = 0;
        const archive = new fflate.Zip((error, chunk) => {
            if (error) throw error;
            size += chunk.length;
            check(size < 0xffffffff); // Classic ZIP has 32-bit offsets.
            parts.push(new Blob([chunk]));
        });
        for (const {data,file,cleaned} of entries) {
            if (!data.clean && !cleaned && !data.edit) continue;
            const blob = data.clean ? await data.clean() : file;
            const base = file.name.replace(/[\\/]/g,'_');
            let name = base;
            for (let n = 2; names.has(name.toLowerCase()); n++) name = n + '-' + base;
            names.add(name.toLowerCase());
            check(size + blob.size < 0xffffffff);
            const entry = new fflate.ZipPassThrough(name);
            archive.add(entry);
            // Feed each file in slices instead of buffering the full selection.
            const step = 1024 * 1024;
            for (let i = 0; i < blob.size; i += step) {
                entry.push(new Uint8Array(await blob.slice(i,i+step).arrayBuffer()));
            }
            entry.push(new Uint8Array(),true);
        }
        archive.end();
        download(new Blob(parts,{type:'application/zip'}),'metadata.zip');
    });
    refresh();
})();
