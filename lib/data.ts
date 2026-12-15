// Everything the site says lives here. Edit this file to change copy.
// Anything in [square brackets] is a placeholder waiting for your real detail.

export const site = {
  name: 'Dibya Rani Saru Magar',
  short: 'Dibya Magar',
  role: 'APPLIED AI Engineer',
  formerRole: 'Full-stack engineer',
  title: 'Software Developer',
  place: 'St. John’s, Newfoundland',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dibyamagar.com',
  // Set NEXT_PUBLIC_CONTACT_EMAIL in .env.local to show your address publicly.
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? '',
  linkedin: 'https://www.linkedin.com/in/dibyaranisarumagar',
  github: 'https://github.com/dibyamgr',
  instagram: 'https://www.instagram.com/[your-handle]',
  resume: '/',
  intro:
    'a software engineer with six years of full-stack experience, now focused on AI: RAG systems, agents and LLM workflows built into real products.',
  summary:
    'Full-stack software developer with 6+ years building modern web applications and backend services in TypeScript/Node.js, Java/Spring Boot and React, with production experience in MongoDB and PostgreSQL.',
  updated: 'November 2026',
};

/** Songs for the site radio. Drop MP3s in public/music and list them here. */
// mood: 'day' marks the song that plays when someone switches to the light theme (with sound on)
export const playlist: { title: string; artist: string; src: string; mood?: 'day' }[] = [
  { title: 'I See The Light', artist: 'Mandy Moore', src: '/music/I See The Light.mp3', mood: 'day' },
];

export type Metric = { v: string; l: string };

export type Camp = {
  slug: string;
  n: number;
  company: string;
  role: string;
  when: string;
  where: string;
  camp: string; // name of the camp on Everest
  altitude: string;
  lead: string;
  highlights: string[];
  metrics: Metric[];
  stack: string[];
  quote: string;
  arch?: { label: string; sub: string; accent?: boolean }[];
  remote?: boolean
  site?: string; // the company's website: shows a "visit" link when set
};

// Straight from the résumé, oldest first: the climb goes up through time.
export const camps: Camp[] = [
  {
    slug: 'cedar-gate',
    site: 'https://www.cedargate.com',
    n: 1,
    company: 'Cedar Gate Technologies',
    role: 'Software Engineer',
    when: 'Dec 2019 – Jan 2022',
    where: 'Greenwich, CT',
    camp: 'Base Camp',
    altitude: '5,364 m',
    lead: 'Healthcare data integrations, analytics and care-management applications.',
    highlights: [
      'Built Java/Spring Boot microservices and REST APIs with PostgreSQL and IBM MQ for asynchronous healthcare data integrations and analytics workflows.',
      'Optimized PostgreSQL data access and query strategies, with Redis caching, for analytics-driven healthcare applications.',
      'Developed React/TypeScript front-end modules for care-management, healthcare analytics and operational reporting applications.',
      'Implemented REST API integrations with authentication workflows and role-based access controls for customer integrations and controlled data access.',
      'Supported containerized deployments on AWS with Docker, Kubernetes, OpenShift and CI/CD pipelines.',
    ],
    metrics: [],
    stack: ['Java', 'Spring Boot', 'PostgreSQL', 'IBM MQ', 'Redis', 'React', 'TypeScript', 'Kubernetes', 'OpenShift', 'AWS'],
    quote: 'Every summit starts with one slightly terrifying first commit.',
  },
  {
    slug: 'portpro',
    site: 'https://www.portpro.io',
    n: 2,
    company: 'PortPro Technologies',
    role: 'Software Engineer',
    when: 'Feb 2022 – Aug 2024',
    where: 'Kearny, NJ',
    camp: 'Camp I',
    altitude: '6,065 m',
    lead: 'Scheduling, tracking and customer integrations for 500+ trucking companies across the USA, Canada and Europe.',
    highlights: [
      'Built Node.js/TypeScript backend services and REST APIs integrating scheduling, tracking and customer systems for 500+ trucking companies across the USA, Canada and Europe.',
      'Wrote the specification and design documents for the appointment scheduling system, then introduced Temporal workflow orchestration for its stateful, multi-step scheduling, contributing to a 60% reduction in appointment conflicts.',
      'Designed MongoDB collections and schemas for operational data, and reduced query latency by 40% for time-series and operational workloads by optimizing MongoDB, TimescaleDB and Redis usage.',
      'Investigated and resolved production incidents and API integration issues across frontend and backend cloud services, working with operations and customer teams.',
      'Built event-driven real-time services with Apache Kafka, Redis and WebSockets to push live updates across integrated systems.',
      'Implemented AWS S3 object storage for appointment screenshots and audit assets, giving operations a durable, retrievable audit trail.',
      'Wrote and maintained automated tests with Jest and React Testing Library for React/TypeScript web applications.',
      'Managed AWS infrastructure and deployments with Terraform, Docker and CI/CD pipelines.',
    ],
    metrics: [
      { v: '60%', l: 'fewer conflicts' },
      { v: '40%', l: 'lower latency' },
      { v: '500+', l: 'trucking companies' },
    ],
    stack: ['Node.js', 'TypeScript', 'Temporal', 'Kafka', 'MongoDB', 'TimescaleDB', 'Redis', 'WebSockets', 'AWS S3', 'Terraform', 'Jest'],
    quote: 'Slow is smooth. Smooth is fast. Fast is fewer pages at 3 a.m.',
    arch: [
      { label: 'Dispatch UI', sub: 'React · TypeScript' },
      { label: 'Booking services', sub: 'Node.js · REST APIs' },
      { label: 'Temporal workflows', sub: 'Stateful appointment scheduling', accent: true },
      { label: 'Events', sub: 'Kafka · Redis · WebSockets' },
      { label: 'Data', sub: 'MongoDB · TimescaleDB · S3' },
    ],
  },
  {
    slug: 'angler',
    site: 'https://www.anglersolutions.ca/', // add the website
    n: 4,
    company: 'Angler Solutions',
    role: 'Software Engineer Intern',
    when: 'Jun 2025 – Aug 2025',
    where: 'St. John’s, NL',
    camp: 'Camp III',
    altitude: '7,162 m',
    lead: 'Energy-model reporting, made 98% faster.',
    highlights: [
      'Refactored report rendering for an energy-modelling application from sequential to parallel processing, cutting generation time from 107 s to 2.1 s (~98% faster).',
      'Integrated the Jira Service Desk API to open support tickets automatically from user submissions and from failed simulations, attaching the input JSON and key parameters for debugging.',
      'Built an interactive heatmap comparing hourly wind speed and energy production across multiple sites, with delta calculations to expose differences over time.',
    ],
    metrics: [
      { v: '98%', l: 'faster reports' },
      { v: '2.1 s', l: 'down from 107 s' },
    ],
    stack: ['TypeScript', 'React', 'Python', 'Jira API', 'Heatmaps'],
    quote: 'It always seems impossible until it’s done. — Nelson Mandela',
  },
  {
    slug: 'global-maritime',
    site: 'https://www.globalmaritime.com',
    n: 5,
    company: 'Global Maritime',
    role: 'Frontend Developer Intern',
    when: 'Oct 2025 – Dec 2025',
    where: 'St. John’s, NL',
    camp: 'Camp IV',
    altitude: '7,950 m',
    lead: 'A deck planner for FPSO vessels.',
    highlights: [
      'Built an interactive Deck Optimizer web application for FPSO vessel management in HTML5 Canvas, with real-time layout rendering, collision detection and zone-based container placement.',
      'Designed 3D container layouts in SVG and 2D vessel deck views in CSS for cargo planning, and integrated Leaflet.js maps with zoom-based switching between map and canvas modes.',
      'Integrated the canvas front end with a Flask/Jinja2 backend for real-time data synchronization.',
    ],
    metrics: [],
    stack: ['HTML5 Canvas', 'SVG', 'CSS', 'Leaflet.js', 'Flask', 'Jinja2', 'TypeScript'],
    quote: 'It is not the mountain we conquer, but ourselves. — Edmund Hillary',
  },
  {
    slug: 'skill-squirrel',
    site: 'https://skillsquirrel.com', // add the website
    n: 3,
    company: 'Skill Squirrel',
    role: 'Full Stack Java Developer (Part-time)',
    when: 'Nov 2025 – Oct 2026',
    where: 'Remote',
    camp: 'Camp II',
    altitude: '6,400 m',
    lead: 'Candidate onboarding, credential verification and employer workflows.',
    highlights: [
      'Built Spring Boot backend services and REST APIs for candidate onboarding, credential verification, employer workflows and profile management, using PostgreSQL as the relational data store.',
      'Developed React/Next.js and TypeScript front ends for candidate, employer and admin workflows, secured with JWT authentication and role-based permissions.',
      'Improved API responsiveness and production reliability through query optimization, Redis caching and asynchronous processing; deployed to AWS with Docker and CI/CD pipelines.',
      'Used Claude Code daily for implementation, refactoring and test writing on Spring Boot and React features, reviewing and running tests on every generated change before merging.',
      'Worked with product and business stakeholders to troubleshoot integration issues and resolve production defects in live platform features.',
    ],
    metrics: [],
    stack: ['Java', 'Spring Boot', 'PostgreSQL', 'React', 'Next.js', 'TypeScript', 'JWT', 'Redis', 'AWS', 'Docker', 'Claude Code'],
    quote: 'The mountain doesn’t care about your title. Pack light, keep climbing.',
  },
];

