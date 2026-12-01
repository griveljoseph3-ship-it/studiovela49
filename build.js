/* =====================================================================
   MOTORE DEL SITO StudioVela49 — di solito non serve modificarlo
   =====================================================================
   Legge  contenuti/sito.json  (tutti i testi, i contatti, le foto)
   e      impostazioni.js      (dati tecnici)
   e crea in dist/ un sito statico: solo pagine HTML, CSS e immagini.
   Nessun JavaScript nel sito, nessun database, niente moduli.
   Solo Node.js 20 o più, nessuna libreria.

   Variabili facoltative (le usa netlify.toml):
     PERCORSO_BASE=""   sito nella cartella principale del dominio
     SITO_URL=...       indirizzo del sito (su Netlify si usa URL)
     ANTEPRIMA=false    toglie il "noindex" (solo sul dominio vero)
   ===================================================================== */
"use strict";

const fs = require("fs");
const path = require("path");

const RADICE = __dirname;
const USCITA = path.join(RADICE, "dist");
const IMP = require("./impostazioni.js");
const LOGO = require("./motore/logo-tracciati.json").targa;
const VERSIONE = Date.now().toString(36);
const avvisi = [];

/* ---------- contenuti: un errore di battitura nel JSON viene spiegato ---------- */
let C;
try {
  C = JSON.parse(fs.readFileSync(path.join(RADICE, "contenuti", "sito.json"), "utf8"));
} catch (e) {
  console.error("\n✖ Errore in contenuti/sito.json: " + e.message);
  console.error("  Di solito è una virgola o una virgoletta mancante vicino al punto indicato.\n");
  process.exit(1);
}

const env = process.env;
const BASE = (env.PERCORSO_BASE ?? IMP.percorsoBase ?? "").replace(/\/+$/, "");
const SITO = (env.SITO_URL || env.URL || IMP.sitoUrl).replace(/\/+$/, "");
const ANTEPRIMA = env.ANTEPRIMA ? env.ANTEPRIMA !== "false" : IMP.anteprima !== false;
const S = C.studio;
const I = S.indirizzo;

/* ---------- strumenti ---------- */
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const testo = (s) => String(s ?? "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
// Nei testi sono ammessi solo pochi tag sicuri: a, strong, em, span lang
function html(s) {
  return String(s ?? "")
    .replace(/\{iscrizione\}/g, S.iscrizioneOrdine)
    .replace(/<(?!\/?(a|strong|em|span)\b)[^>]*>/gi, "")
    .replace(/<a href='(https?:\/\/[^']+)'>/g, `<a href="$1" rel="noopener noreferrer" target="_blank">`)
    .replace(/<a href='(mailto:[^']+)'>/g, `<a href="$1">`)
    .replace(/<span lang='([a-z]{2})'>/g, `<span lang="$1">`);
}
const asset = (p) => `${BASE}/assets/${p}?v=${VERSIONE}`;
const assetFisso = (p) => `${BASE}/assets/${p}`;
const assoluto = (p) => SITO + p;
const pad = (n) => String(n).padStart(2, "0");
function scrivi(rel, contenuto) {
  const dest = path.join(USCITA, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, contenuto);
}

const PRINCIPALE = IMP.lingue[0];
for (const l of IMP.lingue) if (!C[l.codice]) { console.error(`✖ In contenuti/sito.json manca la lingua "${l.codice}".`); process.exit(1); }
function url(lingua, chiave) {
  const p = C[lingua.codice].pagine[chiave];
  if (!p) throw new Error(`Pagina "${chiave}" mancante in contenuti/sito.json (${lingua.codice})`);
  return `${BASE}/${lingua.cartella ? lingua.cartella + "/" : ""}${p.percorso}`;
}
const PRIVATI = ["ape", "diagnosi", "solare", "bonus"];
const PROFESSIONISTI = ["condominio", "studi"];
const SERVIZI = [...PRIVATI, ...PROFESSIONISTI];
const INDICIZZATE = ["home", "servizi", ...SERVIZI, "chiSiamo", "contatti", "privacy", "cookie"];

/* ---------- icone (solo dove servono a riconoscere un'azione) ---------- */
// Simbolo WhatsApp da Simple Icons (licenza CC0)
const WHATSAPP = "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z";
const ICONE = {
  telefono: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  email: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
  freccia: '<path d="M5 12h14M13 6l6 6-6 6"/>',
};
const icona = (n) => n === "whatsapp"
  ? `<svg class="icona icona--piena" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${WHATSAPP}"/></svg>`
  : `<svg class="icona" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONE[n]}</svg>`;

/* ---------- logotipo (vettoriale, dentro la pagina: nessun file da caricare) ---------- */
const logo = () => `<svg class="logo__svg" viewBox="0 0 ${LOGO.W} 64" aria-hidden="true" focusable="false">${LOGO.extra.replace(/ fill="none" stroke="[^"]+" stroke-width="2"/, ' class="logo__targa"')}<path class="logo__nome" d="${LOGO.a}"/><path class="logo__numero" d="${LOGO.b}"/><path class="logo__sotto" d="${LOGO.sub}"/></svg>`;

