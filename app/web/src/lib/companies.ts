/**
 * Companies and products behind Polityra Studio.
 *
 * Shown as a logo grid on the home page and on their own pages at
 * /companies/[id]. Product names are not translated, but every other
 * piece of content (category, description, facts, role) is provided
 * in English and Finnish and resolved by the active locale.
 */

export interface Localized {
  en: string;
  fi: string;
}

export interface LocalizedList {
  en: string[];
  fi: string[];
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
  /** Short category shown as a badge on the company page. */
  category: Localized;
  /** One-liner about the company or product. */
  description: Localized;
  /** A few well-known facts about the company or product. */
  facts: LocalizedList;
  /** How Polityra Studio itself uses this technology. */
  role: Localized;
}

export const companies: Company[] = [
  {
    id: "nextjs",
    name: "Next.js",
    logo: "nextjs.png",
    url: "https://nextjs.org",
    category: { en: "Framework", fi: "kehys" },
    description: {
      en: "The React framework powering the Polityra Studio frontend and server rendering, with routing, API routes and performance built in.",
      fi: "React-kehys, joka pyörittää Polityra Studion käyttöliittymää ja server-renderöintiä reitityksellä, API-reiteillä ja suorituskyvyllä valmiina.",
    },
    facts: {
      en: [
        "Open-source framework built on top of React",
        "File-based routing, layouts and API routes in one package",
        "Server rendering and static generation keep pages fast",
      ],
      fi: [
        "Avoimen lähdekoodin kehys Reactin päälle",
        "Tiedostopohjainen reititys, layoutit ja API-reitit yhdessä paketissa",
        "Server-renderöinti ja staattinen generointi pitävät sivut nopeina",
      ],
    },
    role: {
      en: "Polityra Studio itself is built with Next.js. The App Router serves the marketing site and the dashboard, while API routes drive AI generation, live previews and publishing.",
      fi: "Myös Polityra Studio on rakennettu Next.js:llä. App Router palvelee markkinasivuston ja kojelaudan, ja API-reitit pyörittävät AI-generointia, esikatseluja ja julkaisua.",
    },
  },
  {
    id: "react",
    name: "React",
    logo: "react-logo.png",
    url: "https://react.dev",
    category: { en: "UI library", fi: "käyttöliittymäkirjasto" },
    description: {
      en: "The UI library behind every interactive component in the Polityra Studio app.",
      fi: "Käyttöliittymäkirjasto, joka on kaikkien interaktiivisten komponenttien takana Polityra Studio-sovelluksessa.",
    },
    facts: {
      en: [
        "Component-based library for building user interfaces",
        "Maintained by Meta and a large open-source community",
        "Declarative components and hooks keep the UI predictable",
      ],
      fi: [
        "Komponenttipohjainen kirjasto käyttöliittymien rakentamiseen",
        "Meta ylläpitää kirjastoa suuren avoimen yhteisön tuella",
        "Deklaratiiviset komponentit ja hookit pitävät käyttöliittymän ennustettavana",
      ],
    },
    role: {
      en: "Every interactive surface in Polityra Studio — from the project editor to dialogs and the dashboard — is built from React components.",
      fi: "Jokainen interaktiivinen pinta Polityra Studiossa — projektieditorista dialogeihin ja kojelautaan — on rakennettu React-komponenteilla.",
    },
  },
  {
    id: "node",
    name: "Node.js",
    logo: "node.png",
    url: "https://nodejs.org",
    category: { en: "Runtime", fi: "ajonaikaympäristö" },
    description: {
      en: "The JavaScript runtime that runs Polityra Studio's backend logic and tooling.",
      fi: "JavaScript-suoritin, joka ajaa Polityra Studion backend-logiikan ja työkalut.",
    },
    facts: {
      en: [
        "JavaScript runtime built on the V8 engine",
        "Runs backend services, tooling and build pipelines",
        "Vast ecosystem of reusable packages on npm",
      ],
      fi: [
        "JavaScript-suoritin, joka perustuu V8-moottoriin",
        "Ajaa backend-palvelut, työkalut ja build-putket",
        "Valtava ekosysteemi uudelleenkäytettäviä paketteja npm:ssä",
      ],
    },
    role: {
      en: "Polityra Studio's backend requests, generation jobs and build tooling all run on Node.js, which keeps the whole stack in one language.",
      fi: "Polityra Studion backend-pyynnöt, generointityöt ja build-työkalut pyörivät Node.js:llä, mikä pitää koko pinon yhdessä kielessä.",
    },
  },
  {
    id: "typescript",
    name: "TypeScript",
    logo: "typescript.png",
    url: "https://www.typescriptlang.org",
    category: { en: "Language", fi: "kieli" },
    description: {
      en: "Typed JavaScript that keeps the Polityra Studio codebase safe and maintainable as it grows.",
      fi: "Tyypitetty JavaScript, joka pitää Polityra Studion koodikannan turvallisena ja ylläpidettävänä kasvaessa.",
    },
    facts: {
      en: [
        "Adds optional static typing to JavaScript",
        "Catches mistakes while you type, before runtime",
        "Powers editor tooling like autocompletion and refactoring",
      ],
      fi: [
        "Lisää JavaScriptiin valinnaisen staattisen tyypityksen",
        "Poistaa virheet jo kirjoittaessasi, ennen ajonaikaa",
        "Mahdollistaa editorin työkalut kuten autotäydennykset ja refaktoroinnin",
      ],
    },
    role: {
      en: "The entire Polityra Studio codebase — browser and server — is written in TypeScript, so refactors and API changes are checked before they ship.",
      fi: "Koko Polityra Studion koodikanta — sekä selain- että palvelinkoodi — on kirjoitettu TypeScriptillä, joten refaktoroinnit ja API-muutokset tarkistetaan ennen julkaisua.",
    },
  },
  {
    id: "github",
    name: "GitHub",
    logo: "github.png",
    url: "https://github.com",
    category: { en: "Dev platform", fi: "kehitysalusta" },
    description: {
      en: "Source control, code review and issue tracking for the whole project.",
      fi: "Versionhallinta, koodikatselmointi ja ongelmien seuranta koko projektille.",
    },
    facts: {
      en: [
        "Git-based platform for version control and collaboration",
        "Pull requests, code review and issues in one place",
        "GitHub Actions automate builds, tests and deployments",
      ],
      fi: [
        "Git-pohjainen alusta versionhallintaan ja yhteistyöhön",
        "Pull requestit, koodikatselmointi ja ongelmat yhdessä paikassa",
        "GitHub Actions automatisoi buildit, testit ja deploimit",
      ],
    },
    role: {
      en: "Polityra Studio's code lives on GitHub, and so does public support: the status page and this site point issue reports straight to the repository.",
      fi: "Polityra Studion koodi asennetaan GitHubiin, ja sinne avataan myös julkinen tuki: status-sivu ja tämä sivusto ohjaavat ilmoitukset suoraan repositoryn ongelmiin.",
    },
  },
  {
    id: "stripe",
    name: "Stripe",
    logo: "stripe.png",
    url: "https://stripe.com",
    category: { en: "Payments", fi: "maksut" },
    description: {
      en: "Handles payments and subscriptions securely.",
      fi: "Hoitaa maksut ja tilaukset turvallisesti.",
    },
    facts: {
      en: [
        "Payments platform for online businesses",
        "Subscriptions, invoicing and checkout in one integration",
        "Keeps sensitive payment data out of Polityra Studio's hands",
      ],
      fi: [
        "Maksualusta verkossa toimiville yrityksille",
        "Tilaukset, laskutus ja checkout yhdessä integraatiossa",
        "Pitää arkaluonteiset maksutiedot Polityra Studion ulkopuolella",
      ],
    },
    role: {
      en: "Polityra Studio plans and subscriptions run through Stripe. Sites you generate can get their own checkout the same way, wired to the owner's own Stripe account.",
      fi: "Polityra Studion suunnitelmat ja tilaukset kulkevat Stripen kautta. Generoimasi sivustot voivat saada oman kassan samalla tavalla kytkettynä omistajan omaan Stripe-tiliin.",
    },
  },
  {
    id: "anthropic-claude",
    name: "Anthropic Claude",
    logo: "claude.png",
    url: "https://www.anthropic.com/claude",
    category: { en: "AI models", fi: "tekoälymallit" },
    description: {
      en: "Anthropic's AI model, used for advanced reasoning, writing and coding features.",
      fi: "Anthropicin tekoälymalli, jota käytetään edistyneisiin päättely-, kirjoitus- ja koodausominaisuuksiin.",
    },
    facts: {
      en: [
        "Claude is Anthropic's family of large language models",
        "Strong at reasoning, long-form writing and coding",
        "Powers Polityra Studio's advanced AI features",
      ],
      fi: [
        "Claude on Anthropicin kielimallien perhe",
        "Vahva päättelyssä, pitkäissä teksteissä ja koodauksessa",
        "Pyörittää Polityra Studion edistyneitä tekoälyominaisuuksia",
      ],
    },
    role: {
      en: "Claude is one of the AI providers you can pick per project. Bring your own Anthropic API key and choose Claude from the provider settings.",
      fi: "Claude on yksi AI-mallitojittajista, jonka voit valita projektikohtaisesti. Lataa oma Anthropic API -avaimesi ja valitse Claude provider-asetuksista.",
    },
  },
  {
    id: "ollama",
    name: "Ollama",
    logo: "ollama.png",
    url: "https://ollama.com",
    category: { en: "Local AI", fi: "paikallinen tekoäly" },
    description: {
      en: "Runs open-source language models locally for private, self-hosted AI.",
      fi: "Ajaa avoimen lähdekoodin kielimalleja paikallisesti yksityistä, itse isännöityä tekoälyä varten.",
    },
    facts: {
      en: [
        "Runs open-source language models on your own machine",
        "No cloud dependency for local AI workloads",
        "A natural fit for private, self-hosted setups",
      ],
      fi: [
        "Ajaa avoimen lähdekoodin kielimalleja omalla koneellasi",
        "Ei pilviriippuvuutta paikallisille tekoälytöille",
        "Luonnollinen valinta yksityisiin, itse isännöityihin kokonaisuuksiin",
      ],
    },
    role: {
      en: "In self-hosted setups Polityra Studio can generate with Ollama models, so prompts and code never leave your own server.",
      fi: "Itse isännöidyissä asennuksissa Polityra Studio voi generoida Ollama-malleilla, jolloin kehotteet ja koodi eivät koskaan poistu omalta palvelimeltasi.",
    },
  },
  {
    id: "openai",
    name: "OpenAI",
    logo: "openai-logo.png",
    url: "https://openai.com",
    category: { en: "AI models", fi: "tekoälymallit" },
    description: {
      en: "Provides GPT models for AI-powered features.",
      fi: "Tarjoaa GPT-mallit tekoälypohjaisiin ominaisuuksiin.",
    },
    facts: {
      en: [
        "Creator of the GPT family of large language models",
        "Powers a wide range of AI products and APIs",
        "Provides models for Polityra Studio's AI-powered features",
      ],
      fi: [
        "GPT-kielimallien perheen luoja",
        "Mahdistaa laajan kirjon tekoälytuotteita ja API:ita",
        "Tarjoaa malleja Polityra Studion tekoälyominaisuuksiin",
      ],
    },
    role: {
      en: "OpenAI is another per-project AI provider: connect your own API key and pick a GPT model from the provider settings.",
      fi: "OpenAI on toinen projektikohtainen AI-mallitojittaja: liitä oma API-avaimesi ja valitse GPT-malli provider-asetuksista.",
    },
  },
  {
    id: "mysql",
    name: "MySQL",
    logo: "mysql.png",
    url: "https://www.mysql.com",
    category: { en: "Database", fi: "tietokanta" },
    description: {
      en: "The relational database that stores Polityra Studio's application data.",
      fi: "Relaatiotietokanta, joka säilyttää Polityra Studion sovellustiedot.",
    },
    facts: {
      en: [
        "One of the most widely used open-source databases",
        "Relational data managed with standard SQL",
        "Stores structured application data for Polityra Studio",
      ],
      fi: [
        "Yksi käytetyimmistä avoimen lähdekoodin tietokannoista",
        "Relaatiotietoa käsitellään standardin SQL-kielellä",
        "Säilyttää Polityra Studion rakenteelliset sovellustiedot",
      ],
    },
    role: {
      en: "Accounts, projects, versions and deployment records are stored in a MySQL-compatible relational database.",
      fi: "Kitit, projektit, versiot ja julkaisutiedot tallennetaan MySQL-yhteensopivaan relaatiotietokantaan.",
    },
  },
];

export function getCompany(id: string): Company | undefined {
  return companies.find((company) => company.id === id);
}
