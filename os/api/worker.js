const GITHUB_OWNER = 'b1-ack';
const GITHUB_REPO = 'operating-system';
const GITHUB_TOKEN = 'github_pat_TOKEN';
const TURNSTILE_SECRET_KEY = 'PASTE_YOUR_SECRET_KEY_HERE';
const ALLOWED_ORIGINS = [
  'https://b1ack.net',
  'https://os.b1ack.net',
  'http://localhost:5500'
];

function corsHeaders(origin) {
  const allowOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : 'https://b1ack.net';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept',
    'Access-Control-Max-Age': '86400',
  };
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...extraHeaders, 'Content-Type': 'application/json' },
  });
}

function handleIP(request, headers) {
  const ip = request.headers.get('CF-Connecting-IP')
    || request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim()
    || 'Unknown';
  return jsonResponse({ ip }, 200, headers);
}

function handleTrace(request, headers) {
  const url = new URL(request.url);
  const cf = request.cf || {};
  const body = [
    'fl=74f154',
    'h=' + (request.headers.get('Host') || url.hostname),
    'ip=' + (request.headers.get('CF-Connecting-IP') || 'Unknown'),
    'ts=' + (Date.now() / 1000).toFixed(3),
    'visit_scheme=' + url.protocol.replace(':', ''),
    'uag=' + (request.headers.get('User-Agent') || ''),
    'colo=' + (cf.colo || 'N/A'),
    'sliver=none',
    'http=' + (cf.httpProtocol || 'http/1.1'),
    'loc=' + (cf.country || 'XX'),
    'tls=' + (cf.tlsVersion || 'N/A'),
    'sni=' + (cf.tlsClientHello?.sni ? 'on' : 'off'),
    'warp=off',
    'gateway=off',
    'rbi=off',
    'kex=' + (cf.tlsKeyExchange || 'N/A'),
  ].join('\n') + '\n';

  return new Response(body, {
    status: 200,
    headers: { ...headers, 'Content-Type': 'text/plain' },
  });
}

