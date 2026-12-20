"""Scrive src/pages/<famiglia>.html per le pagine "Le eccellenze", con foto e nomi del sito originale.

  python -I tools/genera-eccellenze.py
"""
import html
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "pages"
E = html.escape

PESCI_MOLLUSCHI = (
    "Nelle acque più limpide del mare di Sicilia peschiamo pesci e molluschi dalle qualità superiori, "
    "tutti controllati e certificati. Li proponiamo congelati a bordo delle nostre navi a oltre -40°, oppure freschi. "
    "Sono 100% naturali, senza conservanti né additivi chimici."
)

FAMIGLIE = {
    "crostacei": {
        "titolo": "Crostacei", "foto": "4293-k0p8pdvamission1", "alt": "Gamberi rossi di Mazara del Vallo su una rete",
        "descr": "Gambero rosso di Mazara del Vallo, gambero viola di Lampedusa, scampi, mazzancolle, aragoste: pescati oltre gli 800 metri e congelati a -40° a bordo.",
        "intro": [
            "Gusti eccellenti, carapaci dai colori intensi, profumo di mare. Selezioniamo i crostacei migliori del Mediterraneo: "
            "il gambero rosso di Mazara del Vallo (dalla prima alla quinta taglia), dolce e intenso; il gambero viola di Lampedusa, "
            "dal gusto minerale; il gambero rosa di Mazara; il gambero bianco del Mediterraneo, dalle carni compatte; lo scampo di Mazara, "
            "congelato in un blocco di acqua di mare; e poi gobbetto, mazzancolla rigata, aragosta di Sicilia.",
            "Le nostre navi pescano solo in mare aperto, zona FAO 37.2.2, a più di 800 metri di profondità. I crostacei appena pescati "
            "vengono congelati a bordo a oltre -40°: grazie a questo procedimento certificato si possono consumare a crudo, nella massima "
            "tutela della salute.",
        ],
        "gruppi": [
            ("Gambero rosso", "Di Mazara del Vallo, note dolci e intense.", [("g3440-rosso1", "Gambero rosso"), ("g3440-tartareg-rosso", "Tartare di gambero rosso"), ("g3440-carpacciog-rosso", "Carpaccio di gambero rosso"), ("g3440-emulsionegamberorosso", "Emulsione di gambero rosso"), ("g3440-g-rossosgusciato", "Gambero rosso sgusciato")]),
            ("Gambero rosa", "Di Mazara del Vallo, profumi e sapori unici.", [("g10348-rosa1", "Gambero rosa"), ("g10348-tartaredig-rosa2", "Tartare di gambero rosa"), ("g10348-carpacciog-rosa3", "Carpaccio di gambero rosa"), ("g10348-g-rosasgusciato4", "Gambero rosa sgusciato")]),
            ("Gambero viola", "Di Lampedusa, dal particolare gusto minerale.", [("g5927-gamberoviola1", "Gambero viola"), ("g5927-994a7944", "Gambero viola"), ("g5927-car-9241", "Gambero viola"), ("g5927-gamberoviola", "Gambero viola")]),
            ("Scampi di Sicilia", "Di Mazara del Vallo, congelati in un blocco di acqua di mare.", [("g14134-scamposicilia1", "Scampo di Sicilia"), ("g14134-scampo2", "Scampo di Sicilia"), ("g14134-tartarediscampo2", "Tartare di scampo"), ("g14134-carpaccioscampo3", "Carpaccio di scampo")]),
            ("Mazzancolla", "", [("g10332-mazzancollareale1", "Mazzancolla reale"), ("g10332-mazzancolle", "Mazzancolla")]),
            ("Aragosta", "Aragosta di Sicilia.", [("g10885-aragostavaschetta", "Aragosta rossa"), ("g10885-aragosta", "Aragosta")]),
            ("Granchio", "", [("g12637-granchio1", "Granchio"), ("g12637-granchiopulitotagliato2", "Granchio pulito e tagliato")]),
        ],
    },
    "pesci": {
        "titolo": "Pesci", "foto": "pescatonnorosso", "alt": "Tonno rosso nella rete in mare aperto",
        "descr": "Tonno rosso, pesce spada, cernia, ricciola, triglia di scoglio e altri pesci del Mediterraneo, congelati a bordo a -40° o freschi.",
        "intro": [PESCI_MOLLUSCHI,
                  "La punta di eccellenza è il tonno rosso (Thunnus thynnus), dalle carni pregiate rosso bruno, insieme ai tonni alalunga e alletterato, "
                  "dalle carni più rosate e di taglia più piccola."],
        "gruppi": [
            ("Pesce spada", "", [("g5398-1filonedipescespada", "Filone di pesce spada"), ("g5398-2fettedipescespada", "Fette di pesce spada"), ("g5398-3carpacciodipescespada", "Carpaccio di pesce spada"), ("g5398-3dadidipescespada", "Dadi di pesce spada"), ("g5398-4uovapescespada", "Uova di pesce spada")]),
            ("Triglia", "", [("g4008-1trigliadiscoglio", "Triglia di scoglio"), ("g4008-2filettiditrigliadiscoglio", "Filetti di triglia di scoglio")]),
            ("Cernia", "", [("g3595-1cernia", "Cernia"), ("g3595-2filettodicernia", "Filetto di cernia")]),
            ("Ricciola", "", [("g12445-filettoricciola", "Filetti di ricciola"), ("g12445-filettidiricciola", "Filetti di ricciola")]),
            ("Dentice", "", [("g11165-dentice", "Dentice")]),
            ("San Pietro", "", [("g3274-sanpietro", "San Pietro")]),
            ("Pesce spatola", "", [("g9218-filettidipescespatola", "Filetti di pesce spatola")]),
            ("Sgombro", "", [("g750-filettodisgombro", "Filetti di sgombro")]),
            ("Scorfano", "", [("g9772-1scorfanorosso", "Scorfano rosso"), ("g9772-filettodiscorfano", "Filetti di scorfano"), ("g9772-2filettidiscorfanorosso", "Filetti di scorfano rosso")]),
            ("Alici e sarde", "", [("g997-1filettidialici", "Filetti di alici"), ("g997-2filettialici", "Filetti di alici"), ("g997-3alicidecapitate-eviscerate", "Alici decapitate"), ("g997-4sardedecapitate", "Sarde decapitate"), ("g997-5filettidisarde", "Filetti di sarde")]),
            ("Sogliola", "", [("g10429-sogliolasolealascaris", "Sogliola (Solea lascaris)")]),
            ("Tonno", "", [("g105-uovaditonno", "Uova di tonno")]),
        ],
    },
    "molluschi": {
        "titolo": "Molluschi", "foto": "6", "alt": "Polpo fresco su un tagliere di legno",
        "descr": "Polpi, seppie, calamari, totani e moscardini del Mediterraneo, congelati a bordo a -40° o freschi, 100% naturali.",
        "intro": [PESCI_MOLLUSCHI,
                  "Una vasta gamma di molluschi accuratamente selezionati: seppie, calamari, moscardini, polpi, totani, seppioline e cappuccetti."],
        "gruppi": [
            ("Polpo", "", [("g14606-polpoeviscerato-pulito", "Polpo eviscerato e pulito")]),
            ("Seppia", "", [("g6083-1seppiasporca", "Seppia intera"), ("g6083-2seppiapulita", "Seppia pulita")]),
            ("Calamaro", "", [("g1755-1calamarointero-sporco", "Calamaro intero"), ("g1755-2calamaropulito", "Calamaro pulito"), ("g1755-3calamaropulitoaventaglio", "Calamaro pulito a ventaglio"), ("g1755-5calamatitagliati", "Calamari tagliati")]),
            ("Totano", "", [("g9607-totanoveraceintero-sporco", "Totano verace intero")]),
            ("Moscardino", "", [("g1336-moscardinonerointero-sporco", "Moscardino nero intero")]),
        ],
    },
    "conservati": {
        "titolo": "Conservati", "foto": "18", "alt": "Lavorazione a mano del tonno nelle scatole, con l'olio versato a mano",
        "descr": "Tonno del Mediterraneo sott'olio, bottarga, alici di Sciacca, paté e condimenti: conserve artigianali fatte a mano in Sicilia.",
        "intro": [
            "Le conserve Punta Linosa nascono da un processo artigianale attento, pensato per i palati più esigenti. Lavorazione e confezionamento "
            "avvengono a mano in Sicilia, secondo le tradizioni dei luoghi di pesca, solo dal fresco e senza sostanze chimiche. Le conserve sott'olio "
            "contengono solo un pizzico di sale marino delle saline di Trapani e olio extravergine di oliva italiano.",
            "Il tonno del Mediterraneo sott'olio si riconosce per la carne più saporita e compatta. Dalle uova otteniamo una pregiata bottarga, trattata "
            "con sale di salina. Le alici di Sciacca (AG), lavorate entro poche ore dalla pesca con sale di salina, riposano oltre 10 mesi; poi vengono "
            "deliscate e confezionate a mano, una a una.",
            "Con la stessa cura nascono paté e condimenti per pasta e bruschette, che uniscono i sapori del mare a quelli della terra siciliana.",
        ],
        "gruppi": [
            ("La linea conservati", "", [("altreimg", "Vasetti della linea conservati Punta Linosa"), ("pet1421", "Filetti di acciughe del Mediterraneo")]),
        ],
    },
    "lavorati": {
        "titolo": "I prodotti lavorati", "foto": "adobestock-68215651", "alt": "Piatto di pesce impiattato su tovaglia blu",
        "descr": "La linea «Mare di Sicilia»: piatti pronti da cuocere o da gustare a crudo, fatti a mano dal fresco a Mazara del Vallo, in confezioni da 1 kg e 250 g.",
        "intro": [
            "Semplicità, naturalezza e alta qualità. La linea «Mare di Sicilia» propone piatti pronti da cuocere o da gustare a crudo (tartare), "
            "preparati con la migliore selezione del pescato nel Mediterraneo.",
            "La lavorazione è solo artigianale e dal fresco, nel rispetto di tutti gli standard di igiene e sicurezza alimentare. I prodotti sono confezionati "
            "nei nostri stabilimenti di Mazara del Vallo in atmosfera modificata, che preserva le qualità del prodotto senza conservanti né stabilizzanti.",
        ],
        "gruppi": [
            ("Confezioni da 1 kg", "Per la ristorazione.", [
                ("g2373-1cotolettedipescespadaconpelleecon", "Cotolette di pesce spada con pelle e osso"), ("g2373-2involtinidipescespada", "Involtini di pesce spada"),
                ("g2373-3fishburgerdipescespada", "Fishburger di pesce spada"), ("g2373-4fishburgerdimerluzzo", "Fishburger di merluzzo"),
                ("g2373-5filettidimerluzzo", "Filetti di merluzzo"), ("g2373-6sardeabeccafico", "Sarde a beccafico"),
                ("g2373-7seppiolinegratinate", "Seppioline gratinate"), ("g2373-8cozzegratinate", "Cozze gratinate"),
                ("g2373-9calamariripieni", "Calamari ripieni"), ("g2373-10involtinidispatola", "Involtini di spatola"),
                ("g2373-11spiedinodigambero", "Spiedini di gambero"), ("g2373-12cotolettedipescespadasennzapelle", "Cotolette di pesce spada senza pelle e senza osso")]),
            ("Confezioni da 250 g", "Per la vendita al dettaglio.", [
                ("g8570-1cotolettedipescespada2", "Cotolette di pesce spada"), ("g8570-2involtinidipescespada2", "Involtini di pesce spada"),
                ("g8570-3fishburgerdipescespada2", "Fishburger di pesce spada"), ("g8570-4", "Fishburger di merluzzo"),
                ("g8570-5filettidimerluzzopanati5", "Filetti di merluzzo panati"), ("g8570-6sardeabeccafico6", "Sarde a beccafico"),
                ("g8570-7seppiolinegratinate7", "Seppioline gratinate"), ("g8570-8cozzegratinate8", "Cozze gratinate"),
                ("g8570-9calamariripieni2", "Calamari ripieni"), ("g8570-10involtinidispatola1", "Involtini di spatola"),
                ("g8570-11spiedinidigambero2", "Spiedini di gambero")]),
        ],
    },
    "marinati-affumicati": {
        "titolo": "Marinati e affumicati", "foto": "affumicati", "alt": "Filoni di pesce affumicato con agrumi siciliani",
        "descr": "Pesce spada, tonno, cernia e ricciola affumicati a freddo con legno di faggio da maestri affumicatori siciliani, dopo doppia salatura a mano.",
        "intro": [
            "Filoni di pesce spada, tonno, cernia e ricciola freschi, scelti con cura e pescati nel Mediterraneo, sono affidati ai migliori maestri "
            "affumicatori siciliani. L'affumicatura avviene a freddo, in modo del tutto naturale, con trucioli di legno di faggio; la doppia salatura "
            "è fatta solo a mano, con sale di salina.",
            "Poco grasso e lavorazioni di eccellente qualità: sono le caratteristiche della linea affumicati di Punta Linosa.",
        ],
        "gruppi": [
            ("La linea affumicati", "", [("affumicati4", "Pesce spada, tonno e ricciola affumicati"), ("dsc-8626", "La salatura a mano"), ("spadaaffumicato", "Pesce spada affumicato")]),
        ],
    },
}