export const skills: { group: string; icon: string; items: string[] }[] = [
  { group: 'Languages', icon: 'code', items: ['TypeScript', 'JavaScript', 'Java', 'Python', 'SQL'] },
  { group: 'Backend & APIs', icon: 'server', items: ['Node.js', 'Express', 'Spring Boot', 'Flask', 'REST APIs', 'WebSockets', 'Apache Kafka', 'Temporal'] },
  { group: 'Frontend & visualization', icon: 'eye', items: ['React', 'Next.js', 'Redux Toolkit', 'HTML5 Canvas', 'SVG', 'Leaflet.js'] },
  { group: 'Databases', icon: 'db', items: ['PostgreSQL', 'pgvector', 'MongoDB', 'TimescaleDB', 'Redis', 'DynamoDB'] },
  { group: 'Cloud & delivery', icon: 'cloud', items: ['AWS (EC2, S3, SQS, Lambda, CloudWatch)', 'Terraform', 'Docker', 'GitHub Actions', 'CI/CD'] },
  { group: 'AI engineering', icon: 'spark', items: ['RAG', 'Embeddings & vector search', 'LLM agents', 'Tool use & MCP', 'Evals', 'OpenAI API', 'Anthropic API'] },
  { group: 'Testing', icon: 'check', items: ['Jest', 'React Testing Library', 'Playwright'] },
  { group: 'AI-assisted dev', icon: 'spark', items: ['Claude Code', 'Cursor', 'GitHub Copilot'] },
];

export type Area = 'ai' | 'backend' | 'web' | 'data';
export const areas: { id: Area | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'ai', label: 'AI / ML' },
  { id: 'backend', label: 'Backend & APIs' },
  { id: 'web', label: 'Web & Apps' },
  { id: 'data', label: 'Data' },
];

export type Project = {
  slug: string;
  peak: string;
  eyebrow: string;
  areas: Area[];
  tags: string[];
  title: string;
  text: string;
  metrics: Metric[];
  demo?: string;
  code?: string;
  lang: string;
  status?: string;
  featured?: boolean;
  // ---- case-study page: every section is optional and only shows when filled in ----
  tagline?: string; // one line that makes someone want to keep reading
  context?: { label: string; value: string }[]; // course, timeline, team, role…
  links?: { label: string; href: string }[]; // extra links (backend repo, docs…)
  glance?: Metric[]; // "at a glance" numbers
  problem?: string;
  approach?: string;
  flow?: { title: string; text: string; where?: string }[]; // step-by-step walkthrough
  features?: { title: string; text: string }[];
  stack?: { group: string; items: string[] }[];
  layers?: { name: string; what: string }[]; // architecture, top to bottom
  api?: { method: string; path: string; what: string }[];
  decisions?: { title: string; why: string }[];
  challenges?: { title: string; text: string }[]; // what was hard, honestly
  lessons?: string[];
  note?: string; // the handwritten field note at the end, in your own voice
  next?: string[]; // what I'd build next
  company?: { name: string; site?: string; private?: boolean }; // built at a job: shows a "Company project" badge
  report?: { href: string; label?: string; size?: string }; // optional download (put the PDF in public/reports/)
  diagram?: { src: string; alt: string; caption?: string }; // optional architecture image (public/images/projects/)
  gallery?: { src: string; alt: string; caption?: string }[]; // optional screenshots (public/images/projects/)
  citations?: { text: string; href?: string }[]; // data & paper references
};

