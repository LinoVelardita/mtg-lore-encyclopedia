// Italian text for kb/sets/innistrad-ravnica.mjs.
const GUILD_FEATURED = 'gilda protagonista';
const MAZE_RUNNER = 'manda un corridore nel Labirinto';
const DEFENDS = 'difende Ravnica';
const CASE = 'gilda toccata dal caso';

export default {
  isd: {
    headline: 'Con l’arcangelo Avacyn scomparsa, gli umani di Innistrad affrontano un’ondata crescente di mostri.',
    overview: [
      'Innistrad presenta un piano dell’orrore gotico in cui l’umanità è sopravvissuta a lungo sotto la protezione dell’arcangelo Avacyn e della Chiesa di Avacyn. Avacyn è scomparsa, la sua magia sacra si affievolisce, e vampiri, licantropi, ghoul e geist si fanno più audaci ogni notte.',
      'Diversi planeswalker percorrono il piano: Liliana Vess dà la caccia al demone Griselbrand, che detiene uno dei suoi contratti; Garruk Wildspeaker, maledetto dal Velo della Catena dopo lo scontro con Liliana, vaga per l’Ulvenwald. Le carte bifronte mostrano umani che si trasformano in licantropi e altre oscure trasformazioni.',
    ],
    setting: 'Le quattro province di Innistrad — Gavony, Kessig, Nephalia e Stensia — affrontano ciascuna i propri mostri. Thraben, la città alta di Gavony, custodisce l’Helvault d’argento.',
    characters: { avacyn: 'la protettrice scomparsa dell’umanità', 'liliana-vess': 'dà la caccia a Griselbrand', 'garruk-wildspeaker': 'maledetto dal Velo della Catena', 'sorin-markov': 'il creatore di Avacyn', 'olivia-voldaren': 'sovrana vampira di Stensia', thalia: 'catara di Thraben' },
    factions: { 'church-of-avacyn': 'i difensori dell’umanità', 'vampires-innistrad': 'predatori dell’umanità', 'werewolves-innistrad': 'umani maledetti', geists: 'i morti inquieti', 'innistrad-undead': 'ghoul e skaab', 'innistrad-humans': 'la popolazione assediata' },
    events: {
      'disappearance-of-avacyn': { name: 'La scomparsa di Avacyn', text: 'Avacyn è svanita, e le protezioni e le benedizioni della sua chiesa si indeboliscono in tutta Innistrad.' },
      'garruks-curse': { name: 'La maledizione di Garruk', text: 'Dopo la battaglia con Liliana, Garruk viene maledetto dal Velo della Catena e diventa un cacciatore consumato dalla maledizione.' },
    },
  },
  dka: {
    headline: 'Innistrad scivola verso la sua ora più buia mentre i mostri prendono il sopravvento.',
    overview: [
      'Dark Ascension continua la storia di Innistrad senza Avacyn. I mostri guadagnano terreno, i fedeli perdono la speranza, e Sorin Markov, il creatore di Avacyn, torna sul suo piano natale per affrontare un equilibrio che pende verso l’estinzione dell’umanità — e dei vampiri che da essa dipendono.',
      'I catari guidati da figure come Thalia difendono Thraben, mentre negromanti, stirpi vampiriche e branchi di licantropi approfittano dell’indebolirsi della magia sacra.',
    ],
    setting: 'Le stesse quattro province di Innistrad, ora in una crisi di fede sempre più profonda.',
    characters: { 'sorin-markov': 'torna su Innistrad', thalia: 'difende Thraben', avacyn: 'ancora scomparsa', 'olivia-voldaren': 'sovrana vampira' },
    factions: { 'church-of-avacyn': 'sta perdendo la speranza', 'vampires-innistrad': 'in ascesa', 'werewolves-innistrad': 'in ascesa', 'innistrad-undead': 'rianimati dai negromanti', geists: 'i morti inquieti' },
    events: {
      'darkest-hour': { name: 'L’ora più buia di Innistrad', text: 'Senza Avacyn, i mostri travolgono le difese di Innistrad; Sorin torna per ristabilire l’equilibrio.' },
    },
  },
  avr: {
    headline: 'L’Helvault va in frantumi e Avacyn ritorna a respingere la notte.',
    overview: [
      'Avacyn Restored rivela che Avacyn era stata imprigionata nell’Helvault insieme al demone Griselbrand. Liliana Vess, decisa a uccidere Griselbrand per liberarsi di uno dei suoi contratti demoniaci, frantuma l’Helvault, liberando Avacyn insieme ai demoni che vi erano sigillati.',
      'Liliana uccide Griselbrand. Avacyn e i suoi angeli tornano a proteggere l’umanità e a dare la caccia ai demoni liberati, e la speranza torna su Innistrad. In questo set compaiono i planeswalker Tamiyo e Tibalt.',
    ],
    setting: 'Una Innistrad dalla speranza ritrovata, dove gli angeli volano di nuovo e gli umani si riprendono la notte.',
    characters: { avacyn: 'ritorna dall’Helvault', griselbrand: 'liberato e ucciso da Liliana', 'liliana-vess': 'frantuma l’Helvault', sigarda: 'uno degli arcangeli di Avacyn', tamiyo: 'appare su Innistrad come osservatrice', tibalt: 'planeswalker diavolo' },
    factions: { 'church-of-avacyn': 'restaurata', 'innistrad-angels': 'la schiera di Avacyn', 'vampires-innistrad': 'respinti' },
    events: {
      'shattering-of-the-helvault': { name: 'La distruzione dell’Helvault', text: 'Liliana Vess spezza l’Helvault, liberando Avacyn e i demoni imprigionati con lei, e uccide Griselbrand.' },
      'return-of-avacyn': { name: 'Il ritorno di Avacyn', text: 'Avacyn ritorna e i suoi angeli respingono i mostri, riportando la speranza su Innistrad.' },
    },
  },
  soi: {
    headline: 'La follia si diffonde su Innistrad mentre Avacyn si rivolta contro gli umani che un tempo proteggeva.',
    overview: [
      'Shadows over Innistrad porta un mistero sul piano: gli angeli si rivoltano contro l’umanità, Avacyn stessa diventa una minaccia, e la gente in tutte le province subisce strane trasformazioni. Jace Beleren indaga sull’origine della follia.',
      'La causa è Nahiri. Liberata dall’Helvault e assetata di vendetta contro Sorin Markov, ha attirato su Innistrad il titano Eldrazi Emrakul. Sorin, incapace di restituire la ragione ad Avacyn, disfa l’angelo che aveva creato; Nahiri poi sconfigge Sorin e lo imprigiona.',
    ],
    setting: 'Una Innistrad di culti, indagini e follia crescente, soprattutto nelle province costiere e rurali.',
    characters: { avacyn: 'impazzita e disfatta', 'sorin-markov': 'disfa Avacyn e viene imprigionato da Nahiri', nahiri: 'attira Emrakul su Innistrad per vendetta', 'jace-beleren': 'indaga sul mistero', 'arlinn-kord': 'planeswalker licantropo', emrakul: 'il titano in avvicinamento', 'olivia-voldaren': 'capo dei vampiri' },
    factions: { 'church-of-avacyn': 'divisa', 'innistrad-angels': 'rivoltati contro l’umanità', eldrazi: 'un’influenza in avvicinamento' },
    events: {
      'madness-of-avacyn': { name: 'La follia di Avacyn', text: 'Avacyn e i suoi angeli si rivoltano contro l’umanità; alla fine Sorin la disfa.' },
      'nahiris-revenge': { name: 'La vendetta di Nahiri', text: 'Nahiri attira Emrakul su Innistrad e imprigiona Sorin.' },
    },
  },
  emn: {
    headline: 'Emrakul giunge su Innistrad e viene sigillata nella luna d’argento.',
    overview: [
      'Eldritch Moon raffigura l’arrivo di Emrakul su Innistrad. L’influenza del titano deforma persone e creature in forme orribili, e gli esseri si fondono tra loro — in particolare gli angeli Gisela e Bruna in Brisela, e la cittadina di Hanweir con la sua guarnigione.',
      'I Guardiani arrivano per combattere il titano. Liliana Vess solleva un esercito di morti con il Velo della Catena, e nel momento culminante Tamiyo e i Guardiani sigillano Emrakul nella luna d’argento di Innistrad. Liliana si unisce ai Guardiani e Sorin viene liberato.',
    ],
    setting: 'Una Innistrad distorta, che culmina sulle coste di Nephalia e sulla luna d’argento del piano.',
    characters: { emrakul: 'arriva e viene sigillata nella luna', tamiyo: 'aiuta a sigillare Emrakul', 'liliana-vess': 'solleva i morti e si unisce ai Guardiani', 'gideon-jura': 'combatte Emrakul', 'jace-beleren': 'combatte Emrakul', 'chandra-nalaar': 'combatte Emrakul', 'nissa-revane': 'combatte Emrakul', thalia: 'guida la resistenza umana', sigarda: 'resiste all’influenza di Emrakul', 'sorin-markov': 'liberato alla fine' },
    factions: { eldrazi: 'Emrakul e la sua progenie', gatewatch: 'arrivano per combattere il titano', 'innistrad-angels': 'divisi e deformati' },
    events: {
      'melding-of-brisela': { name: 'La fusione di Brisela', text: 'Sotto l’influenza di Emrakul gli arcangeli Gisela e Bruna si fondono in Brisela.' },
      'sealing-of-emrakul': { name: 'Il sigillo di Emrakul', text: 'Tamiyo e i Guardiani sigillano Emrakul nella luna d’argento di Innistrad.' },
    },
  },
  mid: {
    headline: 'Una notte senza fine minaccia Innistrad mentre l’equilibrio tra giorno e notte si spezza.',
    overview: [
      'Innistrad: Midnight Hunt torna su un piano in cui le notti si allungano e i licantropi si rafforzano. Senza Avacyn, il ciclo del giorno e della notte ha perso il suo equilibrio, e il licantropo alfa Tovolar cerca di rendere la notte permanente.',
      'Arlinn Kord e le streghe della congrega di Dawnhart lavorano per ristabilire l’equilibrio con un rituale durante la festa del raccolto, con l’aiuto di Teferi, giunto su Innistrad per dare una mano. La meccanica giorno/notte del set rispecchia questa lotta.',
    ],
    setting: 'L’Innistrad rurale, soprattutto Kessig, durante la stagione del raccolto, con la notte che si allunga sul giorno.',
    characters: { 'arlinn-kord': 'lavora per ristabilire l’equilibrio', tovolar: 'cerca una notte eterna', teferi: 'aiuta a ristabilire giorno e notte', sigarda: 'protettrice dell’umanità' },
    factions: { 'werewolves-innistrad': 'i branchi di Tovolar', 'innistrad-humans': 'comunità del raccolto', 'church-of-avacyn': 'indebolita', 'innistrad-undead': 'creazioni dei negromanti' },
    events: {
      'harvest-ritual': { name: 'Il rituale del raccolto', text: 'Arlinn e i suoi alleati tentano un rituale per ristabilire l’equilibrio tra giorno e notte, osteggiati da Tovolar.' },
    },
  },
  vow: {
    headline: 'Le nozze vampiriche di Olivia Voldaren ed Edgar Markov minacciano di unire le stirpi di Innistrad.',
    overview: [
      'Innistrad: Crimson Vow si svolge durante le nozze di Olivia Voldaren ed Edgar Markov, il primo vampiro e nonno di Sorin. L’unione riunirebbe le stirpi vampiriche sotto un solo potere, in un momento in cui gli umani di Innistrad sono indeboliti.',
      'Sorin Markov, Chandra Nalaar e altri ospiti si infiltrano nei festeggiamenti per fermare il piano. Il tono da romanzo gotico del set abbraccia vampiri, geist e i cacciatori umani che li contrastano.',
    ],
    setting: 'Stensia e la tenuta dei Voldaren, teatro delle nozze vampiriche.',
    characters: { 'olivia-voldaren': 'la sposa', 'edgar-markov': 'lo sposo', 'sorin-markov': 'si oppone all’unione', 'chandra-nalaar': 'si infiltra alle nozze', kaya: 'presente su Innistrad come cacciatrice di geist' },
    factions: { 'vampires-innistrad': 'le stirpi riunite', geists: 'spiriti che infestano il piano', 'innistrad-humans': 'minacciati dall’unione' },
    events: {
      'crimson-wedding': { name: 'Le nozze cremisi', text: 'Olivia Voldaren ed Edgar Markov si sposano per unire le stirpi; Sorin e i suoi alleati intervengono.' },
    },
  },
  rtr: {
    headline: 'Le gilde di Ravnica ritornano, e Jace Beleren scopre il segreto del Labirinto Implicito.',
    overview: [
      'Return to Ravnica riporta Magic sul piano-città dopo la fine del Patto delle Gilde originale. Le dieci gilde si sono ricostituite senza il trattato che un tempo le vincolava. Questo set si concentra su cinque di esse: il Senato Azorius, lo Sciame Golgari, la Lega Izzet, il Culto di Rakdos e il Conclave di Selesnya.',
      'Il capogilda Izzet Niv-Mizzet indaga su un misterioso schema di mana che attraversa la città, e Jace Beleren, che vive su Ravnica, viene coinvolto nel mistero del Labirinto Implicito. Il racconto The Secretist segue questi eventi, compreso il ruolo di Ral Zarek, agente di Niv-Mizzet.',
    ],
    setting: 'La città sconfinata di Ravnica, con i suoi distretti e le sedi delle gilde, da Nivix a Vitu-Ghazi fino alla Città Sotterranea dei Golgari.',
    characters: { 'jace-beleren': 'indaga sul Labirinto Implicito', 'niv-mizzet': 'studia il Labirinto', 'ral-zarek': 'agente di Niv-Mizzet', vraska: 'assassina Golgari' },
    factions: { azorius: GUILD_FEATURED, golgari: GUILD_FEATURED, izzet: GUILD_FEATURED, rakdos: GUILD_FEATURED, selesnya: GUILD_FEATURED },
    events: {
      'discovery-of-the-maze': { name: 'La scoperta del Labirinto Implicito', text: 'Le ricerche di Niv-Mizzet e l’indagine di Jace rivelano un labirinto nascosto intessuto nella città.' },
    },
  },
  gtc: {
    headline: 'Altre cinque gilde si fanno avanti mentre cresce la tensione intorno al mistero del Labirinto Implicito.',
    overview: [
      'Gatecrash presenta le altre cinque gilde di Ravnica: la Legione Boros, la Casata Dimir, il Clan Gruul, il Sindacato Orzhov e il Consorzio Simic. Ognuna persegue le proprie ambizioni mentre si diffondono le voci sul Labirinto Implicito.',
      'Gideon Jura appare come alleato della Legione Boros, e Domri Rade, giovane planeswalker Gruul, fa il suo debutto. L’indagine sul Labirinto continua, accrescendo la tensione tra le gilde.',
    ],
    setting: 'La città di Ravnica e le roccaforti delle gilde, come Sunhome, Vizkopa e Skarrg.',
    characters: { 'gideon-jura': 'alleato dei Boros', 'domri-rade': 'planeswalker Gruul', 'jace-beleren': 'continua a indagare' },
    factions: { boros: GUILD_FEATURED, dimir: GUILD_FEATURED, gruul: GUILD_FEATURED, orzhov: GUILD_FEATURED, simic: GUILD_FEATURED },
    events: {
      'guild-tensions': { name: 'Le gilde cercano il Labirinto', text: 'Le gilde gareggiano per scoprire che cosa nasconde il Labirinto Implicito.' },
    },
  },
  dgm: {
    headline: 'I campioni di tutte e dieci le gilde corrono attraverso il Labirinto Implicito, e Jace diventa il Patto delle Gilde Vivente.',
    overview: [
      'Dragon’s Maze completa il blocco di Return to Ravnica. Il Labirinto Implicito viene rivelato, e ogni gilda manda un corridore ad attraversarlo, minacciando una guerra aperta tra le gilde.',
      'Jace Beleren capisce che il labirinto premia la cooperazione e non la vittoria. Alla fine del percorso diventa il Patto delle Gilde Vivente, l’incarnazione magica dell’accordo tra le gilde. Ral Zarek appare come carta planeswalker in questo set.',
    ],
    setting: 'Il percorso del Labirinto Implicito attraverso i distretti di Ravnica, fino alla Fine del Labirinto.',
    characters: { 'jace-beleren': 'diventa il Patto delle Gilde Vivente', 'niv-mizzet': 'ha dato inizio alla corsa del Labirinto', 'ral-zarek': 'planeswalker Izzet' },
    factions: { azorius: MAZE_RUNNER, boros: MAZE_RUNNER, dimir: MAZE_RUNNER, golgari: MAZE_RUNNER, gruul: MAZE_RUNNER, izzet: MAZE_RUNNER, orzhov: MAZE_RUNNER, rakdos: MAZE_RUNNER, selesnya: MAZE_RUNNER, simic: MAZE_RUNNER },
    events: {
      'race-through-the-maze': { name: 'La corsa attraverso il Labirinto Implicito', text: 'I corridori delle dieci gilde attraversano di corsa il Labirinto Implicito, ogni gilda sperando di aggiudicarsi il premio.' },
      'living-guildpact': { name: 'Jace diventa il Patto delle Gilde Vivente', text: 'Alla fine del Labirinto, Jace diventa il Patto delle Gilde Vivente, l’arbitro vincolante delle gilde.' },
    },
  },
  grn: {
    headline: 'Con Jace scomparso e Nicol Bolas in arrivo, le gilde di Ravnica faticano a unirsi.',
    overview: [
      'Guilds of Ravnica si concentra sulla Legione Boros, la Casata Dimir, lo Sciame Golgari, la Lega Izzet e il Conclave di Selesnya. Con Jace, il Patto delle Gilde Vivente, assente, Ravnica è priva di un’autorità vincolante proprio mentre Nicol Bolas si prepara a invaderla.',
      'Ral Zarek, viceré della Lega Izzet, cerca di riunire i capigilda, mentre Vraska prende il controllo dello Sciame Golgari. Gli Izzet iniziano a costruire un faro interplanare per chiamare aiuto.',
    ],
    setting: 'La città di Ravnica, all’ombra di un’invasione imminente.',
    characters: { 'ral-zarek': 'capo Izzet in cerca di unità', vraska: 'diventa regina dei Golgari', 'niv-mizzet': 'capogilda Izzet', 'nicol-bolas': 'prepara la sua invasione' },
    factions: { boros: GUILD_FEATURED, dimir: GUILD_FEATURED, golgari: GUILD_FEATURED, izzet: GUILD_FEATURED, selesnya: GUILD_FEATURED },
    events: {
      'guild-summit': { name: 'La lotta per l’unità delle gilde', text: 'Ral Zarek tenta di unire i capigilda contro la minaccia imminente.' },
    },
  },
  rna: {
    headline: 'Nuovi capi prendono il controllo delle gilde mentre gli agenti di Bolas preparano Ravnica alla guerra.',
    overview: [
      'Ravnica Allegiance presenta il Senato Azorius, il Clan Gruul, il Sindacato Orzhov, il Culto di Rakdos e il Consorzio Simic. I vertici cambiano in tutte le gilde: Kaya prende il controllo degli Orzhov, mentre Dovin Baan, segretamente al servizio di Nicol Bolas, sale di grado tra gli Azorius.',
      'Il faro Izzet è quasi completato mentre i piani di Bolas avanzano. Domri Rade, alleato di Bolas, aizza i Gruul.',
    ],
    setting: 'La politica delle gilde di Ravnica alla vigilia della Guerra della Scintilla.',
    characters: { kaya: 'prende il controllo degli Orzhov', 'dovin-baan': 'agente di Bolas tra gli Azorius', 'domri-rade': 'planeswalker Gruul alleato di Bolas', 'ral-zarek': 'completa il faro', vraska: 'regina dei Golgari' },
    factions: { azorius: GUILD_FEATURED, gruul: GUILD_FEATURED, orzhov: GUILD_FEATURED, rakdos: GUILD_FEATURED, simic: GUILD_FEATURED },
    events: {
      beacon: { name: 'Il faro interplanare', text: 'Il faro Izzet, costruito per chiamare i planeswalker su Ravnica, è quasi completato.' },
    },
  },
  war: {
    headline: 'Nicol Bolas invade Ravnica per rubare le scintille dei planeswalker del Multiverso.',
    overview: [
      'War of the Spark raffigura l’invasione di Ravnica da parte di Nicol Bolas. Attraverso il Ponte Planare porta gli Eterni di Amonkhet. Un segnale richiama decine di planeswalker su Ravnica, il Sole Immortale impedisce loro di andarsene e un incantesimo antico, l’Elderspell, ne raccoglie le scintille per renderlo un dio-imperatore.',
      'Planeswalker e gilde si uniscono contro di lui. Gideon Jura muore proteggendo Liliana Vess, che si rivolta contro Bolas; Bolas viene sconfitto e imprigionato. Ogni busta conteneva una carta planeswalker, a rappresentare i molti viandanti coinvolti nella guerra. I romanzi War of the Spark: Ravnica e War of the Spark: Forsaken raccontano la storia.',
    ],
    setting: 'Tutta Ravnica diventa il campo di battaglia, dal Decimo Distretto alle sedi delle gilde.',
    characters: { 'nicol-bolas': 'l’invasore in cerca della divinità', 'gideon-jura': 'muore proteggendo Liliana', 'liliana-vess': 'si rivolta contro Bolas', 'jace-beleren': 'guida la difesa', 'chandra-nalaar': 'combatte Bolas', 'nissa-revane': 'combatte Bolas', 'ral-zarek': 'guida la resistenza delle gilde', vraska: 'si rivolta contro Bolas', kaya: 'combatte Bolas', ugin: 'partecipa all’imprigionamento di Bolas', 'dovin-baan': 'agente di Bolas', 'domri-rade': 'agente di Bolas', tezzeret: 'servitore di Bolas', 'niv-mizzet': 'diventa il nuovo Patto delle Gilde Vivente' },
    factions: { eternals: 'l’Orda del Terrore di Bolas', gatewatch: 'guidano la difesa', azorius: DEFENDS, boros: DEFENDS, dimir: DEFENDS, golgari: DEFENDS, gruul: DEFENDS, izzet: DEFENDS, orzhov: DEFENDS, rakdos: DEFENDS, selesnya: DEFENDS, simic: DEFENDS },
    events: {
      'invasion-of-ravnica': { name: 'L’invasione di Ravnica', text: 'Bolas apre il Ponte Planare e gli Eterni marciano per Ravnica, mentre il Sole Immortale intrappola i planeswalker sul piano.' },
      'death-of-gideon': { name: 'La morte di Gideon', text: 'Gideon Jura si sacrifica per salvare Liliana Vess.' },
      'defeat-of-bolas': { name: 'La sconfitta di Bolas', text: 'I planeswalker e le gilde sconfiggono Bolas, che viene imprigionato.' },
    },
  },
  mkm: {
    headline: 'I detective dell’Agenzia indagano su una serie di omicidi nella Ravnica del dopo-invasione.',
    overview: [
      'Murders at Karlov Manor porta un giallo su Ravnica all’indomani dell’invasione phyrexiana. Una serie di omicidi, iniziata durante un ricevimento a Villa Karlov, sconvolge le gilde in via di ripresa.',
      'Indaga l’Agenzia, un’organizzazione di detective. Tra i suoi membri c’è il brillante detective Alquist Proft, mentre Kaya e il giovane Kellan vengono coinvolti nel caso. Le meccaniche del set ruotano intorno a indizi, sospettati e casi.',
    ],
    setting: 'Una Ravnica in ricostruzione dopo l’invasione phyrexiana, con gilde indebolite e un’atmosfera da indagine.',
    characters: { kaya: 'coinvolta nell’indagine', kellan: 'collabora con l’Agenzia' },
    factions: { agency: 'gli investigatori', azorius: CASE, boros: CASE, dimir: CASE, golgari: CASE, gruul: CASE, izzet: CASE, orzhov: CASE, rakdos: CASE, selesnya: CASE, simic: CASE },
    events: {
      'karlov-manor-murders': { name: 'Gli omicidi di Villa Karlov', text: 'Una serie di omicidi inizia a Villa Karlov e porta i detective dell’Agenzia in giro per tutta Ravnica.' },
    },
  },
};
