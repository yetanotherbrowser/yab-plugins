'use strict';

const text = {
  en: {
    heading: 'Does this site have an affiliate program?',
    note: 'Paste a website address to check the catalog on this device.',
    label: 'Domain or web address', check: 'Check site', clear: 'Clear',
    date: 'Catalog of 24 Dec 2026', hint: 'Only the domain is checked. Nothing is sent or saved.',
    found: ['Affiliate program found', 'At least one program was active, open or accepting applications on the catalog date.'],
    closed: ['Program closed', 'The listed programs were closed on the catalog date.'],
    paused: ['Program paused', 'The catalog lists a paused program for this site.'],
    unknown: ['Status unknown', 'A program is listed. Its availability is unclear.'],
    missing: ['No entry in the catalog', 'This site may have an affiliate program we have not listed yet.'],
    invalid: ['Check the address', 'Enter a domain such as shopify.com or a full HTTP or HTTPS address without login details.']
  },
  de: {
    heading: 'Hat diese Website ein Partnerprogramm?',
    note: 'Prüfe eine Domain im lokalen Katalog.',
    label: 'Domain oder Webadresse', check: 'Website prüfen', clear: 'Löschen',
    date: 'Katalog vom 24.12.2026', hint: 'Deine Eingabe bleibt auf diesem Gerät und wird nicht gespeichert.',
    found: ['Partnerprogramm gefunden', 'Am 24.12.2026 war ein Programm aktiv, offen oder nahm Bewerbungen an.'],
    closed: ['Programm geschlossen', 'Am 24.12.2026 waren die erfassten Programme geschlossen.'],
    paused: ['Programm pausiert', 'Für diese Website ist ein pausiertes Programm eingetragen.'],
    unknown: ['Programmstatus unklar', 'Ein Programm ist eingetragen. Ob es verfügbar ist, ist unklar.'],
    missing: ['Kein Eintrag im Katalog', 'Die Website kann dennoch ein Partnerprogramm haben.'],
    invalid: ['Adresse prüfen', 'Gib eine Domain wie shopify.com oder eine vollständige HTTP- oder HTTPS-Adresse ohne Anmeldedaten ein.']
  }
};

// URL parsing can silently remove line breaks or interpret a backslash as a slash.
const unsafeText = /[\p{Cc}\u2028\u2029\\]/u;

function checkDomain(raw) {
  const invalid = {state: 'invalid', host: ''};
  const value = raw.trim();
  if (!value || unsafeText.test(value)) return invalid;
  // Read only the host and port. Never interpret another scheme as a website.
  const address = value.replace(/^(?:https?:)?\/\//i, '');
  const authority = address.split(/[/?#]/, 1)[0];
  if (!authority || /[\s@]/u.test(authority) || authority.endsWith(':')) return invalid;
  let url;
  try {
    url = new URL('https://' + authority);
  } catch {
    return invalid;
  }
  if (url.username || url.password) return invalid;
  // Keep the full hostname in the input so a second check sees the same address.
  const input = url.hostname.replace(/\.$/, '');
  // URL has validated bracketed IPv6 addresses. The index contains DNS names.
  if (input.startsWith('[')) return {state: 'missing', host: input, input};
  const host = input.replace(/^www\./, '');
  if (!host.includes('.') || host.length > 253 ||
      host.split('.').some(piece => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(piece))) return invalid;
  let name = host;
  while (name.includes('.')) {
    if (name !== host && exactOnly.has(name)) break;
    if (Object.hasOwn(domainStatus, name)) return {state: domainStatus[name], host, input};
    name = name.slice(name.indexOf('.') + 1);
  }
  return {state: 'missing', host, input};
}

const locale = navigator.language.toLowerCase().startsWith('de') ? 'de' : 'en';
const get = id => document.getElementById(id);
const field = get('url');
const result = get('result');
const labels = text[locale];
document.documentElement.lang = locale;
for (const id of ['heading', 'note', 'label', 'check', 'clear', 'date', 'hint']) {
  get(id).textContent = labels[id];
}

document.querySelector('form').addEventListener('submit', event => {
  event.preventDefault();
  showResult(checkDomain(field.value));
});
function showResult({state, host, input}) {
  // Discard the path, query and fragment as soon as the user checks the address.
  field.value = input || '';
  result.dataset.state = state;
  get('domain').textContent = host;
  get('status').textContent = labels[state][0];
  get('detail').textContent = labels[state][1];
  result.hidden = false;
  if (!host) field.focus();
}
function resetResult() {
  result.hidden = true;
  get('domain').textContent = '';
  delete result.dataset.state;
}
field.addEventListener('input', resetResult);
// Check the proposed edit before the single-line field can join two lines.
function guardInsertion(event) {
  const source = event.clipboardData ?? event.dataTransfer;
  const text = source?.getData('text/plain') || source?.getData('text/uri-list') || '';
  if (!unsafeText.test(text)) return;

  // A drop can land anywhere, independent of the current selection.
  const value = field.value;
  let edit = text;
  if (event.type === 'paste') {
    edit = (value.slice(0, field.selectionStart) + text + value.slice(field.selectionEnd)).trim();
  } else if (!value) {
    edit = text.trim();
  }
  if (unsafeText.test(edit)) {
    event.preventDefault();
    showResult({state: 'invalid', host: ''});
  }
}
field.addEventListener('paste', guardInsertion);
field.addEventListener('drop', guardInsertion);
get('clear').addEventListener('click', () => {
  field.value = '';
  resetResult();
  field.focus();
});
