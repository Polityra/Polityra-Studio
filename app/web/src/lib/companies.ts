/**
 * Companies and products behind Polityra Studio.
 *
 * Shown as a logo grid on the home page and on their own pages at
 * /companies/[id]. Product names are not translated, but every other
 * piece of content is provided in English and Finnish and resolved by
 * the active locale.
 *
 * Background data (years, stewards, licences, milestones) was last
 * reviewed in December 2026.
 */

export interface Localized {
  en: string;
  fi: string;
}

export interface LocalizedList {
  en: string[];
  fi: string[];
}

export interface Feature {
  title: Localized;
  text: Localized;
}

export interface Milestone {
  year: number;
  text: Localized;
}

export interface Company {
  /** Slug used in the /companies/[id] route. */
  id: string;
  /** Product or company name. */
  name: string;
  /** Logo file inside public/companies. */
  logo: string;
  /** Official website. */
  url: string;
  /** Official documentation. */
  docsUrl: string;
  /** Short category shown as a badge on the company page. */
  category: Localized;
  /** One-liner about the company or product. */
  description: Localized;
  /** Longer introduction. */
  overview: Localized;
  /** Year of first release, or founding year for a company. */
  since: number;
  /** Who originally created it. */
  creator: Localized;
  /** Who maintains or owns it today. */
  steward: Localized;
  /** Licence or commercial model. */
  license: Localized;
  /** Core capabilities. */
  features: Feature[];
  /** Selected milestones, oldest first. */
  timeline: Milestone[];
  /** A few well-known facts about the company or product. */
  facts: LocalizedList;
  /** How Polityra Studio itself uses this technology. */
  role: Localized;
}

const t = (en: string, fi: string): Localized => ({ en, fi });
const f = (en: string, fi: string, textEn: string, textFi: string): Feature => ({
  title: t(en, fi),
  text: t(textEn, textFi),
});
const m = (year: number, en: string, fi: string): Milestone => ({ year, text: t(en, fi) });