function parseWhoisTarget(value) {
  try {
    const input = decodeURIComponent(value).trim()
      .replace(/^(?:[a-z][a-z0-9+.-]*:)?\/\//i, '')
      .split(/[/?#]/, 1)[0];
    if (!input || /[\s\x00-\x1f\x7f@%\\]/.test(input)) return null;

    const bareIPv6 = !input.startsWith('[') && input.split(':').length > 2;
    const host = bareIPv6 ? '[' + input + ']' : input;
    const hostname = new URL('https://' + host).hostname;
    if (hostname.startsWith('[')) return ['ip', hostname.slice(1, -1)];

    const name = hostname.replace(/\.$/, '');
    if (/^[\d.]+$/.test(name)) {
      const original = input.replace(/:\d+$/, '').replace(/\.$/, '');
      return name === original ? ['ip', name] : null;
    }
    const labels = name.split('.');
    if (name.length > 253 || labels.length < 2 ||
        !labels.every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) {
      return null;
    }
    return ['domain', name];
  } catch {
    return null;
  }
}

function formatWhois(data, type, name) {
  const lines = [];
  function add(label, value) {
    if (value) lines.push(label + ': ' + String(value).replace(/[\r\n]+/g, ' '));
  }

  if (type === 'domain') {
    add('Domain Name', data.ldhName || name);
    add('Unicode Name', data.unicodeName);
    add('Registry Domain ID', data.handle);
    add('WHOIS Server', data.port43);
    for (const ns of data.nameservers || []) {
      add('Name Server', ns.ldhName || ns.unicodeName);
      for (const addresses of Object.values(ns.ipAddresses || {})) {
        for (const address of addresses) add('Name Server IP', address);
      }
    }
    if (typeof data.secureDNS?.delegationSigned === 'boolean') {
      add('DNSSEC', data.secureDNS.delegationSigned ? 'signedDelegation' : 'unsigned');
    }
  } else {
    add('IP', name);
    if (data.startAddress && data.endAddress) add('NetRange', data.startAddress + ' - ' + data.endAddress);
    for (const block of data.cidr0_cidrs || []) {
      add('CIDR', (block.v4prefix || block.v6prefix) + '/' + block.length);
    }
    add('IP Version', data.ipVersion);
    add('NetName', data.name);
    add('NetHandle', data.handle);
    add('Parent', data.parentHandle);
    add('NetType', data.type);
    add('Country', data.country);
  }

  for (const status of data.status || []) add('Status', status);
  const dates = new Map([
    ['registration', 'Creation Date'],
    ['last changed', 'Updated Date'],
    ['expiration', 'Registry Expiry Date'],
  ]);
  for (const event of data.events || []) {
    add(dates.get(event.eventAction) || event.eventAction, event.eventDate);
  }
  add('Source', data.links?.find(link => link.rel === 'self')?.href);
  const fields = new Map([
    ['fn', 'Name'], ['org', 'Organization'], ['email', 'Email'],
    ['tel', 'Phone'], ['adr', 'Address'], ['url', 'URL'], ['contact-uri', 'Contact'],
  ]);

  function details(record) {
    for (const remark of record.remarks || []) {
      add(remark.title || 'Remarks', remark.description?.join(' '));
    }
    for (const link of record.links || []) {
      if (link.rel === 'related') add('Related Record', link.href);
    }
    for (const entity of record.entities || []) {
      const roles = entity.roles?.join(', ') || 'Contact';
      lines.push('', '[' + roles.replace(/[\r\n]/g, ' ') + ']');
      add('Handle', entity.handle);
      for (const id of entity.publicIds || []) add(id.type, id.identifier);
      for (const [key, params, , value] of entity.vcardArray?.[1] || []) {
        if (!fields.has(key)) continue;
        const label = key === 'tel' && params?.type?.includes('fax') ? 'Fax' : fields.get(key);
        const text = Array.isArray(value) ? value.flat().filter(Boolean).join(', ') : value;
        add(label, text || params?.label);
      }
      add('WHOIS Server', entity.port43);
      for (const event of entity.events || []) {
        add(dates.get(event.eventAction) || event.eventAction, event.eventDate);
      }
      details(entity);
    }
  }
  details(data);
  return lines.join('\n');
}

// Expand the canonical IPv6 address produced by URL.hostname for prefix matching.
function addressBits(address) {
  if (!address.includes(':')) {
    return address.split('.').map(n => Number(n).toString(2).padStart(8, '0')).join('');
  }
  const [left, right] = address.split('::').map(part => part ? part.split(':') : []);
  const groups = right ? [...left, ...Array(8 - left.length - right.length).fill('0'), ...right] : left;
  return groups.map(n => parseInt(n, 16).toString(2).padStart(16, '0')).join('');
}

const directories = new Map();

async function registryUrl(type, name, signal) {
  const domain = type === 'domain';
  const key = domain ? 'dns' : name.includes(':') ? 'ipv6' : 'ipv4';
  let directory = directories.get(key);
  if (!directory || directory.expires < Date.now()) {
    const response = await fetch('https://data.iana.org/rdap/' + key + '.json', { signal });
    if (!response.ok) throw new Error('RDAP directory unavailable');
    const { services } = await response.json();
    directory = { services, expires: Date.now() + 86400000 };
    directories.set(key, directory);
  }

  const target = domain ? name.split('.').pop() : addressBits(name);
  let best = -1;
  let base;
  for (const [entries, urls] of directory.services) {
    const https = urls.find(url => url.startsWith('https://'));
    if (!https) continue;
    if (domain) {
      if (!entries.includes(target)) continue;
      base = https;
      break;
    }
    for (const entry of entries) {
      const [network, length] = entry.split('/');
      if (+length > best && target.startsWith(addressBits(network).slice(0, +length))) {
        best = +length;
        base = https;
      }
    }
  }
  return base && base.replace(/\/$/, '') + '/' + type + '/' + name;
}

let suffixCache;

async function registeredDomain(host, signal) {
  if (host.split('.').length === 2) return host;
  if (!suffixCache || suffixCache.expires < Date.now()) {
    const response = await fetch('https://publicsuffix.org/list/public_suffix_list.dat', { signal });
    if (!response.ok) throw new Error('Suffix list unavailable');
    // Only ICANN rules describe registry boundaries. Private hosting suffixes do not.
    const [section, end] = (await response.text()).split('// ===END ICANN DOMAINS===');
    if (!end) throw new Error('Incomplete suffix list');
    const rules = new Set();
    for (const line of section.split('\n')) {
      const rule = line.trim();
      if (!rule || rule.startsWith('//')) continue;
      const prefix = rule.match(/^(!|\*\.)/)?.[0] || '';
      const suffix = rule.slice(prefix.length);
      rules.add(prefix + (/[^\x00-\x7f]/.test(suffix) ? new URL('https://' + suffix).hostname : suffix));
    }
    suffixCache = { rules, expires: Date.now() + 86400000 };
  }
  const labels = host.split('.');
  const { rules } = suffixCache;
  for (let i = 0; i < labels.length - 1; i++) {
    const suffix = labels.slice(i).join('.');
    if (rules.has('!' + suffix)) return suffix;
    if (rules.has(suffix) || rules.has('*.' + labels.slice(i + 1).join('.'))) {
      return labels.slice(Math.max(0, i - 1)).join('.');
    }
  }
  return labels.slice(-2).join('.');
}

async function resolveAddresses(host, type) {
  try {
    const response = await fetch('https://dns.google/resolve?name=' + host + '&type=' + type,
      { signal: AbortSignal.timeout(4000) });
    if (!response.ok) return null;
    const data = await response.json();
    if (data.Status === 3) return [];
    if (data.Status !== 0) return null;
    const code = type === 'A' ? 1 : 28;
    return [...new Set((data.Answer || []).filter(item => item.type === code).map(item => item.data))];
  } catch {
    return null;
  }
}

async function certificateHistory(host) {
  try {
    const endpoint = 'https://api.certspotter.com/v1/issuances?domain=' + host
      + '&expand=issuer&expand=dns_names&match_wildcards=true';
    const response = await fetch(endpoint, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) return null;
    const records = await response.json();
    const wildcard = '*.' + host.split('.').slice(1).join('.');
    return records.sort((a, b) => b.not_before.localeCompare(a.not_before))
      .slice(0, 3).map(row => ({
        names: row.dns_names.filter(name => name === host || name === wildcard),
        issuer: row.issuer.name,
        sha256: row.cert_sha256,
        from: row.not_before,
        to: row.not_after,
      }));
  } catch {
    return null;
  }
}

async function hostDetails(host) {
  const [ipv4, ipv6, certificates] = await Promise.all([
    resolveAddresses(host, 'A'), resolveAddresses(host, 'AAAA'), certificateHistory(host),
  ]);
  return { host, ipv4, ipv6, certificates };
}

function formatHosts(hosts) {
  const addresses = list => list ? list.join(', ') || 'none' : 'lookup unavailable';
  return hosts.map(({ host, ipv4, ipv6, certificates }) => {
    const lines = ['[' + host + ']', 'IPv4: ' + addresses(ipv4), 'IPv6: ' + addresses(ipv6),
      'Certificate Transparency (Cert Spotter, up to 3, not a live TLS check)'];
    if (!certificates) lines.push('Lookup unavailable');
    else if (!certificates.length) lines.push('No matching records');
    for (const cert of certificates || []) {
      lines.push('Names: ' + cert.names.join(', '), 'Issuer: ' + cert.issuer, 'SHA-256: ' + cert.sha256,
        'Valid from: ' + cert.from, 'Valid until: ' + cert.to);
    }
    return lines.join('\n');
  }).join('\n\n');
}

async function handleWhois(url, headers) {
  const reply = (body, status = 200) => new Response(body + '\n', {
    status,
    headers: { ...headers, 'Content-Type': 'text/plain; charset=utf-8' },
  });
  const value = url.pathname.slice('/whois/'.length).replace(/\/$/, '');
  if (!value) return reply('Usage: /whois/example.com\n       /whois/https://example.com/page\n       /whois/example.com?format=json\n       /whois/8.8.8.8\n       /whois/2001:4860:4860::8888');

  const target = parseWhoisTarget(value);
  if (!target) return reply('Invalid domain or IP address.', 400);
  const [type, host] = target;
  let hosts = [];
  const result = (data, message, status = 200) => {
    if (url.searchParams.get('format') === 'json') {
      const body = data || { error: message };
      return jsonResponse(hosts.length ? { ...body, hosts } : body, status, headers);
    }
    return reply(hosts.length ? formatHosts(hosts) + '\n\n' + message : message, status);
  };
  const signal = AbortSignal.timeout(10000);
  try {
    const name = type === 'domain' ? await registeredDomain(host, signal) : host;
    const details = type === 'domain' ? [...new Set([host, name])].map(hostDetails) : [];
    const [endpoint, ...records] = await Promise.all([registryUrl(type, name, signal), ...details]);
    hosts = records;
    if (!endpoint) return result(null, 'No RDAP registry for ' + name, 404);
    const response = await fetch(endpoint, {
      headers: { Accept: 'application/rdap+json, application/json' },
      redirect: 'follow',
      signal,
    });
    if (response.status === 404) return result(null, 'No RDAP record found for ' + name, 404);
    if (response.status === 429) return result(null, 'RDAP rate limit reached. Retry later.', 429);
    if (!response.ok) return result(null, 'RDAP service unavailable.', 502);
    const data = await response.json();
    if (data.objectClassName !== (type === 'ip' ? 'ip network' : 'domain')) {
      return result(null, 'Unexpected RDAP response.', 502);
    }
    return result(data, formatWhois(data, type, name));
  } catch {
    return signal.aborted ? result(null, 'RDAP request timed out.', 504) : result(null, 'RDAP lookup failed.', 502);
  }
}

async function handleWeather(request, headers) {
  const url = new URL(request.url);
  const apiUrl = 'https://api.open-meteo.com/v1/forecast?' + url.searchParams.toString();
  const response = await fetch(apiUrl);
  const data = await response.json();
  return jsonResponse(data, response.status, headers);
}

async function handleIssue(request, headers) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResponse({ error: 'Invalid JSON body' }, 400, headers);
  }

  const title = (body.title || '').trim();
  if (!title) {
    return jsonResponse({ error: 'Title is required' }, 400, headers);
  }

  if (title.length > 256) {
    return jsonResponse({ error: 'Title is too long' }, 400, headers);
  }

  const description = (body.body || '').trim();
  if (description.length > 50000) {
    return jsonResponse({ error: 'Description is too long' }, 400, headers);
  }

  const labels = Array.isArray(body.labels) ? body.labels.slice(0, 10) : ['question'];

  const cfToken = body.cfToken || '';
  if (!cfToken) {
    return jsonResponse({ error: 'Captcha verification failed' }, 403, headers);
  }

  const ip = request.headers.get('CF-Connecting-IP') || '';
  const formData = new FormData();
  formData.append('secret', TURNSTILE_SECRET_KEY);
  formData.append('response', cfToken);
  if (ip) {
    formData.append('remoteip', ip);
  }

  let verifyData;
  try {
    const verifyResponse = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: formData,
    });
    verifyData = await verifyResponse.json();
  } catch (err) {
    return jsonResponse({ error: 'Captcha verification failed' }, 403, headers);
  }

  if (!verifyData.success) {
    return jsonResponse({ error: 'Captcha verification failed' }, 403, headers);
  }

  try {
    const response = await fetch(
      `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/issues`,
      {
        method: 'POST',
        headers: {
          Authorization: `token ${GITHUB_TOKEN}`,
          'Content-Type': 'application/json',
          Accept: 'application/vnd.github.v3+json',
          'User-Agent': 'b1ack-api-worker',
        },
        body: JSON.stringify({ title, body: description, labels }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return jsonResponse({ error: data.message || 'GitHub API error' }, response.status, headers);
    }

    return jsonResponse({
      html_url: data.html_url,
      number: data.number,
      title: data.title,
    }, 201, headers);
  } catch (err) {
    return jsonResponse({ error: 'Internal server error' }, 500, headers);
  }
}

// packages.debian.org only supports searches by package name, not maintainer.
async function searchSidNames(query, arch) {
  const params = new URLSearchParams({ keywords: query, searchon: 'names', suite: 'sid', section: 'all' });
  if (arch) params.set('arch', arch);
  const response = await fetch('https://packages.debian.org/search?' + params, {
    headers: { 'Accept-Language': 'en' },
  });
  if (!response.ok) throw new Error('Debian search unavailable');
  const html = await response.text();
  const rows = [];
  for (const block of html.split('<li class="sid">').slice(1)) {
    const item = block.split('</li>')[0];
    const name = item.match(/href="\/sid\/([a-z0-9.+-]+)"/)?.[1];
    if (!name) continue;
    const component = item.match(/>(non-free-firmware|non-free|contrib)</)?.[1] || 'main';
    const description = item.match(/\):\s*([^<\n]+)/)?.[1]?.trim();
    for (const match of item.matchAll(/<br>\s*([^\s<]+): ([a-z0-9 -]+)/g)) {
      rows.push({ name, component, description, version: match[1], arch: match[2].trim() });
    }
  }
  // Use the paginated archive index when the website truncates broad searches.
  if (html.includes('too generic')) return searchSidIndex(query, arch, 0, false);
  if (!rows.length && !html.includes('psearchnoresult')) throw new Error('Unexpected Debian response');
  return { rows };
}

