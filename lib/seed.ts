import type { PortableTextBlock } from "next-sanity";
import type { CaseStudy, Portfolio, TimelineEntry } from "./types";

function article(sections: [string, string][]): PortableTextBlock[] {
  return sections.flatMap(([heading, text], index) => [
    {
      _type: "block",
      _key: `heading-${index}`,
      style: "h2",
      markDefs: [],
      children: [{ _type: "span", _key: "text", text: heading, marks: [] }],
    },
    {
      _type: "block",
      _key: `paragraph-${index}`,
      style: "normal",
      markDefs: [],
      children: [{ _type: "span", _key: "text", text, marks: [] }],
    },
  ]);
}

const projects: CaseStudy[] = [
  {
    _id: "project-dkd-qwen",
    slug: "dkd-qwen",
    title: "DKD-QWEN",
    category: "Medical AI research · Phase I complete",
    authors: "Harsh Awasthi and Pragati Jain",
    summary: "A 4B language model adapted to diabetic kidney disease literature through continued pretraining of Qwen3.5-4B-Base.",
    order: 4.4,
    accent: "deep",
    technology: ["Qwen3.5", "Continued pretraining", "Domain adaptation", "Medical NLP", "Model evaluation"],
    image: {
      url: "/work/dkd-qwen-cover.webp",
      alt: "Conceptual illustration of a kidney tissue slide with visual feature patterns and document fragments.",
      caption: "AI-generated conceptual illustration; not a clinical image or experimental result.",
    },
    gallery: [
      { url: "/work/dkd-qwen-roadmap-phase1.webp", alt: "Roadmap in three phases. Phase I, the language core, is done: corpus curation, continued pretraining and held-out evaluation. Phase II, planned for December 2026 to April 2027, covers a DKD benchmark, instruction tuning and fuller evaluation. Phase III is a stretch goal covering kidney pathology, retinal images and clinical data.", caption: "Project roadmap. Phase I is complete; later phases have not been completed." },
      { url: "/work/dkd-qwen-results.webp", alt: "Bits per character on held-out DKD and general biomedical text, lower is better. DKD text: DKD-Qwen 0.501, Qwen3.5-4B-Base 0.525, Qwen3-4B-Base 0.528, MedGemma-4B-pt 0.565, BioMistral-7B 0.575. General text: 0.536, 0.548, 0.553, 0.585 and 0.599 in the same order.", caption: "Five-model comparison on 100 windows per text set, from a single training run. It measures how well each model predicts text, not clinical accuracy." },
    ],
    body: article([
      ["Research question", "DKD-Qwen is a B.Tech major project by Harsh Awasthi and Pragati Jain at Aligarh Muslim University, supervised by Prof. Nadeem Akhtar. It asks how much continued pretraining on diabetic kidney disease (DKD) text improves a small model's modelling of DKD language, and whether this can be done without losing general biomedical ability. Phase I, the language model core, is complete."],
      ["Training data", "We filtered 401,546 source records into 21,261 documents and a mix of about 163 million tokens: 68% DKD-focused text, 27% general biomedical text, 5% general web text and a small share of clinical guidelines. Sources include PMC Open Access, MDPI articles and openly available guidelines, filtered by licence; some of these licences allow non-commercial use only. The ADA and KDIGO guidelines were left out pending licence clearance."],
      ["Training", "We continued pretraining Qwen3.5-4B-Base on about 108.5 million tokens of that mix, updating the language model while keeping the vision encoder frozen. The project adapts an existing pretrained model rather than training one from scratch."],
      ["Results", "On the full held-out sets, perplexity fell from 4.452 to 4.150 on DKD text (6.8% lower) and from 5.074 to 4.891 on general biomedical text (3.6% lower). Lower is better. In a separate comparison on 100 windows per text set, DKD-Qwen had the lowest bits per character on DKD text among five models: Qwen3.5-4B-Base, Qwen3-4B-Base, MedGemma-4B-pt, BioMistral-7B and DKD-Qwen. On 500 questions each, MedQA (67.8% against 68.8% for the base model) and MedMCQA (57.2% against 58.8%) showed no gain; both differences are within one standard error."],
      ["Limitations", "DKD-Qwen is a research model and is not for clinical use. It can state unsupported figures. These results come from one training run without ablations, and PubMedQA has not been run. Held-out documents were separated from training documents, but overlapping text between them has not been ruled out. MedGemma-4B-pt and BioMistral-7B are intended as starting points for further tuning, so this comparison does not show their best performance."],
      ["What's next", "Phase II, planned for December 2026 to April 2027, will build and audit a DKD question-answering benchmark, add instruction tuning and evaluate against instruction-tuned and retrieval-based baselines. Kidney pathology, retinal images and clinical data are later stretch goals."],
    ]),
  },
  {
    _id: "project-semantic-steganography",
    slug: "semantic-image-steganography",
    title: "LSS Stegnography",
    category: "Computer vision & information hiding",
    summary:
      "Latent space stegnography: hiding compressed messages in images with DINOv2-guided embedding, perceptual masking and error correction, with recovery through JPEG compression down to Quality 40.",
    order: 4.5,
    accent: "deep",
    technology: ["DINOv2", "ViT-L/14", "EOT", "DiffJPEG", "BCH codes", "Brotli", "tiktoken", "Streamlit"],
    image: {
      url: "/work/semantic-steganography-cover.webp",
      alt: "Conceptual illustration of a mountain-lake image divided into sixteen tiles, revealing hidden feature vectors beneath its surface.",
      caption: "AI-generated concept illustration of feature-guided information hiding; not an experimental output.",
    },
    gallery: [
      {
        url: "/work/semantic-steganography-pipeline.webp",
        alt: "Payload preparation uses tiktoken, Brotli and per-tile BCH coding. A 1024 by 1024 cover is split into a 4 by 4 grid for DINOv2-guided embedding. Recovery reads image features, corrects errors and decompresses the message.",
        caption: "AI-generated conceptual architecture: payload preparation, image embedding and message recovery.",
      },
      {
        url: "/work/semantic-steganography-robustness.webp",
        alt: "An optimization loop applies texture and luminance masking with edge feathering, samples differentiable JPEG qualities and 8-bit quantization with a straight-through estimator, then evaluates DINOv2 CLS features to update the image perturbation.",
        caption: "AI-generated conceptual diagram of perceptual masking and transformation-aware optimization; no measured performance curves are depicted.",
      },
    ],
    body: article([
      ["Information hiding through visual features", "I architected a semantic steganography pipeline using DINOv2 ViT-L/14 CLS embeddings to guide the hiding of compressed payloads in 1024 × 1024 images. The output remains an image: small pixel perturbations carry the message, while learned visual features guide embedding instead of relying on fragile least-significant-bit substitutions."],
      ["Payload preparation and error correction", "The encoding scheme combines tiktoken and Brotli compression with a 4 × 4 tiled image layout and per-tile BCH(63, k) error-correcting codes. The pipeline supports up to 1,024 embedded bits, with compression and coding overhead determining how much source text fits."],
      ["Robustness to JPEG and quantization", "I implemented Expectation Over Transformation (EOT) with multi-quality differentiable JPEG simulation using DiffJPEG, alongside an 8-bit Straight-Through Estimator (STE). Optimizing through these transformations supported payload recovery after lossy JPEG compression down to Quality 40."],
      ["Perceptual masking without tile seams", "A dual perceptual masking model combines local texture variance and Weber’s law luminance adaptation to control where perturbations are applied. Cosine edge feathering smooths tile boundaries to avoid visible border artifacts while keeping the embedded changes visually unobtrusive."],
      ["Interactive demo and evaluation", "I built an end-to-end Streamlit demo for the embedding and recovery workflow, with automated evaluation scripts tracking bit accuracy against image-quality degradation. The generated diagrams explain the design; they are not screenshots or measured evaluation results."],
    ]),
  },
  {
    _id: "project-driveo",
    slug: "driveo",
    title: "Driveo",
    category: "Agentic AI",
    date: "2026",
    summary:
      "An autonomous agent for vehicle research and purchasing workflows.",
    featuredOnHome: true,
    featuredOrder: 1,
    order: 1,
    accent: "blue",
    technology: ["CopilotKit", "Google A2UI", "MCP", "SQLite", "Langfuse"],
    body: article([
      [
        "The idea",
        "Driveo explores how an AI agent can assist with vehicle research and purchasing workflows using a mock dealership and payment gateway.",
      ],
      [
        "How it works",
        "An ETL pipeline cleans and stores specifications for more than 3,300 car models in SQLite. An LLM gateway supports OpenAI, Anthropic, Gemini and Groq.",
      ],
      [
        "My contribution",
        "I built the agent workflow and data pipeline, added role-based access control and input/output guardrails, and integrated tracing and human confirmation for orders.",
      ],
    ]),
  },
  {
    _id: "project-air-quality",
    slug: "air-quality-estimation",
    title: "Air quality from satellite imagery",
    category: "Applied machine learning",
    date: "2025",
    summary:
      "Estimating surface-level air pollution across India by bringing satellite and environmental data together.",
    featuredOnHome: true,
    featuredOrder: 2,
    order: 2,
    accent: "sky",
    technology: ["Random Forest", "XGBoost", "LightGBM", "Optuna", "SHAP"],
    proofLinks: [
      {
        label: "Presentation",
        url: "https://www.canva.com/design/DAGu8hzLS7M/oL72B1kiJ8VX4_jioPG8-A/view?utm_content=DAGu8hzLS7M&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=h5264dfd6f7",
      },
    ],
    body: article([
      [
        "The problem",
        "Ground-level air quality is shaped by environmental conditions that vary across regions and time. This project explored an approach to estimating PM2.5 and PM10 across India.",
      ],
      [
        "Approach",
        "I fused satellite, meteorological, land-use and demographic data and evaluated ensemble approaches including Random Forest, XGBoost, LightGBM and generalized additive models.",
      ],
      [
        "Results",
        "The PM2.5 estimation model achieved an R² of 0.80. Optuna, SHAP and permutation feature selection supported model development and interpretation.",
      ],
    ]),
  },
  {
    _id: "project-newssure",
    slug: "newssure",
    title: "NewsSure",
    category: "Multimodal AI",
    date: "2025",
    summary:
      "A multimodal pipeline for examining the credibility of news in text and images.",
    featuredOnHome: true,
    featuredOrder: 3,
    order: 3,
    accent: "ink",
    technology: ["OCR", "Web search", "Stance detection", "React", "Django"],
    proofLinks: [
      { label: "GitHub", url: "https://github.com/ctrlxharsh/NewsSure" },
      {
        label: "Presentation",
        url: "https://www.canva.com/design/DAG1hBQCUdQ/jLhRkG2ors_WmiblLnepXg/view?utm_content=DAG1hBQCUdQ&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=hf1a14976c0",
      },
    ],
    body: article([
      [
        "The problem",
        "Online claims can spread faster than readers can assess their sources. NewsSure examines text and images to support news verification.",
      ],
      [
        "Approach",
        "I built a pipeline combining OCR, web search, semantic similarity and stance detection. Source credibility weighting and AI-generated image detection contribute to its final verdict.",
      ],
      [
        "Recognition",
        "NewsSure received first place at the Starlabs Ignite Hackathon in 2025.",
      ],
    ]),
  },
  {
    _id: "project-agenda",
    slug: "agenda-ai",
    title: "Agenda AI",
    category: "Agentic AI",
    date: "2025",
    summary:
      "A natural-language productivity assistant that plans tasks across tools and services.",
    featuredOnHome: true,
    featuredOrder: 4,
    order: 4,
    accent: "lavender",
    technology: ["LangGraph", "MCP", "OAuth 2.0", "Langfuse"],
    proofLinks: [
      { label: "GitHub", url: "https://github.com/ctrlxharsh/agenda" },
      { label: "Demo video", url: "https://youtu.be/uraJtd_OI_o" },
    ],
    body: article([
      [
        "The idea",
        "Agenda AI uses natural language to help plan tasks and coordinate work across Google Workspace and GitHub.",
      ],
      [
        "Implementation",
        "I built the assistant with LangGraph and Model Context Protocol, integrating OAuth 2.0 for connected services and Langfuse for tracing.",
      ],
    ]),
  },
  {
    _id: "project-trouv",
    slug: "tiny-rov-trouv",
    title: "Tiny Remotely Operated Underwater Vehicle",
    category: "Underwater robotics",
    summary: "A compact, modular underwater vehicle designed as a hands-on introduction to propulsion, buoyancy and embedded control.",
    order: 5.5,
    accent: "sky",
    image: { url: "/work/trouv.webp", alt: "A compact underwater vehicle prototype with a green frame, three propellers and two buoyancy canisters on a table." },
    technology: ["Raspberry Pi Pico", "MicroPython", "PWM", "DC motors", "3D printing"],
    proofLinks: [{ label: "Project presentation", url: "https://canva.link/dw2tg5gx76vazfs" }],
    body: article([
      ["An accessible underwater robotics platform", "The Tiny Remotely Operated Underwater Vehicle (TROUV) is a compact educational platform developed in the context of the Autonomous Underwater Vehicle Club at ZHCET, AMU. Its modular design brings mechanical construction, electronics and programmable control together in a small vehicle that can be explored and adapted for learning."],
      ["Structure and buoyancy", "A lightweight 3D-printed chassis holds the motors, wiring and buoyancy modules. Two adjustable canisters provide flotation; changing their air and water content or position helps balance the vehicle and tune its buoyancy. The design also considers sealing, weight distribution and tether drag."],
      ["Propulsion and movement", "Three miniature DC motor thrusters provide movement: two horizontal thrusters drive forward and reverse motion and differential steering, while a vertical thruster controls ascent and descent. Propellers mounted on the motors produce thrust at low speeds."],
      ["Electronics and control", "A Raspberry Pi Pico supplies PWM signals to H-bridge motor drivers, allowing motor speed and direction to be controlled without driving motors directly from the microcontroller. The presentation describes tethered USB power and optional battery-powered configurations, with serial communication as a possible extension."],
      ["Programming and learning", "MicroPython maps operator inputs to thruster functions, adjusts PWM duty cycles and reverses motor direction. The platform is intended for experimentation with mechanical design, buoyancy, embedded programming and control, with room for extensions such as safety stops and joystick input."],
    ]),
  },
  {
    _id: "project-auv",
    slug: "auv-perception-control",
    title: "AUV perception & control",
    category: "Robotics",
    date: "2024–2025",
    summary:
      "Perception, localization and control modules for an autonomous underwater vehicle.",
    order: 5,
    accent: "deep",
    technology: ["SuperPoint", "LightGlue", "PnP", "SLAM", "PID", "Jetson"],
    proofLinks: [
      {
        label: "IIT Madras symposium repository",
        url: "https://github.com/ctrlxharsh/IITM_techsym",
      },
      {
        label: "Pose estimation repository",
        url: "https://github.com/ctrlxharsh/pnp",
      },
      {
        label: "Object tracker repository",
        url: "https://github.com/ctrlxharsh/object_tracker",
      },
    ],
    body: article([
      [
        "The challenge",
        "Underwater vehicles need to perceive their surroundings and control motion in a difficult environment.",
      ],
      [
        "My contribution",
        "I architected software modules for visual localization using SuperPoint, LightGlue and PnP, alongside SLAM and PID depth control on Raspberry Pi and Jetson hardware.",
      ],
      ["Presentation", "The work was presented at IEEE DELCON 2025."],
    ]),
  },
  {
    _id: "project-asv",
    slug: "asv-navigation",
    title: "ASV navigation stack",
    category: "Robotics",
    date: "2026",
    summary:
      "A ground station and waypoint navigation stack for an autonomous surface vehicle.",
    order: 6,
    accent: "blue",
    technology: ["Python", "PyGame", "TCP/UDP", "PID", "Jetson"],
    body: article([
      [
        "Approach",
        "I implemented a PyGame ground station control layer and a TCP/UDP communication pipeline.",
      ],
      [
        "Navigation",
        "The vehicle used carrot-following waypoint navigation with tuned PID loops for path tracking on Jetson platforms.",
      ],
    ]),
  },
];

