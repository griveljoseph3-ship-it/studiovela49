# StudioVela49 — sito dell'ing. Natale Lombardo

Sito statico in italiano, inglese e francese: solo pagine HTML, un foglio di stile e immagini.
Nessun JavaScript, nessun database, nessun modulo. Generato da `build.js` (Node 20, nessuna libreria).

**Anteprima:** https://griveljoseph3-ship-it.github.io/studiovela49/ (non indicizzata da Google).

## Il file da modificare: `contenuti/sito.json`
Contiene **tutti** i testi (nelle tre lingue), telefono, email, indirizzo, orari, numero di iscrizione e le foto.
- Cambiate solo il testo tra le virgolette; dentro un testo usate « » o “ ” al posto delle virgolette dritte.
- Se c'è un errore (una virgola dimenticata), `node build.js` dice in che punto.
- **Foto:** copiate il file in `assets/img/foto/` e scrivete il nome in `foto → <nome> → file`. Se il campo è vuoto compare il riquadro "FOTO DA INSERIRE".

Gli altri file: `impostazioni.js` (dati tecnici), `build.js` (motore), `assets/css/stile.css` (stile), `docs/` (design, domande al cliente, pannello di modifica).

## Provarlo sul computer
```
node build.js
```
Il sito finito è in `dist/`. In locale chiede la sottocartella `/studiovela49/`; per provarlo nella cartella principale: `PERCORSO_BASE="" node build.js`.

## Pubblicazione
- **Netlify (consigliato, serve per le protezioni di sicurezza):** collegate il repository; `netlify.toml` fa già tutto (sito nella cartella principale, intestazioni di sicurezza da `_headers`).
- **GitHub Pages (anteprima):** ogni push su `main` ripubblica tramite `.github/workflows/pages.yml`. GitHub Pages **non** permette le intestazioni di sicurezza.
- **Aruba / Apache:** caricate il contenuto di `dist/`; `.htaccess` contiene HTTPS obbligatorio, intestazioni di sicurezza e redirect dai vecchi indirizzi `.php`.

Sul dominio vero: in `impostazioni.js` (o nelle variabili di Netlify) `anteprima: false` / `ANTEPRIMA=false`, così Google può indicizzare.

## Sicurezza in breve
- Sito statico: niente login, niente database, niente codice sul server, niente moduli.
- Nessuno script: la Content-Security-Policy vieta qualsiasi JavaScript e qualsiasi risorsa esterna.
- Intestazioni: CSP, X-Frame-Options DENY, X-Content-Type-Options nosniff, Referrer-Policy, Strict-Transport-Security, Permissions-Policy (in `_headers` e `.htaccess`).
- Link esterni (WhatsApp, Google Maps, Garante) con `rel="noopener noreferrer"`.
- Nessuna password o chiave nel codice. Pannello di modifica: vedi `docs/PANNELLO.md`.