async function searchSidIndex(query, arch, offset, byMaintainer) {
  const response = await fetch('https://deb.debian.org/debian/indices/Maintainers.gz', {
    cf: { cacheEverything: true, cacheTtl: 3600 },
  });
  if (!response.ok) throw new Error('Maintainers unavailable');
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
  const index = await new Response(stream).text();
  const names = new Map();
  let skipped = 0;
  let next = null;
  for (const match of index.matchAll(/^([a-z0-9.+-]+)[ \t]+(.+)$/gm)) {
    const value = byMaintainer ? match[2].toLowerCase() : match[1];
    if (!value.includes(query)) continue;
    if (skipped++ < offset) continue;
    if (names.size >= 40) {
      next = offset + names.size;
      break;
    }
    names.set(match[1], match[2]);
  }
  const rows = [];
  // The archive-wide Maintainers file also includes packages outside unstable.
  if (names.size) {
    const params = new URLSearchParams({ package: [...names.keys()].join(' '), s: 'unstable', f: 'json' });
    const versions = await fetch('https://api.ftp-master.debian.org/madison?' + params);
    if (!versions.ok) throw new Error('Debian versions unavailable');
    const [packages] = await versions.json();
    for (const [name, maintainer] of names) {
      for (const [version, info] of Object.entries(packages?.[name]?.unstable || {})) {
        const arches = info.architectures.filter(a => a !== 'source');
        if (!arches.length || (arch && !arches.includes('all') && !arches.includes(arch))) continue;
        rows.push({ name, maintainer, version, component: info.component, arch: arches.join(' ') });
      }
    }
  }
  return { rows, next };
}

