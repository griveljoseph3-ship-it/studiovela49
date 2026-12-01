# Pannello per modificare testi e foto (da attivare dopo)

Il sito è già pronto: **tutti i testi, i contatti, gli orari e le foto stanno in un solo file, `contenuti/sito.json`**. Un pannello di modifica deve solo scrivere in quel file e caricare le foto in `assets/img/foto/`.

## Soluzione consigliata: Decap CMS con accesso tramite GitHub
- Sistema già pronto e collaudato, open source, nessun login fatto a mano.
- Chi può entrare: solo le persone che hanno accesso in scrittura al repository GitHub (quindi **solo su invito**, nessuna registrazione libera).
- Password e **verifica in due passaggi**: quelle dell'account GitHub di ogni persona. Attivare la verifica in due passaggi è obbligatorio (GitHub → Settings → Password and authentication).
- Ogni modifica diventa un commit: si vede chi ha cambiato cosa e si può sempre tornare indietro.

Netlify Identity (l'altra strada citata spesso) non lo consiglio: Netlify lo ha messo in dismissione [probabile, da verificare al momento dell'attivazione].

## Passi (quando il sito è su Netlify)
1. Su GitHub: Settings → Developer settings → OAuth Apps → New. Homepage: l'indirizzo del sito. Callback: `https://api.netlify.com/auth/done`.
2. Su Netlify: Site configuration → Access & security → OAuth → Install provider → GitHub, con Client ID e Secret dell'app del punto 1. (Il segreto resta su Netlify, mai nel codice.)
3. Aggiungere al repository la cartella `admin/` con `index.html` (Decap CMS caricato da una versione fissa) e `config.yml` con `backend: github`, `repo: griveljoseph3-ship-it/studiovela49`, `branch: main`, e una "file collection" che punta a `contenuti/sito.json`.
4. Per `/admin/*` serve una Content-Security-Policy più larga (il pannello usa JavaScript): va aggiunta in `_headers` solo per quel percorso, il resto del sito resta senza script.
5. Invitare il cliente come collaboratore del repository, con verifica in due passaggi attiva.

Costo: Decap CMS e GitHub sono gratuiti; Netlify ha un piano gratuito sufficiente per questo sito.