// Case studies are written from each repo's README and code. The `note` and `lessons`
// are drafts in your voice: read them and make them yours.
export const projects: Project[] = [
  {
    slug: 'brain-atlas-3d-tumour-mapping',
    peak: 'Makalu',
    eyebrow: 'AI / ML · Medical imaging',
    featured: true,
    areas: ['ai', 'web'],
    tags: ['PyTorch', 'MONAI', 'SegResNet', 'React', 'three.js'],
    title: 'Brain Atlas: 3D Tumour Mapping',
    text: 'I trained a 3D deep-learning model on 484 real brain MRIs that outlines tumours with 87% overlap with expert radiologists on patients it has never seen, and built an interactive 3D web viewer to explore its predictions.',
    metrics: [
      { v: '87%', l: 'whole-tumour Dice' },
      { v: '484', l: 'brain MRIs' },
      { v: '~7 mm', l: 'edge error' },
    ],
    code: `${site.github}/brain-atlas-3d-tumour-mapping`,
    lang: 'Python',
    tagline: 'A model I trained from scratch outlines brain tumours almost as well as expert radiologists, and you can walk around its answer in 3D.',
    context: [
      { label: 'Type', value: 'Deep learning + 3D web app' },
      { label: 'Data', value: 'Medical Segmentation Decathlon Task01 (BraTS 2016/17), CC BY-SA 4.0' },
      { label: 'Model', value: 'SegResNet (MONAI), trained end to end' },
      { label: 'Training', value: '50 epochs · ~10 hours on Kaggle’s free GPU' },
      { label: 'Note', value: 'Educational project, not a medical device' },
    ],
    glance: [
      { v: '87%', l: 'overlap with experts (Dice, 74 unseen patients)' },
      { v: '~7 mm', l: 'typical edge error' },
      { v: '4.7M', l: 'model parameters' },
      { v: '<7%', l: 'typical tumour-volume error' },
      { v: '49% → 87%', l: 'no-AI baseline vs my model' },
    ],
    gallery: [
      { src: '/images/projects/brain-atlas-realistic-cut.webp', alt: 'Brain Atlas web app: a realistic 3D brain cut open to show the tumour, with linked MRI slices and a measurements panel', caption: 'A realistic 3D brain cut open to show the tumour, with linked slices and measurements' },
      { src: '/images/projects/brain-atlas-test-results.webp', alt: 'Box plots of test Dice for whole tumour, tumour core and enhancing tumour against a no-AI baseline, and a scatter plot of model vs expert tumour volume hugging the diagonal', caption: 'Final exam, 74 unseen patients: the model (WT ≈ 0.89 median Dice) far ahead of the no-AI baseline (≈ 0.49), and tumour sizes that track the experts’ almost on the diagonal' },
      { src: '/images/projects/brain-atlas-test-examples.webp', alt: 'Expert labels next to model predictions for the worst (Dice 0.64), typical (0.89) and best (0.96) test patients', caption: 'Experts vs model on unseen patients: worst (0.64), typical (0.89) and best (0.96)' },
      { src: '/images/projects/brain-atlas-learning-curves.webp', alt: 'Training Dice loss falling from 0.8 to about 0.13 over 50 epochs, and validation Dice rising and levelling off near 0.84 whole tumour, 0.79 tumour core and 0.75 enhancing tumour', caption: 'Training: loss drops from 0.80 to ~0.13 while validation Dice climbs and holds steady, with no overfitting' },
      { src: '/images/projects/brain-atlas-prediction-vs-experts.webp', alt: 'Model prediction compared with the expert labels, coloured as match, false alarm and missed', caption: 'Prediction vs experts: match, false alarm and missed voxels' },
      { src: '/images/projects/brain-atlas-lobe-labels.webp', alt: 'Brain lobes coloured on the MRI slices with lobe names in the 3D view', caption: 'Brain lobes on the slices and in 3D: where is the tumour?' },
      { src: '/images/projects/brain-atlas-volume-view.webp', alt: 'NiiVue see-through volume render of the MRI scan', caption: 'Volume view: a see-through render of the whole scan' },
      { src: '/images/projects/brain-atlas-mri-types.webp', alt: 'One slice of patient BRATS_001 in the four MRI types: FLAIR, T1, T1 with contrast and T2', caption: 'The model’s input: the same slice in all 4 MRI types (FLAIR, T1, T1 + contrast, T2)' },
      { src: '/images/projects/brain-atlas-expert-labels.webp', alt: 'FLAIR slice next to the same slice with the expert tumour labels overlaid in yellow, red and cyan', caption: 'The answer key: experts’ tumour labels the model learned from (oedema, non-enhancing core, enhancing tumour)' },
    ],
    problem: 'Outlining a brain tumour on an MRI by hand takes an expert a long time, and a tumour is only 1–2% of the brain. I wanted a model that draws it automatically, and a way for anyone to see, in 3D, where it agrees and disagrees with the experts.',
    approach: 'Think of it as teaching a student with an answer key. 484 brain scans, each with 4 MRI types (FLAIR, T1, T1 + contrast, T2) plus the experts’ drawing of the tumour. Patients were split into 338 to learn from, 72 for practice quizzes (keep the best version) and 74 locked away for the final exam, never seen during training. On that final exam the model’s whole-tumour outline overlaps the experts’ by 87% (Dice 0.87) with a typical edge error of about 7 mm: close to well-performing published models and far ahead of a no-AI rule (49%).',
    flow: [
      { title: 'Cut a cube', text: 'Take a 128×128×128 cube from a scan, about half the time centred on the tumour, because tumours are only 1–2% of the brain.' },
      { title: 'Guess', text: 'SegResNet predicts which voxels are tumour, as 3 maps: whole tumour, tumour core and enhancing tumour.' },
      { title: 'Grade', text: 'Compare the guess with the experts’ drawing using Dice loss (how much the two overlap).' },
      { title: 'Nudge', text: 'Adjust the model’s 4.7 million internal numbers slightly so the next guess is a bit better. Repeat thousands of times.' },
      { title: 'Quiz & keep the best', text: '50 rounds over all 338 patients (~10 hours on Kaggle). After each round, score the 72 practice patients and keep the best version as best_model.pt.' },
      { title: 'Final exam', text: 'Score the 74 held-out patients once: 87% whole-tumour overlap with the experts and about 7 mm typical edge error.' },
    ],
    features: [
      { title: 'Pick a case or upload your own', text: 'Load a sample or your own 4-channel MRI (.nii.gz) and switch between FLAIR, T1, T1 + contrast and T2.' },
      { title: '4 views', text: 'MRI only, expert labels, model prediction, and prediction vs experts (match / false alarm / missed).' },
      { title: 'Realistic 3D', text: 'A lit, folded brain surface in three.js: rotate it, see the tumour through a glass brain, or cut it open from any side.' },
      { title: 'Linked slices', text: 'Axial, coronal and sagittal views; click a point in 3D and the slices jump to it.' },
      { title: 'Numbers', text: 'Tumour volume in mL and Dice score for each tumour region.' },
      { title: 'Brain lobes', text: 'Lobe colours on the slices, lobe names in 3D, and roughly where the tumour sits.' },
    ],
    stack: [
      { group: 'Model', items: ['PyTorch', 'MONAI', 'SegResNet', 'Dice loss', 'Kaggle GPU'] },
      { group: 'Backend', items: ['Python', 'FastAPI', 'NiBabel'] },
      { group: 'Frontend', items: ['React', 'three.js', 'NiiVue', 'Vite'] },
      { group: 'Desktop', items: ['PyVista'] },
    ],
    layers: [
      { name: 'Data', what: '484 MRIs · 4 channels + expert labels · 338 / 72 / 74 split' },
      { name: 'Model', what: 'SegResNet · shrinks to see “what”, grows back to draw “where”' },
      { name: 'Inference', what: 'Python backend serves scans, predictions and measurements' },
      { name: 'Viewer', what: 'React + three.js 3D brain, linked slices, lobe atlas' },
    ],
    decisions: [
      { title: 'Tumour-centred sampling', why: 'Tumours are only 1–2% of the brain, so about half the training cubes are centred on the tumour or the model learns to predict “no tumour”.' },
      { title: 'Dice loss', why: 'It measures overlap directly, so tiny tumours count as much as the huge background.' },
      { title: 'A locked test set', why: '74 patients were never touched during training, so the 87% is an honest score on unseen patients.' },
    ],
    challenges: [
      { title: 'Where it is weaker', text: 'Very small tumours, patients with no active (enhancing) tumour, and occasional stray specks far from the tumour. I know how to fix these: connected-component clean-up and better sampling of small cases.' },
    ],
    lessons: [
      'Close to published good models and far better than a no-AI rule (49%): a free GPU and a careful pipeline go a long way.',
      'Tumour size is usually within 7% of the experts’, which matters as much as the overlap score.',
    ],
    citations: [
      { text: 'Antonelli M. et al. The Medical Segmentation Decathlon. Nature Communications 13, 4128 (2022).', href: 'https://doi.org/10.1038/s41467-022-30695-9' },
      { text: 'Simpson A. L. et al. A large annotated medical image dataset for the development and evaluation of segmentation algorithms. arXiv:1902.09063 (2019).', href: 'https://arxiv.org/abs/1902.09063' },
      { text: 'Menze B. H. et al. The Multimodal Brain Tumor Image Segmentation Benchmark (BRATS). IEEE Transactions on Medical Imaging 34, 1993–2024 (2015).', href: 'https://doi.org/10.1109/TMI.2014.2377694' },
      { text: 'Bakas S. et al. Advancing The Cancer Genome Atlas glioma MRI collections with expert segmentation labels and radiomic features. Scientific Data 4, 170117 (2017).', href: 'https://doi.org/10.1038/sdata.2017.117' },
      { text: 'Myronenko A. 3D MRI brain tumor segmentation using autoencoder regularization (SegResNet). arXiv:1810.11654 (2018).', href: 'https://arxiv.org/abs/1810.11654' },
      { text: 'Rohlfing T. et al. The SRI24 multichannel atlas of normal adult human brain structure. Human Brain Mapping 31, 798–819 (2010).', href: 'https://doi.org/10.1002/hbm.20906' },
      { text: 'Shattuck D. W. et al. Construction of a 3D probabilistic atlas of human cortical structures. NeuroImage 39, 1064–1080 (2008).', href: 'https://doi.org/10.1016/j.neuroimage.2007.09.031' },
      { text: 'Data: Medical Segmentation Decathlon, Task01_BrainTumour, via the AWS Registry of Open Data, licensed CC BY-SA 4.0. Educational project, not a medical device.', href: 'https://registry.opendata.aws/msd/' },
    ],
    next: ['Remove stray specks far from the main tumour', 'Better handling of very small and non-enhancing tumours'],
  },  {
    slug: 'student-support-chatbot',
    peak: 'Everest',
    eyebrow: 'University projects · AI',
    areas: ['ai', 'web', 'backend'],
    tags: ['Gemini 2.0 Flash', 'LangChain', 'React', 'Node.js', 'pgvector'],
    title: 'MUN AI Chatbot',
    text: 'A 24/7 assistant for Memorial University: an embeddable chat widget that streams answers about programs, tuition and funding from Google Gemini, plus an admin dashboard where staff manage the FAQs behind it.',
    metrics: [],
    demo: 'https://ai-powered-chatbot-frontend.vercel.app/',
    code: 'https://github.com/dibyamgr/ai-powered-chatbot-frontend',
    lang: 'JavaScript',
    featured: true,
    tagline: 'What if every student question at 2 a.m. got an answer in seconds, from a bot that knows MUN’s own programs?',
    context: [
      // { label: 'Course', value: 'ENGI 9837 · Software Engineering capstone' },
      { label: 'Where', value: 'Memorial University of Newfoundland' },
      { label: 'When', value: 'Sep – Dec 2025' },
      { label: 'Ships as', value: 'Chat widget + admin dashboard + REST API' },
    ],
    glance: [
      { v: '2', l: 'apps: widget + admin' },
      { v: '10', l: 'REST endpoints' },
      { v: 'Live', l: 'streamed answers' },
      { v: '24 h', l: 'chats survive a refresh' },
    ],
    problem: 'Prospective and current students ask the same questions (which program fits me, what does it cost, is there funding, when is the deadline) at all hours. The answers are spread across dozens of university pages, and staff spend their days answering repeats by email.',
    approach: 'A chat widget that drops onto any MUN page, asks who you are so it can tailor its answers, then streams replies from Gemini 2.0 Flash through a LangChain-powered Express API. The model is primed with MUN’s program catalogue, and staff keep the knowledge current from an admin dashboard backed by Postgres.',
    flow: [
      { title: 'Consent first', text: 'The widget opens on a short privacy notice. Nothing is collected until the student says yes.', where: 'PrivacyConsent.jsx' },
      { title: 'Who’s asking?', text: 'A quick form (name, email, country, student ID if they have one). Prospective students then pick a program area, so answers start in the right place.', where: 'ProspectiveStudentForm.jsx · ProgramSelector.jsx' },
      { title: 'Ask anything', text: 'Tap a quick action (Course Registration, Thesis Submission, Student Employment, Graduation) or type freely. The widget POSTs the prompt and a session ID to /api/chat.', where: 'QuickActions.jsx → POST /api/chat' },
      { title: 'Build the context', text: 'Express loads that session’s chat history and wraps the question in a system prompt that already contains MUN’s program catalogue.', where: 'aiController.js · ai/prompts.js · data/programs.js' },
      { title: 'Stream the answer', text: 'LangChain calls Gemini 2.0 Flash and streams tokens back. The browser reads the stream chunk by chunk and renders Markdown as it arrives, so the answer appears to type itself.', where: 'ReadableStream + TextDecoder · react-markdown' },
      { title: 'Remember the chat', text: 'The conversation, stage and session ID are saved in the browser for 24 hours, so a refresh doesn’t wipe it. “Reset” clears it on both sides via /api/clear.', where: 'localStorage · POST /api/clear' },
    ],
    features: [
      { title: 'Embeddable widget', text: 'A floating chat bubble in MUN colours that can sit on any page. The demo shows it on a mock MUN graduate-studies site.' },
      { title: 'Streaming Markdown answers', text: 'Answers render token by token with lists, links and tables via react-markdown + GFM.' },
      { title: 'Admin dashboard', text: 'Overview stats, a query inbox with priorities, email replies, and full FAQ management.' },
      { title: 'Bulk FAQ import & export', text: 'Staff upload a CSV of questions and answers (with categories, tags and links) instead of typing them one by one.' },
      { title: 'Interactive API docs', text: 'Every route is documented in Swagger UI at /api-docs, so the frontend and backend could be built in parallel.' },
      { title: 'Ready for real retrieval', text: 'pgvector columns plus embedding and scraping hooks are in place for indexing MUN’s web pages next.' },
    ],
    stack: [
      { group: 'Frontend', items: ['React 19', 'Vite 7', 'Material UI 7', 'Tailwind CSS 4', 'Zustand', 'React Router 7', 'react-markdown + GFM', 'Axios'] },
      { group: 'Backend', items: ['Node.js 18+', 'Express', 'Swagger UI'] },
      { group: 'AI', items: ['LangChain', '@langchain/google-genai', 'Gemini 2.0 Flash'] },
      { group: 'Data', items: ['PostgreSQL 15', 'pgvector', 'Prisma ORM'] },
      { group: 'Delivery', items: ['Docker (multi-stage + nginx)', 'docker compose', 'GitHub Actions', 'Vercel'] },
    ],
    layers: [
      { name: 'Chat widget', what: 'React + MUI · consent → form → chat · streams Markdown' },
      { name: 'Admin dashboard', what: 'Overview, query inbox, FAQ CRUD, CSV import/export' },
      { name: 'REST API', what: 'Express on Vercel serverless · Swagger at /api-docs' },
      { name: 'AI layer', what: 'LangChain → Gemini 2.0 Flash · system prompt + program catalogue + session memory' },
      { name: 'Data', what: 'Prisma → PostgreSQL + pgvector · FAQ, Conversation, Message, Document…' },
    ],
    api: [
      { method: 'POST', path: '/api/chat', what: 'Stream an answer for { prompt, sessionId }' },
      { method: 'POST', path: '/api/clear', what: 'Forget a session’s chat history' },
      { method: 'GET', path: '/api/faq', what: 'List FAQs, filtered by category, status or search' },
      { method: 'POST', path: '/api/faq', what: 'Create a FAQ' },
      { method: 'GET', path: '/api/faq/:id', what: 'Read one FAQ (and count the view)' },
      { method: 'PUT', path: '/api/faq/:id', what: 'Update a FAQ' },
      { method: 'DELETE', path: '/api/faq/:id', what: 'Delete a FAQ' },
      { method: 'POST', path: '/api/import', what: 'Bulk-create FAQs from a CSV' },
      { method: 'POST', path: '/api/embed', what: 'Embedding hook (next: write vectors to pgvector)' },
      { method: 'POST', path: '/api/scrape', what: 'Ingestion hook (next: crawl MUN pages)' },
    ],
    decisions: [
      { title: 'Stream instead of wait', why: 'A full answer can take seconds. Streaming shows the first words almost immediately, which makes the bot feel fast even when it isn’t.' },
      { title: 'Gemini 2.0 Flash behind LangChain', why: 'Flash is quick and cheap for chat. LangChain keeps the model swappable: moving to OpenAI is a config change, not a rewrite.' },
      { title: 'Catalogue in the prompt before full RAG', why: 'The most common questions are about programs. Putting the catalogue in the system prompt answered them well on day one, while the retrieval pipeline was still being built.' },
      { title: 'One database for everything', why: 'Postgres with pgvector holds FAQs, conversations and (soon) embeddings: one backup, one connection string, no separate vector service.' },
      { title: 'A widget, not a website', why: 'Students ask questions where they already are. A drop-in widget meets them on the page they’re reading.' },
      { title: 'Ask for consent before data', why: 'The bot collects names and emails, so the privacy notice comes first, not buried in a footer.' },
    ],
    challenges: [
      { title: 'Memory on serverless', text: 'Chat history lives in an in-memory Map, which works on one server. On Vercel, each request can land on a different instance, so the next step is storing Conversation and Message rows in Postgres.' },
      { title: 'Reading a stream in React', text: 'Appending chunks to state as they arrive, without re-rendering the whole chat or losing the last chunk, took a few rewrites of the message loop.' },
      { title: 'Keeping CORS honest', text: 'Every new frontend URL (local, preview, production) had to be added to the API’s allowlist, which is how I learned to keep it in one place.' },
    ],
    lessons: [
      'Perceived speed is a feature. Streaming changed how the bot felt more than any prompt tweak did.',
      'Most of a chatbot isn’t the model. It’s the consent screen, the form, the admin tools and the CI that keeps it deployable.',
      'Writing the API contract first (Swagger) let the frontend and backend move in parallel.',
      'Design for many servers from the start: state in memory is a shortcut that serverless takes away.',
    ],
    note: 'I started this thinking the hard part would be the AI. It turned out to be everything around it: earning trust before asking for an email, giving staff a way to fix a wrong answer without touching code, and making a stream of tokens feel like a conversation. The model is one line of config. The product is everything else.',
    next: [
      'Wire the embed and scrape hooks into real retrieval over MUN’s web pages (pgvector).',
      'Persist chat memory in Postgres so it works across serverless instances.',
      'Add integration tests (supertest + Vitest) to the CI pipeline.',
      'Use FAQ view counts to show staff which answers matter most.',
    ],
  },
  {
    slug: 'portpro-appointment-system',
    peak: 'Lhotse',
    eyebrow: 'Backend · Workflows',
    areas: ['backend'],
    tags: ['Temporal', 'Node.js', 'TypeScript', 'Kafka', 'MongoDB'],
    title: 'Appointment Scheduling System',
    text: 'The multi-region appointment management and tracking platform I led at PortPro, used by 500+ trucking companies across the USA, Canada and Europe.',
    metrics: [],
    lang: 'TypeScript',
    featured: true,
    company: { name: 'PortPro Technologies', site: 'https://www.portpro.io', private: true },
    tagline: 'Thousands of trucks, hundreds of terminals, one rule: never book two trucks into the same slot.',
    context: [
      { label: 'Where', value: 'PortPro Technologies · Kearny, NJ (remote)' },
      { label: 'When', value: 'Feb 2022 – Aug 2024' },
      { label: 'Role', value: 'Software Engineer · led the project end to end' },
      { label: 'Used by', value: '500+ trucking companies · USA, Canada, Europe' },
    ],
    glance: [
      { v: '60%', l: 'fewer appointment conflicts' },
      { v: '40%', l: 'lower query latency' },
      { v: '500+', l: 'trucking companies' },
      { v: '3', l: 'regions: US, Canada, Europe' },
    ],
    problem: 'Booking a pickup or drop-off is a long, multi-step process that talks to terminals, tracking and customer systems, any of which can be slow or fail halfway. When a step failed mid-booking, appointments ended up double-booked or half-made, and dispatchers found out the hard way.',
    approach: 'I wrote the specification and design documents, then moved the stateful, multi-step scheduling into Temporal workflows so every booking either finishes or retries cleanly. Node.js/TypeScript services and REST APIs connect scheduling, tracking and customer systems, and Kafka, Redis and WebSockets push live updates to dispatchers.',
    flow: [
      { title: 'Request a slot', text: 'A dispatcher books an appointment from the web app; the booking service validates it and starts a workflow.', where: 'REST API · Node.js / TypeScript' },
      { title: 'Orchestrate the booking', text: 'A Temporal workflow runs each step in order, checking availability and talking to the external systems, and keeps its state even if a service restarts.', where: 'Temporal workflow' },
      { title: 'Retry, don’t double-book', text: 'When a step fails, Temporal retries it instead of leaving a half-made booking behind: the main reason conflicts dropped 60%.', where: 'Temporal retries + activities' },
      { title: 'Broadcast the change', text: 'Every status change is published as an event and pushed live to dispatchers’ screens.', where: 'Kafka · Redis · WebSockets' },
      { title: 'Keep the evidence', text: 'Appointment screenshots and audit assets go to S3, so operations can always see what was booked and when.', where: 'AWS S3 audit trail' },
    ],
    features: [
      { title: 'Multi-region scheduling', text: 'Appointment management and logistics tracking across the USA, Canada and Europe.' },
      { title: 'Durable workflows', text: 'Stateful, multi-step bookings on Temporal that survive failures and restarts.' },
      { title: 'Live updates', text: 'Event-driven services on Kafka, Redis and WebSockets keep every screen current.' },
      { title: 'Audit trail', text: 'Screenshots and audit assets stored in S3 for operations and customer teams.' },
      { title: 'Faster data', text: 'MongoDB, TimescaleDB and Redis tuned for time-series and operational workloads.' },
      { title: 'Tested and automated', text: 'Jest and React Testing Library tests; infrastructure in Terraform, shipped through Docker and CI/CD.' },
    ],
    stack: [
      { group: 'Backend', items: ['Node.js', 'TypeScript', 'REST APIs', 'Temporal'] },
      { group: 'Real time', items: ['Apache Kafka', 'Redis', 'WebSockets'] },
      { group: 'Data', items: ['MongoDB', 'TimescaleDB', 'Redis', 'AWS S3'] },
      { group: 'Frontend', items: ['React', 'TypeScript', 'Jest', 'React Testing Library'] },
      { group: 'Delivery', items: ['AWS', 'Terraform', 'Docker', 'CI/CD'] },
    ],
    layers: [
      { name: 'Dispatch UI', what: 'React · TypeScript' },
      { name: 'Booking services', what: 'Node.js · TypeScript · REST APIs' },
      { name: 'Temporal workflows', what: 'Stateful, multi-step appointment scheduling' },
      { name: 'Events', what: 'Kafka · Redis · WebSockets' },
      { name: 'Data', what: 'MongoDB · TimescaleDB · Redis · S3' },
    ],
    decisions: [
      { title: 'Design documents before code', why: 'Scheduling touches many systems and teams. Writing the specification first let everyone agree on the states a booking can be in before anything was built.' },
      { title: 'Temporal for stateful scheduling', why: 'A booking is a long-running, multi-step process that calls unreliable systems. Temporal keeps each one’s state and retries failed steps, instead of us hand-rolling queues and recovery code.' },
      { title: 'Events instead of polling', why: 'Kafka, Redis and WebSockets push changes the moment they happen, so dispatchers don’t act on stale schedules.' },
      { title: 'The right store for each shape of data', why: 'MongoDB for operational records, TimescaleDB for time-series, Redis for hot reads: together they cut query latency by 40%.' },
    ],
    lessons: [
      'Most double-bookings weren’t logic bugs: they were half-finished processes. Durable workflows fixed a whole class of problems at once.',
      'Writing the design document first is leadership: it’s how a team agrees on what “done” means.',
      'Real-time is a product feature, not a technical one: dispatchers trust a screen that updates itself.',
    ],
    note: '[Draft: what did leading this project teach you? A moment, a decision, or a lesson you still use.]',
    // report: { href: '/reports/portpro-appointment-system.pdf', label: 'Download the design summary', size: 'PDF' },
    // diagram: { src: '/images/projects/portpro-architecture.webp', alt: 'Describe the diagram', caption: 'How a booking flows' },
  },
  {
    slug: 'computing-history-agent',
    peak: 'Annapurna',
    eyebrow: 'AI agent',
    areas: ['ai'],
    tags: ['AI agent', 'Azure AI Foundry', 'OpenAI', 'Node.js'],
    title: 'Computing History Agent',
    text: 'An AI agent that explores the history of computing, from early mechanical calculators to modern AI, and answers questions in plain language.',
    metrics: [],
    code: `${site.github}/computing-history-ai-agent`,
    lang: 'Python',
    tagline: 'Who invented the first programmable computer? Ask the agent, then follow the timeline it hands you.',
    context: [
      { label: 'Type', value: 'Personal project' },
      { label: 'Built on', value: 'Azure AI Foundry + OpenAI models' },
    ],
    problem: 'General chatbots blur dates, names and inventions in computing history, and a single answer rarely shows how one idea led to the next.',
    approach: 'An agent built on Azure AI Foundry with OpenAI models that answers in plain language and organises what it knows into a timeline of people, machines, languages and milestones.',
    flow: [
      { title: 'Ask', text: 'A natural-language question, like “How did UNIX influence modern operating systems?”' },
      { title: 'Reason', text: 'The agent works out the era, the people and the inventions involved.' },
      { title: 'Answer on a timeline', text: 'The reply is grounded in a timeline, so you see what came before and after.' },
    ],
    features: [
      { title: 'Timeline exploration', text: 'Walk through computing history era by era.' },
      { title: 'People and inventions', text: 'Historical figures, hardware milestones and the evolution of programming languages.' },
      { title: 'AI history, too', text: 'From early neural nets to modern machine learning.' },
      { title: 'Natural-language Q&A', text: 'Ask the way you’d ask a friend.' },
    ],
    stack: [
      { group: 'Agent', items: ['Azure AI Foundry', 'OpenAI models', 'Agent framework'] },
      { group: 'App', items: ['TypeScript', 'Node.js'] },
    ],
    lessons: [
      'An agent is more useful when it shows structure (a timeline) than when it only writes paragraphs.',
      'History is a good test for hallucination: dates and names are easy to check and easy to get subtly wrong.',
    ],
    note: '[Draft: what did building an agent on Azure AI Foundry teach you that a plain chatbot didn’t?]',
    next: ['Cite a source for every date and name.', 'Let users jump from an answer straight to that point on the timeline.'],
  },
  {
    slug: 'deck-optimizer',
    company: { name: 'Global Maritime', site: 'https://www.globalmaritime.com', private: true },
    peak: 'Dhaulagiri',
    eyebrow: 'Web · Canvas',
    areas: ['web'],
    tags: ['HTML5 Canvas', 'SVG', 'Three.js', 'Leaflet.js', 'Flask'],
    title: 'Vessel Deck Optimizer',
    text: 'An interactive cargo deck planner for FPSO vessels: live layout, collision checks and zone-based placement.',
    metrics: [],
    lang: 'TypeScript',
    tagline: 'Tetris, but the pieces are shipping containers and the board is moving at sea.',
    context: [
      { label: 'Where', value: 'Global Maritime · St. John’s, NL' },
      { label: 'When', value: 'Oct – Dec 2025' },
      { label: 'Role', value: 'Frontend Developer Intern' },
    ],
    problem: 'Planning container placement on an FPSO (floating production, storage and offloading) deck by hand is slow and error-prone: zones have rules, and containers can’t overlap.',
    approach: 'A Canvas planner that renders the deck live, checks for collisions as you drag, and only allows placement in valid zones, with SVG 3D container views and Leaflet maps for the vessel’s position.',
    flow: [
      { title: 'See the vessel', text: 'Leaflet shows where the vessel is; zooming in switches from the map to the deck canvas.' },
      { title: 'Place a container', text: 'Drag a container onto the 2D deck; zone rules decide where it may go.' },
      { title: 'Check for collisions', text: 'Overlaps are caught in real time, before anything is saved.' },
      { title: 'Sync', text: 'The layout syncs to the Flask/Jinja2 backend as it changes.' },
    ],
    stack: [
      { group: 'Frontend', items: ['HTML5 Canvas', 'SVG', 'CSS', 'Leaflet.js', 'TypeScript'] },
      { group: 'Backend', items: ['Flask', 'Jinja2'] },
    ],
    layers: [
      { name: 'Planner', what: 'HTML5 Canvas with collision detection' },
      { name: 'Views', what: 'SVG 3D containers · CSS 2D deck' },
      { name: 'Maps', what: 'Leaflet.js with zoom-based mode switching' },
      { name: 'Backend', what: 'Flask / Jinja2, real-time sync' },
    ],
    decisions: [
      { title: 'Canvas for the deck, SVG for the 3D view', why: 'Canvas redraws hundreds of containers fast while dragging; SVG keeps the 3D container views crisp and easy to style.' },
      { title: 'Switch modes on zoom', why: 'A map is right far away and a deck plan is right up close, so the view changes with the zoom level.' },
    ],
    lessons: ['Collision checks are geometry first and UI second: get the maths right and the interaction follows.'],
    note: '[Draft: what did working on a real vessel-planning tool teach you?]',
  },
  {
    slug: 'toy-query-planner',
    peak: 'Manaslu',
    eyebrow: 'MASc · Databases',
    areas: ['backend', 'data'],
    tags: ['Python', 'Flask', 'Relational algebra', 'Query optimisation'],
    title: 'Toy Query Planner',
    text: 'A rule-based query optimizer that turns SQL into a relational-algebra tree, rewrites it with heuristics, and shows the before-and-after plans side by side.',
    metrics: [],
    code: `${site.github}/toy-query-planner`,
    lang: 'Python',
    tagline: 'What actually happens between typing SELECT and getting rows back?',
    context: [
      { label: 'Course', value: 'COMP 4754 · Database systems' },
      { label: 'Where', value: 'Memorial University of Newfoundland' },
      { label: 'Team', value: '2 students' },
    ],
    glance: [
      { v: '3', l: 'phases: parse, optimize, execute' },
      { v: '3', l: 'rewrite rules' },
      { v: '20%+', l: 'speed-up we targeted' },
    ],
    problem: 'Query optimization is usually a black box. We wanted to make each step visible: how a SQL string becomes a plan, and why a rewritten plan runs faster.',
    approach: 'Parse SQL into an abstract syntax tree, turn it into a relational-algebra operator tree, apply heuristic rewrites, then execute both plans and compare them.',
    flow: [
      { title: 'Parse', text: 'A lightweight parser (standard-library Python) reads SELECT … FROM … WHERE … JOIN and builds an AST.' },
      { title: 'Translate', text: 'The AST becomes a relational-algebra tree of selections (σ), projections (π) and joins.' },
      { title: 'Optimize', text: 'Heuristics rewrite the tree: push filters down, drop unused columns early, reorder joins.' },
      { title: 'Execute & compare', text: 'Both plans run against an in-memory catalogue; the app shows execution time and tuple counts for each.' },
    ],
    features: [
      { title: 'Predicate pushdown', text: 'Filters run as early as possible, so later operators see less data.' },
      { title: 'Projection pushdown', text: 'Columns nobody needs are dropped early.' },
      { title: 'Join ordering', text: 'Joins are reordered to keep intermediate results small.' },
      { title: 'Plan visualisation', text: 'See the initial and optimized logical plans in the browser.' },
    ],
    stack: [
      { group: 'Core', items: ['Python 3.9+', 'Pure-Python parser and planner'] },
      { group: 'App', items: ['Flask', 'HTML', 'JavaScript'] },
      { group: 'Data', items: ['In-memory catalogue', 'CSV / JSON test data'] },
    ],
    decisions: [
      { title: 'Heuristics, not a cost model', why: 'Rule-based rewrites are easy to explain and to verify, which suited an educational tool.' },
      { title: 'No parser library', why: 'Writing the parser ourselves meant understanding every step from SQL text to tree.' },
    ],
    lessons: [
      'Most of the speed-up comes from doing less work earlier, not from clever execution.',
      'Classic papers (Selinger et al., 1979) still explain modern databases surprisingly well.',
    ],
    note: '[Draft: what clicked for you about databases while building this with your team?]',
  },
  {
    slug: 'saleslake',
    peak: 'Gyachung Kang',
    eyebrow: 'Data engineering',
    areas: ['data'],
    tags: ['PySpark', 'Hive', 'HDFS', 'Parquet', 'Star schema'],
    title: 'SalesLake',
    text: 'A retail sales lakehouse on Hadoop: raw iPhone sales CSVs go in, and a clean star schema comes out, ready for SQL analytics.',
    metrics: [],
    code: `${site.github}/SalesLake-Enterprise-Data-Lakehouse`,
    lang: 'Python',
    tagline: 'Messy store CSVs in, trustworthy revenue numbers out.',
    context: [{ label: 'Type', value: 'Data engineering project' }],
    glance: [
      { v: '3', l: 'layers: bronze, silver, gold' },
      { v: '4 + 1', l: 'dimension + fact tables' },
    ],
    problem: 'A retailer’s stores send daily sales CSVs with duplicates, inconsistent formats and wrong data types, so nobody trusts the reports built on them.',
    approach: 'A medallion pipeline on Hadoop: land raw files in HDFS, clean them with PySpark, and publish a star schema in Hive for fast SQL analytics.',
    flow: [
      { title: 'Bronze', text: 'Raw customer, product, store and sales CSVs land in HDFS and Hive tables, untouched.' },
      { title: 'Silver', text: 'PySpark removes duplicates, validates schemas, casts types and writes Parquet.' },
      { title: 'Gold', text: 'A star schema: fact_sales with revenue, plus customer, product, store and date dimensions.' },
      { title: 'Analyse', text: 'Hive SQL answers sales trends, product performance, customer behaviour and store revenue.' },
    ],
    stack: [
      { group: 'Processing', items: ['PySpark'] },
      { group: 'Storage', items: ['Hadoop HDFS', 'Parquet'] },
      { group: 'Warehouse', items: ['Hive', 'Hive SQL'] },
    ],
    decisions: [
      { title: 'Keep the raw data', why: 'Bronze is never edited, so any bug downstream can be fixed by reprocessing.' },
      { title: 'Star schema for the gold layer', why: 'Analysts think in facts and dimensions; the schema makes the common questions one join away.' },
    ],
    lessons: ['Cleaning is most of the work: the analytics are easy once the data is trustworthy.'],
    note: '[Draft: what did building a lakehouse by hand teach you about data quality?]',
  },
  {
    slug: 'pandemic-pulse-aws-lakehouse',
    diagram: { src: '/images/projects/pandemic-pulse-architecture.webp', alt: 'Pandemic Pulse architecture: public COVID-19 datasets land in S3 (bronze), are cleaned by AWS Glue PySpark jobs into partitioned Parquet (silver), modelled into a star schema (gold), then catalogued by Glue and queried with Athena, Redshift and QuickSight. IAM, KMS, CloudWatch and CloudTrail cover security and monitoring.', caption: 'Bronze → silver → gold on S3, served through Athena, Redshift and QuickSight' },
    peak: 'Ama Dablam',
    eyebrow: 'Data · Cloud',
    areas: ['data'],
    tags: ['AWS Glue', 'PySpark', 'Athena', 'Redshift', 'QuickSight'],
    title: 'Pandemic Pulse',
    text: 'A serverless AWS lakehouse that turns raw COVID-19 datasets into a dimensional model and dashboards, through bronze, silver and gold layers.',
    metrics: [],
    code: `${site.github}/pandemic-pulse-aws-lakehouse`,
    lang: 'Python',
    tagline: 'Public COVID-19 datasets, eleven AWS services, one question: how did each state’s pandemic unfold?',
    context: [{ label: 'Type', value: 'Cloud data engineering project' }],
    glance: [
      { v: '3', l: 'source datasets' },
      { v: '11', l: 'AWS services' },
      { v: '2 + 2', l: 'fact + dimension tables' },
    ],
    problem: 'Public COVID-19 data comes as separate CSVs with different shapes: cases and deaths in one, testing in another, state names in a third. Answering simple questions means joining and cleaning them first.',
    approach: 'Land the raw files in S3, clean and join them with AWS Glue PySpark jobs, model them as facts and dimensions, then query with Athena and Redshift Serverless and visualise in QuickSight.',
    flow: [
      { title: 'Bronze', text: 'Raw NYT cases/deaths, COVID Tracking testing and state reference CSVs land in S3 unchanged.' },
      { title: 'Silver', text: 'Glue PySpark normalises dates, maps state names to codes, casts types, removes nulls and duplicates, and writes partitioned Parquet.' },
      { title: 'Gold', text: 'dim_date and dim_state, plus daily fact tables for cases and testing (with positivity rate).' },
      { title: 'Serve', text: 'Crawlers register tables in the Glue Data Catalog, Athena validates them, Redshift Serverless hosts the warehouse, QuickSight draws the dashboards.' },
    ],
    stack: [
      { group: 'Storage', items: ['Amazon S3', 'Parquet'] },
      { group: 'Processing', items: ['AWS Glue', 'PySpark', 'Glue Crawlers', 'Glue Data Catalog'] },
      { group: 'Query & BI', items: ['Amazon Athena', 'Redshift Serverless', 'Amazon QuickSight'] },
      { group: 'Security & ops', items: ['AWS IAM', 'AWS KMS', 'CloudWatch', 'CloudTrail', 'Terraform / CloudFormation'] },
    ],
    layers: [
      { name: 'Bronze', what: 'S3 · raw CSVs as received' },
      { name: 'Silver', what: 'Glue PySpark · cleaned, partitioned Parquet' },
      { name: 'Gold', what: 'Dimensional model: dim_date, dim_state, daily facts' },
      { name: 'Serve', what: 'Athena · Redshift Serverless · QuickSight' },
    ],
    decisions: [
      { title: 'Serverless everywhere', why: 'Glue, Athena and Redshift Serverless cost nothing when idle, which suits a dataset that updates rarely.' },
      { title: 'Partition by state and date', why: 'Most questions filter on both, so Athena scans far less data.' },
    ],
    lessons: ['Partitioning and file format matter more for query cost than the query itself.'],
    note: '[Draft: what surprised you about building on AWS data services?]',
  },

];