const publications: CaseStudy[] = [
  {
    _id: "publication-lagps",
    slug: "lagps",
    title: "From Rules to Pixels",
    category: "Research paper",
    date: "2025",
    venue: "MusIML Workshop, NeurIPS 2025",
    authors: "Mohd Hozaifa Khan, Harsh Awasthi, Pragati Jain, Mohammad Ammar",
    summary:
      "A decoupled framework for segmenting human-centric rule violations.",
    order: 1,
    accent: "blue",
    technology: ["Computer vision", "Neuro-symbolic AI", "Segmentation"],
    proofLinks: [
      {
        label: "Paper on OpenReview",
        url: "https://openreview.net/forum?id=fSND55MrbT",
      },
      {
        label: "Workshop proceedings",
        url: "https://www.musiml.org/events/2025-NeurIPS/accepted_papers.html",
      },
      {
        label: "Slides",
        url: "https://neurips.cc/media/neurips-2025/Slides/132994_ygolkiL.pdf",
      },
    ],
    body: article([
      [
        "Research question",
        "How can long-form human-centric rules be translated into precise visual segmentation?",
      ],
      [
        "Approach",
        "LaGPS combines a semantic interpreter that translates rules into structured programs with a symbolic executor that operates over visual primitives.",
      ],
      [
        "My contribution",
        "I designed and implemented the LaGPS pipeline under first-author guidance and curated, manually annotated and validated 1,100 images using CVAT.",
      ],
      [
        "Results",
        "The method achieved a 19.4 percentage-point improvement in mIoU over CLIPSeg on the Human-Centric Rule-violation Segmentation benchmark.",
      ],
    ]),
  },
  {
    _id: "publication-cytology",
    slug: "cervical-cytology",
    title: "Hybrid CNN–Transformer for cervical cytology",
    category: "Research paper",
    date: "2026",
    venue: "Accepted at IEEE DELCON 2026",
    authors: "Adeeba Ali, Ghufran Alam Siddiqui, Harsh Awasthi, Mariyam Fatima",
    proofLinks: [
      {
        label: "Conference acceptance listing",
        url: "https://www.bits-pilani.ac.in/delcon2026/accepted-papers-delcon-2026/",
      },
    ],
    summary:
      "Feature-level fusion for automated classification of cervical cells.",
    order: 2,
    accent: "sky",
    technology: ["CNN", "Vision Transformer", "Grad-CAM"],
    body: article([
      [
        "Approach",
        "The paper presents a hybrid CNN–Vision Transformer model combining features from four backbones with an MLP classifier and Grad-CAM for interpretability.",
      ],
      [
        "Results",
        "The paper reports 99.34% accuracy and 99.23% F1-score on the SIPaKMeD dataset.",
      ],
    ]),
  },
  {
    _id: "publication-auv",
    slug: "auv-vision-navigation",
    title: "Autonomous Underwater Vehicle Platform with Integrated Perception and Control",
    category: "Presentation",
    date: "2025",
    venue: "IEEE DELCON 2025, Jamia Millia Islamia",
    authors: "AUV-ZHCET Club (Team Presentation)",
    summary:
      "AUV-ZHCET Club team presentation on a four-degree-of-freedom autonomous underwater vehicle integrating hardware, computer vision, and control.",
    order: 3,
    accent: "deep",
    technology: ["Object detection", "SuperPoint", "LightGlue", "PnP", "Autonomous navigation"],
    image: {
      url: "/work/auv-delcon-2025.webp",
      alt: "Three AUV-ZHCET Club members pose with their underwater vehicle at IEEE DELCON 2025.",
      caption: "AUV-ZHCET Club at the IEEE DELCON 2025 Project Exhibition. Photo from the MTS AUV-ZHCET Club LinkedIn post.",
    },
    proofLinks: [
      {
        label: "Club’s LinkedIn post",
        url: "https://www.linkedin.com/posts/mts-auv-zhcet_it-was-an-honor-to-represent-mts-auv-zhcet-share-7390445022812368896-t70s/",
      },
    ],
    body: article([
      [
        "Team presentation",
        "We presented the AUV-ZHCET Club’s four-degree-of-freedom autonomous underwater vehicle at IEEE DELCON 2025 at Jamia Millia Islamia. The presentation covered the full hardware and software platform, including how perception and control work together.",
      ],
      [
        "My contribution",
        "I developed the computer-vision stack for object detection, visual localization, and perception-driven navigation. The localization pipeline used SuperPoint for feature detection, LightGlue for feature matching, and PnP to estimate pose.",
      ],
    ]),
  },
];