async function handlePackages(url, headers) {
  const query = url.searchParams.get('q')?.trim().toLowerCase();
  const arch = url.searchParams.get('arch') || '';
  const offset = Number(url.searchParams.get('offset') || 0);
  if (!query || query.length > 100 || !['', 'amd64', 'arm64', 'i386'].includes(arch) || !Number.isSafeInteger(offset) || offset < 0) {
    return jsonResponse({ error: 'Invalid query' }, 400, headers);
  }
  try {
    const byMaintainer = url.searchParams.get('field') === 'maintainer';
    // The HTML search sometimes returns an interactive page instead of results.
    const result = byMaintainer || offset
      ? await searchSidIndex(query, arch, offset, byMaintainer)
      : await searchSidNames(query, arch).catch(() => searchSidIndex(query, arch, 0, false));
    return jsonResponse(result, 200, headers);
  } catch {
    return jsonResponse({ error: 'Debian unavailable' }, 502, headers);
  }
}

async function handleRequest(request, env) {
  const url = new URL(request.url);
  const origin = request.headers.get('Origin') || '';
  const headers = corsHeaders(origin);
  const method = request.method;

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204, headers });
  }

  const path = url.pathname;

  if (path === '/packages' && method === 'GET') {
    return handlePackages(url, headers);
  }

  if (path === '/whois' || path.startsWith('/whois/')) {
    if (method !== 'GET') return jsonResponse({ error: 'Method not allowed' }, 405, headers);
    return handleWhois(url, headers);
  }

  if (path === '/trace') {
    return handleTrace(request, headers);
  }

  if (path === '/ip') {
    return handleIP(request, headers);
  }

  if (path === '/weather') {
    return handleWeather(request, headers);
  }

  if (method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405, headers);
  }

  return handleIssue(request, headers);
}

export default {
  fetch(request, env, ctx) {
    return handleRequest(request, env);
  },
};
