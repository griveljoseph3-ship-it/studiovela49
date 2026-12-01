# Design — StudioVela49 (versione 2)

> I valori sono token CSS in cima a `assets/css/stile.css`.
> La prima versione (blu inchiostro + ambra, scala energetica come decorazione) è stata scartata: al cliente sembrava un sito "fatto dall'intelligenza artificiale".

## Principi
- **Sembra lo studio, non un modello.** Testi scritti come parlerebbe l'ingegnere, foto vere (per ora riquadri "Foto da inserire"), nessuna icona decorativa, nessun effetto animato.
- **Ogni frase dice un fatto verificabile.** Niente numeri, anni di esperienza, clienti o recensioni non forniti dallo studio.
- **Contatto diretto:** telefono, WhatsApp, email. Nessun modulo, nessuna richiesta di preventivo.

## Palette (identica al sito dello studio dal 2012)
| Token | Valore | Uso |
|---|---|---|
| `--blu` | `#406A9C` | Colore principale: pulsanti, titoli dei servizi, fascia "impianti oltre 20 kWp" |
| `--blu-link` | `#436089` | Link |
| `--blu-notte` | `#243449` | Titoli, fascia "Per parlarne con noi", barra del telefono |
| `--azzurro-grigio` | `#A7B7CB` | Fascia del motto (come nel sito 2012, ma con testo blu notte: 6,2:1; nel 2012 il testo bianco era 2,0:1, illeggibile) |
| `--azzurro-chiaro` | `#CAE1F1` | Fasce chiare, riquadri foto da inserire |
| `--azzurro` | `#B3D7FC` | Dettagli su fondo scuro |
| `--grigio-chiaro` | `#D2D6DB` | Riquadri |
| `--grigio` | `#DDDDDD` | Piede della pagina (come nel 2012) |
| `--grigio-bordo` | `#CCCCCC` | Linee sottili |
| `--testo` / `--testo-soft` | `#333333` / `#666666` | Testo |

Tutte le coppie testo/fondo usate rispettano il contrasto AA.

## Caratteri
Instrument Sans (titoli, peso 600, dimensioni contenute) e Inter (testo, 17 px). Ospitati sul sito, licenza OFL.

## Logo (proposta da approvare)
Parte dalla scritta del sito 2012: "StudioVela49" con sotto "Ing. Natale Lombardo".
Il **49 è dentro una targa**, come un numero civico: il nome dello studio viene dall'indirizzo, Via V. Vela 49. Nessun simbolo da "energia" (lampadine, foglie, fulmini).
File: `assets/img/logo.svg`, `logo-chiaro.svg` (su fondo scuro), `logo-alternativa-semplice.svg` (senza targa), `favicon.svg`.

## Sezioni (forme diverse, nessun blocco ripetuto)
- **Home:** apertura testo + foto dello studio · elenco dei servizi a due colonne con righe sottili · fascia azzurra "Il sopralluogo lo facciamo sempre" con foto · tabella APE/diagnosi (l'esempio dei due appartamenti dal vecchio sito) · ritratto piccolo e storia breve · fascia blu notte con telefono, WhatsApp, email, orari.
- **APE:** casi obbligatori in elenco a due colonne · fascia azzurra con foto · domande a fisarmonica.
- **Diagnosi:** tabella dell'esempio · passi numerati su fondo azzurro · aziende + citazione dell'ingegnere.
- **Solare:** testo + foto verticale · fasi in fila · riquadro blu per le pratiche doganali.
- **Detrazioni:** consiglio in evidenza · griglia 2×2 · fascia azzurro-grigio sulla parcella.
- **Condominio:** schema amministratore–studio–ditte · voci in tabella.
- **Studi tecnici:** indice numerato · fascia azzurra.
- **Chi siamo:** ritratto grande da inserire + storia · motto del 2012 su fascia azzurro-grigio · iscrizioni e programmi · foto dello studio.
- **Contatti:** telefono grande, WhatsApp, email · orari, indirizzo, link a Google Maps, dati dello studio · foto dello studio.

## Foto da inserire (4 bastano)
`studio`, `ingegnere`, `sopralluogo`, `lavoro`: descrizione e misure in `contenuti/sito.json` → `foto`. Finché manca il file, il sito mostra un riquadro tratteggiato "FOTO DA INSERIRE" con scritto cosa fotografare.
