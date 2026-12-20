# Nuovo sito Punta Linosa: progetto

Data: 20/12/2026. Stato: approvato.

## Perché
Il sito attuale (puntalinosa.com) è curato e ha un'identità chiara, fatta da professionisti, ma tecnicamente è fermo al 2017.
Obiettivo: una proposta di sito rinnovato per il 2026 da mostrare al titolare. Si migliora, non si stravolge.

## Obiettivi
- Raccontare l'azienda come un viaggio "Dal mare alla tavola, dal 1862".
- Usare solo foto, video e testi originali del sito attuale (testi ripuliti dai refusi).
- Sito veloce, pensato prima per il telefono, leggibile da Google.
- Risolvere i problemi trovati nell'analisi: link rotto, pagina vuota, sede legale incoerente, testo ripetuto, area listini non protetta, cookie.

## Non obiettivi
- Nessun e-commerce, nessuna area riservata vera (un sito statico non può proteggerla).
- Nessuna lingua oltre l'italiano per ora (struttura pronta per l'inglese).
- Nessuna pubblicazione online: è una proposta.

## Da evitare (anti-obiettivi)
- Cambiare identità: logo, blu del logo, titoli in Oswald, voci e ordine del menu restano.
- Inventare dati (numeri, certificazioni, prezzi) non presenti nel sito originale.
- Cookie o tracciamenti: YouTube e Google Maps si caricano solo al clic, quindi niente banner.

## Vincoli
- Repo GitHub privato: il sito usa marchio e foto di un'azienda reale.
- Etichetta visibile "Proposta – anteprima non ufficiale" e `noindex` su tutte le pagine.
- Solo file statici (HTML, CSS, JS), nessun passaggio di build per chi lo apre.

## Approcci considerati
1. **Sito statico multi-pagina, scritto a mano (scelto).** Leggero, apribile ovunque, qualsiasi fornitore lo pubblica. Un po' di ripetizione dell'intestazione tra le pagine, gestita con un piccolo script di generazione.
2. Framework (Astro/Next). Più comodo per crescere, ma serve una build e un fornitore che lo conosca: troppo per una proposta.
3. CMS (WordPress). Facile da aggiornare per l'azienda, ma lento, da manutenere e lontano dal "sito semplice" deciso.

## Struttura
Stesse voci del menu attuale: Homepage · Chi siamo (Storia, Stabilimenti) · Come lavoriamo (Filiera diretta, L'area di pesca, Alta qualità) · Le eccellenze (Crostacei, Pesci, Molluschi, Conservati, Lavorati, Marinati e affumicati) · Le navi e la pesca · I nostri piatti · Contatti. In più: "Per i professionisti" (richiesta listino).

Homepage in capitoli: apertura col video della rete → il mare (FAO 37.2) → la flotta → a bordo, -40° → le mani (lavorazione, affumicatura) → le eccellenze → in cucina (3 video) → per i professionisti → contatti.

## Lasciato a chi costruisce
Impaginazione di dettaglio, tagli delle foto, animazioni leggere allo scorrimento (rispettando "riduci movimento"), formato immagini (WebP in più misure), compressione del video.
