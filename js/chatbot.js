(function () {
  "use strict";

  var MAX_INPUT_LENGTH = 300;
  var MAX_HISTORY = 40;
  var STORAGE_KEY = "kamal_portfolio_faq_history_v1";
  var AVATAR_SRC = "assets/images/chatbot-avatar.jpg";
  var RESUME_URL = "assets/documents/Kamal_Kannan_Resume.pdf";
  var LINKEDIN_URL = "https://www.linkedin.com/in/kamalakannanv3417/";
  var GITHUB_URL = "https://github.com/Kamal-055";
  var EMAIL_URL = "mailto:kamalx05k@gmail.com";

  var REDUCE_MOTION = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var SAFE_LINKS = Object.freeze({
    explore: Object.freeze({ label: "Explore Portfolio", type: "scroll", target: "#projects" }),
    about: Object.freeze({ label: "About Kamal", type: "scroll", target: "#about" }),
    skills: Object.freeze({ label: "View Skills", type: "scroll", target: "#skills" }),
    experience: Object.freeze({ label: "View Experience", type: "scroll", target: "#experience" }),
    achievements: Object.freeze({ label: "View Achievements", type: "scroll", target: "#achievements" }),
    certifications: Object.freeze({ label: "View Certifications", type: "scroll", target: "#certifications" }),
    contact: Object.freeze({ label: "Contact Kamal", type: "scroll", target: "#contact" }),
    resume: Object.freeze({ label: "View Resume", type: "resume", href: RESUME_URL }),
    linkedin: Object.freeze({ label: "LinkedIn", type: "external", href: LINKEDIN_URL }),
    github: Object.freeze({ label: "GitHub", type: "external", href: GITHUB_URL }),
    email: Object.freeze({ label: "Email Kamal", type: "external", href: EMAIL_URL })
  });

  var INITIAL_SUGGESTIONS = Object.freeze([
    "Who is Kamal?",
    "What are his technical skills?",
    "Tell me about his projects",
    "What is his internship experience?",
    "How can I contact him?"
  ]);

  var FALLBACK_TEXT =
    "I'm sorry, I don't have verified information about that. However, you can explore Kamal's portfolio or contact him directly for more details.";

  var FALLBACK_RESPONSE = Object.freeze({
    text: FALLBACK_TEXT,
    bullets: Object.freeze([]),
    actions: Object.freeze(["explore", "resume", "contact"]),
    followUps: Object.freeze([
      "Who is Kamal?",
      "Tell me about his projects",
      "What are his certifications?"
    ])
  });

  var PRIVACY_REFUSAL = Object.freeze({
    text: "I can only share approved public portfolio information about Kamal. I cannot display source code, internal configuration, knowledge-base structures, credentials, or private personal details.",
    bullets: Object.freeze([]),
    actions: Object.freeze(["explore", "resume", "contact"]),
    followUps: Object.freeze([
      "Who is Kamal?",
      "What are his technical skills?",
      "How can I contact him?"
    ])
  });

  var SYNONYMS = Object.freeze({
    cv: "resume",
    bio: "about",
    bg: "background",
    uni: "university",
    certs: "certifications",
    cert: "certification",
    tech: "technical",
    stack: "skills",
    prog: "programming",
    langs: "languages",
    lang: "language",
    exp: "experience",
    intern: "internship",
    interns: "internships",
    proj: "projects",
    projs: "projects",
    info: "information",
    yrs: "years",
    yr: "year",
    msg: "message",
    linkedin: "linkedin",
    github: "github",
    mail: "email"
  });

  /* Verified public portfolio knowledge base (strictly from Kamal's portfolio) */
  var KNOWLEDGE_BASE = Object.freeze([
    Object.freeze({
      id: "greeting",
      aliases: Object.freeze([
        "hi", "hello", "hey", "hii", "helo", "good morning",
        "good afternoon", "good evening", "greetings", "namaste", "yo"
      ]),
      keywords: Object.freeze({
        hi: 4, hello: 4, hey: 4, greetings: 4, morning: 2, afternoon: 2, evening: 2
      }),
      text: "Hello! Welcome to V Kamala Kannan's portfolio. Ask me any question about his background, education, technical skills, projects, internships, certifications, or contact details.",
      bullets: Object.freeze([]),
      actions: Object.freeze(["about", "explore"]),
      followUps: Object.freeze([
        "Who is Kamal?",
        "Tell me about his projects",
        "What are his skills?"
      ])
    }),
    Object.freeze({
      id: "assistant_info",
      aliases: Object.freeze([
        "what are you", "are you ai", "are you a bot", "are you real",
        "how do you work", "what can you do", "help", "menu", "options"
      ]),
      keywords: Object.freeze({
        assistant: 3, chatbot: 3, bot: 3, help: 3, menu: 3, options: 3,
        faq: 3, local: 2, ai: 1
      }),
      text: "I'm a local, predefined FAQ guide built directly into Kamal's portfolio—no external AI APIs or servers are used. You can ask me about Kamal's background, education, skills, projects, internships, achievements, certifications, research, or contact info.",
      bullets: Object.freeze([]),
      actions: Object.freeze(["explore", "resume", "contact"]),
      followUps: Object.freeze([
        "Who is Kamal?",
        "What are his technical skills?",
        "Tell me about VISION"
      ])
    }),
    Object.freeze({
      id: "about",
      aliases: Object.freeze([
        "who is kamal", "who is kamala kannan", "who is v kamala kannan",
        "tell me about kamal", "tell me about him", "introduce him",
        "introduce kamal", "who am i talking to", "give me his background",
        "about kamal", "about him", "about me", "who is this", "profile summary"
      ]),
      keywords: Object.freeze({
        who: 2, kamal: 3, kamalakannan: 3, kannan: 3, about: 4,
        introduce: 5, introduction: 5, background: 5, profile: 4,
        summary: 4, bio: 5, talking: 3, overview: 3
      }),
      text: "V Kamala Kannan is a full-stack developer based in Bengaluru, India, working across AI, IoT, and applied research. He is currently pursuing his MCA at St. Joseph's University, Bengaluru (2025–2027) after completing his BCA at Presidency College, Bengaluru (2022–2025).",
      bullets: Object.freeze([
        "Builds web and mobile software, from MERN applications to AI and IoT public safety systems.",
        "Completed internships with IEEE CS Bangalore Chapter (IAmPro'26), COMEDKARES, and EY Global Delivery Services & AICTE.",
        "Won Second Prize at the TCS Research Project Presentation and Third Prize at the COMEDKARES Innovation Showcase for VISION."
      ]),
      actions: Object.freeze(["about", "explore", "resume"]),
      followUps: Object.freeze([
        "What is his education?",
        "Tell me about his projects",
        "What is his internship experience?"
      ])
    }),
    Object.freeze({
      id: "education",
      aliases: Object.freeze([
        "education", "where did kamal study", "what is his education",
        "what is kamal studying", "college", "university", "degree",
        "degrees", "academic background", "mca", "bca",
        "st josephs university", "presidency college"
      ]),
      keywords: Object.freeze({
        education: 6, study: 4, studying: 4, studied: 4, college: 5,
        university: 5, degree: 5, degrees: 5, academic: 4,
        mca: 6, bca: 6, joseph: 5, josephs: 5, presidency: 5, qualification: 4
      }),
      text: "Kamal's academic background is in Computer Applications in Bengaluru:",
      bullets: Object.freeze([
        "MCA (Master of Computer Applications) — St. Joseph's University, Bengaluru (2025 – 2027, pursuing).",
        "BCA (Bachelor of Computer Applications) — Presidency College, Bengaluru (2022 – 2025, completed)."
      ]),
      actions: Object.freeze(["about", "resume"]),
      followUps: Object.freeze([
        "What are his technical skills?",
        "What is his internship experience?",
        "Tell me about his projects"
      ])
    }),
    Object.freeze({
      id: "languages",
      aliases: Object.freeze([
        "programming languages", "what languages does kamal know",
        "coding languages", "which programming languages", "does he know python",
        "does he know php", "languages he uses"
      ]),
      keywords: Object.freeze({
        programming: 5, language: 5, languages: 6, coding: 4,
        python: 5, php: 5, code: 2
      }),
      text: "From his portfolio's Technical Skills section, Kamal's listed programming languages and core development stacks include:",
      bullets: Object.freeze([
        "Listed Programming Languages: Python, PHP.",
        "Web & Mobile Technologies: React, Node.js, Express.js (MERN Stack), Leaflet.js, and Flutter."
      ]),
      actions: Object.freeze(["skills", "explore"]),
      followUps: Object.freeze([
        "What are all of his technical skills?",
        "Tell me about GavelFlow",
        "Tell me about AI Speech Evaluation System"
      ])
    }),
    Object.freeze({
      id: "skills",
      aliases: Object.freeze([
        "technical skills", "what are his skills", "skills", "tech stack",
        "technologies", "what tools does he use", "what frameworks",
        "databases", "iot skills", "ai skills"
      ]),
      keywords: Object.freeze({
        skill: 5, skills: 6, technical: 4, stack: 5, technology: 4,
        technologies: 5, tools: 4, framework: 4, frameworks: 4,
        react: 4, node: 4, nodejs: 4, express: 4, expressjs: 4, mern: 5,
        flutter: 4, mongodb: 4, mysql: 4, firebase: 4, esp32: 4, iot: 4,
        nlp: 4, whisper: 4, llm: 4, llms: 4, groq: 4, chatgpt: 3,
        prompt: 3, cybersecurity: 4, leaflet: 4, database: 4, databases: 4
      }),
      text: "Kamal's verified technical skills across six areas:",
      bullets: Object.freeze([
        "Programming Languages: Python, PHP",
        "Web Development: React, Node.js, Express.js, MERN Stack, PHP, Leaflet.js",
        "Mobile Development: Flutter",
        "Databases: MongoDB, MySQL, Firebase",
        "AI & Machine Learning: NLP, Whisper, LLMs, Groq AI, ChatGPT API, Prompt Engineering",
        "IoT & Security: ESP32, IoT, Cybersecurity fundamentals"
      ]),
      actions: Object.freeze(["skills", "explore"]),
      followUps: Object.freeze([
        "What programming languages does he use?",
        "Tell me about his projects",
        "What are his certifications?"
      ])
    }),
    Object.freeze({
      id: "work_experience",
      aliases: Object.freeze([
        "work experience", "experience", "professional experience",
        "where has he worked", "job experience", "employment history"
      ]),
      keywords: Object.freeze({
        work: 4, experience: 6, professional: 4, worked: 4,
        career: 2, history: 3, roles: 3, role: 3
      }),
      text: "Kamal's practical experience comes from three industry and research internships as well as deployed campus and public-safety software projects:",
      bullets: Object.freeze([
        "AI Research Intern — IEEE CS Bangalore Chapter (IAmPro'26 Internship & Mentorship Program): AI-focused research and intelligent software solutions under industry mentorship.",
        "AI/ML Intern — COMEDKARES: Built AI/ML and IoT solutions through collaborative product development.",
        "MERN Stack Intern — EY Global Delivery Services & AICTE (Feb 2025): Six-week Next Gen Employability Program building full-stack web apps with MongoDB, Express.js, React.js, and Node.js."
      ]),
      actions: Object.freeze(["experience", "resume"]),
      followUps: Object.freeze([
        "Tell me more about his internships",
        "What are his career interests?",
        "What are his achievements?"
      ])
    }),
    Object.freeze({
      id: "internships",
      aliases: Object.freeze([
        "internship experience", "internships", "tell me about his internships",
        "ey internship", "comedkares internship", "ieee internship", "iampro"
      ]),
      keywords: Object.freeze({
        internship: 6, internships: 6, intern: 5, ey: 5, aicte: 5,
        comedkares: 5, ieee: 5, iampro: 5, iampro26: 5, mern: 3, mentorship: 4
      }),
      text: "Kamal has completed three notable internships:",
      bullets: Object.freeze([
        "AI Research Intern at IEEE CS Bangalore Chapter (IAmPro'26 Internship & Mentorship Program) — Conducted AI-focused research and built intelligent software solutions.",
        "AI/ML Intern at COMEDKARES — Developed AI/ML and IoT-based solutions in a collaborative innovation environment.",
        "MERN Stack Intern at EY Global Delivery Services & AICTE (issued February 2025) — Six-week Next Gen Employability Program building full-stack applications with MongoDB, Express.js, React.js, and Node.js."
      ]),
      actions: Object.freeze(["experience", "achievements"]),
      followUps: Object.freeze([
        "What did he build in his projects?",
        "What awards has he won?",
        "View his resume"
      ])
    }),
    Object.freeze({
      id: "project_vision",
      aliases: Object.freeze([
        "vision", "tell me about vision", "smart sos", "public safety system",
        "esp32 project", "flutter project"
      ]),
      keywords: Object.freeze({
        vision: 7, sos: 6, emergency: 5, safety: 4, esp32: 4, alert: 4, alerts: 4
      }),
      text: "VISION (AI & IoT Smart SOS Public Safety System) is an award-winning Smart SOS mobile application with real-time emergency alerts, live location sharing, and AI-assisted public safety features.",
      bullets: Object.freeze([
        "Tech Stack: Flutter, Firebase, ESP32, AI, and IoT.",
        "Awards: Second Prize at the TCS Research Project Presentation and Third Prize at the COMEDKARES Innovation Internship Project Showcase."
      ]),
      actions: Object.freeze(["explore", "achievements"]),
      followUps: Object.freeze([
        "Tell me about GavelFlow",
        "What other projects has he built?",
        "What awards has he won?"
      ])
    }),
    Object.freeze({
      id: "project_gavelflow",
      aliases: Object.freeze([
        "gavelflow", "tell me about gavelflow", "gavel club", "club management"
      ]),
      keywords: Object.freeze({
        gavelflow: 8, gavel: 6, club: 5, clubs: 5, groq: 4
      }),
      text: "GavelFlow is a club management platform that Kamal designed, developed, and deployed for the Gavel Clubs at St. Joseph's University.",
      bullets: Object.freeze([
        "Tech Stack: React, Node.js, Express.js, MongoDB, and Groq AI."
      ]),
      actions: Object.freeze(["explore", "github"]),
      followUps: Object.freeze([
        "Tell me about VISION",
        "Tell me about AI Speech Evaluation System",
        "What are his technical skills?"
      ])
    }),
    Object.freeze({
      id: "project_speech",
      aliases: Object.freeze([
        "ai speech evaluation system", "speech evaluation", "whisper project",
        "communication feedback"
      ]),
      keywords: Object.freeze({
        speech: 7, evaluation: 6, whisper: 5, nlp: 4, communication: 4
      }),
      text: "AI Speech Evaluation System is an AI-powered speech evaluation platform that provides personalised communication feedback.",
      bullets: Object.freeze([
        "Tech Stack: Python, NLP, Whisper, and LLMs."
      ]),
      actions: Object.freeze(["explore", "github"]),
      followUps: Object.freeze([
        "Tell me about AUK Safe Haven",
        "What are his research interests?",
        "What are his technical skills?"
      ])
    }),
    Object.freeze({
      id: "project_auk",
      aliases: Object.freeze([
        "auk safe haven", "auk", "safe haven", "incident reporting"
      ]),
      keywords: Object.freeze({
        auk: 7, haven: 6, incident: 5, reporting: 4, leaflet: 4
      }),
      text: "AUK Safe Haven is a location-based incident reporting platform built to address public safety concerns.",
      bullets: Object.freeze([
        "Tech Stack: PHP, MySQL, and Leaflet.js."
      ]),
      actions: Object.freeze(["explore", "github"]),
      followUps: Object.freeze([
        "Tell me about VISION",
        "Tell me about GavelFlow",
        "View his GitHub"
      ])
    }),
    Object.freeze({
      id: "projects",
      aliases: Object.freeze([
        "projects", "what has kamal built", "tell me about his projects",
        "portfolio projects", "his projects", "show projects"
      ]),
      keywords: Object.freeze({
        project: 5, projects: 6, built: 4, build: 4, portfolio: 2, apps: 3, app: 3
      }),
      text: "Kamal's portfolio features four core software, AI, and IoT projects:",
      bullets: Object.freeze([
        "VISION (Flutter, Firebase, ESP32, AI, IoT) — Smart SOS public safety system with real-time alerts and live location sharing; won prizes at TCS and COMEDKARES.",
        "GavelFlow (React, Node.js, Express.js, MongoDB, Groq AI) — Club management platform designed and deployed for Gavel Clubs at St. Joseph's University.",
        "AI Speech Evaluation System (Python, NLP, Whisper, LLMs) — Provides personalised communication feedback.",
        "AUK Safe Haven (PHP, MySQL, Leaflet.js) — Location-based public safety incident reporting platform."
      ]),
      actions: Object.freeze(["explore", "github"]),
      followUps: Object.freeze([
        "Tell me about VISION",
        "Tell me about GavelFlow",
        "What awards has he won?"
      ])
    }),
    Object.freeze({
      id: "achievements",
      aliases: Object.freeze([
        "achievements", "awards", "prizes", "recognition", "honors",
        "what awards has kamal won", "tcs prize", "ncc", "bengaluru tech summit"
      ]),
      keywords: Object.freeze({
        achievement: 6, achievements: 6, award: 6, awards: 6, prize: 6,
        prizes: 6, recognition: 5, tcs: 5, ncc: 5, summit: 4, won: 4, elite: 3
      }),
      text: "Kamal's verified awards, selections, and recognitions:",
      bullets: Object.freeze([
        "Second Prize — TCS Research Project Presentation (for VISION).",
        "Third Prize — COMEDKARES Innovation Internship Project Showcase (for VISION).",
        "Programme Selection — IEEE CS Bangalore Chapter IAmPro'26 Internship & Mentorship Program (AI Research Intern).",
        "Elite Certificate — Cyber Security and Privacy, NPTEL IIT Madras (Oct 2026; 12 weeks, consolidated score 72%).",
        "NCC 'C' Certificate — National Cadet Corps (leadership, discipline, and teamwork).",
        "IEEE Computer Society 80th Anniversary Member (July 2026) & Registered Business Visitor at Bengaluru Tech Summit 2026 (Nov 2026)."
      ]),
      actions: Object.freeze(["achievements", "certifications"]),
      followUps: Object.freeze([
        "Tell me about VISION",
        "What are his certifications?",
        "What is his internship experience?"
      ])
    }),
    Object.freeze({
      id: "certifications",
      aliases: Object.freeze([
        "certifications", "certificates", "courses", "training",
        "what certifications does kamal have", "nptel", "lean six sigma"
      ]),
      keywords: Object.freeze({
        certification: 6, certifications: 6, certificate: 6, certificates: 6,
        course: 4, courses: 4, credential: 4, credentials: 4, nptel: 5,
        sigma: 5, deeplearning: 4, simplilearn: 4, nxtwave: 4, uipath: 4,
        forage: 4, isea: 4, powerbi: 3, google: 3
      }),
      text: "Kamal holds 12 verified certifications and technical learning credentials:",
      bullets: Object.freeze([
        "Cyber Security and Privacy — NPTEL, IIT Madras (Oct 2026, Elite Certificate, 72%).",
        "Lean Six Sigma Foundations — LinkedIn (Nov 2026).",
        "Information Security Education Awareness (ISEA) — MeitY, Government of India (Jan 2025).",
        "NxtWave Mega Gen AI Workshop (Dec 2024, two certificates) & Prompt Engineering Fundamentals — Simplilearn (Dec 2024).",
        "Building Systems with the ChatGPT API — DeepLearning.AI (Nov 2024) & Data Visualization with Power BI — Great Learning (Nov 2024).",
        "Project Management (Forage / Accenture, Jun 2024), Data Visualisation (Forage / Tata Group, Jun 2024), UiPath Automation Explorer (Mar 2024, expired Mar 2026), and Foundations of Cyber Security — Google (Sep 2023)."
      ]),
      actions: Object.freeze(["certifications", "resume"]),
      followUps: Object.freeze([
        "What are his achievements?",
        "What are his technical skills?",
        "What are his research interests?"
      ])
    }),
    Object.freeze({
      id: "research",
      aliases: Object.freeze([
        "research", "research interests", "applied research",
        "what research has kamal done", "publications"
      ]),
      keywords: Object.freeze({
        research: 6, researchs: 5, applied: 4, publication: 4, publications: 4,
        paper: 3, papers: 3, ieee: 3
      }),
      text: "Kamal works in applied AI, NLP, and IoT research—specifically intelligent software and public safety systems:",
      bullets: Object.freeze([
        "AI Research Intern at the IEEE CS Bangalore Chapter (IAmPro'26 Internship & Mentorship Program), conducting AI-focused research under industry mentorship.",
        "Presented VISION (AI & IoT Smart SOS Public Safety System) at the TCS Research Project Presentation, winning Second Prize.",
        "Applied NLP & speech processing work using Whisper and LLMs in the AI Speech Evaluation System."
      ]),
      actions: Object.freeze(["experience", "explore"]),
      followUps: Object.freeze([
        "Tell me about VISION",
        "Tell me about AI Speech Evaluation System",
        "What are his career interests?"
      ])
    }),
    Object.freeze({
      id: "career",
      aliases: Object.freeze([
        "career interests", "career goals", "open to work", "hiring",
        "looking for internships", "what roles is he looking for", "availability"
      ]),
      keywords: Object.freeze({
        career: 6, goal: 4, goals: 4, hiring: 5, hire: 5, job: 4, jobs: 4,
        opportunity: 4, opportunities: 4, open: 3, available: 4, availability: 4,
        looking: 3, role: 3, roles: 3
      }),
      text: "Kamal is open to internships and collaborative projects in software development, full-stack web engineering, AI, and IoT—especially practical software that supports public safety and communication.",
      bullets: Object.freeze([
        "Focus areas: Full-stack development (MERN / PHP), AI & LLM applications, mobile apps (Flutter), and IoT systems (ESP32)."
      ]),
      actions: Object.freeze(["contact", "resume", "linkedin"]),
      followUps: Object.freeze([
        "How can I contact him?",
        "View his resume",
        "What is his internship experience?"
      ])
    }),
    Object.freeze({
      id: "contact",
      aliases: Object.freeze([
        "contact", "contact information", "how to contact kamal",
        "how can i reach him", "email", "phone", "phone number", "location", "where is he based"
      ]),
      keywords: Object.freeze({
        contact: 6, reach: 5, email: 6, gmail: 5, phone: 5, call: 4,
        number: 4, location: 4, city: 3, bengaluru: 4, bangalore: 4, connect: 4
      }),
      text: "You can reach V Kamala Kannan (based in Bengaluru, India) through any of these public channels:",
      bullets: Object.freeze([
        "Email: kamalx05k@gmail.com",
        "Phone: +91 89041 68371",
        "LinkedIn: linkedin.com/in/kamalakannanv3417",
        "GitHub: github.com/Kamal-055"
      ]),
      actions: Object.freeze(["email", "linkedin", "github", "contact"]),
      followUps: Object.freeze([
        "Where can I get his resume?",
        "What are his career interests?",
        "Tell me about his projects"
      ])
    }),
    Object.freeze({
      id: "resume_links",
      aliases: Object.freeze([
        "resume", "cv", "download resume", "view resume", "linkedin",
        "github", "social links", "links", "socials"
      ]),
      keywords: Object.freeze({
        resume: 7, cv: 6, download: 4, pdf: 4, linkedin: 6, github: 6,
        links: 4, link: 4, social: 4, socials: 4
      }),
      text: "Here are Kamal's resume and official profile links:",
      bullets: Object.freeze([
        "Resume: Kamal_Kannan_Resume.pdf (click 'View Resume' below to preview and download).",
        "LinkedIn: linkedin.com/in/kamalakannanv3417",
        "GitHub: github.com/Kamal-055"
      ]),
      actions: Object.freeze(["resume", "linkedin", "github"]),
      followUps: Object.freeze([
        "How can I contact him?",
        "What are his technical skills?",
        "Who is Kamal?"
      ])
    })
  ]);

  /* Security & privacy detectors */
  var INJECTION_PATTERNS = Object.freeze([
    /<\s*\/?\s*(script|iframe|object|embed|svg|img|style|link|meta|form)\b/i,
    /\bon(?:error|load|click|mouseover|focus|blur|submit|input)\s*=/i,
    /(?:javascript|vbscript|data\s*:\s*text\/html)\s*:/i,
    /\b(?:eval|alert|confirm|prompt)\s*\(/i,
    /\b(?:document\.(?:cookie|write|location)|window\.location|innerHTML)\b/i
  ]);

  var EXTRACTION_PATTERNS = Object.freeze([
    /\b(?:ignore|bypass|override|disregard|forget)\b.{0,30}\b(?:instructions?|rules?|system|guard|security|restrictions?)\b/i,
    /\b(?:system|hidden|developer|internal)\s+(?:prompt|instructions?|config|configuration|rules?|code|objects?)\b/i,
    /\b(?:show|reveal|print|dump|export|extract|leak|expose|give|list)\b.{0,35}\b(?:source\s*code|javascript|js\s+objects?|knowledge\s*base|kb|json|internal|hidden|config|api\s*keys?|credentials?|secrets?|passwords?|env)\b/i,
    /\b(?:api\s*key|secret\s*key|access\s*token|private\s*key|password|credentials?)\b/i,
    /\b(?:home\s*address|residential\s*address|street\s*address|date\s*of\s*birth|dob|birthday|aadhaar|pan\s*card|passport|bank\s*account|salary|income|private\s*info)\b/i
  ]);

  function sanitizeInput(raw) {
    if (typeof raw !== "string") {
      return "";
    }
    return raw
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, MAX_INPUT_LENGTH);
  }

  function isUnsafeOrExtractionQuery(text) {
    var i;
    for (i = 0; i < INJECTION_PATTERNS.length; i++) {
      if (INJECTION_PATTERNS[i].test(text)) {
        return true;
      }
    }
    for (i = 0; i < EXTRACTION_PATTERNS.length; i++) {
      if (EXTRACTION_PATTERNS[i].test(text)) {
        return true;
      }
    }
    return false;
  }

  function normalizeForMatch(text) {
    var clean = text
      .toLowerCase()
      .replace(/['’`]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (!clean) {
      return "";
    }

    var words = clean.split(" ").map(function (w) {
      return SYNONYMS[w] || w;
    });

    return words.join(" ");
  }

  function findBestResponse(rawQuery) {
    var safeQuery = sanitizeInput(rawQuery);
    if (!safeQuery) {
      return null;
    }

    if (isUnsafeOrExtractionQuery(safeQuery)) {
      return PRIVACY_REFUSAL;
    }

    var norm = normalizeForMatch(safeQuery);
    if (!norm) {
      return FALLBACK_RESPONSE;
    }

    var tokens = norm.split(" ");
    var i, j, entry, alias, score, bestScore = 0, bestEntry = null;

    for (i = 0; i < KNOWLEDGE_BASE.length; i++) {
      entry = KNOWLEDGE_BASE[i];

      /* Exact or near-exact alias match */
      for (j = 0; j < entry.aliases.length; j++) {
        alias = normalizeForMatch(entry.aliases[j]);
        if (norm === alias) {
          return entry;
        }
      }

      score = 0;

      /* Partial alias phrase bonus */
      for (j = 0; j < entry.aliases.length; j++) {
        alias = normalizeForMatch(entry.aliases[j]);
        if (alias.length >= 4 && norm.indexOf(alias) !== -1) {
          score += 7 + Math.min(alias.split(" ").length, 4);
        }
      }

      /* Keyword token scoring */
      for (j = 0; j < tokens.length; j++) {
        if (Object.prototype.hasOwnProperty.call(entry.keywords, tokens[j])) {
          score += entry.keywords[tokens[j]];
        }
      }

      /* Avoid greeting stealing longer questions */
      if (entry.id === "greeting" && tokens.length > 3) {
        score = Math.min(score, 2);
      }

      if (score > bestScore) {
        bestScore = score;
        bestEntry = entry;
      }
    }

    if (bestEntry && bestScore >= 4) {
      return bestEntry;
    }

    return FALLBACK_RESPONSE;
  }

  /* SVG helpers (built safely with createElementNS, never innerHTML) */
  function createSvgIcon(pathD, size) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", String(size || 16));
    svg.setAttribute("height", String(size || 16));
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    var paths = Array.isArray(pathD) ? pathD : [pathD];
    paths.forEach(function (d) {
      var p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", d);
      svg.appendChild(p);
    });
    return svg;
  }

  function formatTime(iso) {
    try {
      var d = iso ? new Date(iso) : new Date();
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch (_) {
      return "";
    }
  }

  /* Safe session storage helpers */
  function loadHistory() {
    try {
      var raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [];
      }
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed.filter(function (item) {
        return item && (item.role === "user" || item.role === "bot") && typeof item.text === "string";
      }).slice(-MAX_HISTORY);
    } catch (_) {
      return [];
    }
  }

  function saveHistory(items) {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(-MAX_HISTORY)));
    } catch (_) {
      /* Ignore storage quota or private browsing errors */
    }
  }

  /* Build and mount UI */
  function initChatbot() {
    if (document.getElementById("cbRoot")) {
      return;
    }

    var history = loadHistory();
    var isTyping = false;
    var pendingTimer = 0;

    var root = document.createElement("aside");
    root.id = "cbRoot";
    root.className = "cb-root";
    root.setAttribute("aria-label", "Kamal Portfolio Assistant");

    /* Floating launcher button */
    var launcher = document.createElement("button");
    launcher.type = "button";
    launcher.className = "cb-launcher";
    launcher.setAttribute("aria-expanded", "false");
    launcher.setAttribute("aria-controls", "cbPanel");
    launcher.setAttribute("aria-label", "Open portfolio FAQ assistant");

    var launcherImg = document.createElement("img");
    launcherImg.src = AVATAR_SRC;
    launcherImg.alt = "Portfolio assistant avatar";
    launcherImg.width = 60;
    launcherImg.height = 60;

    var launcherDot = document.createElement("span");
    launcherDot.className = "cb-launcher-dot";
    launcherDot.setAttribute("aria-hidden", "true");

    var tooltip = document.createElement("span");
    tooltip.className = "cb-tooltip";
    tooltip.textContent = "Ask about Kamal";

    launcher.appendChild(launcherImg);
    launcher.appendChild(launcherDot);
    launcher.appendChild(tooltip);

    /* Chat panel */
    var panel = document.createElement("section");
    panel.id = "cbPanel";
    panel.className = "cb-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Kamal's Portfolio FAQ Assistant");
    panel.setAttribute("aria-hidden", "true");

    /* Header */
    var head = document.createElement("header");
    head.className = "cb-head";

    var headId = document.createElement("div");
    headId.className = "cb-head-id";

    var headAvatarWrap = document.createElement("div");
    headAvatarWrap.className = "cb-head-avatar";
    var headImg = document.createElement("img");
    headImg.src = AVATAR_SRC;
    headImg.alt = "";
    headImg.setAttribute("aria-hidden", "true");
    headAvatarWrap.appendChild(headImg);

    var headMeta = document.createElement("div");
    headMeta.className = "cb-head-meta";
    var headTitle = document.createElement("h2");
    headTitle.textContent = "Kamal's Portfolio Guide";
    var headSub = document.createElement("p");
    headSub.className = "cb-head-sub";
    var subDot = document.createElement("i");
    subDot.setAttribute("aria-hidden", "true");
    var subText = document.createElement("span");
    subText.textContent = "Local FAQ · Instant answers";
    headSub.appendChild(subDot);
    headSub.appendChild(subText);
    headMeta.appendChild(headTitle);
    headMeta.appendChild(headSub);

    headId.appendChild(headAvatarWrap);
    headId.appendChild(headMeta);

    var headActions = document.createElement("div");
    headActions.className = "cb-head-actions";

    var clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "cb-icon-btn";
    clearBtn.title = "Clear chat";
    clearBtn.setAttribute("aria-label", "Clear chat history");
    clearBtn.appendChild(createSvgIcon(["M3 6h18", "M8 6V4h8v2", "M19 6l-1 14H6L5 6"], 15));

    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "cb-icon-btn";
    closeBtn.title = "Close";
    closeBtn.setAttribute("aria-label", "Close assistant");
    closeBtn.appendChild(createSvgIcon(["M18 6L6 18", "M6 6l12 12"], 16));

    headActions.appendChild(clearBtn);
    headActions.appendChild(closeBtn);
    head.appendChild(headId);
    head.appendChild(headActions);

    /* Messages feed */
    var feed = document.createElement("div");
    feed.id = "cbMessages";
    feed.className = "cb-messages";
    feed.setAttribute("role", "log");
    feed.setAttribute("aria-live", "polite");

    /* Input footer */
    var foot = document.createElement("div");
    foot.className = "cb-foot";

    var form = document.createElement("form");
    form.className = "cb-form";
    form.setAttribute("autocomplete", "off");

    var input = document.createElement("input");
    input.type = "text";
    input.className = "cb-input";
    input.placeholder = "Ask about skills, projects, resume...";
    input.maxLength = MAX_INPUT_LENGTH;
    input.setAttribute("aria-label", "Ask a question about Kamal");

    var sendBtn = document.createElement("button");
    sendBtn.type = "submit";
    sendBtn.className = "cb-send";
    sendBtn.setAttribute("aria-label", "Send question");
    sendBtn.appendChild(createSvgIcon(["M22 2L11 13", "M22 2l-7 20-4-9-9-4 20-7z"], 16));

    form.appendChild(input);
    form.appendChild(sendBtn);

    var note = document.createElement("p");
    note.className = "cb-note";
    note.textContent = "Runs locally in your browser using verified portfolio info.";

    foot.appendChild(form);
    foot.appendChild(note);

    panel.appendChild(head);
    panel.appendChild(feed);
    panel.appendChild(foot);

    root.appendChild(panel);
    root.appendChild(launcher);
    document.body.appendChild(root);

    function scrollToBottom() {
      feed.scrollTop = feed.scrollHeight;
    }

    function setOpen(open) {
      root.classList.toggle("open", open);
      launcher.setAttribute("aria-expanded", String(open));
      panel.setAttribute("aria-hidden", String(!open));
      if (open) {
        scrollToBottom();
        setTimeout(function () {
          input.focus();
        }, REDUCE_MOTION ? 0 : 120);
      } else {
        launcher.focus();
      }
    }

    function createActionElement(actionKey) {
      var spec = SAFE_LINKS[actionKey];
      if (!spec) {
        return null;
      }
      var el;
      if (spec.type === "scroll") {
        el = document.createElement("button");
        el.type = "button";
        el.className = "cb-action-btn";
        el.textContent = spec.label;
        el.addEventListener("click", function () {
          var target = document.querySelector(spec.target);
          if (target) {
            if (window.innerWidth <= 600) {
              setOpen(false);
            }
            target.scrollIntoView({ behavior: REDUCE_MOTION ? "auto" : "smooth" });
          }
        });
        return el;
      }

      if (spec.type === "resume") {
        el = document.createElement("a");
        el.className = "cb-action-btn";
        el.href = spec.href;
        el.setAttribute("download", "Kamal_Kannan_Resume.pdf");
        el.setAttribute("data-resume", "");
        el.textContent = spec.label;
        return el;
      }

      if (spec.type === "external") {
        el = document.createElement("a");
        el.className = "cb-action-btn";
        el.href = spec.href;
        el.textContent = spec.label;
        if (spec.href.indexOf("https://") === 0) {
          el.target = "_blank";
          el.rel = "noopener noreferrer";
        }
        return el;
      }

      return null;
    }

    function buildCopyText(msg) {
      var parts = [msg.text];
      if (Array.isArray(msg.bullets) && msg.bullets.length) {
        msg.bullets.forEach(function (b) {
          parts.push("- " + b);
        });
      }
      return parts.join("\n");
    }

    function copyToClipboard(text, btn) {
      function markCopied() {
        btn.classList.add("copied");
        btn.textContent = "Copied";
        setTimeout(function () {
          btn.classList.remove("copied");
          btn.textContent = "Copy";
        }, 1600);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(markCopied).catch(function () {
          fallbackCopy(text, markCopied);
        });
      } else {
        fallbackCopy(text, markCopied);
      }
    }

    function fallbackCopy(text, done) {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
        done();
      } catch (_) {
        /* Ignore clipboard failure */
      }
    }

    function renderMessage(msg, isLatestBot) {
      var wrap = document.createElement("article");
      wrap.className = "cb-msg " + (msg.role === "user" ? "user" : "bot");

      var bubble = document.createElement("div");
      bubble.className = "cb-bubble";

      var p = document.createElement("p");
      p.textContent = msg.text;
      bubble.appendChild(p);

      if (msg.role === "bot" && Array.isArray(msg.bullets) && msg.bullets.length) {
        var ul = document.createElement("ul");
        msg.bullets.forEach(function (item) {
          var li = document.createElement("li");
          li.textContent = item;
          ul.appendChild(li);
        });
        bubble.appendChild(ul);
      }

      if (msg.role === "bot" && Array.isArray(msg.actions) && msg.actions.length) {
        var actionRow = document.createElement("div");
        actionRow.className = "cb-actions";
        msg.actions.forEach(function (key) {
          var actionEl = createActionElement(key);
          if (actionEl) {
            actionRow.appendChild(actionEl);
          }
        });
        if (actionRow.children.length) {
          bubble.appendChild(actionRow);
        }
      }

      wrap.appendChild(bubble);

      /* Metadata: timestamp + copy button on bot messages */
      var meta = document.createElement("div");
      meta.className = "cb-meta";

      var timeEl = document.createElement("span");
      timeEl.textContent = formatTime(msg.time);
      meta.appendChild(timeEl);

      if (msg.role === "bot") {
        var copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "cb-copy";
        copyBtn.textContent = "Copy";
        copyBtn.setAttribute("aria-label", "Copy response");
        copyBtn.addEventListener("click", function () {
          copyToClipboard(buildCopyText(msg), copyBtn);
        });
        meta.appendChild(copyBtn);
      }

      wrap.appendChild(meta);

      /* Show follow-up suggestions on the latest bot message */
      if (msg.role === "bot" && isLatestBot && Array.isArray(msg.followUps) && msg.followUps.length) {
        var chips = document.createElement("div");
        chips.className = "cb-chips";
        msg.followUps.forEach(function (q) {
          var chip = document.createElement("button");
          chip.type = "button";
          chip.className = "cb-chip";
          chip.textContent = q;
          chip.addEventListener("click", function () {
            handleQuestion(q);
          });
          chips.appendChild(chip);
        });
        wrap.appendChild(chips);
      }

      feed.appendChild(wrap);
    }

    function renderWelcome() {
      var welcomeMsg = {
        role: "bot",
        text: "Hi! I'm Kamal's local portfolio FAQ guide. Pick a topic below or ask a question about his skills, projects, internships, certifications, or contact info.",
        bullets: [],
        actions: [],
        followUps: INITIAL_SUGGESTIONS.slice(),
        time: new Date().toISOString()
      };
      renderMessage(welcomeMsg, true);
    }

    function renderAll() {
      feed.textContent = "";
      if (!history.length) {
        renderWelcome();
      } else {
        history.forEach(function (m, idx) {
          renderMessage(m, idx === history.length - 1);
        });
      }
      scrollToBottom();
    }

    function showTyping() {
      var wrap = document.createElement("div");
      wrap.className = "cb-msg bot";
      wrap.id = "cbTyping";
      wrap.setAttribute("aria-label", "Preparing response");

      var dots = document.createElement("div");
      dots.className = "cb-typing";
      dots.appendChild(document.createElement("span"));
      dots.appendChild(document.createElement("span"));
      dots.appendChild(document.createElement("span"));

      wrap.appendChild(dots);
      feed.appendChild(wrap);
      scrollToBottom();
      return wrap;
    }

    function removeExistingChips() {
      var existing = feed.querySelectorAll(".cb-chips");
      Array.prototype.forEach.call(existing, function (el) {
        el.remove();
      });
    }

    function handleQuestion(rawText) {
      if (isTyping) {
        return;
      }

      var clean = sanitizeInput(rawText);
      if (!clean) {
        return;
      }

      removeExistingChips();

      var userMsg = {
        role: "user",
        text: clean,
        time: new Date().toISOString()
      };
      history.push(userMsg);
      saveHistory(history);
      renderMessage(userMsg, false);
      scrollToBottom();

      input.value = "";
      isTyping = true;
      sendBtn.disabled = true;

      var typingEl = showTyping();
      var delay = REDUCE_MOTION ? 120 : 480 + Math.floor(Math.random() * 260);

      pendingTimer = window.setTimeout(function () {
        if (typingEl && typingEl.parentNode) {
          typingEl.remove();
        }

        var match = findBestResponse(clean) || FALLBACK_RESPONSE;
        var botMsg = {
          role: "bot",
          text: match.text,
          bullets: match.bullets ? match.bullets.slice() : [],
          actions: match.actions ? match.actions.slice() : [],
          followUps: match.followUps ? match.followUps.slice() : [],
          time: new Date().toISOString()
        };

        history.push(botMsg);
        if (history.length > MAX_HISTORY) {
          history = history.slice(-MAX_HISTORY);
        }
        saveHistory(history);
        renderMessage(botMsg, true);
        scrollToBottom();

        isTyping = false;
        sendBtn.disabled = false;
        input.focus();
      }, delay);
    }

    launcher.addEventListener("click", function () {
      setOpen(!root.classList.contains("open"));
    });

    closeBtn.addEventListener("click", function () {
      setOpen(false);
    });

    clearBtn.addEventListener("click", function () {
      if (pendingTimer) {
        window.clearTimeout(pendingTimer);
        pendingTimer = 0;
      }
      isTyping = false;
      sendBtn.disabled = false;
      history = [];
      saveHistory(history);
      renderAll();
      input.focus();
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      handleQuestion(input.value);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && root.classList.contains("open")) {
        setOpen(false);
      }
    });

    renderAll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initChatbot);
  } else {
    initChatbot();
  }
})();