/* ---------- contatti ---------- */
const telLink = `tel:${S.telefono}`;
const waLink = (t) => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(t.ui.whatsappMessaggio)}`;
const mappaLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${I.via}, ${I.cap} ${I.citta}`)}`;
const esterno = (href, contenuto, t, cl = "") => `<a href="${href}" rel="noopener noreferrer" target="_blank"${cl ? ` class="${cl}"` : ""}>${contenuto}<span class="sr"> (${esc(t.ui.nuovaFinestra)})</span></a>`;
const fascia = (f) => f.replace("-", "–");
function orari(lingua, { breve = false } = {}) {
  const t = C[lingua.codice];
  const righe = C.orari.map((o) => [o.giorni[lingua.codice], o.fasce.length ? o.fasce.map(fascia).join(breve ? " / " : ", ") : t.ui.chiuso]);
  if (breve) return righe.map(([g, f]) => `${esc(g)} ${esc(f)}`).join(" · ");
  return `<dl class="orari">${righe.map(([g, f]) => `<div><dt>${esc(g)}</dt><dd>${esc(f)}</dd></div>`).join("")}</dl>`;
}
const pulsanteWa = (t, cl = "") => esterno(waLink(t), `${icona("whatsapp")}<span>${esc(t.ui.scriviWhatsapp)}</span>`, t, `pulsante pulsante--wa${cl}`);
const telGrande = (t) => `<a class="tel-grande" href="${telLink}">${icona("telefono")}<span><span class="sr">${esc(t.ui.chiama)} </span>${esc(S.telefonoVisibile)}</span></a>`;

/* ---------- foto vere o riquadro "foto da inserire" ---------- */
function dimensioni(file) {
  const b = fs.readFileSync(path.join(RADICE, "assets", "img", "foto", file));
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i < b.length - 9) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  if (b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b.toString("ascii", 8, 12) === "WEBP" && b.toString("ascii", 12, 16) === "VP8X") return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  return null;
}
function foto(chiave, lingua, { classe = "", subito = false } = {}) {
  const f = C.foto[chiave];
  if (!f) { avvisi.push(`Foto sconosciuta: ${chiave}`); return ""; }
  const cl = `foto foto--${f.forma || "orizzontale"}${classe ? " " + classe : ""}`;
  if (f.file && fs.existsSync(path.join(RADICE, "assets", "img", "foto", f.file))) {
    const d = dimensioni(f.file);
    const base = f.file.replace(/\.[a-z]+$/i, "");
    const fonti = ["avif", "webp"].filter((x) => fs.existsSync(path.join(RADICE, "assets", "img", "foto", `${base}.${x}`)))
      .map((x) => `<source type="image/${x}" srcset="${assetFisso(`img/foto/${base}.${x}`)}">`).join("");
    return `<figure class="${cl}"><picture>${fonti}<img src="${assetFisso(`img/foto/${f.file}`)}" alt="${esc(f.alt[lingua.codice])}"${d ? ` width="${d.w}" height="${d.h}"` : ""}${subito ? "" : ` loading="lazy"`} decoding="async"></picture></figure>`;
  }
  if (f.file) avvisi.push(`Foto non trovata: assets/img/foto/${f.file} (mostro il riquadro "foto da inserire")`);
  const t = C[lingua.codice];
  return `<figure class="${cl} foto--da-inserire" role="img" aria-label="${esc(t.ui.fotoDaInserire)}: ${esc(f.alt[lingua.codice])}">