def pagina(slug: str, f: dict) -> str:
    righe = [f'<!-- {{"title": "{f["titolo"]} – Le eccellenze Punta Linosa", "description": "{E(f["descr"], quote=True)}", "menu": "Le eccellenze"}} -->',
             '<section class="testa-pagina">',
             f'  <foto src="{f["foto"]}" alt="{E(f["alt"], quote=True)}" sizes="100vw" eager>',
             f'  <div class="contenuto"><p class="briciole"><a href="index.html">Home</a> / <a href="eccellenze.html">Le eccellenze</a></p><h1>{E(f["titolo"])}</h1></div>',
             '</section>',
             '<section class="sezione">', '  <div class="stretto rivela">']
    classe_intro = ' class="intro"'
    righe += [f'    <p{classe_intro if i == 0 else ""}>{E(t)}</p>' for i, t in enumerate(f["intro"])]
    if len(f["gruppi"]) > 2:
        righe.append('    <nav class="indice-prodotti" aria-label="Vai al prodotto">' + "".join(
            f'<a href="#{slug}-{i}">{E(g[0])}</a>' for i, g in enumerate(f["gruppi"])) + '</nav>')
    righe += ['  </div>', '  <div class="contenuto">']
    for i, (nome, nota, foto) in enumerate(f["gruppi"]):
        righe += [f'    <article class="prodotto" id="{slug}-{i}">',
                  f'      <div><h2>{E(nome)}</h2>' + (f'<p class="nota">{E(nota)}</p>' if nota else '') + '</div>',
                  '      <div class="galleria">']
        righe += [f'        <figure><foto src="{s}" alt="{E(c, quote=True)}" sizes="(min-width: 900px) 220px, 50vw"><figcaption>{E(c)}</figcaption></figure>' for s, c in foto]
        righe += ['      </div>', '    </article>']
    righe += ['  </div>', '</section>',
              '<section class="sezione sabbia">', '  <div class="stretto rivela" style="text-align:center">',
              '    <h2>Vi interessano questi prodotti?</h2>',
              '    <p class="intro">Formati, taglie e disponibilità aggiornati sono nel listino per i professionisti.</p>',
              '    <a class="pulsante" href="professionisti.html">Richiedi il listino</a>', '  </div>', '</section>', '']
    return "\n".join(righe)