export type SideProject = {
  slug: string;
  title: string;
  text: string;
  image?: string; // drop a photo in public/images/side/ and set the path
  parts: string[];
  video?: string; // an MP4 in public/video/
  instagram?: string;
  story: { heading: string; body: string }[];
  status?: 'in-progress' | 'done'; // 'in-progress' shows a live "In progress" tag on the card and page
};

export const sideProjects: SideProject[] = [
  {
    slug: 'tamagotchi',
    title: 'Building my own Tamagotchi',
    status: 'in-progress',
    text: 'A tiny touch-screen pet that lives on an ESP32, keeps time on its own battery, and sits in a case I designed and 3D printed.',
    image: '', // e.g. '/images/side/tamagotchi.jpg'
    parts: [
      'Waveshare ESP32-S3 1.69in touch display development board',
      '3.7V 1000mAh LiPo battery (any brand)',
      'Rechargeable button cell battery (keeps the clock running)',
      '3D printer for the case (Bambu Lab X1 Carbon)',
      'M2 x 6mm self-tapping screws',
    ],
    video: '', // e.g. '/video/tamagotchi.mp4'
    instagram: site.instagram,
    story: [
      { heading: 'Why', body: '[What made you want to build your own pet.]' },
      { heading: 'The board', body: '[Why the ESP32-S3 touch display, and what the pet does on it.]' },
      { heading: 'Keeping time', body: 'The button cell keeps the real-time clock running when the LiPo is flat, so your pet still knows how long you left it alone.' },
      { heading: 'The case', body: '[How you designed and printed the case.]' },
    ],
  },
];

