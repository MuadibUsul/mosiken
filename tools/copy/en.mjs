// English copy for mosiken.org (Mosiken LLC).

export default {
  lang: 'en',
  htmlLang: 'en',
  ogLocale: 'en_US',
  ogImage: 'og.png',
  ogImageAlt: 'Mosiken — Independent software company registered in Wyoming, USA. Build What Comes Next.',
  brand: 'Mosiken',
  legalName: 'Mosiken LLC',
  commentTitle: 'MOSIKEN LLC · mosiken.org',
  comment: ["He'ershingenmosiken is not one place. It is two.", `The second one: 67°44'45"N 12°45'19"E.`],

  ui: {
    skip: 'Skip to content',
    homeLabel: 'Mosiken home',
    navLabel: 'Primary',
    footerNavLabel: 'Footer',
    home: 'Home',
    products: 'Products',
    about: 'About',
    contact: 'Contact',
    privacy: 'Privacy',
    terms: 'Terms',
    refunds: 'Refunds',
    menu: 'Menu',
    theme: 'Switch theme',
    place: 'Registered in Wyoming, USA',
    placeShort: 'Registered in Wyoming, USA',
    localTime: 'Local time',
    clockFallback: 'Mountain Time',
    site: 'Site',
    rights: '© 2026 Mosiken LLC',
    top: 'Back to top',
    scroll: 'Scroll',
    copy: 'Copy address',
    keywords: 'Keywords',
    jumpLabel: 'Products on this page',
    visit: 'Visit site',
  },

  connect: {
    label: 'Contact',
    title: 'Get in touch.',
    lead: 'For software inquiries, partnerships, or general correspondence, contact Mosiken LLC at',
  },

  home: {
    title: 'Mosiken LLC | Software &amp; Mobile App Development',
    description: 'Mosiken LLC is an independent software company registered in Wyoming, USA, focused on software and mobile application development.',
    eyebrow: 'Independent software company · Registered in Wyoming, USA',
    // [word, accent] — one line per entry
    hero: [[['Build', false]], [['What', false], ['Comes', false]], [['Next.', true]]],
    heroLabel: 'Build What Comes Next.',
    sub: 'Mosiken LLC designs, develops, and maintains software and mobile applications across web, desktop, and mobile platforms.',
    primary: 'Products',
    secondary: 'Contact',
    introLabel: 'Company',
    introTitle: 'Software built for clarity and reliability.',
    intro: 'Mosiken LLC is an independent software company registered in Wyoming, USA. Our work focuses on software and mobile app development — from application architecture and interface design to implementation and ongoing maintenance.',
    portfolioLabel: 'Focus',
    portfolioTitle: 'Software and mobile app development.',
    portfolio: 'We build proprietary web, desktop, and mobile software designed for straightforward operation, maintainable engineering, and dependable everyday use.',
    portfolioLink: 'Products &amp; updates',
    productsLabel: 'Products',
    missionLabel: 'Purpose',
    mission: 'To design and deliver dependable software and mobile applications with clear interfaces and sound engineering.',
    aboutLink: 'About Mosiken LLC',
  },

  productsPage: {
    title: 'Products | Mosiken LLC',
    description: 'The software products Mosiken LLC designs, develops, and maintains, each labelled with the stage it is at today.',
    label: 'Products',
    heading: 'Five products, one standard.',
    lead: 'Mosiken LLC designs, develops, and maintains proprietary software across web, desktop, and mobile platforms.',
    note: 'Products are at different stages. Each one is labelled with the stage it is at today.',
  },

  products: {
    veynod: {
      category: 'AI agent coordination',
      status: 'live',
      full: 'Available',
      lead: 'Veynod is a shared blackboard and MCP control plane for teams of AI agents.',
      body: 'Agents connect over MCP or REST to share versioned documents with provenance, claim and hand off tasks under time-bounded leases, and route consequential changes through quality gates and human approval. Runtimes stay the agents&rsquo; own.',
      tags: ['Multi-agent systems', 'Task leases', 'Delta sync', 'Human approval'],
      beats: ['Tasks', 'Agent execution', 'Review', 'Human decision'],
      alt: 'Animated diagram: tasks cross a shared board from agent execution to review, and a person is called on only at the final decision.',
      links: [['veynod.com', 'https://veynod.com']],
    },
    answerprint: {
      category: 'AI answer visibility research',
      status: 'live',
      full: 'Available',
      lead: 'Answerprint measures how large language models answer questions about a brand, product, or URL.',
      body: 'It asks ChatGPT, Claude, Gemini, Perplexity, and DeepSeek the same questions under saved conditions, keeps every original answer, and groups the results so teams can see who gets recommended, where the facts drift, and what changed after a content update. Reports can be shared with the evidence still attached.',
      tags: ['LLM visibility', 'Prompt studies', 'Evidence capture', 'Reporting'],
      beats: ['One question', 'Every model answers', 'Compare and keep the evidence'],
      alt: 'Animated diagram: one question is put to five models, each answer is marked as mentioning the subject or missing it, and every answer is collected into one evidence sheet.',
      links: [
        ['answerprint.dev', 'https://answerprint.dev'],
        ['Methodology', 'https://answerprint.dev/en/methodology'],
        ['Sample benchmark', 'https://answerprint.dev/en/benchmarks/sample'],
        ['Open AEO handbook', 'https://muadibusul.github.io/aeo-answer-observability-handbook/'],
      ],
    },
    sheetos: {
      category: 'Sheet-metal engineering and fabrication',
      status: 'live',
      full: 'Available · Android and Windows',
      lead: 'SheetOS covers the sheet-metal workflow from field measurement to production-ready drawings.',
      body: 'Dimensional input becomes parametric geometry, an unfolded flat pattern, and DXF output that the next operation can use. It is built for real fabrication work rather than for illustration.',
      tags: ['Sheet-metal design', 'Parametric geometry', 'Fabrication', 'DXF export'],
      beats: ['Field measurements', 'Parametric calculation', 'Unfolded geometry', 'DXF output'],
      alt: 'Animated diagram: a cone is measured, its flat pattern is calculated and unfolded, and the outline is handed over as a DXF drawing. Move the pointer over it to change the dimensions.',
      links: [['sushiheng.com', 'https://sushiheng.com']],
    },
    realark: {
      category: 'Photogrammetry to 3D printing',
      status: 'dev',
      full: 'In development',
      lead: 'REALARK turns a handful of phone photos into a printable 3D model and a print quote.',
      body: 'A capture on an ordinary phone goes to a commercial 3D generation API, then through automated print preparation: cleanup, watertight repair, scaling to finished height, and a compliance check. The backend returns priced material options and an order that a print partner fulfils.',
      tags: ['3D capture', 'Print preparation', 'Parametric pricing', 'Fulfilment'],
      beats: ['Capture on a phone', 'Generate and repair for print', 'Choose a material, order'],
      alt: 'Animated diagram: three phone photos become one solid model, a repair pass cleans its surface, a material is picked, and the work order leaves as a parcel.',
      links: [],
    },
    serendipity: {
      category: 'AI-native social discovery',
      status: 'research',
      full: 'Prototype',
      lead: 'Serendipity is a blind-date app where a voice conversation builds the profile.',
      body: 'Two scoped agents check a match from both sides, the pair meets at a partner venue without photos or chat beforehand, and identities stay closed until check-in. Each person pays their own share through a licensed payment provider, and chat opens only if both want to continue.',
      tags: ['Social discovery', 'Conversational AI', 'Agent matching', 'Venue partners'],
      beats: ['Conversational onboarding', 'Preference modeling', 'Agent-assisted matching', 'Your choice'],
      alt: 'Animated diagram: a conversation becomes a private preference model, an agent compares it with others, and a suggested connection waits for the person to choose.',
      links: [],
    },
  },

  about: {
    title: 'About | Mosiken LLC',
    description: 'Mosiken LLC is an independent software company registered in Wyoming, USA, focused on software and mobile application development.',
    label: 'About',
    heading: 'Independent software engineering.',
    lead: 'Mosiken LLC is an independent software company registered in Wyoming, USA, focused on software and mobile application development.',
    companyLabel: 'Company',
    company: [
      '<strong>Mosiken LLC is an independent software company registered in Wyoming, USA.</strong> We design, engineer, and maintain software and mobile applications across web, desktop, and mobile platforms — including <a class="link" href="https://veynod.com" rel="noopener">Veynod</a>, <a class="link" href="https://answerprint.dev" rel="noopener">Answerprint</a>, and <a class="link" href="https://sushiheng.com" rel="noopener">SheetOS</a>.',
      'Our work covers product definition, interface design, application engineering, testing, and ongoing maintenance, with an emphasis on practical utility and reliable performance.',
    ],
    portfolioLink: 'View products page',
    missionLabel: 'Mission',
    visionLabel: 'Standards',
    vision: 'Clear user interfaces, maintainable software architecture, predictable performance, and responsible data practices.',
    buildLabel: 'How we work',
    principles: [
      ['Defined scope', 'Focus on clear requirements and practical workflows rather than unnecessary complexity.'],
      ['Sound engineering', 'Build on reliable foundations with maintainable code, testing, and documentation.'],
      ['Direct interfaces', 'Design applications that are straightforward to understand and consistent in daily use.'],
      ['Data minimization', 'Collect only the information required to operate and support our software.'],
    ],
    factsLabel: 'Company details',
    facts: {
      company: 'Legal name',
      hq: 'Registration',
      industry: 'Business',
      industryValue: 'Software and mobile app development',
      platforms: 'Platforms',
      platformsValue: 'Web, desktop, and mobile applications',
      web: 'Website',
      contact: 'Contact',
    },
  },

  contact: {
    title: 'Contact | Mosiken LLC',
    description: 'For software inquiries, partnerships, or general correspondence, contact Mosiken LLC at contact@mosiken.org.',
    topicsLabel: 'Start an email about',
    topics: [
      ['Software inquiry', 'Software &amp; product inquiries'],
      ['Partnership inquiry', 'Business &amp; partnerships'],
      ['General correspondence', 'General correspondence'],
    ],
    whereLabel: 'Company details',
    facts: {
      company: 'Legal name',
      location: 'Registration',
      email: 'Email',
      time: 'Time zone',
      web: 'Website',
    },
  },

  privacyPage: {
    title: 'Privacy Policy | Mosiken LLC',
    description: 'Privacy Policy governing mosiken.org and software and mobile applications operated by Mosiken LLC.',
    label: 'Privacy',
    heading: 'Privacy Policy',
    lead: 'Effective December 4, 2026. This policy explains how Mosiken LLC collects, uses, shares, and protects information across our website and software applications.',
    sections: [
      [
        'Controller &amp; Scope',
        [
          '<strong>Mosiken LLC</strong> is the data controller for <strong>mosiken.org</strong> and software and mobile applications published by Mosiken LLC (Wyoming Filing ID: 2026-002137028; Registered Office: 30 N Gould St Ste R, Sheridan, WY 82801, USA).',
          'For privacy inquiries or data requests, contact Mosiken LLC at <a class="link" href="mailto:contact@mosiken.org">contact@mosiken.org</a>.',
        ],
      ],
      [
        'Information We Collect',
        [
          '<strong>Account &amp; Contact Data:</strong> When you create an account, purchase a license or subscription, or contact us, we collect the contact details, account settings, and correspondence you provide, such as your name and email address.',
          '<strong>Billing &amp; Transaction Metadata:</strong> Direct website purchases and subscriptions are processed by our online reseller and Merchant of Record, <strong>Paddle.com</strong>. Mobile in-app purchases may be processed through the Apple App Store or Google Play. Mosiken LLC receives transaction confirmation, license status, and billing metadata, and does not collect or store full payment card numbers.',
          '<strong>Application, Diagnostic &amp; Cookies/Storage Data:</strong> Where applicable, we process user-provided inputs, application preferences, and minimal diagnostic and security logs solely to operate, secure, and support our software. Our website uses essential browser storage (such as theme preferences) and, during checkout, Paddle may use strictly necessary cookies or storage to process orders and prevent fraud.',
        ],
      ],
      [
        'Use &amp; Data Sharing',
        [
          'We use collected information solely to provide, maintain, secure, and improve our website and software, fulfill transactions and support requests, and send transactional or legal notices.',
          '<strong>Service Providers &amp; Payment Partners:</strong> We share necessary order and account data with <strong>Paddle.com</strong> (Merchant of Record and payment processor for direct website orders), as well as infrastructure, hosting, and app store platforms (Apple App Store / Google Play for mobile in-app purchases) strictly to deliver and support our services.',
          '<strong>No Sale of Personal Data:</strong> Mosiken LLC does not sell or rent personal data to third parties or data brokers.',
        ],
      ],
      [
        'Retention, Security &amp; Your Rights',
        [
          'We retain personal information only as long as necessary to provide active services, resolve disputes, or meet applicable U.S. tax, accounting, and legal obligations, protected with TLS encryption in transit and restricted access controls.',
          'Depending on your jurisdiction, you may request access to, correction of, export of, restriction of, or deletion of your personal data at any time by emailing <a class="link" href="mailto:contact@mosiken.org">contact@mosiken.org</a>.',
        ],
      ],
    ],
  },

  termsPage: {
    title: 'Terms of Service | Mosiken LLC',
    description: 'Terms of Service governing mosiken.org and software and mobile applications published by Mosiken LLC.',
    label: 'Terms',
    heading: 'Terms of Service',
    lead: 'Effective December 4, 2026. These terms form a binding agreement between you and Mosiken LLC governing your use of our website and software applications.',
    sections: [
      [
        'Agreement &amp; Entity',
        [
          'These Terms of Service govern access to <strong>mosiken.org</strong> and any web, desktop, or mobile software applications published by <strong>Mosiken LLC</strong>, a Wyoming limited liability company (Wyoming Filing ID: 2026-002137028; Registered Office: 30 N Gould St Ste R, Sheridan, WY 82801, USA).',
        ],
      ],
      [
        'Merchant of Record &amp; Billing',
        [
          'Our order process is conducted by our online reseller Paddle.com. Paddle.com is the Merchant of Record for all our orders. Paddle provides all customer service inquiries and handles returns.',
          'Where paid subscriptions or licenses are offered directly through our website, fees are billed in USD or the displayed currency and subscriptions may be canceled prior to renewal. Mobile in-app purchases through the Apple App Store or Google Play are governed by Apple’s or Google’s respective store terms.',
          'Refunds for direct website orders are governed by our <a class="link" href="/refunds">Refund Policy</a>.',
        ],
      ],
      [
        'License, Acceptable Use &amp; Product Disclaimers',
        [
          'Subject to these Terms and applicable fees, Mosiken LLC grants you a limited, non-exclusive, non-transferable, revocable license to use our software for lawful personal or internal business purposes. You may not reverse-engineer, redistribute, sublicense, or abuse our proprietary software or services, except where applicable law or open-source licenses explicitly permit.',
          'For engineering, calculation, or CAD-related applications (such as SheetMetal OS), you are solely responsible for independently verifying all dimensions, tolerances, materials, and outputs before fabrication or production use.',
        ],
      ],
      [
        'Disclaimers &amp; Governing Law',
        [
          'TO THE MAXIMUM EXTENT PERMITTED BY LAW, OUR WEBSITE AND SOFTWARE ARE PROVIDED “AS IS” WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, AND AGGREGATE LIABILITY SHALL NOT EXCEED THE GREATER OF USD $100 OR AMOUNTS PAID TO MOSIKEN LLC IN THE PRIOR TWELVE MONTHS.',
          'These Terms are governed by the laws of the <strong>State of Wyoming, USA</strong>. Questions regarding these Terms may be directed to <a class="link" href="mailto:contact@mosiken.org">contact@mosiken.org</a>.',
        ],
      ],
    ],
  },

  refundsPage: {
    title: 'Refund Policy | Mosiken LLC',
    description: 'Refund Policy for direct website purchases and software licenses operated by Mosiken LLC.',
    label: 'Refunds',
    heading: 'Refund Policy',
    lead: 'Effective December 4, 2026. This policy explains refunds and cancellations for purchases of Mosiken LLC software and services.',
    sections: [
      [
        'Merchant of Record',
        [
          'Our order process is conducted by our online reseller Paddle.com. Paddle.com is the Merchant of Record for all our orders. Paddle provides all customer service inquiries and handles returns.',
          '<strong>Mosiken LLC</strong> (Wyoming Filing ID: 2026-002137028; Registered Office: 30 N Gould St Ste R, Sheridan, WY 82801, USA) is the software publisher. For general support, you may also reach us at <a class="link" href="mailto:contact@mosiken.org">contact@mosiken.org</a>.',
        ],
      ],
      [
        '30-Day Money-Back Guarantee',
        [
          'For direct website purchases and subscriptions processed through Paddle, we offer a <strong>30-day money-back guarantee</strong> from the date of purchase.',
          'To request a refund or manage your order, please submit your request directly through Paddle at <a class="link" href="https://paddle.net" target="_blank" rel="noopener noreferrer">https://paddle.net</a>, or email <a class="link" href="mailto:contact@mosiken.org">contact@mosiken.org</a> with your order reference if you need assistance.',
        ],
      ],
      [
        'App Store &amp; Google Play Purchases',
        [
          'In-app purchases and subscriptions made through the Apple App Store or Google Play are billed and managed by Apple or Google, not Paddle, and are subject to the respective store’s refund policies and procedures.',
        ],
      ],
      [
        'Statutory Consumer Rights',
        [
          'Nothing in this Refund Policy limits or excludes any mandatory statutory consumer rights under applicable law, including rights that apply if digital content or software does not match its description, is defective, or is not fit for its intended purpose.',
        ],
      ],
    ],
  },

  lost: {
    title: 'Page not found | Mosiken LLC',
    description: 'This page is not on the chart.',
    label: 'Error 404',
    heading: 'No story here.',
    lead: 'This page is not on the chart. It may have moved, or it may never have existed.',
    home: 'Back to home',
    products: 'Products',
  },

  social: {
    title: 'Mosiken LLC — Software &amp; Mobile App Development',
    description: 'Mosiken LLC is an independent software company registered in Wyoming, USA, focused on software and mobile application development.',
  },

  org: {
    description: 'Mosiken LLC is an independent software company registered in Wyoming, USA, focused on software and mobile application development.',
  },
};
