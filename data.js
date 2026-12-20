/**
 * Portfolio & CV Data — Mihretab Melak
 * Single source of truth for index.html and cv.html.
 */

window.PORTFOLIO_DATA = {
  profile: {
    name: "Mihretab Melak",
    legalName: "Mihretab Yihenew Melak",
    role: "Developer · Addis Ababa · Fintech, ERP & Certified Odoo v18/19",
    tagline:
      "I build fast, secure mobile apps for fintech, and the cloud that keeps them running.",
    location: "Addis Ababa, Ethiopia",
    timezone: "Africa/Addis_Ababa",
    email: "mihretab8melak@gmail.com",
    phone: "+251903259899",
    whatsapp: "https://wa.me/251903259899",
    telegram: "https://t.me/mihretabdev",
    linkedin: "https://www.linkedin.com/in/mihretab-melak",
    x: "", // Add your X handle URL once claimed, e.g. "https://x.com/miredart"
    odooProfile: "https://www.odoo.com/profile/user/9392843",
    github: "https://github.com/Mire8",
    websiteUrl: "https://mire8.github.io/",
    qrSvgPath: "assets/portfolio-qr.svg",
    qrPngPath: "assets/portfolio-qr.png",
    portraitPath: "assets/mihretab-portrait.jpg",
    openToWork: true,
  },

  aboutParagraphs: [
    "Hi, I’m Mihretab. I’m a Developer in Addis Ababa who builds mobile apps, websites, and business systems. I care about the details that make software feel trustworthy: solid authentication, clean architecture, and an interface that never gets in the way.",
    "I’m also Odoo 18 & 19 Functional certified. As CTO at Twinkle PLC I adapted Odoo ERP to Ethiopian tax and commercial regulations, including database migrations and Ministry of Revenue e-tax API studies. I’m also exploring AI-assisted workflows with Cursor and LM Studio.",
    "Away from the screen I enjoy car mechanics and electrical troubleshooting, ancient history, and how mobile networks work. I’m looking for my next Flutter role, so if you’re hiring, let’s talk.",
  ],

  cvSummary:
    "Developer building cross-platform iOS and Android apps, responsive websites, and Figma-to-code design systems, with App Store and Google Play CI/CD automation. Most recently CTO at Twinkle PLC, adapting Odoo 18 ERP to Ethiopian tax and commercial regulations alongside database migrations and e-tax API integrations. Open to new roles. Odoo 19 Functional certified (n°0001287739) and Odoo 18 Functional certified (n°0000984910).",

  heroStats: [
    {
      to: 2,
      prefix: "",
      suffix: "",
      label: "Odoo Functional certifications (v18 & v19)",
    },
    {
      to: 17888,
      prefix: "",
      suffix: "",
      label: "Odoo XP, Living Legend rank",
    },
    {
      to: 8,
      prefix: "",
      suffix: "",
      label: "Odoo 18 modules completed at 100%",
    },
  ],

  marqueeSkills: [
    "Flutter",
    "Dart",
    "Riverpod",
    "Bloc",
    "Provider",
    "GetX",
    "Firebase",
    "WebSockets",
    "Auth0",
    "GitHub Actions",
    "AWS",
    "Azure",
    "GCP",
    "Terraform",
    "CloudFormation",
    "PCI-DSS",
    "GDPR",
    "Figma",
    "Widgetbook",
    "Odoo 19",
    "Odoo 18",
    "Python",
    "React.js",
    "Vue.js",
    "ERP localization",
    "Database migration",
    "Cursor",
    "LM Studio",
  ],

  flutterReadiness: [
    {
      title: "State & Clean Architecture",
      detail:
        "Bloc for strict multi-step financial state machines, Riverpod for reactive Firestore/API streams, and smooth legacy Provider/GetX migrations with testable pure-Dart domain layers.",
    },
    {
      title: "Fintech Security & Realtime",
      detail:
        "Hardware biometric sign-in, SMS OTP MFA, Auth0 session lifecycles, PCI-DSS payment tokenization, and sub-5-minute WebSocket settlement listeners resilient on weak cellular networks.",
    },
    {
      title: "Design Systems & Store CI/CD",
      detail:
        "Figma-to-Widgetbook component parity plus automated GitHub Actions pipelines delivering compliant Apple App Store and Google Play releases—backed by AWS, Azure, and Terraform.",
    },
  ],

  // Chronological experience (used in Experience section & CV)
  experience: [
    {
      id: "twinkle-exp",
      when: "2025 — 2026",
      role: "CTO",
      company: "Twinkle PLC",
      location: "Addis Ababa",
      summary:
        "Led technology at Twinkle PLC and built Tarik, a short-episode streaming app for series told in episodes under ten minutes, with a home feed and continue watching, series pages with per-episode progress and offline downloads, and a player that works in portrait and landscape with autoplay to the next episode.",
      bullets: [
        "Led Twinkle PLC’s technology direction, architecture and stack choices as CTO.",
        "Built Tarik, a Flutter streaming app for short-episode series, with a home feed, continue watching, per-episode progress and offline downloads.",
        "Built the video player with HLS streaming, portrait and landscape playback, and autoplay to the next episode.",
      ],
      tags: ["Leadership", "Flutter", "video_player", "HLS streaming", "Offline downloads", "Riverpod"],
    },
    {
      id: "odoo-localization",
      when: "2025 — 2026",
      role: "Odoo Developer",
      company: "Twinkle PLC",
      location: "Addis Ababa",
      summary:
        "Adapted the Odoo 18 ERP platform to Ethiopian commercial regulations and tax codes, and studied integration with the Ministry of Revenue’s e-tax system. Covered database migrations, partner onboarding, and 17,888 XP (Living Legend rank) across Inventory, PLM, Barcode, Documents, Sign, Appointments, Knowledge, and Rental modules.",
      bullets: [
        "Adapted Odoo 18 ERP workflows to Ethiopian tax codes, invoicing, and commercial regulations.",
        "Evaluated e-tax API integration paths with the Ministry of Revenue alongside database migration strategies.",
        "Managed partner onboarding, Python/XML customization, and 100% completion across core Odoo 18 modules (17,888 XP · Living Legend rank).",
      ],
      tags: ["Odoo 18", "Python", "Database migration", "ERP localization", "API integration"],
    },
    {
      id: "omotic-exp",
      when: "2025",
      role: "Odoo Integration Developer",
      company: "Omotic PLC",
      location: "Addis Ababa · Odoo integration",
      summary:
        "Integrated M-Pesa mobile money and the Chapa payment gateway into Omotic PLC’s Odoo, so customer payments are captured as Odoo payment transactions and reconciled against invoices and sales orders.",
      bullets: [
        "Built custom Odoo payment provider modules in Python and XML connecting M-Pesa and Chapa to Omotic PLC’s Odoo checkout and invoicing.",
        "Handled M-Pesa payment callbacks and Chapa webhooks to verify transactions and post payments in Odoo Accounting.",
        "Automated reconciliation of M-Pesa and Chapa payments against Odoo invoices, sales orders and payment journals.",
      ],
      tags: ["Odoo", "Python", "XML", "M-Pesa API", "Chapa API", "Payment integration"],
    },
    {
      id: "tefer-exp",
      when: "2022 — 2024",
      role: "Senior Flutter Developer",
      company: "TEFER",
      location: "Fintech",
      summary:
        "Lead architecture of an AI-assisted cross-platform fintech app ($2M+ processed, -25% fraud risk via ML credit scoring). Own Auth0 sign-in, GitHub Actions CI/CD for App Store & Google Play compliance, and migration of legacy banking apps to Flutter (-40% overhead, +35% UI/UX performance).",
      bullets: [
        "Architected an AI-powered Flutter fintech application processing $2M+ in transactions, reducing fraud risk by 25% through ML-driven credit scoring.",
        "Migrated legacy banking and enterprise applications to Flutter, cutting development overhead by 40% and improving UI/UX performance by 35%.",
        "Implemented Auth0 authentication and automated CI/CD pipelines with GitHub Actions, ensuring continuous Apple App Store and Google Play Store compliance.",
      ],
      tags: ["Flutter", "Dart", "Bloc", "Auth0", "GitHub Actions", "ML Credit Scoring"],
    },
    {
      id: "design-exp",
      when: "2020 — 2022",
      role: "Web & Graphic Designer",
      company: "CleverCoolingSolutions",
      location: "United Kingdom · Remote",
      summary:
        "Designed interactive UI/UX prototypes in Figma increasing user retention, revamped client websites using HTML, CSS, and JavaScript for faster load speed and SEO, and built SEO-optimized WordPress sites.",
      bullets: [
        "Designed interactive UI/UX prototypes in Figma, increasing overall user retention.",
        "Revamped client websites using HTML, CSS, and JavaScript, improving page load speeds and SEO rankings.",
        "Built SEO-optimized WordPress sites to boost client engagement.",
      ],
      tags: ["Figma", "HTML/CSS", "JavaScript", "WordPress", "SEO"],
    },
  ],

  // Selected Deep-Dive Projects with Architecture Flow + Syntax-Highlighted Code
  selectedWork: [
    {
      id: "odoo",
      when: "Twinkle PLC · 2025 — 2026",
      title: "Odoo ERP localization for Ethiopian businesses",
      summary:
        "Adapted Odoo 18 to Ethiopian tax codes and commercial regulations, handled database migrations, and studied API integration with the Ministry of Revenue’s e-tax system.",
      architectureNote:
        "Custom Python/XML localization modules map Ethiopian tax rules and partner onboarding onto Odoo 18 models with clean REST/JSON-RPC boundaries.",
      flow: ["Odoo 18 Core", "Ethiopian Tax Rules", "DB Migration", "Python/XML Module", "e-Tax API Study"],
      tags: ["Odoo 18", "Python", "ERP localization", "API integration"],
    },
    {
      id: "tarik",
      when: "Twinkle PLC · 2025",
      title: "Tarik: short-episode streaming app",
      summary:
        "A streaming app for series told in episodes under ten minutes: a home feed with continue watching, series pages with per-episode progress and offline downloads, and a player that works in portrait and landscape with autoplay to the next episode.",
      tags: ["Flutter", "video_player", "HLS streaming", "Offline downloads", "Riverpod"],
      image: "assets/work-tarik.jpg",
      imageAlt: "Three phone screens of the Tarik app: home feed, series episodes, and video player",
    },
  ],

  // Concept projects: original designs, not client work
  concepts: [
    {
      id: "gebeya",
      when: "Concept",
      title: "Gebeya: e-commerce app",
      summary:
        "An online shop designed for Addis Ababa shoppers: product discovery by category, a product page with size and color selection, and a checkout that supports mobile money, card, and cash on delivery, with prices in ETB.",
      tags: ["Flutter", "Riverpod", "Firebase", "Clean Architecture", "UI/UX"],
      image: "assets/concept-gebeya.jpg",
      imageAlt: "Three phone screens of the Gebeya concept app: home, product detail, and checkout",
    },
    {
      id: "fetan",
      when: "Concept",
      title: "Fetan: food delivery app",
      summary:
        "A food delivery app for Addis Ababa: browse nearby restaurants by cuisine, build a basket from the menu, and follow the rider live on a map with order status from confirmed to delivered.",
      tags: ["Flutter", "Bloc", "Google Maps", "WebSockets", "Push notifications"],
      image: "assets/concept-fetan.jpg",
      imageAlt: "Three phone screens of the Fetan concept app: restaurant discovery, menu and basket, and live order tracking",
    },
    {
      id: "tikete",
      when: "Concept",
      title: "Tikete: event ticketing app",
      summary:
        "An events app for Addis Ababa: discover concerts and comedy nights, pick seats on an interactive venue map with VIP and taken seats marked, and keep a QR ticket that works offline and can be transferred.",
      tags: ["Flutter", "Bloc", "CustomPainter", "QR tickets", "Offline storage"],
      image: "assets/concept-tikete.jpg",
      imageAlt: "Three phone screens of the Tikete concept app: event discovery, seat map, and QR ticket",
    },
  ],

  // Full Archive Table
  archive: [
    { when: "2025 — 2026", project: "Odoo for Ethiopian businesses", org: "Twinkle PLC", stack: "Odoo 18, Python, DB migration" },
    { when: "2025", project: "Tarik short-episode streaming app", org: "Twinkle PLC", stack: "Flutter, video_player, HLS, Riverpod" },
    { when: "2025", project: "M-Pesa and Chapa payments in Odoo", org: "Omotic PLC", stack: "Odoo, Python, M-Pesa API, Chapa API" },
    { when: "2022 — 2024", project: "AI credit-scoring fintech app", org: "TEFER", stack: "Flutter, Dart, Bloc, Auth0" },
    { when: "2020 — 2022", project: "Websites and Figma prototypes", org: "CleverCoolingSolutions", stack: "Figma, HTML/CSS/JS, WordPress" },
  ],

  stackIndex: [
    {
      group: "Mobile & Flutter",
      items: "Flutter, Dart, Firebase (Firestore, Auth), WebSockets, Biometric & Token Authentication, App Store & Google Play Deployment",
    },
    {
      group: "State Management",
      items: "Bloc, Riverpod, Provider, GetX",
    },
    {
      group: "Backend & Full-Stack",
      items: "Python, JavaScript (React.js, Vue.js), HTML/CSS, WordPress, Payment Gateway APIs, AI/ML Fintech Integration (Credit Scoring, Fraud Detection)",
    },
    {
      group: "Cloud & DevOps",
      items: "Microsoft Azure, AWS, Google Cloud (GCP), Terraform, CloudFormation, GitHub Actions, CI/CD Pipelines",
    },
    {
      group: "Security & Compliance",
      items: "PCI-DSS, GDPR, Auth0, Multi-Factor Authentication (Biometrics, SMS OTP), Tokenization",
    },
    {
      group: "ERP, Design & Tooling",
      items: "Odoo 19 (n°0001287739) & Odoo 18 (n°0000984910) Functional Certified, ERP localization, Database migration, Figma, Widgetbook, Git, GitHub, Cursor, LM Studio",
    },
  ],

  odooCertificates: [
    {
      id: "odoo-19",
      shortTitle: "Odoo 19 Functional",
      title: "Odoo 19 Functional Certification",
      subtitle: "Certificate of Achievement",
      badge: "Latest · Dec 2026",
      frontMeta: "Odoo S.A. · Issued 12/19/2026 · tap to flip",
      backDetail: "Functional Certification · Verified on Odoo S.A.",
      recipient: "Mihretab Melak",
      issuer: "Odoo S.A.",
      certNumber: "n°0001287739",
      date: "12/19/2026",
      xp: "",
      rank: "",
      completedModules: "",
      profileUrl: "https://www.odoo.com/slides/odoo-19-functional-certification-502",
      pdfUrl: "assets/certificates/odoo-19-functional-certification.pdf",
      imageUrl: "assets/certificates/odoo-19-functional-certification.jpg",
    },
    {
      id: "odoo-18",
      shortTitle: "Odoo 18 Functional",
      title: "Odoo 18 Functional Certification",
      subtitle: "Certificate of Achievement",
      badge: "Dec 2025",
      frontMeta: "Odoo S.A. · 17,888 XP (Living Legend) · tap to flip",
      backDetail: "Inventory, PLM, Barcode, Documents, Sign, Rental (100%)",
      recipient: "Mihretab Yihenew Melak",
      issuer: "Odoo S.A.",
      certNumber: "n°0000984910",
      date: "12/26/2025",
      xp: "17,888 XP",
      rank: "Living Legend",
      completedModules:
        "Inventory · PLM · Barcode · Documents · Sign · Appointments · Knowledge · Rental (100%)",
      profileUrl: "https://www.odoo.com/slides/odoo-18-functional-certification-442",
      pdfUrl: "assets/certificates/odoo-18-functional-certification.pdf",
      imageUrl: "assets/certificates/odoo-18-functional-certification.jpg",
    },
  ],

  // Primary certificate alias (latest)
  odooCertificate: {
    title: "Odoo 19 Functional Certification",
    subtitle: "Certificate of Achievement",
    recipient: "Mihretab Melak",
    issuer: "Odoo S.A.",
    certNumber: "n°0001287739",
    date: "12/19/2026",
    xp: "",
    rank: "",
    completedModules: "",
    profileUrl: "https://www.odoo.com/slides/odoo-19-functional-certification-502",
    pdfUrl: "assets/certificates/odoo-19-functional-certification.pdf",
    imageUrl: "assets/certificates/odoo-19-functional-certification.jpg",
  },

  certifications: [
    {
      when: "12/19/2026",
      title: "Odoo 19 Functional Certification",
      issuer: "Odoo S.A. · n°0001287739",
      url: "https://www.odoo.com/slides/odoo-19-functional-certification-502",
    },
    {
      when: "12/26/2025",
      title: "Odoo 18 Functional Certification",
      issuer: "Odoo S.A. · n°0000984910 · 17,888 XP (Living Legend)",
      url: "https://www.odoo.com/slides/odoo-18-functional-certification-442",
    },
  ],

  education: {
    summary:
      "Self-taught developer, learning through hands-on projects and the Odoo 18 & 19 Functional certifications",
  },
};