def indice() -> str:
    schede = []
    for slug, f in FAMIGLIE.items():
        breve = f["descr"].split(":")[0] if ":" in f["descr"] else f["descr"]
        schede.append(f'    <a class="scheda rivela" href="{slug}.html"><foto src="{f["foto"]}" alt="{E(f["alt"], quote=True)}" sizes="(min-width: 900px) 33vw, 100vw"><div class="dentro"><h3>{E(f["titolo"])}</h3><p>{E(breve)}</p><p class="vai">Scopri</p></div></a>')
    return "\n".join([
        '<!-- {"title": "Le eccellenze – Punta Linosa", "description": "Crostacei, pesci, molluschi, conservati, prodotti lavorati, marinati e affumicati: le eccellenze del Mediterraneo di Punta Linosa.", "menu": "Le eccellenze"} -->',
        '<section class="testa-pagina">',
        '  <foto src="pfolio1" alt="Tonno rosso appena pescato nella rete" sizes="100vw" eager>',
        '  <div class="contenuto"><p class="briciole"><a href="index.html">Home</a></p><h1>Le eccellenze</h1></div>',
        '</section>',
        '<section class="sezione">',
        '  <div class="stretto rivela" style="text-align:center">',
        '    <p class="occhiello">Colori della Sicilia, profumo del mare</p>',
        '    <h2>Pescato, lavorato, conservato</h2>',
        '    <p class="intro">Gamberi rossi, gamberi viola, scampi, mazzancolle, aragoste, pesce spada, tonno rosso: sono solo alcune delle eccellenze pescate dalle nostre navi.</p>',
        '  </div>',
        '  <div class="contenuto griglia tre" style="margin-top:44px">', *schede, '  </div>',
        '</section>', ''])


if __name__ == "__main__":
    for slug, f in FAMIGLIE.items():
        (OUT / f"{slug}.html").write_text(pagina(slug, f), encoding="utf-8")
    (OUT / "eccellenze.html").write_text(indice(), encoding="utf-8")
    print(f"scritte {len(FAMIGLIE) + 1} pagine")