const entry = (
  id: string,
  title: string,
  organization: string,
  date: string,
  description: string,
  order: number,
  highlights?: string[],
): TimelineEntry => ({
  _id: id,
  title,
  organization,
  date,
  description,
  order,
  ...(highlights && { highlights }),
});

export const seed: Portfolio = {
  workshops: [
    { _id: "workshop-rc-car", title: "RC Car Workshop", role: "Workshop instructor", description: "A practical workshop for more than 170 participants covering chassis assembly, motor-driver integration, control electronics and testing.", videoUrl: "/workshops/rc-car-workshop.mp4", order: 1 },
    { _id: "workshop-python-robotics", title: "Python for Robotics", role: "Guest lecturer", description: "Taught Python libraries as part of a broader introduction to robotics workshop.", order: 2 },
    { _id: "workshop-ai-glocal", title: "Introduction to AI", role: "Guest lecturer", organization: "Glocal University", description: "Introduced the basic concepts of artificial intelligence to workshop participants.", order: 3 },
    { _id: "workshop-rc-glocal", title: "Hands-on RC Cars", role: "Workshop instructor", organization: "Glocal University", description: "Taught the concepts behind RC cars and guided students as they built their own.", order: 4 },
    {
      _id: "workshop-niot",
      title: "Underwater Vehicles & Mission Planning",
      role: "Workshop instructor",
      organization: "National Institute of Ocean Technology (NIOT)",
      description: "Led a workshop on underwater vehicles and how to plan their missions. Image: AI-generated illustration.",
      image: {
        url: "/workshops/niot-underwater-vehicles.webp",
        alt: "Illustration of an NIOT instructor teaching students with a mission planner waypoint map and diagrams of an AUV and an ROV.",
      },
      order: 5,
    },
  ],
  settings: {
    workshopsTitle: "Workshops & teaching.",
    workshopsIntro: "Sharing ideas and building together.",
    heroPrimaryAction: "Explore my work",
    heroSecondaryAction: "A little about me",
    contactAction: "Say hello",
    archiveExpandAction: "Explore all projects",
    archiveCollapseAction: "Show less",
    educationLabel: "Education",
    awardsLabel: "Awards & service",
    researchLabel: "Research & publications",
    projectsLabel: "Projects",
    experienceLabel: "Experience & leadership",
    aboutLabel: "About me",
    contactLabel: "Get in touch",
    selectedLabel: "Selected projects",
    archiveLabel: "The project archive",
    archiveTitle: "More things I’ve made.",
    experienceIntro:
      "Work shaped by collaboration, curiosity, and a willingness to take ideas into the real world.",
    awardsIntro: "A few milestones from learning and building with others.",
    aboutTitle: "Curious by nature.",
    eyebrow: "RESEARCH · ENGINEERING · ROBOTICS",
    headline: "Building intelligence that understands the world.",
    intro:
      "I’m Harsh, a computer engineering student exploring the intersection of machine learning, computer vision and autonomous systems.",
    availability: "Open to research collaborations",
    researchTitle: "Questions worth exploring.",
    researchIntro:
      "Research at the intersection of perception, learning and the physical world.",
    projectsTitle: "Ideas, made tangible.",
    projectsIntro:
      "A selection of systems I’ve built, from intelligent agents to autonomous vehicles.",
    experienceTitle: "Learning by building.",
    educationTitle: "A foundation in curiosity.",
    awardsTitle: "Recognition along the way.",
    contactTitle: "Let’s start a conversation.",
    contactIntro:
      "Interested in research, collaboration, or a thoughtful conversation about AI? I’d love to hear from you.",
  },
  profile: {
    name: "Harsh Awasthi",
    email: "harsh.awasthik@gmail.com",
    biography:
      "I’m a Computer Engineering student at Aligarh Muslim University interested in intelligent systems that bridge research and practical engineering. My work spans agentic AI, computer vision and autonomous robotics.",
    socialLinks: [
      { label: "GitHub", url: "https://github.com/ctrlxharsh" },
      {
        label: "LinkedIn",
        url: "https://www.linkedin.com/in/harsh-awasthi-746b64277/",
      },
      { label: "X", url: "https://x.com/HarshAwasthik" },
    ],
  },
  projects,
  publications,
  experience: [
    entry(
      "experience-bmw",
      "Incoming AI Engineer Intern",
      "BMW Group · Munich, Germany",
      "Expected 2027",
      "",
      1,
    ),
    entry(
      "experience-andromeida",
      "Technical Intern",
      "Andromeida Maritime Solutions",
      "Jun–Dec 2026",
      "Built a modular AUV/ASV mission planner and developed a coral analysis pipeline using YOLO, SAM 2 and vision transformers. Engineered a Tauri application for local inference.",
      2,
      [
        "Designed a waypoint mission planner for underwater and surface vehicles, using TCP, UDP, WebRTC, and Protocol Buffers to connect the software to vehicle hardware.",
        "Used YOLO to detect coral bleaching, SAM 2 to segment and track corals, and ViT-S to classify them. Aligned frames with Lucas–Kanade optical flow to measure changes.",
        "Built separate batch-image and video workflows in a Tauri desktop app and converted models to ONNX for local inference.",
      ],
    ),
    entry(
      "experience-sourceworx",
      "AI Engineer Intern",
      "SourceworxAI",
      "Nov 2025–Jul 2026",
      "Built agentic systems for operational automation and an on-premise document intelligence pipeline using vLLM, GLM-OCR and Gemma.",
      3,
      [
        "Designed and evaluated components for an enterprise platform that orchestrates agents and lets them choose and run tools. Worked on model fine-tuning and quantization workflows.",
        "Built full-stack agent workflows for nonprofit and social enterprise operations.",
        "Deployed an on-premises pipeline using vLLM, GLM-OCR, and Gemma to extract and structure sensitive records.",
      ],
    ),
    entry(
      "experience-iitbhu",
      "Research Intern",
      "Indian Institute of Technology (BHU)",
      "Dec 2025–Jan 2026",
      "Accelerated remote-sensing preprocessing with PCA and evaluated an existing single-image 3D animal reconstruction approach.",
      4,
      [
        "Used PCA to reduce dimensions and compress features during preprocessing of high-resolution remote sensing imagery.",
        "Evaluated an existing method for reconstructing 3D animals from a single image using SMAL, SD-Fit, and vision transformer features.",
      ],
    ),
    entry(
      "experience-auvlead",
      "Computer Team Lead",
      "AUV-ZHCET Club, Aligarh Muslim University",
      "May 2024–May 2026",
      "Directed 20+ student engineers across perception, navigation and embedded control for autonomous marine vehicles.",
      5,
      [
        "Led more than 20 student engineers across vehicle perception, navigation, and embedded control.",
        "Oversaw system integration, hardware-in-the-loop testing, and collaboration across departments for international robotics competitions.",
      ],
    ),
  ],
  education: [
    entry(
      "education-amu",
      "B.Tech in Computer Engineering",
      "Aligarh Muslim University",
      "2023–2027",
      "Cumulative GPA 8.93 / 10.0",
      1,
    ),
  ],
  awards: [
    entry(
      "award-isro",
      "National Finalist",
      "Bharatiya Antariksh Hackathon · ISRO",
      "2025",
      "Top 28 teams nationally from more than 1,000 applicants.",
      1,
    ),
    entry(
      "award-ssgsa",
      "SSGSA Scholar",
      "Scholarship and mentorship",
      "2026",
      "Recognized for academic and research excellence.",
      2,
    ),
    entry(
      "award-amulate",
      "1st & 2nd Place",
      "AMULATE · BMW Group",
      "2026 & 2025",
      "Recognized for autonomous AI assistants and car recommendation workflows.",
      3,
    ),
    entry(
      "award-ignite",
      "1st Place",
      "Ignite Hackathon · Starlabs",
      "2025",
      "Recognized for NewsSure.",
      4,
    ),
    entry(
      "award-innovation",
      "Best Innovation Award",
      "MTS Tech Symposium · IIT Madras",
      "2025",
      "Recognized for an autonomous underwater vehicle design.",
      5,
    ),
    entry(
      "award-sauvc",
      "Internationally shortlisted",
      "Singapore AUV Challenge",
      "2025 & 2026",
      "Shortlisted among international university teams.",
      6,
    ),
    entry(
      "award-rov",
      "2nd Place",
      "AMU Underwater ROV Challenge",
      "2024",
      "Engineered PID control systems for a four-degree-of-freedom underwater remotely operated vehicle.",
      7,
    ),
    entry(
      "service-workshop",
      "Robotics workshops",
      "Glocal University & Aligarh Muslim University",
      "2025",
      "Led and organized hands-on robotic car workshops for students.",
      8,
    ),
    entry(
      "service-mentor",
      "Mentor",
      "AUV-ZHCET Club",
      "2023",
      "Mentored students on robotics, AI and software engineering projects.",
      9,
    ),
  ],
  skills: [
    entry(
      "skill-ai",
      "AI & machine learning",
      "",
      "",
      "PyTorch · TensorFlow · LangGraph · RAG · OpenCV · Vision Transformers",
      1,
    ),
    entry(
      "skill-robotics",
      "Robotics & systems",
      "",
      "",
      "Jetson · TCP/UDP · WebRTC · Docker · Linux",
      2,
    ),
    entry(
      "skill-programming",
      "Programming & web",
      "",
      "",
      "Python · C/C++ · SQL · React · Next.js · FastAPI",
      3,
    ),
  ],
};