<span class="foto__etichetta" lang="it">${esc(t.ui.fotoDaInserire)}</span>
<span class="foto__nota" lang="it">${esc(f.daInserire)}</span>
</figure>`;
}

/* ---------- dati strutturati per Google ---------- */
function schemaStudio(lingua) {
  const t = C[lingua.codice];
  return {
    "@type": "ProfessionalService", "@id": SITO + BASE + "/#studio", name: S.nome, legalName: S.ragioneSociale,
    description: testo(t.pagine.home.descrizione), url: assoluto(url(lingua, "home")), image: assoluto(assetFisso("img/og-image.png")),
    logo: assoluto(assetFisso("img/logo.svg")), telephone: S.telefono, email: S.email, vatID: "IT" + S.partitaIva, foundingDate: S.fondazione,
    address: { "@type": "PostalAddress", streetAddress: I.via, postalCode: I.cap, addressLocality: I.citta, addressRegion: I.provincia, addressCountry: "IT" },
    openingHoursSpecification: C.orari.filter((o) => o.fasce.length).flatMap((o) => o.fasce.map((f) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: o.codici, opens: f.split("-")[0], closes: f.split("-")[1] }))),
    founder: { "@id": SITO + BASE + "/#lombardo" },
  };
}
const schemaPersona = (lingua) => ({ "@type": "Person", "@id": SITO + BASE + "/#lombardo", name: "Natale Lombardo", honorificPrefix: "Ing.",
  jobTitle: C[lingua.codice].chiSiamo.ruolo, description: testo(html(C[lingua.codice].ui.iscrizione)),
  alumniOf: { "@type": "CollegeOrUniversity", name: "Politecnico di Torino" }, worksFor: { "@id": SITO + BASE + "/#studio" } });
const schemaServizio = (lingua, k) => ({ "@type": "Service", name: testo(C[lingua.codice].pagine[k].menu), description: testo(C[lingua.codice].pagine[k].descrizione),
  provider: { "@id": SITO + BASE + "/#studio" }, areaServed: { "@type": "City", name: "Torino" }, url: assoluto(url(lingua, k)) });
const schemaFaq = (voci) => ({ "@type": "FAQPage", mainEntity: voci.map((v) => ({ "@type": "Question", name: testo(v.d), acceptedAnswer: { "@type": "Answer", text: testo(v.r) } })) });
function schemaBriciole(lingua, chiave) {
  const t = C[lingua.codice];
  const voci = [["home", t.pagine.home.menu]];
  if (SERVIZI.includes(chiave)) voci.push(["servizi", t.pagine.servizi.menu]);
  voci.push([chiave, t.pagine[chiave].menu]);
  return { "@type": "BreadcrumbList", itemListElement: voci.map(([k, n], i) => ({ "@type": "ListItem", position: i + 1, name: testo(n), item: assoluto(url(lingua, k)) })) };
}

/* ---------- parti comuni ---------- */
function briciole(lingua, chiave) {
  const t = C[lingua.codice];
  const voci = [[url(lingua, "home"), t.pagine.home.menu]];
  if (SERVIZI.includes(chiave)) voci.push([url(lingua, "servizi"), t.pagine.servizi.menu]);
  return `<nav class="briciole" aria-label="${esc(t.ui.briciole)}"><ol>${voci.map(([h, n]) => `<li><a href="${h}">${esc(n)}</a></li>`).join("")}<li aria-current="page">${esc(t.pagine[chiave].menu)}</li></ol></nav>`;
}

function intestazione(lingua, chiave) {
  const t = C[lingua.codice];
  const att = (k) => (k === chiave || (k === "servizi" && SERVIZI.includes(chiave))) ? ' aria-current="page"' : "";
  const lingue = IMP.lingue.map((l) => `<a href="${url(l, chiave === "errore" ? "home" : chiave)}" hreflang="${l.codice}" lang="${l.codice}"${l === lingua ? ' aria-current="true"' : ""}><span class="sr">${esc(l.nome)}</span><span aria-hidden="true">${l.codice.toUpperCase()}</span></a>`).join("");
  const principali = ["servizi", "chiSiamo", "contatti"].map((k) => `<li><a href="${url(lingua, k)}"${att(k)}>${esc(t.pagine[k].menu)}</a></li>`).join("");
  const tutte = ["home", ...SERVIZI, "chiSiamo", "contatti"].map((k) => `<li${SERVIZI.includes(k) ? ' class="menu__servizio"' : ""}><a href="${url(lingua, k)}"${k === chiave ? ' aria-current="page"' : ""}>${esc(t.pagine[k].menu)}</a></li>`).join("");
  return `<a class="salta" href="#contenuto">${esc(t.ui.salta)}</a>
<header class="testata">
<div class="testata__dentro">
<a class="logo" href="${url(lingua, "home")}">${logo()}<span class="sr">StudioVela49 – Ing. Natale Lombardo</span></a>
<nav class="nav" aria-label="${esc(t.ui.navPrincipale)}"><ul>${principali}</ul></nav>
<div class="lingue" role="group" aria-label="${esc(t.ui.lingua)}">${lingue}</div>
<a class="testata__tel" href="${telLink}">${icona("telefono")}<span><span class="sr">${esc(t.ui.chiama)} </span>${esc(S.telefonoVisibile)}</span></a>
${esterno(waLink(t), `${icona("whatsapp")}<span>${esc(t.ui.whatsapp)}</span>`, t, "testata__wa")}
<details class="menu">
<summary><span class="menu__linee" aria-hidden="true"></span><span>${esc(t.ui.menu)}</span></summary>
<nav class="menu__pannello" aria-label="${esc(t.ui.menu)}">
<ul>${tutte}</ul>
<div class="lingue lingue--menu" role="group" aria-label="${esc(t.ui.lingua)}">${lingue}</div>
</nav>
</details>
</div>
</header>`;
}

function barraTelefono(lingua) {
  const t = C[lingua.codice];
  return `<nav class="barra" aria-label="${esc(t.ui.contattoRapido)}">
<a href="${telLink}">${icona("telefono")}<span>${esc(t.ui.chiama)}</span></a>
${esterno(waLink(t), `${icona("whatsapp")}<span>${esc(t.ui.whatsapp)}</span>`, t, "barra__wa")}
<a href="mailto:${S.email}">${icona("email")}<span>${esc(t.ui.email)}</span></a>
</nav>`;
}

function piede(lingua) {
  const t = C[lingua.codice];
  const voce = (k) => `<li><a href="${url(lingua, k)}">${esc(t.pagine[k].menu)}</a></li>`;
  return `<footer class="piede">