// Recommendations, copied word for word from LinkedIn.
// highlight: one line from the quote, shown big on the card. The full quote opens in a modal.
// Separate paragraphs in `quote` with a blank line.
export const kindWords: { quote: string; highlight: string; who: string; role: string; stamp: string }[] = [
  {
    highlight: 'She actively seeks and applies constructive feedback, iterates quickly, and takes genuine ownership of her work.',
    quote: `I had the pleasure of working with Dibya, and she consistently demonstrated strong full-stack development skills along with an exceptional work ethic. She contributed significantly to building clean, intuitive UI components while also working across the stack to deliver reliable and scalable features.

In addition to frontend development, Dibya successfully implemented a WebSocket-based system, showing her ability to handle real-time communication and complex application logic. She is highly organized in her approach to work — maintaining clear Jira tickets, breaking down tasks effectively, and keeping stakeholders aligned throughout the development process.

Dibya also stands out for her documentation skills. She consistently produced clear, well-structured technical documentation, making it easy for the team to understand features, workflows, and future enhancements. She actively seeks and applies constructive feedback, iterates quickly, and takes genuine ownership of her work.

She would be a strong asset to any team looking for a dependable and thoughtful full-stack developer.`,
    who: 'Pranav Aurora',
    role: 'Senior Software Engineer, Angler Solutions',
    stamp: 'St. John’s · 2025',
  },
  {
    highlight: 'If you bring her in, it will feel less like hiring an employee and more like welcoming a trusted family member.',
    quote: `I had the pleasure of working closely with Dibya for over 3–4 years, and I can confidently say she is one of the most dedicated and dependable professionals I've worked with.

Dibya is incredibly humble, kind, and solution-oriented — someone who never says no to responsibility. Once a project is assigned to her, she fully owns it. She thinks deeply, works persistently, and reflects carefully on every detail until the best solution is achieved.

During her time with our team, she handled multiple complex projects including Appointment Management, Tracking, and cross-region scheduling across the USA, Europe, and Canada within our TMS system. Dibya collaborated extensively with product managers and directly coordinated with third-party API providers to ensure successful delivery.

Although she eventually left the team to pursue further education, the systems she delivered are still running smoothly without bugs — a true testament to the quality of her work.

I highly recommend Dibya to any team or organization. If you bring her in, it will feel less like hiring an employee and more like welcoming a trusted family member.`,
    who: 'Bikram Basnet',
    role: 'VP Of Engineering, Portpro Technologies',
    stamp: 'St. John’s · 2025',
  },
  // Add more postcards here; the slider grows on its own.
];

