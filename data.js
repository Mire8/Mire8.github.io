/**
 * Portfolio & CV Data — Mihretab Melak (MMELAK CREATIVES)
 * Single source of truth for index.html and cv.html.
 */

window.PORTFOLIO_DATA = {
  profile: {
    name: "Mihretab Melak",
    legalName: "Mihretab Yihenew Melak",
    brandName: "MMELAK CREATIVES",
    role: "Senior Flutter Developer & Full-Stack Engineer",
    tagline:
      "I build fast, secure mobile apps for fintech, and the cloud that keeps them running.",
    location: "Addis Ababa, Ethiopia",
    timezone: "Africa/Addis_Ababa",
    email: "mihretab8melak@gmail.com",
    phone: "+251903259899",
    whatsapp: "https://wa.me/251903259899",
    telegram: "https://t.me/+251903259899",
    linkedin: "https://www.linkedin.com/in/mihretab-melak",
    x: "", // Add your X handle URL once claimed, e.g. "https://x.com/miredart"
    odooProfile: "https://www.odoo.com/profile/user/9392843",
    github: "https://github.com/Mire8",
    websiteUrl: "https://mire8.github.io/",
    qrSvgPath: "assets/portfolio-qr.svg",
    qrPngPath: "assets/portfolio-qr.png",
    logoPath: "assets/mmelak-logo.jpg",
    portraitPath: "assets/mihretab-portrait.jpg",
  },

  aboutParagraphs: [
    "Hi, I’m Mihretab. I’m a Senior Flutter Developer and Full-Stack Engineer in Addis Ababa who builds mobile money, payments, and banking apps used by millions of people. I care about the details that make a finance app feel trustworthy: quick settlement, solid authentication, and an interface that never gets in the way.",
    "Today I’m a Senior Flutter Developer at TEFER, where I architect an AI-assisted fintech app and run its release pipeline to the App Store and Google Play. Before that I shipped features for Safaricom Ethiopia’s M-Pesa, PalmPay, and Chapa, and helped run the AWS and Azure cloud behind Ethiopia’s national payment platform.",
    "I’m also Odoo 18 Functional certified and a Google Associate Android Developer. Right now I’m adapting Odoo ERP to Ethiopian tax and commercial regulations—including database migrations and Ministry of Revenue e-tax API studies—while exploring AI-assisted workflows with Cursor and LM Studio.",
    "Away from the screen I enjoy car mechanics and electrical troubleshooting, ancient history, and how mobile networks work. I’m looking for my next Flutter role, so if you’re hiring, let’s talk.",
  ],

  heroStats: [
    {
      to: 5,
      prefix: "",
      suffix: "M+",
      label: "users reached by my M-Pesa features",
    },
    {
      to: 2,
      prefix: "$",
      suffix: "M+",
      label: "processed through the TEFER fintech app",
    },
    {
      to: 200,
      prefix: "",
      suffix: "+",
      label: "businesses on the Chapa payment APIs",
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
    "Azure (AZ-104)",
    "GCP",
    "Terraform",
    "CloudFormation",
    "PCI-DSS",
    "GDPR",
    "Figma",
    "Widgetbook",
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
      id: "odoo-localization",
      when: "Now",
      role: "Odoo Developer",
      company: "Ethiopian Localization",
      location: "Addis Ababa",
      summary:
        "Adapting the Odoo 18 ERP platform to Ethiopian commercial regulations and tax codes, and studying integration with the Ministry of Revenue’s e-tax system. Covers database migrations, partner onboarding, and 17,888 XP (Living Legend rank) across Inventory, PLM, Barcode, Documents, Sign, Appointments, Knowledge, and Rental modules.",
      bullets: [
        "Adapting Odoo 18 ERP workflows to Ethiopian tax codes, invoicing, and commercial regulations.",
        "Evaluating e-tax API integration paths with the Ministry of Revenue alongside database migration strategies.",
        "Managing partner onboarding, Python/XML customization, and 100% completion across core Odoo 18 modules (17,888 XP · Living Legend rank).",
      ],
      tags: ["Odoo 18", "Python", "Database migration", "ERP localization", "API integration"],
    },
    {
      id: "tefer-exp",
      when: "2022 — Present",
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
      id: "etswitch-exp",
      when: "2024",
      role: "Cloud Engineer",
      company: "Et-Switch & PaywayET",
      location: "National Payment Infrastructure",
      summary:
        "Designed and ran scalable AWS and Azure cloud infrastructure for Ethiopia’s national payment platform at 98% uptime. Led cloud migrations, automated CI/CD, implemented enterprise security frameworks, optimized resource allocation, and mentored junior engineers.",
      bullets: [
        "Designed and deployed scalable AWS and Azure infrastructure for Ethiopia’s national payment platform, maintaining 98% uptime.",
        "Led cloud migration initiatives, automated CI/CD pipelines, and implemented enterprise security frameworks.",
        "Collaborated with engineering teams to optimize cloud resource allocation and mentored junior engineers.",
      ],
      tags: ["AWS", "Azure", "Terraform", "CloudFormation", "CI/CD", "Security"],
    },
    {
      id: "mpesa-exp",
      when: "2023 — 2024",
      role: "Senior Application Developer",
      company: "Safaricom Ethiopia (M-Pesa)",
      location: "Remote · Fintech",
      summary:
        "Built real-time mobile money transaction features on Flutter and Firebase Firestore serving over 5 million users. Integrated biometric authentication (-25% fraud) and modernized legacy USSD workflows into Flutter screens (-40% cost).",
      bullets: [
        "Developed real-time mobile money transaction features using Flutter and Firebase Firestore, serving over 5 million users.",
        "Reduced fraud by 25% via biometric authentication integration and modernized legacy USSD workflows into Flutter, achieving a 40% cost reduction.",
      ],
      tags: ["Flutter", "Firebase Firestore", "Riverpod", "Biometric auth", "USSD migration"],
    },
    {
      id: "palmpay-exp",
      when: "2022 — 2023",
      role: "Application Developer, Contract",
      company: "PalmPay",
      location: "Contract · Fintech",
      summary:
        "Unified separate Android and iOS merchant apps into a single Flutter codebase (+35% faster feature deployment) and secured cross-border payments with tokenization under strict PCI-DSS compliance.",
      bullets: [
        "Unified separate Android and iOS merchant applications into a single Flutter codebase, accelerating feature deployment by 35%.",
        "Secured cross-border payments through tokenization while maintaining strict PCI-DSS compliance.",
      ],
      tags: ["Flutter", "Bloc", "Tokenization", "PCI-DSS", "Cross-border payments"],
    },
    {
      id: "chapa-exp",
      when: "2022",
      role: "Application Developer",
      company: "Chapa",
      location: "Addis Ababa · Fintech",
      summary:
        "Built Flutter payment gateway APIs for 200+ businesses, cutting settlement from 24 hours to under 5 minutes using WebSockets, with 98% uptime backed by biometric + SMS OTP multi-factor authentication.",
      bullets: [
        "Built Flutter-based payment gateway APIs for 200+ businesses, cutting settlement times from 24 hours to under 5 minutes using WebSockets.",
        "Achieved 98% system uptime by implementing multi-factor authentication with biometrics and SMS one-time passwords (OTP).",
      ],
      tags: ["Flutter", "WebSockets", "SMS OTP", "Biometrics", "Payment APIs"],
    },
    {
      id: "design-exp",
      when: "2022 — 2024",
      role: "Web & Graphic Designer",
      company: "CleverCoolingSolutions & ICE Addis (Partner)",
      location: "United Kingdom / Ethiopia",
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
      id: "tefer",
      when: "TEFER · 2022 — Present",
      title: "AI credit-scoring fintech app",
      summary:
        "A Flutter app that scores credit risk with machine learning, has processed over $2M in transactions, and cut fraud risk by 25%. Legacy banking flows moved to a single Flutter codebase, trimming development overhead by 40% and improving UI/UX performance by 35%.",
      architectureNote:
        "Feature-first Clean Architecture using Bloc state machines. Auth0 manages token rotation while GitHub Actions automates App Store & Google Play compliance.",
      flow: ["Flutter Adaptive UI", "CreditCheckBloc", "ML Risk Engine", "Auth0 Guard", "Store CI/CD"],
      tags: ["Flutter", "Dart", "Bloc", "ML Credit Scoring", "Auth0"],
      codeLabel: "lib/features/credit/bloc/credit_check_bloc.dart",
      snippet: `class CreditCheckBloc extends Bloc<CreditEvent, CreditState> {
  CreditCheckBloc(this._scorer, this._ledgerRepo) : super(CreditInitial()) {
    on<EvaluateEligibility>((event, emit) async {
      emit(CreditEvaluating());
      final score = await _scorer.evaluateRisk(event.applicantId);
      if (score.isWithinRiskThreshold) {
        final tx = await _ledgerRepo.authorize(event.amount, score.token);
        emit(CreditApproved(score: score, reference: tx.id));
        return;
      }
      emit(CreditReviewRequired(reason: score.flagReason));
    });
  }
}`,
    },
    {
      id: "mpesa",
      when: "Safaricom Ethiopia · 2023 — 2024",
      title: "Real-time M-Pesa mobile money & USSD migration",
      summary:
        "Real-time mobile money transaction flows on Flutter and Firebase Firestore serving 5M+ users, paired with hardware biometric sign-in (-25% fraud) and USSD workflow modernization (-40% cost).",
      architectureNote:
        "Reactive Firestore listeners bridged through Riverpod stream providers keep wallet activity synchronized on variable networks behind biometric confirmation.",
      flow: ["Flutter Wallet UI", "Biometric Gate", "Riverpod Stream", "Firestore Sync", "USSD Replaced"],
      tags: ["Flutter", "Firebase Firestore", "Riverpod", "Biometric Auth"],
      codeLabel: "lib/features/wallet/providers/tx_stream_provider.dart",
      snippet: `final walletTxStreamProvider =
    StreamProvider.autoDispose.family<List<WalletTx>, String>((ref, uid) {
  return ref
      .watch(firestoreProvider)
      .collection('wallets/$uid/transactions')
      .orderBy('timestamp', descending: true)
      .limit(20)
      .snapshots()
      .map((snap) => snap.docs.map(WalletTx.fromFirestore).toList());
});`,
    },
    {
      id: "chapa",
      when: "Chapa · 2022",
      title: "Instant WebSocket settlement gateway",
      summary:
        "Moved merchant settlement from 24 hours to under 5 minutes across 200+ businesses by streaming payment confirmation over WebSockets with biometric and SMS OTP multi-factor sign-in.",
      architectureNote:
        "Persistent WebSocket streams replace slow polling loops for instant settlement telemetry, gated by dual-factor biometric + SMS OTP verification.",
      flow: ["Merchant Checkout", "Biometric + SMS OTP", "Gateway API", "WebSocket Stream", "<5m Settlement"],
      tags: ["Flutter", "WebSockets", "Payments", "SMS OTP"],
      codeLabel: "lib/features/settlement/ws_settlement_client.dart",
      snippet: `void subscribeSettlement(String merchantId) {
  _channel = WebSocketChannel.connect(
    Uri.parse('wss://gateway.example/ws/$merchantId'),
  );
  _channel.stream.listen((raw) {
    final event = SettlementEvent.fromJson(jsonDecode(raw));
    if (event.requiresMfa) _mfaCoordinator.verifyBiometricAndOtp();
    _eventsController.add(event);
  });
}`,
    },
    {
      id: "palmpay",
      when: "PalmPay · 2022 — 2023",
      title: "One Flutter codebase for Android & iOS merchant apps",
      summary:
        "Consolidated two native merchant apps into a single Flutter project, accelerating feature releases by 35% while securing cross-border payments through PCI-DSS tokenization.",
      architectureNote:
        "Shared domain rules eliminated iOS/Android release drift while card inputs are exchanged immediately for vault tokens so raw card data never persists locally.",
      flow: ["1 Flutter Codebase", "iOS + Android Parity", "Ephemeral Input", "Vault Tokenizer", "PCI-DSS Gateway"],
      tags: ["Flutter", "Bloc", "Tokenization", "PCI-DSS"],
      codeLabel: "lib/features/checkout/tokenized_gateway.dart",
      snippet: `Future<PaymentReceipt> chargeCrossBorder(CardInput input, Money amount) async {
  // Exchange sensitive card details immediately for a vault token
  final token = await _vault.tokenize(input.ephemeralPayload());
  return _gateway.authorizeToken(
    paymentToken: token.id,
    amount: amount,
    standard: ComplianceStandard.pciDss,
  );
}`,
    },
    {
      id: "odoo",
      when: "Odoo 18 · Now",
      title: "Odoo ERP localization for Ethiopian businesses",
      summary:
        "Adapting Odoo 18 to Ethiopian tax codes and commercial regulations, handling database migrations, and studying API integration with the Ministry of Revenue’s e-tax system.",
      architectureNote:
        "Custom Python/XML localization modules map Ethiopian tax rules and partner onboarding onto Odoo 18 models with clean REST/JSON-RPC boundaries.",
      flow: ["Odoo 18 Core", "Ethiopian Tax Rules", "DB Migration", "Python/XML Module", "e-Tax API Study"],
      tags: ["Odoo 18", "Python", "ERP localization", "API integration"],
      codeLabel: "addons/l10n_et_etax/models/account_move.py",
      snippet: `class AccountMove(models.Model):
    _inherit = "account.move"

    def action_prepare_etax_payload(self):
        self.ensure_one()
        return {
            "invoice_ref": self.name,
            "tin": self.company_id.vat,
            "currency": self.currency_id.name,
            "amount_total": self.amount_total,
        }`,
    },
  ],

  // Full Archive Table
  archive: [
    { when: "Now", project: "Odoo for Ethiopian businesses", org: "Odoo localization", stack: "Odoo 18, Python, DB migration" },
    { when: "2024", project: "Cloud for the national payment platform", org: "Et-Switch & PaywayET", stack: "AWS, Azure, Terraform" },
    { when: "2023 — 2024", project: "Real-time M-Pesa transactions", org: "Safaricom Ethiopia", stack: "Flutter, Firestore, Riverpod" },
    { when: "2022 — Now", project: "AI credit-scoring fintech app", org: "TEFER", stack: "Flutter, Dart, Bloc, Auth0" },
    { when: "2022 — 2023", project: "One-codebase merchant app", org: "PalmPay", stack: "Flutter, Tokenization, PCI-DSS" },
    { when: "2022", project: "Instant settlement gateway", org: "Chapa", stack: "Flutter, WebSockets, OTP" },
    { when: "2022 — 2024", project: "Websites and Figma prototypes", org: "CleverCoolingSolutions & ICE Addis", stack: "Figma, HTML/CSS/JS, WordPress" },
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
      items: "Microsoft Azure (AZ-104), AWS, Google Cloud (GCP), Terraform, CloudFormation, GitHub Actions, CI/CD Pipelines",
    },
    {
      group: "Security & Compliance",
      items: "PCI-DSS, GDPR, Auth0, Multi-Factor Authentication (Biometrics, SMS OTP), Tokenization",
    },
    {
      group: "ERP, Design & Tooling",
      items: "Odoo 18 (Certified n°0000984910), ERP localization, Database migration, Figma, Widgetbook, Git, GitHub, Cursor, LM Studio",
    },
  ],

  odooCertificate: {
    title: "Odoo 18 Functional Certification",
    subtitle: "Certificate of Achievement",
    recipient: "Mihretab Yihenew Melak",
    issuer: "Odoo S.A.",
    certNumber: "n°0000984910",
    date: "12/26/2025",
    xp: "17,888 XP",
    rank: "Living Legend",
    completedModules:
      "Inventory · PLM · Barcode · Documents · Sign · Appointments · Knowledge · Rental (100%)",
    profileUrl: "https://www.odoo.com/profile/user/9392843",
  },

  certifications: [
    {
      when: "12/26/2025",
      title: "Odoo 18 Functional Certification",
      issuer: "Odoo S.A. · n°0000984910 · 17,888 XP (Living Legend)",
      url: "https://www.odoo.com/profile/user/9392843",
    },
    { when: "2023", title: "Google Associate Android Developer", issuer: "Google" },
    { when: "Microsoft", title: "Azure Administrator Associate (AZ-104)", issuer: "Microsoft" },
    { when: "ALX Africa", title: "Pro-Dev Certification", issuer: "ALX Africa" },
    { when: "Ongoing", title: "Flutter & Dart Advanced Development", issuer: "Udacity" },
  ],

  education: {
    degree: "B.Sc. in Computer Science",
    school: "Unity University",
    period: "2022 — Present",
  },
};