<div class="contenitore piede__griglia">
<div class="piede__studio">
<a class="logo logo--chiaro" href="${url(lingua, "home")}">${logo()}<span class="sr">StudioVela49 – Ing. Natale Lombardo</span></a>
<address>${esc(I.via)}<br>${esc(I.cap)} ${esc(I.citta)} (${esc(I.provincia)})</address>
<p><a href="${telLink}">${esc(S.telefonoVisibile)}</a> · <a href="mailto:${S.email}">${S.email}</a></p>
<p>${orari(lingua, { breve: true })}</p>
</div>
<div><h2>${esc(t.ui.piedeServizi)}</h2><ul>${SERVIZI.map(voce).join("")}</ul></div>
<div><h2>${esc(t.ui.piedeStudio)}</h2><ul>${["chiSiamo", "contatti", "privacy", "cookie"].map(voce).join("")}</ul></div>
</div>
<div class="contenitore piede__fondo">
<p>© ${new Date().getFullYear()} ${esc(S.ragioneSociale)} · ${esc(t.ui.piva)} ${S.partitaIva} · ${html(t.ui.iscrizione)}</p>
<p>${esc(IMP.firma)}</p>
</div>
</footer>`;
}

// Chiusura di ogni pagina: come contattarci (nessun modulo)
function contatto(lingua, testoPagina) {
  const t = C[lingua.codice], f = t.contattiFinale;
  return `<section class="contatto" aria-labelledby="t-contatto">
<div class="contenitore contatto__griglia">
<div>
<h2 id="t-contatto">${esc(f.titolo)}</h2>
<p>${html(testoPagina || f.testo)}</p>
</div>
<div class="contatto__azioni">
${telGrande(t)}
${pulsanteWa(t, " pulsante--chiaro")}
<a class="contatto__email" href="mailto:${S.email}">${icona("email")}${S.email}</a>
<p class="contatto__orari">${orari(lingua, { breve: true })}</p>
</div>
</div>
</section>`;
}

const elenco = (voci, cl) => `<ol class="${cl}">${voci.map(([titolo, desc], i) => `<li><span class="${cl}__n" aria-hidden="true">${pad(i + 1)}</span><div><h3>${esc(titolo)}</h3><p>${html(desc)}</p></div></li>`).join("")}</ol>`;
const domande = (voci) => `<div class="domande">${voci.map((v) => `<details><summary>${esc(v.d)}</summary><p>${html(v.r)}</p></details>`).join("")}</div>`;
const testa = (lingua, chiave, titoloPag, testoPag, extra = "") => `<div class="testa-pagina">
${briciole(lingua, chiave)}
<h1>${esc(titoloPag)}</h1>
<p class="intro">${html(testoPag)}</p>${extra}
</div>`;

function esempio(lingua) {
  const e = C[lingua.codice].esempio;
  return `<section class="sezione contenitore esempio" aria-labelledby="t-esempio">