export const companies: Company[] = [
  {
    id: "nextjs",
    name: "Next.js",
    logo: "nextjs.png",
    url: "https://nextjs.org",
    docsUrl: "https://nextjs.org/docs",
    category: t("Framework", "Kehys"),
    description: t(
      "The React framework powering the Polityra Studio frontend and server rendering, with routing, API routes and performance built in.",
      "React-kehys, joka pyörittää Polityra Studion käyttöliittymää ja palvelinrenderöintiä. Reititys, API-reitit ja suorituskyky ovat valmiina.",
    ),
    overview: t(
      "Next.js adds the parts a production web app needs on top of React: routing, server rendering, data fetching, caching and an optimised build. A single project can hold marketing pages, a logged-in dashboard and the backend endpoints behind them.",
      "Next.js tuo Reactin päälle tuotantokäyttöön tarvittavat osat: reitityksen, palvelinrenderöinnin, tiedonhaun, välimuistin ja optimoidun buildin. Samassa projektissa voivat olla markkinointisivut, kirjautuneen käyttäjän kojelauta ja niiden taustarajapinnat.",
    ),
    since: 2016,
    creator: t("Vercel (then ZEIT)", "Vercel (silloin ZEIT)"),
    steward: t("Vercel and open-source contributors", "Vercel ja avoimen lähdekoodin yhteisö"),
    license: t("Open source, MIT", "Avoin lähdekoodi, MIT"),
    features: [
      f("App Router", "App Router", "Folders define routes, with nested layouts, loading and error states.", "Kansiot määrittävät reitit, sisäkkäiset layoutit sekä lataus- ja virhetilat."),
      f("Server Components", "Palvelinkomponentit", "Components render on the server, so less JavaScript reaches the browser.", "Komponentit renderöidään palvelimella, joten selaimeen lähetetään vähemmän JavaScriptiä."),
      f("Flexible rendering", "Joustava renderöinti", "Static, server-rendered and streamed pages can live side by side.", "Staattiset, palvelimella renderöidyt ja suoratoistetut sivut toimivat rinnakkain."),
      f("Built-in optimisation", "Sisäänrakennettu optimointi", "Image, font and script handling come with the framework.", "Kuvien, fonttien ja skriptien käsittely tulee kehyksen mukana."),
    ],
    timeline: [
      m(2016, "First public release", "Ensimmäinen julkinen versio"),
      m(2022, "Next.js 13 introduces the App Router", "Next.js 13 esittelee App Routerin"),
      m(2023, "App Router declared stable", "App Router todetaan vakaaksi"),
      m(2025, "Next.js 16 makes Turbopack the default bundler", "Next.js 16 tekee Turbopackista oletuspaketoijan"),
    ],
    facts: {
      en: [
        "Open-source framework built on top of React",
        "File-based routing, layouts and API routes in one package",
        "Server rendering and static generation keep pages fast",
      ],
      fi: [
        "Avoimen lähdekoodin kehys Reactin päälle",
        "Tiedostopohjainen reititys, layoutit ja API-reitit yhdessä paketissa",
        "Palvelinrenderöinti ja staattinen generointi pitävät sivut nopeina",
      ],
    },
    role: t(
      "Polityra Studio itself is built with Next.js. The App Router serves the marketing site and the dashboard, while API routes drive AI generation, live previews and publishing.",
      "Myös Polityra Studio on rakennettu Next.js:llä. App Router palvelee markkinointisivustoa ja kojelautaa, ja API-reitit pyörittävät tekoälygenerointia, esikatseluja ja julkaisua.",
    ),
  },
  {
    id: "react",
    name: "React",
    logo: "react-logo.png",
    url: "https://react.dev",
    docsUrl: "https://react.dev/learn",
    category: t("UI library", "Käyttöliittymäkirjasto"),
    description: t(
      "The UI library behind every interactive component in the Polityra Studio app.",
      "Käyttöliittymäkirjasto, joka on kaikkien Polityra Studion interaktiivisten komponenttien takana.",
    ),
    overview: t(
      "React lets developers describe an interface as small components that combine into full applications. When data changes, React works out what needs updating on screen. The same model extends to mobile apps through React Native.",
      "Reactissa käyttöliittymä kuvataan pieninä komponentteina, joista rakentuu kokonaisia sovelluksia. Kun data muuttuu, React päättelee, mitä näytöllä pitää päivittää. Sama malli laajenee mobiilisovelluksiin React Nativen avulla.",
    ),
    since: 2013,
    creator: t("Facebook (now Meta)", "Facebook (nykyään Meta)"),
    steward: t("React Foundation, hosted by the Linux Foundation", "React Foundation Linux Foundationin alaisuudessa"),
    license: t("Open source, MIT", "Avoin lähdekoodi, MIT"),
    features: [
      f("Components", "Komponentit", "Reusable building blocks with their own logic and markup.", "Uudelleenkäytettäviä rakennuspalikoita, joilla on oma logiikkansa ja merkintänsä."),
      f("JSX", "JSX", "Markup written directly alongside JavaScript logic.", "Merkintäkieli kirjoitetaan suoraan JavaScript-logiikan rinnalle."),
      f("Hooks", "Hookit", "State and side effects in plain functions.", "Tila ja sivuvaikutukset tavallisissa funktioissa."),
      f("Concurrent rendering", "Rinnakkainen renderöinti", "Urgent updates can interrupt slower ones to keep the UI responsive.", "Kiireelliset päivitykset voivat keskeyttää hitaammat, jotta käyttöliittymä pysyy reagoivana."),
    ],
    timeline: [
      m(2013, "Released as open source", "Julkaistaan avoimena lähdekoodina"),
      m(2019, "Hooks arrive in React 16.8", "Hookit saapuvat versiossa React 16.8"),
      m(2024, "React 19 released", "React 19 julkaistaan"),
      m(2026, "Ownership moves from Meta to the React Foundation", "Omistus siirtyy Metalta React Foundationille"),
    ],
    facts: {
      en: [
        "Component-based library for building user interfaces",
        "Governed through the React Foundation with a large open-source community",
        "Declarative components and hooks keep the UI predictable",
      ],
      fi: [
        "Komponenttipohjainen kirjasto käyttöliittymien rakentamiseen",
        "React Foundation hallinnoi kirjastoa suuren avoimen yhteisön tuella",
        "Deklaratiiviset komponentit ja hookit pitävät käyttöliittymän ennustettavana",
      ],
    },
    role: t(
      "Every interactive surface in Polityra Studio — from the project editor to dialogs and the dashboard — is built from React components.",
      "Jokainen interaktiivinen pinta Polityra Studiossa — projektieditorista dialogeihin ja kojelautaan — on rakennettu React-komponenteilla.",
    ),
  },
  {
    id: "node",
    name: "Node.js",
    logo: "node.png",
    url: "https://nodejs.org",
    docsUrl: "https://nodejs.org/docs/latest/api/",
    category: t("Runtime", "Ajoympäristö"),
    description: t(
      "The JavaScript runtime that runs Polityra Studio's backend logic and tooling.",
      "JavaScript-ajoympäristö, joka ajaa Polityra Studion taustalogiikan ja työkalut.",
    ),
    overview: t(
      "Node.js runs JavaScript outside the browser. Its event-driven, non-blocking design handles many simultaneous connections well, which suits APIs, real-time features and build tools. It ships with npm, the gateway to a very large package ecosystem.",
      "Node.js ajaa JavaScriptiä selaimen ulkopuolella. Tapahtumapohjainen, estämätön toimintamalli hoitaa hyvin monta samanaikaista yhteyttä, mikä sopii rajapintoihin, reaaliaikaisiin ominaisuuksiin ja build-työkaluihin. Mukana tuleva npm avaa erittäin laajan pakettiekosysteemin.",
    ),
    since: 2009,
    creator: t("Ryan Dahl", "Ryan Dahl"),
    steward: t("OpenJS Foundation", "OpenJS Foundation"),
    license: t("Open source, MIT", "Avoin lähdekoodi, MIT"),
    features: [
      f("V8 engine", "V8-moottori", "Uses the same JavaScript engine as Google Chrome.", "Käyttää samaa JavaScript-moottoria kuin Google Chrome."),
      f("Non-blocking I/O", "Estämätön I/O", "Waits on files and networks without stalling other work.", "Odottaa tiedostoja ja verkkoa pysäyttämättä muuta työtä."),
      f("Streams", "Streamit", "Processes large data piece by piece.", "Käsittelee suuria tietomääriä pala kerrallaan."),
      f("LTS releases", "LTS-versiot", "Long-term support lines receive fixes for production use.", "Pitkäaikaisesti tuetut versiot saavat korjauksia tuotantokäyttöön."),
    ],
    timeline: [
      m(2009, "First release", "Ensimmäinen julkaisu"),
      m(2015, "The io.js fork merges back into Node.js", "io.js-haara yhdistyy takaisin Node.js:ään"),
      m(2019, "OpenJS Foundation is formed as its home", "OpenJS Foundation perustetaan projektin kodiksi"),
      m(2026, "Node.js 26 becomes a long-term support line", "Node.js 26 siirtyy pitkäaikaistukeen"),
    ],
    facts: {
      en: [
        "JavaScript runtime built on the V8 engine",
        "Runs backend services, tooling and build pipelines",
        "Vast ecosystem of reusable packages on npm",
      ],
      fi: [
        "V8-moottoriin perustuva JavaScript-ajoympäristö",
        "Ajaa taustapalvelut, työkalut ja build-putket",
        "Valtava ekosysteemi uudelleenkäytettäviä paketteja npm:ssä",
      ],
    },
    role: t(
      "Polityra Studio's backend requests, generation jobs and build tooling all run on Node.js, which keeps the whole stack in one language.",
      "Polityra Studion taustapyynnöt, generointityöt ja build-työkalut pyörivät Node.js:llä, mikä pitää koko pinon yhdessä kielessä.",
    ),
  },
  {
    id: "typescript",
    name: "TypeScript",
    logo: "typescript.png",
    url: "https://www.typescriptlang.org",
    docsUrl: "https://www.typescriptlang.org/docs/",
    category: t("Language", "Kieli"),
    description: t(
      "Typed JavaScript that keeps the Polityra Studio codebase safe and maintainable as it grows.",
      "Tyypitetty JavaScript, joka pitää Polityra Studion koodikannan turvallisena ja ylläpidettävänä sen kasvaessa.",
    ),
    overview: t(
      "TypeScript is a superset of JavaScript that adds a type system. Code is checked before it runs and then compiled to plain JavaScript, so it works wherever JavaScript does. Teams can adopt it gradually, one file at a time.",
      "TypeScript on JavaScriptin laajennus, joka lisää tyyppijärjestelmän. Koodi tarkistetaan ennen ajoa ja käännetään tavalliseksi JavaScriptiksi, joten se toimii kaikkialla missä JavaScriptkin. Sen voi ottaa käyttöön vaiheittain tiedosto kerrallaan.",
    ),
    since: 2012,
    creator: t("Microsoft", "Microsoft"),
    steward: t("Microsoft and open-source contributors", "Microsoft ja avoimen lähdekoodin yhteisö"),
    license: t("Open source, Apache 2.0", "Avoin lähdekoodi, Apache 2.0"),
    features: [
      f("Static types", "Staattiset tyypit", "Mismatched data is flagged before the code runs.", "Yhteensopimaton data havaitaan ennen koodin ajamista."),
      f("Type inference", "Tyyppipäättely", "Many types are worked out without annotations.", "Monet tyypit päätellään ilman merkintöjä."),
      f("Editor support", "Editorituki", "Autocompletion, navigation and safe renaming.", "Automaattinen täydennys, navigointi ja turvallinen uudelleennimeäminen."),
      f("Gradual adoption", "Vaiheittainen käyttöönotto", "JavaScript and TypeScript files can coexist.", "JavaScript- ja TypeScript-tiedostot voivat olla rinnakkain."),
    ],
    timeline: [
      m(2012, "First public preview", "Ensimmäinen julkinen esiversio"),
      m(2014, "TypeScript 1.0", "TypeScript 1.0"),
      m(2016, "TypeScript 2.0 adds strict null checking", "TypeScript 2.0 tuo tiukan null-tarkistuksen"),
      m(2026, "TypeScript 7.0 ships a much faster native compiler written in Go", "TypeScript 7.0 tuo paljon nopeamman, Go-kielellä kirjoitetun natiivikääntäjän"),
    ],
    facts: {
      en: [
        "Adds optional static typing to JavaScript",
        "Catches mistakes while you type, before runtime",
        "Powers editor tooling like autocompletion and refactoring",
      ],
      fi: [
        "Lisää JavaScriptiin valinnaisen staattisen tyypityksen",
        "Havaitsee virheet jo kirjoittaessasi, ennen ajoa",
        "Mahdollistaa editorin työkalut, kuten automaattisen täydennyksen ja refaktoroinnin",
      ],
    },
    role: t(
      "The entire Polityra Studio codebase — browser and server — is written in TypeScript, so refactors and API changes are checked before they ship.",
      "Koko Polityra Studion koodikanta — sekä selain- että palvelinkoodi — on kirjoitettu TypeScriptillä, joten refaktoroinnit ja API-muutokset tarkistetaan ennen julkaisua.",
    ),
  },
  {
    id: "github",
    name: "GitHub",
    logo: "github.png",
    url: "https://github.com",
    docsUrl: "https://docs.github.com",
    category: t("Dev platform", "Kehitysalusta"),
    description: t(
      "Source control, code review and issue tracking for the whole project.",
      "Versionhallinta, koodikatselmointi ja ongelmien seuranta koko projektille.",
    ),
    overview: t(
      "GitHub hosts Git repositories and surrounds them with the tools teams use to work together: pull requests, issues, discussions, automation and security scanning. It is a central home for much of the world's open-source software.",
      "GitHub isännöi Git-repositorioita ja tarjoaa niiden ympärille yhteistyön työkalut: pull requestit, issuet, keskustelut, automaation ja turvatarkistukset. Se on keskeinen koti suurelle osalle maailman avoimesta lähdekoodista.",
    ),
    since: 2008,
    creator: t("Chris Wanstrath, Tom Preston-Werner, PJ Hyett and Scott Chacon", "Chris Wanstrath, Tom Preston-Werner, PJ Hyett ja Scott Chacon"),
    steward: t("Microsoft", "Microsoft"),
    license: t("Commercial service with a free tier", "Kaupallinen palvelu, jossa maksuton taso"),
    features: [
      f("Pull requests", "Pull requestit", "Changes are discussed and reviewed before merging.", "Muutokset käsitellään ja katselmoidaan ennen yhdistämistä."),
      f("Issues and projects", "Issuet ja projektit", "Bugs, ideas and plans tracked next to the code.", "Virheet, ideat ja suunnitelmat seurataan koodin vieressä."),
      f("Actions", "Actions", "Automated workflows for testing and deployment.", "Automaattiset työnkulut testaukseen ja käyttöönottoon."),
      f("Security tooling", "Turvatyökalut", "Dependency alerts and secret scanning.", "Riippuvuusvaroitukset ja salaisuuksien skannaus."),
    ],
    timeline: [
      m(2008, "Platform launches", "Palvelu avataan"),
      m(2018, "Microsoft acquires GitHub", "Microsoft ostaa GitHubin"),
      m(2019, "GitHub Actions becomes generally available", "GitHub Actions tulee yleiseen käyttöön"),
      m(2021, "GitHub Copilot preview", "GitHub Copilotin esiversio"),
    ],
    facts: {
      en: [
        "Git-based platform for version control and collaboration",
        "Pull requests, code review and issues in one place",
        "GitHub Actions automate builds, tests and deployments",
      ],
      fi: [
        "Git-pohjainen alusta versionhallintaan ja yhteistyöhön",
        "Pull requestit, koodikatselmointi ja issuet yhdessä paikassa",
        "GitHub Actions automatisoi buildit, testit ja käyttöönotot",
      ],
    },
    role: t(
      "Polityra Studio's code lives on GitHub, and so does public support: the status page and this site point issue reports straight to the repository.",
      "Polityra Studion koodi on GitHubissa, ja siellä on myös julkinen tuki: status-sivu ja tämä sivusto ohjaavat ilmoitukset suoraan repositorion issueihin.",
    ),
  },
  {
    id: "stripe",
    name: "Stripe",
    logo: "stripe.png",
    url: "https://stripe.com",
    docsUrl: "https://docs.stripe.com",
    category: t("Payments", "Maksut"),
    description: t("Handles payments and subscriptions securely.", "Hoitaa maksut ja tilaukset turvallisesti."),
    overview: t(
      "Stripe provides APIs and hosted pages for accepting money online. It covers one-off purchases, recurring billing, invoicing and marketplace payouts, with tools for fraud prevention and reporting.",
      "Stripe tarjoaa rajapinnat ja valmiit maksusivut verkkomaksujen vastaanottamiseen. Se kattaa kertaostot, toistuvan laskutuksen, laskut ja markkinapaikkojen tilitykset sekä petostentorjunnan ja raportoinnin työkalut.",
    ),
    since: 2010,
    creator: t("Patrick and John Collison", "Patrick ja John Collison"),
    steward: t("Stripe, Inc.", "Stripe, Inc."),
    license: t("Commercial service, usage-based fees", "Kaupallinen palvelu, käyttöön perustuvat maksut"),
    features: [
      f("Checkout", "Checkout", "A hosted, ready-made payment page.", "Valmis, Stripen isännöimä maksusivu."),
      f("Billing", "Billing", "Subscriptions, plan changes and invoices.", "Tilaukset, tilausmuutokset ja laskut."),
      f("Connect", "Connect", "Payments for platforms and marketplaces.", "Maksut alustoille ja markkinapaikoille."),
      f("Webhooks", "Webhookit", "Your server is notified when payment events happen.", "Palvelimesi saa ilmoituksen maksutapahtumista."),
    ],
    timeline: [
      m(2010, "Company founded", "Yritys perustetaan"),
      m(2011, "Public launch", "Julkinen avaus"),
      m(2012, "Stripe Connect for platforms", "Stripe Connect alustoille"),
      m(2018, "Stripe Billing for recurring revenue", "Stripe Billing toistuvaan laskutukseen"),
    ],
    facts: {
      en: [
        "Payments platform for online businesses",
        "Subscriptions, invoicing and checkout in one integration",
        "Keeps sensitive payment data out of Polityra Studio's hands",
      ],
      fi: [
        "Maksualusta verkossa toimiville yrityksille",
        "Tilaukset, laskutus ja kassa yhdessä integraatiossa",
        "Pitää arkaluonteiset maksutiedot Polityra Studion ulkopuolella",
      ],
    },
    role: t(
      "Polityra Studio plans and subscriptions run through Stripe. Sites you generate can get their own checkout the same way, wired to the owner's own Stripe account.",
      "Polityra Studion paketit ja tilaukset kulkevat Stripen kautta. Generoimasi sivustot voivat saada oman kassan samalla tavalla, kytkettynä omistajan omaan Stripe-tiliin.",
    ),
  },
  {
    id: "anthropic-claude",
    name: "Anthropic Claude",
    logo: "claude.png",
    url: "https://www.anthropic.com/claude",
    docsUrl: "https://docs.claude.com",
    category: t("AI models", "Tekoälymallit"),
    description: t(
      "Anthropic's AI model, used for advanced reasoning, writing and coding features.",
      "Anthropicin tekoälymalli, jota käytetään edistyneisiin päättely-, kirjoitus- ja koodausominaisuuksiin.",
    ),
    overview: t(
      "Claude is a family of large language models from Anthropic, an AI safety and research company. It is available as an assistant and through an API, where developers use it for analysis, writing, code generation and multi-step tasks with tools.",
      "Claude on tekoälyturvallisuuteen ja -tutkimukseen keskittyvän Anthropicin kielimalliperhe. Sitä voi käyttää avustajana tai rajapinnan kautta, jolloin kehittäjät hyödyntävät sitä analyysiin, kirjoittamiseen, koodin tuottamiseen ja monivaiheisiin työkaluja käyttäviin tehtäviin.",
    ),
    since: 2023,
    creator: t("Anthropic (founded 2021)", "Anthropic (perustettu 2021)"),
    steward: t("Anthropic", "Anthropic"),
    license: t("Proprietary, paid API", "Suljettu, maksullinen API"),
    features: [
      f("Reasoning", "Päättely", "Works through complex, multi-step problems.", "Ratkoo monimutkaisia, monivaiheisia ongelmia."),
      f("Coding", "Koodaus", "Writes, explains and refactors code.", "Kirjoittaa, selittää ja refaktoroi koodia."),
      f("Long context", "Pitkä konteksti", "Takes in large documents and codebases.", "Käsittelee laajoja dokumentteja ja koodikantoja."),
      f("Tool use", "Työkalujen käyttö", "Can call external functions and services.", "Voi kutsua ulkoisia funktioita ja palveluja."),
    ],
    timeline: [
      m(2021, "Anthropic is founded", "Anthropic perustetaan"),
      m(2023, "First Claude model released", "Ensimmäinen Claude-malli julkaistaan"),
      m(2024, "Claude 3 family and the Model Context Protocol", "Claude 3 -malliperhe ja Model Context Protocol"),
      m(2025, "Claude Code for agentic software development", "Claude Code agenttipohjaiseen ohjelmistokehitykseen"),
    ],
    facts: {
      en: [
        "Claude is Anthropic's family of large language models",
        "Strong at reasoning, long-form writing and coding",
        "Powers Polityra Studio's advanced AI features",
      ],
      fi: [
        "Claude on Anthropicin kielimallien perhe",
        "Vahva päättelyssä, pitkissä teksteissä ja koodauksessa",
        "Pyörittää Polityra Studion edistyneitä tekoälyominaisuuksia",
      ],
    },
    role: t(
      "Claude is one of the AI providers you can pick per project. Bring your own Anthropic API key and choose Claude from the provider settings.",
      "Claude on yksi tekoälypalveluista, jonka voit valita projektikohtaisesti. Lisää oma Anthropic API -avaimesi ja valitse Claude palveluntarjoajan asetuksista.",
    ),
  },
  {
    id: "ollama",
    name: "Ollama",
    logo: "ollama.png",
    url: "https://ollama.com",
    docsUrl: "https://docs.ollama.com",
    category: t("Local AI", "Paikallinen tekoäly"),
    description: t(
      "Runs open-source language models locally for private, self-hosted AI.",
      "Ajaa avoimia kielimalleja paikallisesti yksityistä, itse isännöityä tekoälyä varten.",
    ),
    overview: t(
      "Ollama packages downloading, running and serving language models into a simple command-line tool and local API. It works on macOS, Linux and Windows. Model size determines how much memory and computing power your machine needs.",
      "Ollama kokoaa kielimallien lataamisen, ajamisen ja tarjoilun yksinkertaiseen komentorivityökaluun ja paikalliseen rajapintaan. Se toimii macOS-, Linux- ja Windows-ympäristöissä. Mallin koko ratkaisee, paljonko muistia ja laskentatehoa kone tarvitsee.",
    ),
    since: 2023,
    creator: t("Jeffrey Morgan and Michael Chiang", "Jeffrey Morgan ja Michael Chiang"),
    steward: t("Ollama and open-source contributors", "Ollama ja avoimen lähdekoodin yhteisö"),
    license: t("Open source, MIT (models have their own licences)", "Avoin lähdekoodi, MIT (malleilla omat lisenssit)"),
    features: [
      f("Model library", "Mallikirjasto", "Download a model with a single command.", "Lataa malli yhdellä komennolla."),
      f("Local API", "Paikallinen API", "Applications talk to models over HTTP.", "Sovellukset käyttävät malleja HTTP:n kautta."),
      f("OpenAI compatibility", "OpenAI-yhteensopivuus", "Many existing clients work with small changes.", "Monet valmiit asiakaskirjastot toimivat pienin muutoksin."),
      f("Custom models", "Omat mallit", "A Modelfile sets prompts and parameters.", "Modelfile määrittää kehotteet ja parametrit."),
    ],
    timeline: [
      m(2023, "First release", "Ensimmäinen julkaisu"),
      m(2024, "Windows support and tool calling", "Windows-tuki ja työkalukutsut"),
      m(2025, "Desktop app released", "Työpöytäsovellus julkaistaan"),
    ],
    facts: {
      en: [
        "Runs open-source language models on your own machine",
        "No cloud dependency for local AI workloads",
        "A natural fit for private, self-hosted setups",
      ],
      fi: [
        "Ajaa avoimia kielimalleja omalla koneellasi",
        "Ei pilviriippuvuutta paikallisille tekoälytöille",
        "Luonnollinen valinta yksityisiin, itse isännöityihin kokonaisuuksiin",
      ],
    },
    role: t(
      "In self-hosted setups Polityra Studio can generate with Ollama models, so prompts and code never leave your own server.",
      "Itse isännöidyissä asennuksissa Polityra Studio voi generoida Ollama-malleilla, jolloin kehotteet ja koodi eivät poistu omalta palvelimeltasi.",
    ),
  },
  {
    id: "openai",
    name: "OpenAI",
    logo: "openai-logo.png",
    url: "https://openai.com",
    docsUrl: "https://platform.openai.com/docs",
    category: t("AI models", "Tekoälymallit"),
    description: t("Provides GPT models for AI-powered features.", "Tarjoaa GPT-mallit tekoälypohjaisiin ominaisuuksiin."),
    overview: t(
      "OpenAI is an AI research and product company, known for the GPT models and ChatGPT. Through its API developers can add text and code generation, image and speech features, and tool-using assistants to their own products.",
      "OpenAI on tekoälytutkimus- ja tuoteyritys, joka tunnetaan GPT-malleista ja ChatGPT:stä. Sen rajapinnan avulla kehittäjät voivat lisätä tuotteisiinsa tekstin ja koodin tuottamista, kuva- ja puheominaisuuksia sekä työkaluja käyttäviä avustajia.",
    ),
    since: 2015,
    creator: t("A founding team including Sam Altman, Greg Brockman and Ilya Sutskever", "Perustajatiimi, mm. Sam Altman, Greg Brockman ja Ilya Sutskever"),
    steward: t("OpenAI", "OpenAI"),
    license: t("Mostly proprietary, paid API; some open-weight models", "Pääosin suljettu, maksullinen API; joitakin avoimen painotuksen malleja"),
    features: [
      f("Text and code", "Teksti ja koodi", "GPT models generate and edit both.", "GPT-mallit tuottavat ja muokkaavat kumpaakin."),
      f("Multimodal input", "Monimuotoinen syöte", "Models can work with images as well as text.", "Mallit voivat käsitellä tekstin lisäksi kuvia."),
      f("Function calling", "Funktiokutsut", "Models can request actions from your code.", "Mallit voivat pyytää koodiasi suorittamaan toimintoja."),
      f("Structured output", "Rakenteinen vastaus", "Responses can follow a defined JSON schema.", "Vastaukset voivat noudattaa määriteltyä JSON-skeemaa."),
    ],
    timeline: [
      m(2015, "OpenAI is founded", "OpenAI perustetaan"),
      m(2020, "API launches with GPT-3", "API avataan GPT-3:n kanssa"),
      m(2022, "ChatGPT launches", "ChatGPT julkaistaan"),
      m(2023, "GPT-4 released", "GPT-4 julkaistaan"),
      m(2025, "GPT-5 and the open-weight gpt-oss models", "GPT-5 ja avoimen painotuksen gpt-oss-mallit"),
    ],
    facts: {
      en: [
        "Creator of the GPT family of large language models",
        "Powers a wide range of AI products and APIs",
        "Provides models for Polityra Studio's AI-powered features",
      ],
      fi: [
        "GPT-kielimalliperheen luoja",
        "Mahdistaa laajan kirjon tekoälytuotteita ja rajapintoja",
        "Tarjoaa malleja Polityra Studion tekoälyominaisuuksiin",
      ],
    },
    role: t(
      "OpenAI is another per-project AI provider: connect your own API key and pick a GPT model from the provider settings.",
      "OpenAI on toinen projektikohtainen tekoälypalvelu: liitä oma API-avaimesi ja valitse GPT-malli palveluntarjoajan asetuksista.",
    ),
  },
  {
    id: "mysql",
    name: "MySQL",
    logo: "mysql.png",
    url: "https://www.mysql.com",
    docsUrl: "https://dev.mysql.com/doc/",
    category: t("Database", "Tietokanta"),
    description: t(
      "The relational database that stores Polityra Studio's application data.",
      "Relaatiotietokanta, joka säilyttää Polityra Studion sovellustiedot.",
    ),
    overview: t(
      "MySQL stores data in related tables and queries it with SQL. It is known for reliability and broad hosting support, and several other databases and services offer compatibility with it.",
      "MySQL tallentaa tiedot toisiinsa liittyviin tauluihin ja käsittelee niitä SQL:llä. Se tunnetaan luotettavuudesta ja laajasta isännöintituesta, ja monet muut tietokannat ja palvelut ovat sen kanssa yhteensopivia.",
    ),
    since: 1995,
    creator: t("MySQL AB (Michael Widenius, David Axmark, Allan Larsson)", "MySQL AB (Michael Widenius, David Axmark, Allan Larsson)"),
    steward: t("Oracle", "Oracle"),
    license: t("GPLv2 or commercial licence", "GPLv2 tai kaupallinen lisenssi"),
    features: [
      f("Transactions", "Transaktiot", "InnoDB keeps related changes consistent.", "InnoDB pitää toisiinsa liittyvät muutokset eheinä."),
      f("Indexing", "Indeksointi", "Indexes speed up lookups in large tables.", "Indeksit nopeuttavat hakuja suurissa tauluissa."),
      f("Replication", "Replikointi", "Copies data to other servers for scale and resilience.", "Kopioi tiedot muille palvelimille skaalausta ja vikasietoisuutta varten."),
      f("JSON support", "JSON-tuki", "Flexible documents alongside relational columns.", "Joustavat dokumentit relaatiosarakkeiden rinnalla."),
    ],
    timeline: [
      m(1995, "First release", "Ensimmäinen julkaisu"),
      m(2005, "MySQL 5.0 adds stored procedures and views", "MySQL 5.0 tuo tallennetut proseduurit ja näkymät"),
      m(2008, "Sun Microsystems acquires MySQL AB", "Sun Microsystems ostaa MySQL AB:n"),
      m(2010, "Oracle completes its acquisition of Sun", "Oracle saa Sunin yritysoston päätökseen"),
      m(2018, "MySQL 8.0 released", "MySQL 8.0 julkaistaan"),
    ],
    facts: {
      en: [
        "One of the most widely used open-source databases",
        "Relational data managed with standard SQL",
        "Stores structured application data for Polityra Studio",
      ],
      fi: [
        "Yksi käytetyimmistä avoimen lähdekoodin tietokannoista",
        "Relaatiotietoa käsitellään standardilla SQL-kielellä",
        "Säilyttää Polityra Studion rakenteiset sovellustiedot",
      ],
    },
    role: t(
      "Accounts, projects, versions and deployment records are stored in a MySQL-compatible relational database.",
      "Tilit, projektit, versiot ja julkaisutiedot tallennetaan MySQL-yhteensopivaan relaatiotietokantaan.",
    ),
  },
];

export function getCompany(id: string): Company | undefined {
  return companies.find((company) => company.id === id);
}