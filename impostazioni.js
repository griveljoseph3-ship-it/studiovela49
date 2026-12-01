/* =====================================================================
   IMPOSTAZIONI TECNICHE — di solito non servono modifiche
   I testi, i contatti e le foto stanno tutti in contenuti/sito.json
   ===================================================================== */
module.exports = {
  // Sottocartella dell'indirizzo. "/studiovela49" per l'anteprima su GitHub Pages,
  // "" su Netlify o sul dominio vero (netlify.toml lo imposta da solo).
  percorsoBase: "/studiovela49",
  // Indirizzo del sito senza barra finale. Su Netlify si usa quello di Netlify.
  sitoUrl: "https://griveljoseph3-ship-it.github.io",
  // true = anteprima, Google non indicizza. false solo sul dominio vero.
  anteprima: true,

  lingue: [
    { codice: "it", cartella: "", locale: "it_IT", nome: "Italiano" },
    { codice: "en", cartella: "en", locale: "en_GB", nome: "English" },
    { codice: "fr", cartella: "fr", locale: "fr_FR", nome: "Français" },
  ],

  // Vecchi indirizzi del sito 2012 → nuova pagina (redirect 301)
  vecchiIndirizzi: {
    "/index.php": "home",
    "/attivita/certificazioni_energetiche.php": "ape",
    "/attivita/diagnosi_energetiche.php": "diagnosi",
    "/attivita/impianti_solari.php": "solare",
    "/attivita/pratiche.php": "bonus",
    "/attivita/consulenza_progettazione_sostenibile.php": "studi",
    "/attivita/assistenza_amministratori_condominiali.php": "condominio",
    "/attivita/sicurezza_antincendio.php": "servizi",
    "/info/chi_siamo.php": "chiSiamo",
    "/info/dove_siamo.php": "contatti",
    "/info/contatti.php": "contatti",
    "/info/link_utili.php": "servizi",
    "/info/curiosita.php": "home",
    "/news/": "home",
  },

  firma: "Sito realizzato da Joseph Grivel",
};