<h2 id="t-esempio">${esc(e.titolo)}</h2>
<p class="esempio__testo">${html(e.testo)}</p>
<div class="tabella"><table>
<thead><tr><td></td>${e.colonne.slice(1).map((c) => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead>
<tbody>${e.righe.map((r) => `<tr><th scope="row">${esc(r[0])}</th><td data-col="${esc(e.colonne[1])}">${esc(r[1])}</td><td data-col="${esc(e.colonne[2])}">${esc(r[2])}</td></tr>`).join("")}</tbody>
</table></div>
<p class="esempio__conclusione">${html(e.conclusione)}</p>
</section>`;
}

/* ---------- la pagina intera ---------- */
// Politica di sicurezza dei contenuti: solo file del sito stesso, nessuno script
const CSP = "default-src 'none'; img-src 'self'; connect-src 'self'; style-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; upgrade-insecure-requests";
function pagina(lingua, chiave, corpo, { schemi = [], file = "", noindex = false } = {}) {
  const t = C[lingua.codice], m = t.pagine[chiave];
  const robots = ANTEPRIMA || noindex ? "noindex, nofollow" : "index, follow";
  const indicizzata = INDICIZZATE.includes(chiave);
  const alternate = indicizzata ? IMP.lingue.map((l) => `<link rel="alternate" hreflang="${l.codice}" href="${assoluto(url(l, chiave))}">`).join("\n")
    + `\n<link rel="alternate" hreflang="x-default" href="${assoluto(url(PRINCIPALE, chiave))}">` : "";
  const grafo = { "@context": "https://schema.org", "@graph": [schemaStudio(lingua), ...(chiave !== "home" && indicizzata ? [schemaBriciole(lingua, chiave)] : []), ...schemi] };
  const doc = `<!doctype html>
<html lang="${lingua.codice}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(testo(m.titolo))}</title>
<meta name="description" content="${esc(testo(m.descrizione))}">
<meta name="robots" content="${robots}">
${indicizzata ? `<link rel="canonical" href="${assoluto(url(lingua, chiave))}">\n${alternate}` : ""}
<meta name="theme-color" content="#406A9C">
<meta property="og:type" content="website">
<meta property="og:site_name" content="StudioVela49">
<meta property="og:locale" content="${lingua.locale}">
<meta property="og:title" content="${esc(testo(m.titolo))}">
<meta property="og:description" content="${esc(testo(m.descrizione))}">
<meta property="og:url" content="${assoluto(url(lingua, chiave))}">
<meta property="og:image" content="${assoluto(assetFisso("img/og-image.png"))}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${assetFisso("img/favicon.svg")}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${assetFisso("img/apple-touch-icon.png")}">
<link rel="preload" href="${assetFisso("font/instrument-sans.woff2")}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${assetFisso("font/inter.woff2")}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset("css/stile.css")}">
<script type="application/ld+json">${JSON.stringify(grafo).replace(/</g, "\\u003c")}</script>
</head>
<body class="p-${chiave}">
${intestazione(lingua, chiave)}
<main id="contenuto" tabindex="-1">
${corpo}
</main>
${piede(lingua)}
${barraTelefono(lingua)}
</body>
</html>
`;
  scrivi(file || path.join(url(lingua, chiave).slice(BASE.length + 1), "index.html"), doc);
}

/* =====================================================================
   PAGINE
   ===================================================================== */
function paginaHome(lingua) {
  const t = C[lingua.codice], h = t.home;
  const voce = (k) => `<li><a href="${url(lingua, k)}"><h3>${esc(t.pagine[k].menu)}</h3><p>${html(t[k].riassunto)}</p></a></li>`;
  const corpo = `<section class="apertura contenitore" aria-labelledby="t-apertura">
<div class="apertura__testo">
<p class="riga">${esc(h.riga)}</p>
<h1 id="t-apertura">${esc(h.titolo)}</h1>
<p class="intro">${html(h.testo)}</p>
<div class="azioni">${telGrande(t)}${pulsanteWa(t)}</div>
<p class="apertura__orari">${orari(lingua, { breve: true })}</p>
</div>
${foto("studio", lingua, { classe: "apertura__foto", subito: true })}
</section>

<section class="sezione contenitore" aria-labelledby="t-servizi">
<h2 id="t-servizi">${esc(h.serviziTitolo)}</h2>
<ul class="servizi">${SERVIZI.map(voce).join("")}</ul>
</section>

<section class="sopralluogo" aria-labelledby="t-sopralluogo">
<div class="contenitore sopralluogo__griglia">
${foto("sopralluogo", lingua)}
<div class="sopralluogo__testo">
<h2 id="t-sopralluogo">${esc(h.sopralluogo.titolo)}</h2>
${h.sopralluogo.testi.map((x) => `<p>${html(x)}</p>`).join("\n")}
</div>
</div>
</section>

${esempio(lingua)}
<p class="contenitore esempio__link"><a class="link" href="${url(lingua, "diagnosi")}">${esc(t.pagine.diagnosi.menu)}${icona("freccia")}</a></p>

<section class="sezione contenitore persona" aria-labelledby="t-chi">
${foto("ritrattoPiccolo", lingua, { classe: "persona__foto" })}
<div>
<h2 id="t-chi">${esc(h.chi.titolo)}</h2>
<p>${html(h.chi.testo)}</p>
<p class="persona__ordine">${html(t.ui.iscrizione)}</p>
<a class="link" href="${url(lingua, "chiSiamo")}">${esc(h.chi.link)}${icona("freccia")}</a>
</div>
</section>

${contatto(lingua)}`;
  pagina(lingua, "home", corpo, { schemi: [schemaPersona(lingua)] });
}

function paginaServizi(lingua) {
  const t = C[lingua.codice], s = t.servizi;
  const riga = (k) => `<li><a href="${url(lingua, k)}"><h3>${esc(t.pagine[k].menu)}</h3><p>${html(t[k].riassunto)}</p>${icona("freccia")}</a></li>`;
  const corpo = `<div class="contenitore">${testa(lingua, "servizi", s.titolo, s.testo)}</div>
<section class="sezione sezione--stretta contenitore elenco-servizi">
<h2>${esc(s.gruppoPrivati)}</h2>
<ul class="righe">${PRIVATI.map(riga).join("")}</ul>
<h2>${esc(s.gruppoProfessionisti)}</h2>
<ul class="righe">${PROFESSIONISTI.map(riga).join("")}</ul>
<div class="nota-box"><h2>${esc(s.altriTitolo)}</h2><p>${html(s.altriTesto)}</p></div>
</section>
${contatto(lingua)}`;
  pagina(lingua, "servizi", corpo);
}

function paginaApe(lingua) {
  const t = C[lingua.codice], p = t.ape;
  const corpo = `<div class="contenitore">${testa(lingua, "ape", p.titolo, p.testo)}</div>
<section class="sezione sezione--stretta contenitore" aria-labelledby="t-quando">
<h2 id="t-quando">${esc(p.quandoTitolo)}</h2>
<dl class="casi">${p.quando.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${html(v)}</dd></div>`).join("")}</dl>
</section>
<section class="sopralluogo sopralluogo--inverso" aria-labelledby="t-sopr">
<div class="contenitore sopralluogo__griglia">
<div class="sopralluogo__testo">
<h2 id="t-sopr">${esc(p.sopralluogoTitolo)}</h2>
<p>${html(p.sopralluogoTesto)}</p>
<h3>${esc(p.contieneTitolo)}</h3>
<p>${html(p.contieneTesto)}</p>
</div>
${foto("sopralluogo", lingua)}
</div>
</section>
<section class="sezione contenitore stretto" aria-labelledby="t-domande">
<h2 id="t-domande">${esc(t.ui.domande)}</h2>
${domande(p.domande)}
</section>
${contatto(lingua, p.contattoTesto)}`;
  pagina(lingua, "ape", corpo, { schemi: [schemaServizio(lingua, "ape"), schemaFaq(p.domande)] });
}

function paginaDiagnosi(lingua) {
  const t = C[lingua.codice], p = t.diagnosi;
  const corpo = `<div class="contenitore">${testa(lingua, "diagnosi", p.titolo, p.testo)}</div>
${esempio(lingua)}
<section class="sezione sezione--azzurra" aria-labelledby="t-come">
<div class="contenitore">
<h2 id="t-come">${esc(p.comeTitolo)}</h2>
${elenco(p.come, "passi")}
</div>
</section>
<section class="sezione contenitore due" aria-labelledby="t-aziende">
<div><h2 id="t-aziende">${esc(p.aziendeTitolo)}</h2><p>${html(p.aziendeTesto)}</p></div>
<figure class="citazione"><blockquote><p>${html(p.citazione)}</p></blockquote><figcaption>Ing. Natale Lombardo</figcaption></figure>
</section>
${contatto(lingua, p.contattoTesto)}`;
  pagina(lingua, "diagnosi", corpo, { schemi: [schemaServizio(lingua, "diagnosi")] });
}

function paginaSolare(lingua) {
  const t = C[lingua.codice], p = t.solare;
  const corpo = `<div class="contenitore apertura-servizio">
${testa(lingua, "solare", p.titolo, p.testo, `\n<p class="dato">${html(p.dato)}</p>`)}
${foto("lavoro", lingua, { subito: true })}
</div>
<section class="sezione contenitore" aria-labelledby="t-fasi">
<h2 id="t-fasi">${esc(p.fasiTitolo)}</h2>
${elenco(p.fasi, "fasi")}
</section>
<section class="riquadro-blu" aria-labelledby="t-dogane">
<div class="contenitore riquadro-blu__griglia">
<div><h2 id="t-dogane">${esc(p.doganeTitolo)}</h2><p>${html(p.doganeTesto)}</p></div>
<ul class="spunte">${p.dogane.map((x) => `<li>${html(x)}</li>`).join("")}</ul>
</div>
</section>
${contatto(lingua, p.contattoTesto)}`;
  pagina(lingua, "solare", corpo, { schemi: [schemaServizio(lingua, "solare")] });
}

function paginaBonus(lingua) {
  const t = C[lingua.codice], p = t.bonus;
  const corpo = `<div class="contenitore">${testa(lingua, "bonus", p.titolo, p.testo, `\n<p class="consiglio">${html(p.consiglio)}</p>`)}</div>
<section class="sezione sezione--stretta contenitore" aria-labelledby="t-cosa">
<h2 id="t-cosa">${esc(p.cosaTitolo)}</h2>
<dl class="griglia-2">${p.cosa.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${html(v)}</dd></div>`).join("")}</dl>
</section>
<section class="motto" aria-labelledby="t-parcella">
<div class="contenitore stretto">
<h2 id="t-parcella">${esc(p.parcellaTitolo)}</h2>
<p>${html(p.parcellaTesto)}</p>
</div>
</section>
${contatto(lingua, p.contattoTesto)}`;
  pagina(lingua, "bonus", corpo, { schemi: [schemaServizio(lingua, "bonus")] });
}

function paginaCondominio(lingua) {
  const t = C[lingua.codice], p = t.condominio;
  const corpo = `<div class="contenitore">${testa(lingua, "condominio", p.titolo, p.testo)}</div>
<div class="contenitore schema" aria-hidden="true">${p.schema.map((x, i) => `<span class="schema__nodo${i === 1 ? " schema__nodo--centro" : ""}">${esc(x)}</span>`).join('<span class="schema__linea"></span>')}</div>
<section class="sezione contenitore" aria-labelledby="t-cosa">
<h2 id="t-cosa">${esc(p.cosaTitolo)}</h2>
<ul class="voci">${p.cosa.map(([k, v]) => `<li><h3>${esc(k)}</h3><p>${html(v)}</p></li>`).join("")}</ul>
<p class="nota-grande">${html(p.nota)}</p>
</section>
${contatto(lingua, p.contattoTesto)}`;
  pagina(lingua, "condominio", corpo, { schemi: [schemaServizio(lingua, "condominio")] });
}

function paginaStudi(lingua) {
  const t = C[lingua.codice], p = t.studi;
  const corpo = `<div class="contenitore">${testa(lingua, "studi", p.titolo, p.testo)}</div>
<section class="sezione sezione--stretta contenitore due" aria-labelledby="t-att">
<h2 id="t-att">${esc(p.attivitaTitolo)}</h2>
<ol class="indice">${p.attivita.map((x, i) => `<li><span>${pad(i + 1)}</span>${html(x)}</li>`).join("")}</ol>
</section>
<section class="sezione sezione--azzurra" aria-labelledby="t-come">
<div class="contenitore stretto"><h2 id="t-come">${esc(p.comeTitolo)}</h2><p class="intro">${html(p.comeTesto)}</p></div>
</section>
${contatto(lingua, p.contattoTesto)}`;
  pagina(lingua, "studi", corpo, { schemi: [schemaServizio(lingua, "studi")] });
}

function paginaChiSiamo(lingua) {
  const t = C[lingua.codice], p = t.chiSiamo;
  const corpo = `<div class="contenitore">${testa(lingua, "chiSiamo", p.titolo, p.testo)}</div>
<section class="sezione sezione--stretta contenitore storia" aria-labelledby="t-storia">
${foto("ingegnere", lingua, { classe: "storia__foto", subito: true })}
<div class="storia__testo">
<h2 id="t-storia">${esc(p.storiaTitolo)}</h2>
<p class="storia__ruolo">${esc(p.ruolo)}</p>
${p.storia.map((x) => `<p>${html(x)}</p>`).join("\n")}
</div>
</section>
<section class="motto" aria-label="${esc(p.mottoFonte)}">
<figure class="contenitore stretto">
<blockquote><p>${html(p.motto)}</p></blockquote>
<figcaption>${esc(p.mottoFonte)}</figcaption>
</figure>
</section>
<section class="sezione contenitore due" aria-labelledby="t-lavoro">
<div>
<h2 id="t-lavoro">${esc(p.lavoroTitolo)}</h2>
<p>${html(p.lavoroTesto)}</p>
<p>${html(p.collaboratori)}</p>
</div>
<div>
<h2>${esc(p.titoliTitolo)}</h2>
<ul class="spunte spunte--scure">${p.titoli.map((x) => `<li>${html(x)}</li>`).join("")}</ul>
<h2 class="h-piccolo">${esc(p.strumentiTitolo)}</h2>
<ul class="etichette">${p.strumenti.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
</div>
</section>
<div class="contenitore foto-fondo">${foto("studio", lingua)}</div>
${contatto(lingua)}`;
  pagina(lingua, "chiSiamo", corpo, { schemi: [schemaPersona(lingua)] });
}

function paginaContatti(lingua) {
  const t = C[lingua.codice], p = t.contatti;
  const corpo = `<div class="contenitore">${testa(lingua, "contatti", p.titolo, p.testo)}</div>
<section class="sezione sezione--stretta contenitore recapiti" aria-label="${esc(p.titolo)}">
<div class="recapiti__principali">
<h2 class="eti">${esc(t.ui.telefono)} · ${esc(t.ui.whatsapp)}</h2>
${telGrande(t)}
${pulsanteWa(t)}
<h2 class="eti">${esc(t.ui.email)}</h2>
<p><a class="recapiti__email" href="mailto:${S.email}">${S.email}</a></p>
</div>
<div class="recapiti__dati">
<h2 class="eti">${esc(t.ui.orari)}</h2>
${orari(lingua)}
<h2 class="eti">${esc(t.ui.indirizzo)}</h2>
<address>${esc(I.via)}<br>${esc(I.cap)} ${esc(I.citta)} (${esc(I.provincia)})</address>
<p>${html(p.dove)}</p>
<p>${esterno(mappaLink, `${esc(t.ui.apriMappa)}${icona("freccia")}`, t, "link")}</p>
<h2 class="eti">${esc(p.datiTitolo)}</h2>
<p>${esc(S.ragioneSociale)}<br>${esc(t.ui.piva)} ${S.partitaIva}<br>${html(t.ui.iscrizione)}</p>
</div>
${foto("studio", lingua, { classe: "recapiti__foto" })}
</section>`;
  pagina(lingua, "contatti", corpo);
}

function paginaTesto(lingua, chiave) {
  const p = C[lingua.codice][chiave];
  const corpo = `<div class="contenitore stretto">${testa(lingua, chiave, p.titolo, p.aggiornamento)}</div>
<section class="sezione sezione--stretta contenitore stretto testo-lungo">
${p.sezioni.map((s) => `<h2>${esc(s.titolo)}</h2>\n<p>${html(s.testo)}</p>`).join("\n")}
</section>`;
  pagina(lingua, chiave, corpo);
}

function paginaErrore(lingua) {
  const t = C[lingua.codice], p = t.errore;
  const corpo = `<section class="sezione contenitore stretto messaggio">
<h1>${esc(p.titolo)}</h1>
<p class="intro">${html(p.testo)}</p>
<p class="nota">${html(p.altro)}</p>
<p class="azioni"><a class="pulsante" href="${url(lingua, "home")}">${esc(p.torna)}</a> <a class="link" href="${url(lingua, "servizi")}">${esc(t.ui.tuttiServizi)}${icona("freccia")}</a></p>
</section>`;
  pagina(lingua, "errore", corpo, { noindex: true, file: path.join(lingua.cartella || "", "404.html") });
}

/* =====================================================================
   FILE TECNICI: sitemap, robots, redirect, intestazioni di sicurezza
   ===================================================================== */
const SICUREZZA = [
  `Content-Security-Policy: ${CSP}; frame-ancestors 'none'`,
  "X-Frame-Options: DENY",
  "X-Content-Type-Options: nosniff",
  "Referrer-Policy: strict-origin-when-cross-origin",
  "Strict-Transport-Security: max-age=31536000",
  "Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Cross-Origin-Opener-Policy: same-origin",
  "Cross-Origin-Resource-Policy: same-origin",
];
function fileTecnici() {
  const oggi = new Date().toISOString().slice(0, 10);
  const voci = INDICIZZATE.map((k) => IMP.lingue.map((l) => `<url><loc>${assoluto(url(l, k))}</loc><lastmod>${oggi}</lastmod>${IMP.lingue.map((x) => `<xhtml:link rel="alternate" hreflang="${x.codice}" href="${assoluto(url(x, k))}"/>`).join("")}<xhtml:link rel="alternate" hreflang="x-default" href="${assoluto(url(PRINCIPALE, k))}"/></url>`).join("\n")).join("\n");
  scrivi("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${voci}\n</urlset>\n`);
  scrivi("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITO}${BASE}/sitemap.xml\n`);

  const vecchi = Object.entries(IMP.vecchiIndirizzi).map(([da, k]) => [da, url(PRINCIPALE, k)]);
  const lingue404 = IMP.lingue.filter((l) => l.cartella).map((l) => `${BASE}/${l.cartella}/*  ${BASE}/${l.cartella}/404.html  404`).join("\n");
  scrivi("_redirects", `# Generato da build.js (Netlify)\n${vecchi.map(([da, a]) => `${BASE}${da}  ${a}  301`).join("\n")}\n${lingue404}\n`);

  // Intestazioni di sicurezza per Netlify (GitHub Pages non permette di impostarle)
  scrivi("_headers", `# Generato da build.js — intestazioni di sicurezza (Netlify)
/*
${SICUREZZA.map((r) => "  " + r).join("\n")}
${ANTEPRIMA ? "  X-Robots-Tag: noindex\n" : ""}
/assets/*
  Cache-Control: public, max-age=31536000, immutable
`);
  // Stesse protezioni per un hosting Apache (es. Aruba)
  scrivi(".htaccess", `# Generato da build.js (hosting Apache, es. Aruba)
ErrorDocument 404 ${BASE}/404.html
Options -Indexes
<IfModule mod_rewrite.c>
RewriteEngine On
# Solo HTTPS
RewriteCond %{HTTPS} off
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]
${vecchi.map(([da, a]) => `RewriteRule ^${da.replace(/^\//, "").replace(/\./g, "\\.").replace(/\/$/, "/?")}$ ${a} [R=301,L]`).join("\n")}
</IfModule>
<IfModule mod_headers.c>
${SICUREZZA.map((r) => { const i = r.indexOf(": "); return `Header always set ${r.slice(0, i)} "${r.slice(i + 2)}"`; }).join("\n")}
${ANTEPRIMA ? 'Header set X-Robots-Tag "noindex"\n' : ""}</IfModule>
<IfModule mod_expires.c>
ExpiresActive On
ExpiresByType font/woff2 "access plus 1 year"
ExpiresByType text/css "access plus 1 year"
</IfModule>
`);
  // Su GitHub Pages i vecchi indirizzi rimandano con una piccola pagina
  for (const [da, a] of vecchi) {
    scrivi(path.join(da.replace(/^\//, ""), "index.html"), `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="robots" content="noindex"><link rel="canonical" href="${assoluto(a)}"><meta http-equiv="refresh" content="0; url=${a}"><title>StudioVela49</title></head><body><p><a href="${a}">StudioVela49</a></p></body></html>\n`);
  }
  scrivi(".nojekyll", "");
}

/* =====================================================================
   AVVIO
   ===================================================================== */
fs.rmSync(USCITA, { recursive: true, force: true });
fs.mkdirSync(USCITA, { recursive: true });
fs.cpSync(path.join(RADICE, "assets"), path.join(USCITA, "assets"), { recursive: true });

for (const lingua of IMP.lingue) {
  paginaHome(lingua);
  paginaServizi(lingua);
  paginaApe(lingua);
  paginaDiagnosi(lingua);
  paginaSolare(lingua);
  paginaBonus(lingua);
  paginaCondominio(lingua);
  paginaStudi(lingua);
  paginaChiSiamo(lingua);
  paginaContatti(lingua);
  paginaTesto(lingua, "privacy");
  paginaTesto(lingua, "cookie");
  paginaErrore(lingua);
}
fileTecnici();

const mancanti = Object.entries(C.foto).filter(([, f]) => !f.file).map(([k]) => k);
console.log(`✔ StudioVela49 generato in dist/: ${IMP.lingue.length * 13} pagine (${IMP.lingue.map((l) => l.codice).join(", ")})`);
console.log(`  Indirizzo: ${SITO}${BASE}/  ·  ${ANTEPRIMA ? "ANTEPRIMA (noindex)" : "sito pubblico (indicizzabile)"}`);
if (mancanti.length) console.log(`  Foto da inserire: ${mancanti.join(", ")}`);
if (avvisi.length) { console.log(`⚠ ${avvisi.length} avvisi:`); for (const a of new Set(avvisi)) console.log("  - " + a); }