export const education = [
  {
    code: 'MUN',
    degree: 'MASc, Software Engineering',
    school: 'Memorial University of Newfoundland',
    where: 'St. John’s, NL',
    status: 'In progress',
    note: '4.0 GPA',
    text: 'Research and coursework in software engineering, with my AI capstone and a query optimizer built along the way.',
    // Photos only appear inside the modal. Drop files in public/images/edu/.
    photos: [{ src: '/images/graduation.JPG', caption: '[Convocation day]' },
      { src: '/images/edu/MUN.jpg', caption: `[Master's degree]` }
    ],
  },
  {
    code: 'LBU',
    degree: 'BSc (Hons) Computing',
    school: 'Leeds Beckett University',
    where: 'Leeds, UK',
    status: 'First Class',
    note: '',
    text: 'Computing degree with First Class honours.',
    photos: [{ src: '/images/graduation-leeds.JPG', caption: '[Convocation day]' },
      { src: '/images/edu/LeedsBeckett.jpg', caption: `[Master's degree]` }]
  },
];

export const certifications = [
  { title: 'Microsoft Certified: Azure Data Fundamentals', by: 'Microsoft', year: '[2024]', image: '' },
  { title: 'DevOps Training: CI/CD, containers and cloud', by: '[Provider]', year: '[2019]', image: '' },
  { title: 'JavaScript: The Complete Guide', by: 'Udemy', year: '[2018]', image: '' },
  { title: 'Master React.js with AI', by: 'Udemy', year: '[2024]', image: '' },
  { title: 'Certificate of Appreciation', by: 'Astrobotech PVT. Ltd', year: '2018', image: '/images/edu/Robotics.JPG' },

];

export const chapters = [
  { id: 'top', n: '01', label: 'Home' },
  { id: 'climb', n: '02', label: 'Experience' },
  { id: 'skills', n: '03', label: 'Skills' },
  { id: 'built', n: '04', label: 'Projects' },
  { id: 'basecamp', n: '05', label: 'Side Quests' },
  { id: 'learning', n: '06', label: 'Learning' },
  { id: 'dispatches', n: '07', label: 'Blog' },
  { id: 'signal', n: '08', label: 'Contact' },
];
