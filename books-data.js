/**
 * Kumaran M — Portfolio Project Books, Certifications, Publication & Profile Data
 * Sourced from Kumaran_M_Resume.docx, D:\ projects, and verified certificates.
 */

window.PORTFOLIO_DATA = {
  profile: {
    name: 'Kumaran M',
    role: 'AI & Data Science Engineer · Multi-Agent Systems & ML',
    college: 'Kongunadu College of Engineering and Technology, Thottiyam',
    degree: 'B.Tech – Artificial Intelligence and Data Science (3rd Year)',
    cgpa: '7.00 / 10',
    email: '2007kumarankumaran@gmail.com',
    phone: '+91 6374459246',
    location: 'Trichy / Thottiyam, Tamil Nadu, India',
    languages: ['Tamil', 'English'],
    skills: {
      'Generative AI & Agents': [
        'Multi-Agent Systems',
        'LangGraph',
        'Model Context Protocol (MCP)',
        'Qwen 3 4B Fine-Tuning',
        'Qwen-VLM',
        'Episodic Memory & Semantic Search',
        'Prompt Injection Prevention'
      ],
      'Machine Learning & Vision': [
        'XGBoost & HistGradientBoosting',
        'CNN & 1D CNN',
        'YOLO Object & Anomaly Detection',
        'Isolation Forest',
        'INT8 ONNX Quantization',
        'Data Preprocessing & Physics Features'
      ],
      'Programming & Full-Stack': [
        'Python',
        'Java',
        'FastAPI & SQLite (WAL)',
        'HTML5 / CSS3 / Three.js WebGL',
        'Playwright Automation',
        'Ethereum Sepolia / Web3 Guardrails'
      ]
    }
  },

  dockItems: [
    {
      id: 'home',
      label: 'Home',
      icon: 'home',
      eyebrow: 'PORTFOLIO · OVERVIEW',
      title: 'Engineering intelligence,',
      titleEm: 'built to ship.',
      description:
        'Third-year B.Tech AI & Data Science builder specializing in Multi-Agent AI (LangGraph, MCP, Qwen 3 4B), Predictive ML, Cybersecurity Agents, and tactile 3D web interfaces.'
    },
    {
      id: 'books',
      label: 'Projects',
      icon: 'books',
      eyebrow: '3D PROJECT LIBRARY · 12 BUILDS',
      title: 'Twelve builds,',
      titleEm: 'bound as books.',
      description:
        'Every hardcover on the 3D walnut rack represents a real engineering project. Click any book on the shelf—or a card below—to pull it forward and inspect screenshots, architecture, and stack.'
    },
    {
      id: 'certs',
      label: 'Certs',
      icon: 'certs',
      eyebrow: 'CREDENTIALS · VERIFIED',
      title: 'Certifications &',
      titleEm: 'industry training.',
      description:
        'Verified credentials across Data Science, Generative & Agentic AI, Cloud Computing Internship, National Hackathons, and Full-Stack React development.'
    },
    {
      id: 'notes',
      label: 'Research',
      icon: 'notes',
      eyebrow: 'PUBLICATION · ICEFSTMI 2026',
      title: 'Published research &',
      titleEm: 'system notes.',
      description:
        'Peer-reviewed conference publication and core architecture patterns across agentic safety, edge quantization, and multi-tab session isolation.'
    },
    {
      id: 'about',
      label: 'About',
      icon: 'about',
      eyebrow: 'PROFILE · KUMARAN M',
      title: 'Education, skills &',
      titleEm: 'direct contact.',
      description:
        'B.Tech AI & Data Science student at Kongunadu College of Engineering and Technology — open to AI Engineering, ML, and Full-Stack internships.'
    }
  ],

  certifications: [
    {
      id: 'hcl-guvi',
      title: 'Advanced Data Science',
      issuer: 'HCL GUVI (Google for Education Partner)',
      date: '25 Sep 2026',
      credentialId: '11S57191A2Yw63y0O3',
      verifyUrl: 'https://www.guvi.in/certificate?id=11S57191A2Yw63y0O3',
      image: './assets/certs/hcl-guvi-ads.png',
      summary:
        'Data preprocessing pipelines, supervised & unsupervised ML model training, and advanced computer vision algorithms.'
    },
    {
      id: 'fantasy-intern',
      title: 'Cloud Computing Internship',
      issuer: 'Fantasy Solution, Trichy',
      date: '25 May – 11 Jun 2026',
      credentialId: 'Reg: 621324243049',
      image: './assets/certs/fantasy-internship.png',
      summary:
        'Hands-on industry internship in Cloud Computing architecture, deployment workflows, and scalable service infrastructure.'
    },
    {
      id: 'hack4hack',
      title: 'NovaStark Hacks 2026 · Hack4Hack',
      issuer: 'NovaStark Hacks (Team Peaky Blinders)',
      date: '11 Dec 2026',
      credentialId: '8FEA447E',
      image: './assets/certs/hack4hack-novastark.jpg',
      summary:
        '48-hour competitive ML & Agentic AI hackathon participation representing Kongunadu College of Engineering and Technology.'
    },
    {
      id: 'digitara-genai',
      title: 'Generative AI & Agentic AI',
      issuer: 'Digitara Technology',
      date: '2026',
      credentialId: 'VERIFIED COURSEWORK',
      image: null,
      summary:
        'Built multi-tool LLM agents using Model Context Protocol (MCP), tool routing, and local LLM fine-tuning on Qwen 3 4B.'
    },
    {
      id: 'kncet-react',
      title: 'Frontend using React CRUD Operations',
      issuer: 'Dept. of AI & DS · KNCET (Autonomous)',
      date: '26 Feb 2026',
      credentialId: 'NATIONAL WORKSHOP',
      image: null,
      summary:
        'One-day National Level Workshop covering component-driven React state management and REST CRUD workflows.'
    }
  ],

  publication: {
    title: 'Intelligent Machinery Fault Prediction and Predictive Maintenance Using Agentic AI',
    authors: 'Kumaran M & Hemantha Kumar P',
    venue: 'International E-Conference on Emerging Frontiers in Science, Technology and Multidisciplinary Innovation (ICEFSTMI – 2026)',
    year: '2026',
    highlights: [
      'Benchmarked HistGradientBoosting, XGBoost, and 1D CNN architectures on real industrial vibration telemetry.',
      'Integrated physics-informed frequency harmonics (1X, 2X, 3X, bearing fault impulses) with agentic triage reporting.',
      'Designed automated maintenance escalation summaries from raw spectral anomaly detections.'
    ]
  },

  books: [
    {
      id: 'disaster-coordinator',
      row: 0,
      col: 0,
      title: 'Disaster Coordinator',
      shortTitle: 'Disaster\nCoordinator',
      subtitle: 'Multi-Agent Rescue, Map & Food Triage',
      category: 'Agentic AI',
      shelfLabel: 'Slot 01 · A',
      coverBg: '#1d4433',
      coverAccent: '#c5ee37',
      coverAccent2: '#6ee7b7',
      textColor: '#ffffff',
      spineColor: '#132e22',
      emblem: 'network-globe',
      stack: ['Python', 'LangGraph', 'Qwen 3 4B', 'FastAPI', 'Leaflet A*'],
      year: '2026',
      status: 'Full-Stack + AI',
      repoFolder: 'Module · disaster-coordinator',
      images: [
        { src: './assets/projects/disaster-map.png', caption: 'Live Hazard Heatmap & Officer Report Interface' },
        { src: './assets/projects/disaster-food-team.png', caption: 'Food Supply Team Dispatch & Route Hazard Advisory' },
        { src: './assets/projects/agent-observability.png', caption: 'LangGraph & Groq/Gemini Agent Call Observability' }
      ],
      summary:
        'Multi-agent disaster response platform processing natural-language citizen distress reports into verified triage assignments for rescue and food-supply teams, featuring offline A* road routing, hazard heatmaps, load balancing, and human-in-the-loop dispatch approval.',
      topics: ['LangGraph Routing', 'A* Offline Road Graph', 'Load Balancing', 'Leaflet Heatmaps', 'Tab-Isolated Roles']
    },
    {
      id: 'cyberguard-honeypot',
      row: 0,
      col: 1,
      title: 'CyberGuard Honeypot',
      shortTitle: 'CyberGuard\nHoneypot',
      subtitle: 'Agentic AI Scam & Suspect Profiling',
      category: 'Cybersecurity',
      shelfLabel: 'Slot 01 · B',
      coverBg: '#181e30',
      coverAccent: '#70b5ff',
      coverAccent2: '#a478d4',
      textColor: '#ffffff',
      spineColor: '#101422',
      emblem: 'ai-chip',
      stack: ['Python', 'Ollama qwen3:4b', 'Playwright', 'FastAPI', 'SHA-256'],
      year: '2026',
      status: 'Multi-Agent Sec',
      repoFolder: 'Module · cyber-honeypot',
      images: [
        { src: './assets/projects/python-tool-logs.png', caption: 'Agent Tool Invocation & Telemetry Audit View' }
      ],
      summary:
        'Interactive agentic honeypot powered locally by Qwen 3 4B with 4 specialized agents: Conversation Management (with OTP/AnyDesk safety boundaries), Entity Extraction (UPI, bank, phones, URLs), Cross-Case Intelligence Correlation, and SHA-256 Evidence Bundle export.',
      topics: ['4-Agent Pipeline', 'Adaptive Playwright DOM', 'UPI/Entity Extraction', 'SHA-256 Evidence', 'Telegram/WhatsApp API']
    },
    {
      id: 'agentic-cyber-patrol',
      row: 0,
      col: 2,
      title: 'Agentic Cyber Patrol',
      shortTitle: 'Agentic\nCyber Patrol',
      subtitle: 'NCRP Threat Intelligence & Takedowns',
      category: 'Cybersecurity',
      shelfLabel: 'Slot 01 · C',
      coverBg: '#271a47',
      coverAccent: '#c4b5fd',
      coverAccent2: '#c5ee37',
      textColor: '#ffffff',
      spineColor: '#191030',
      emblem: 'os-windows',
      stack: ['FastAPI', 'Playwright Sandbox', 'SQLite', 'DOCX/PDF', 'Per-Tab Auth'],
      year: '2026',
      status: 'Intelligence Ops',
      repoFolder: 'Module · cyber-patrol',
      images: [],
      summary:
        'Human-in-the-loop Cyber Crime Wing platform ingesting NCRP complaint dumps (XLSX/CSV), inspecting suspect URLs inside a read-only Playwright Chromium sandbox with SHA-256 evidence capture, clustering shared threat infrastructure, and drafting Section 79(3)(b) takedown notices.',
      topics: ['NCRP Ingestion', 'Read-Only Sandbox', 'Infra Clustering', 'Sec 79(3)(b) Notices', 'Analyst / Admin RBAC']
    },
    {
      id: 'resqvision-landslide',
      row: 1,
      col: 0,
      title: 'ResQVision & Landslide',
      shortTitle: 'ResQVision\nLandslide AI',
      subtitle: 'Qwen-VLM Satellite + YOLO + XGBoost',
      category: 'ML & Vision',
      shelfLabel: 'Slot 02 · A',
      coverBg: '#12425e',
      coverAccent: '#67e8f9',
      coverAccent2: '#38bdf8',
      textColor: '#ffffff',
      spineColor: '#0c2d42',
      emblem: 'neural-sphere',
      stack: ['Qwen-VLM', 'YOLO', 'XGBoost', 'Isolation Forest', 'BigEarthNet'],
      year: '2026',
      status: 'Multimodal AI',
      repoFolder: 'Module · landslide-agentic-monitor',
      images: [],
      summary:
        'Combines fine-tuned Qwen-VLM natural-language analysis on BigEarthNet satellite imagery with an ESP32 rain/sensor pipeline, Isolation Forest multivariate anomaly detection, YOLO camera landslide detection, IMD weather & seismic feeds, and XGBoost risk fusion.',
      topics: ['Qwen-VLM Fine-Tuning', 'BigEarthNet', 'YOLO Anomaly', 'Isolation Forest', 'XGBoost Risk Fusion']
    },
    {
      id: 'factory-doctor',
      row: 1,
      col: 1,
      title: 'Factory Doctor ML',
      shortTitle: 'Factory\nDoctor ML',
      subtitle: '2,048 Hz Vibration Fault Diagnosis',
      category: 'ML & Vision',
      shelfLabel: 'Slot 02 · B',
      coverBg: '#4c2b7b',
      coverAccent: '#e9d5ff',
      coverAccent2: '#c5ee37',
      textColor: '#ffffff',
      spineColor: '#361d59',
      emblem: 'bar-chart',
      stack: ['HistGradientBoosting', 'XGBoost', '1D CNN', 'LightGBM', 'FFT Spectral'],
      year: '2026',
      status: 'Hack4Hack + Paper',
      repoFolder: 'Module · factory-doctor-round1',
      images: [],
      summary:
        'Diagnoses 5 industrial motor fault classes (healthy, imbalance, misalignment, bearing_fault, looseness) from 2,048 Hz accelerometer signals using physics-informed harmonic features (1X, 2X, 3X, 500–900 Hz bursts) and a stacked GBDT + 1D CNN ensemble. Published at ICEFSTMI 2026.',
      topics: ['1X/2X Harmonic Features', '1D CNN + GBDT Stack', 'Bearing Fault Bursts', 'XAI Feature Analysis', 'ICEFSTMI 2026 Paper']
    },
    {
      id: 'dark-fleet-ai',
      row: 1,
      col: 2,
      title: 'Dark Fleet Maritime',
      shortTitle: 'Dark Fleet\nMaritime AI',
      subtitle: '18-Class AIS Vessel Behavior Classifier',
      category: 'ML & Vision',
      shelfLabel: 'Slot 02 · C',
      coverBg: '#3e2316',
      coverAccent: '#f5b971',
      coverAccent2: '#fb923c',
      textColor: '#ffffff',
      spineColor: '#2a160d',
      emblem: 'graph',
      stack: ['Python', 'AIS Trajectories', 'Domain Adaptation', 'Ensemble ML', 'Geo Features'],
      year: '2026',
      status: 'ML Challenge R2',
      repoFolder: 'Module · dark-fleet-round2',
      images: [],
      summary:
        'Cross-sea maritime surveillance model trained on Arabian Sea AIS vessel tracks and adapted to 25,000 unlabelled Bay of Bengal tracks to classify 18 vessel behaviors including GPS spoofing, dark transponders, identity swaps, and sanctions tankers.',
      topics: ['18-Class Classification', 'AIS Trajectory Mining', 'Cross-Sea Adaptation', 'Dark Transponders', 'Spoofing Detection']
    },
    {
      id: 'krishigram-2g',
      row: 2,
      col: 0,
      title: 'KrishiGram 2G',
      shortTitle: 'KrishiGram\n2G Advisor',
      subtitle: 'Offline INT8 ONNX & Voice Crop AI',
      category: 'ML & Vision',
      shelfLabel: 'Slot 03 · A',
      coverBg: '#193b2d',
      coverAccent: '#c5ee37',
      coverAccent2: '#34d399',
      textColor: '#ffffff',
      spineColor: '#10281e',
      emblem: 'python',
      stack: ['INT8 ONNX', 'WASM', 'Faster-Whisper', 'Open-Meteo', 'IndexedDB PWA'],
      year: '2026',
      status: '<150 KB / Query',
      repoFolder: 'Module · krishigram-low-net',
      images: [
        { src: './assets/projects/krishigram-leaf.jpg', caption: '6 AM Low-Light Tomato Early Blight Vision Sample' }
      ],
      summary:
        '2G-first crop disease & weather-aware spray advisor keeping queries under 150 KB. Runs INT8-quantized leaf vision in browser WASM, local Marathi ASR/TTS compressed to 14 kbps Opus, and a tool-calling agronomist agent checked against CIB&RC banned chemicals.',
      topics: ['INT8 ONNX / WASM', '14 kbps Opus Voice', 'Under-150 KB Meter', 'Open-Meteo Spray Window', 'Offline IndexedDB']
    },
    {
      id: 'agentpay-travel',
      row: 2,
      col: 1,
      title: 'AgentPay Onchain',
      shortTitle: 'AgentPay\nOnchain',
      subtitle: 'AI Travel Agent + Sepolia Wallet Guardrails',
      category: 'Full-Stack',
      shelfLabel: 'Slot 03 · B',
      coverBg: '#163566',
      coverAccent: '#60a5fa',
      coverAccent2: '#a478d4',
      textColor: '#ffffff',
      spineColor: '#0e2347',
      emblem: 'code-tags',
      stack: ['Solidity', 'Ethereum Sepolia', 'MetaMask', 'Open-Meteo', 'Vercel Static'],
      year: '2026',
      status: 'Web3 + AI',
      repoFolder: 'Module · agentpay-sepolia',
      images: [],
      summary:
        'AI travel planner wired to an onchain AgentWallet.sol smart contract on Ethereum Sepolia with strict per-transaction spending caps, human-in-the-loop booking approval popups, live weather integration, and an automatic in-browser guardrail simulator.',
      topics: ['AgentWallet.sol', 'Spending Guardrails', 'Human Approval Popups', 'Flight & Room Booking', 'Sepolia + MetaMask']
    },
    {
      id: 'civicguard-lora',
      row: 2,
      col: 2,
      title: 'CivicGuard LoRA',
      shortTitle: 'CivicGuard\nLoRA Triage',
      subtitle: 'Photo Authenticity & Ward Dispatch',
      category: 'Agentic AI',
      shelfLabel: 'Slot 03 · C',
      coverBg: '#dce8f5',
      coverAccent: '#2563eb',
      coverAccent2: '#7747a9',
      textColor: '#0f1d36',
      spineColor: '#b7cde3',
      emblem: 'deep-net',
      stack: ['LoRA / CNN', 'SQLite', 'Offline Dispatch', 'GPS Verification', 'Node / Python'],
      year: '2026',
      status: 'Civic AI',
      repoFolder: 'Module · lora-agentic',
      images: [
        { src: './assets/projects/civic-underpass.jpg', caption: 'Verified Civic Underpass Hazard Sample' },
        { src: './assets/projects/civic-manhole.jpg', caption: 'Open Manhole Critical Hazard Detection Sample' }
      ],
      summary:
        'Civic hazard triage platform detecting duplicate, recycled, or GPS-mismatched fake hazard photos before routing genuine urban infrastructure incidents (open manholes, flooded underpasses) to ward officers with offline dispatch support.',
      topics: ['Fake/Recycled Check', 'GPS Mismatch Guard', 'Ward Officer Panel', 'Offline Dispatch', 'Help Recommendation']
    },
    {
      id: 'mail-kill-switch',
      row: 3,
      col: 0,
      title: 'Mail Agent + Kill Switch',
      shortTitle: 'Mail Agent\nKill Switch',
      subtitle: 'Safe Email & Calendar Triage Assistant',
      category: 'Agentic AI',
      shelfLabel: 'Slot 04 · A',
      coverBg: '#eaeef4',
      coverAccent: '#3b6cb7',
      coverAccent2: '#1e3a6e',
      textColor: '#131a29',
      spineColor: '#c8d0de',
      emblem: 'c-hex',
      stack: ['Python', 'Ollama qwen3:4b', 'Streamlit', 'FastAPI', 'SQLite + ICS'],
      year: '2026',
      status: 'Safety-First AI',
      repoFolder: 'Module · mail-agent-killswitch',
      images: [],
      summary:
        'Multi-agent email and calendar meeting coordinator featuring MailReader, CalendarAgent, and MailResponder agents with human-in-the-loop send confirmation, prompt-injection safeguards, `.ics` conflict detection, and an instant emergency kill switch.',
      topics: ['Emergency Kill Switch', 'Prompt Injection Guard', 'Human Send Approval', 'Calendar Conflict Check', 'Tool Trace Audit Log']
    },
    {
      id: 'seller-whatsapp-mcp',
      row: 3,
      col: 1,
      title: 'Seller & WhatsApp MCP',
      shortTitle: 'Seller &\nWhatsApp MCP',
      subtitle: 'Episodic Memory + LangGraph Order Bot',
      category: 'Agentic AI',
      shelfLabel: 'Slot 04 · B',
      coverBg: '#7a2021',
      coverAccent: '#fde68a',
      coverAccent2: '#f97316',
      textColor: '#ffffff',
      spineColor: '#571415',
      emblem: 'database',
      stack: ['LangGraph', 'MCP Tooling', 'FastAPI', 'Episodic Memory', 'WhatsApp Cloud'],
      year: '2026',
      status: 'E-Commerce AI',
      repoFolder: 'Module · whatsapp-order-mcp',
      images: [],
      summary:
        'Combines policy-gated Seller Support (episodic memory + semantic search over past buyer chats for restricted refunds) with a LangGraph WhatsApp assistant calling an authenticated `get_order` MCP tool against a separate order-tracker API.',
      topics: ['MCP Tool Server', 'Episodic Memory', 'Semantic Search', 'Policy-Gated Refunds', 'WhatsApp Order Sync']
    },
    {
      id: 'investigation-rag',
      row: 3,
      col: 2,
      title: 'Investigation RAG',
      shortTitle: 'Investigation\nRAG CoWork',
      subtitle: 'Offline CoWork & Follow-Up Retrieval',
      category: 'Full-Stack',
      shelfLabel: 'Slot 04 · C',
      coverBg: '#192133',
      coverAccent: '#38bdf8',
      coverAccent2: '#a478d4',
      textColor: '#ffffff',
      spineColor: '#111724',
      emblem: 'java-cup',
      stack: ['FastAPI', 'SQLite WAL', 'Qwen 3 4B', 'RAG Pipeline', 'Session Isolation'],
      year: '2026',
      status: 'Offline Desktop',
      repoFolder: 'Module · cyber-investigate',
      images: [],
      summary:
        'Offline investigation chat & RAG workspace pairing FastAPI + SQLite WAL persistence with local Qwen 3 4B inference, follow-up retrieval grounding, and strict per-tab session isolation so Investigating Officers and Admins operate side-by-side.',
      topics: ['Local RAG Grounding', 'SQLite WAL Store', 'Follow-Up Agent', 'Per-Tab Session Auth', 'Offline LLM Inference']
    }
  ]
};
