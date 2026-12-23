#!/usr/bin/env node
// build.mjs: writes the website from src/.
//
//   node build.mjs
//
// One real page per language (index.html for English, <code>/index.html for the others), the
// sitemap, and styles.css. The pages are plain HTML: no script draws them, so a search engine
// reads everything. The only script is a few lines in the English page that open the visitor's
// own language (see OPEN_IN_LANGUAGE). The output is committed, because the host serves the repository as it is.
// Texts: src/texts.mjs. Page skeleton: src/page.html. Styles: Tailwind 3, run once here with npx
// (it scans the pages for the classes they use), so the site loads no outside script.
import {execFileSync} from 'node:child_process';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {LANG_NAMES, LANGS, RTL, TEXTS} from './src/texts.mjs';

const ORIGIN = 'https://open-waqf.org';
const root = new URL('.', import.meta.url);
const page = readFileSync(new URL('src/page.html', root), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const bright = (s) => esc(s).replace('[[', '<span class="text-white font-medium">').replace(']]', '</span>');
const path = (lang) => (lang === 'en' ? '/' : `/${lang}/`);

const APPS = [
    {id: 'wird', title: 'Wird', arabicTitle: 'وِرد', icon: 'https://wird.open-waqf.org/img/web-app-manifest-192x192.png', status: {text: 'LIVE', bg: 'bg-emerald-500'},
        colors: {accent: 'text-emerald-500', sub: 'text-emerald-400', button: 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/20'},
        links: {web: 'https://wird.open-waqf.org', github: 'https://github.com/open-waqf/wird', play: 'https://play.google.com/store/apps/details?id=org.openwaqf.wird'}},
    {id: 'lens', title: 'Lens', arabicTitle: 'العدسة', icon: 'https://lens.open-waqf.org/icons/icon-192.png', status: {text: 'NEW', bg: 'bg-emerald-400'},
        colors: {accent: 'text-emerald-500', sub: 'text-emerald-400', button: 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/20'},
        links: {web: 'https://lens.open-waqf.org', github: 'https://github.com/open-waqf/lens', play: 'https://play.google.com/store/apps/details?id=org.openwaqf.lens'}},
    {id: 'signer', title: 'Signer', arabicTitle: 'الموقّع', icon: 'https://sign.open-waqf.org/icons/icon-192.webp', status: {text: 'LIVE', bg: 'bg-blue-500'},
        colors: {accent: 'text-blue-400', sub: 'text-blue-400', button: 'bg-blue-600 hover:bg-blue-500 shadow-blue-900/20'},
        links: {web: 'https://sign.open-waqf.org', github: 'https://github.com/open-waqf/signer', play: 'https://play.google.com/store/apps/details?id=org.openwaqf.signer'}},
    {id: 'justqr', title: 'Just QR', arabicTitle: 'رموز دائمة', icon: 'https://qr.open-waqf.org/icons/icon-192.png', status: {text: 'NEW', bg: 'bg-teal-400'},
        colors: {accent: 'text-teal-400', sub: 'text-teal-400', button: 'bg-teal-600 hover:bg-teal-500 shadow-teal-900/20'},
        links: {web: 'https://qr.open-waqf.org', github: 'https://github.com/open-waqf/justqr', play: 'https://play.google.com/store/apps/details?id=org.openwaqf.justqr'}},
    {id: 'tahara', title: 'Tahara', arabicTitle: 'طهارة', icon: 'https://tahara.open-waqf.org/img/web-app-manifest-192x192.png', status: {text: 'LIVE', bg: 'bg-rose-500'},
        colors: {accent: 'text-rose-400', sub: 'text-rose-400', button: 'bg-rose-600 hover:bg-rose-500 shadow-rose-900/20'},
        links: {web: 'https://tahara.open-waqf.org', github: 'https://github.com/open-waqf/tahara', play: 'https://play.google.com/store/apps/details?id=org.openwaqf.tahara'}},
    {id: 'qari', title: 'Qari Finder', arabicTitle: 'قارئ', icon: 'https://qari.open-waqf.org/pwa/icon-192x192.png', status: {text: 'NEW', bg: 'bg-amber-400'},
        colors: {accent: 'text-amber-500', sub: 'text-amber-400', button: 'bg-amber-600 hover:bg-amber-500 shadow-amber-900/20'},
        links: {web: 'https://qari.open-waqf.org', github: 'https://github.com/open-waqf/qari', play: 'https://play.google.com/store/apps/details?id=org.openwaqf.qari'}},
];

function card(app, lang) {
    const t = TEXTS[lang];
    const [tagline, description] = t.apps[app.id];
    const arabic = `<span class="font-arabic">${app.arabicTitle}</span>`;
    // Languages written in Arabic letters read the Arabic name first; the others the Latin name.
    const name = RTL.includes(lang)
        ? `${arabic} <span class="${app.colors.accent} text-base font-normal" dir="ltr">${app.title}</span>`
        : `${app.title} <span class="${app.colors.accent} font-arabic text-xl font-normal">${app.arabicTitle}</span>`;
    return `            <div class="glass rounded-3xl p-8 relative overflow-hidden group card-hover transition-all duration-300 flex flex-col">
                <div class="absolute top-0 end-0 ${app.status.bg} text-slate-900 text-xs font-bold px-3 py-1 rounded-es-xl z-10 font-mono">
                    ${app.status.text}
                </div>
                <div class="flex items-center gap-5 mb-6">
                    <img src="${app.icon}" alt="" width="64" height="64"
                         class="h-16 w-16 rounded-2xl shadow-lg group-hover:scale-105 transition-transform duration-300 ${app.id === 'lens' ? 'bg-slate-900 p-1' : app.id === 'signer' ? 'bg-white p-0.5' : app.id === 'tahara' ? 'bg-rose-50 p-1' : ''}">
                    <div>
                        <h3 class="text-2xl font-bold text-slate-100 flex items-center gap-2">${name}</h3>
                        <p class="${app.colors.sub} text-sm font-medium opacity-90">${esc(tagline)}</p>
                    </div>
                </div>
                <p class="text-slate-400 leading-relaxed mb-8 text-sm flex-1">
                    ${esc(description)}
                </p>

                <div class="grid grid-cols-[1fr_auto] gap-3 mt-auto">
                    <div class="flex gap-2">
                        <a href="${app.links.web}" target="_blank" rel="noopener"
                           class="flex-1 ${app.colors.button} text-white font-semibold py-2.5 px-4 rounded-lg transition-all text-center text-sm shadow-lg flex items-center justify-center gap-2">
                            <span>${esc(t.webApp)}</span>
                        </a>

                        ${app.links.play ? `
                        <a href="${app.links.play}" target="_blank" rel="noopener" title="${esc(t.play)}" aria-label="${esc(t.play)}"
                           class="px-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition-colors flex items-center justify-center">
                            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M3.609 1.814L13.792 12 3.61 22.186c-.185.184-.396.353-.612.483a2.975 2.975 0 0 1-.849.33c-.092.019-.186.028-.278.028-.415 0-.83-.122-1.186-.356A2.98 2.98 0 0 1 0 19.96V4.04A2.98 2.98 0 0 1 1.5 1.531a2.976 2.976 0 0 1 2.109.283zM15.708 13.916L19.98 18.19c.733.733 1.92.733 2.653 0l-7.794-7.794-3.834 3.833zM15.708 10.084L14.84 9.217 11.006 13.05l3.834 3.834.868-.867-3.834-3.834z"/>
                            </svg>
                        </a>
                        ` : ''}
                    </div>

                    <a href="${app.links.github}" target="_blank" rel="noopener" title="${esc(t.source)}" aria-label="${esc(t.source)}"
                       class="p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-400 hover:text-white transition-colors flex items-center justify-center">
                        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                        </svg>
                    </a>
                </div>
            </div>
        `;
}

// Only on the main address: open the visitor's own language. A language chosen in the box wins;
// else the first language of the browser's list that we have; else the page stays in English.
// A link to a language page never moves. "in" is the old code some browsers still give for "id".
const OPEN_IN_LANGUAGE = `    <script>
        (function () {
            try {
                var have = ${JSON.stringify(LANGS)};
                var want = localStorage.getItem('ow-lang');
                if (have.indexOf(want) < 0) {
                    want = null;
                    var list = navigator.languages || [navigator.language];
                    for (var i = 0; i < list.length && !want; i++) {
                        var code = String(list[i]).toLowerCase().split('-')[0];
                        if (code === 'in') code = 'id';
                        if (have.indexOf(code) >= 0) want = code;
                    }
                }
                if (want && want !== 'en') location.replace('/' + want + '/' + location.hash);
            } catch (e) {
            }
        })();
    </script>
`;

function render(lang) {
    const t = TEXTS[lang];
    const url = ORIGIN + path(lang);
    const values = {
        lang, dir: RTL.includes(lang) ? 'rtl' : 'ltr', url,
        openInLanguage: lang === 'en' ? OPEN_IN_LANGUAGE : '',
        title: esc(t.title), description: esc(t.description),
        hreflang: [...LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${ORIGIN}${path(l)}">`),
            `<link rel="alternate" hreflang="x-default" href="${ORIGIN}/">`].join('\n    '),
        jsonld: JSON.stringify({
            '@context': 'https://schema.org', '@type': 'Organization', name: 'Open Waqf', url,
            logo: `${ORIGIN}/img/social-preview.png`, description: t.description, sameAs: ['https://github.com/Open-Waqf'],
        }).replace(/</g, '\\u003c'),
        language: esc(t.language),
        options: LANGS.map((l) => `<option value="${path(l)}" lang="${l}"${l === lang ? ' selected' : ''}>${LANG_NAMES[l]}</option>`).join('\n        '),
        lead: t.lead.map(bright).join('<br>\n        '),
        contribute: esc(t.contribute),
        cards: APPS.map((app) => card(app, lang)).join('\n'),
        value0: esc(t.values[0][0]), valueText0: esc(t.values[0][1]),
        value1: esc(t.values[1][0]), valueText1: esc(t.values[1][1]),
        value2: esc(t.values[2][0]), valueText2: esc(t.values[2][1]),
        contact: esc(t.contact), privacy: esc(t.privacy), released: bright(t.released), digitalWaqf: esc(t.digitalWaqf),
        year: String(new Date().getFullYear()),
    };
    const out = page.replace(/\{\{(\w+)\}\}/g, (_, key) => {
        if (!(key in values)) throw new Error(`src/page.html asks for {{${key}}}, which build.mjs does not give`);
        return values[key];
    });
    return out.replace('<!DOCTYPE html>\n', '<!DOCTYPE html>\n<!-- Written by build.mjs from src/. Do not edit: change src/ and run "node build.mjs". -->\n');
}

for (const lang of LANGS) {
    if (lang !== 'en') mkdirSync(new URL(`${lang}/`, root), {recursive: true});
    writeFileSync(new URL(lang === 'en' ? 'index.html' : `${lang}/index.html`, root), render(lang));
}

const alternates = [...LANGS.map((l) => `        <xhtml:link rel="alternate" hreflang="${l}" href="${ORIGIN}${path(l)}"/>`),
    `        <xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}/"/>`].join('\n');
writeFileSync(new URL('sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LANGS.map((l) => `    <url>\n        <loc>${ORIGIN}${path(l)}</loc>\n${alternates}\n    </url>`).join('\n')}
</urlset>
`);

execFileSync('npx', ['-y', 'tailwindcss@3.4.17', '-c', 'tailwind.config.js', '-i', 'src/input.css', '-o', 'styles.css', '--minify'],
    {cwd: new URL('.', root), stdio: 'inherit'});
console.log(`Wrote ${LANGS.length} pages, sitemap.xml and styles.css.`);
