// Preserved verified RIS NextGen public brand copy, batches, schedules, and FAQs

export const RESERVATION_BATCHES = [
  { id: 'batch-1', label: 'Batch 1', date: '21 November 2026' },
  { id: 'batch-2', label: 'Batch 2', date: '15 December 2026' },
  { id: 'batch-3', label: 'Batch 3', date: '15 January 2027' }
];

export const VERIFIED_HIRING_PARTNERS = [
  {
    name: 'Eldeco System Indicator',
    tier: 'Verified Partner',
    industry: 'Systems Integration & Infrastructure'
  },
  {
    name: 'Technowise Solution Limited',
    tier: 'Verified Partner',
    industry: 'Enterprise IT Solutions'
  },
  {
    name: 'RISIIT Sys LLC',
    tier: 'Verified Partner',
    industry: 'Cloud & Cyber Architecture'
  }
];

export const TRAINING_SCHEDULES = {
  location: 'Remote / Online',
  workModel: '100% Remote',
  trainingMode: 'Online',
  liveTiming: '6:00 PM IST',
  weekday: {
    title: 'Weekday Evening Schedule',
    timings: 'Evening Sessions after 5:00 PM IST',
    description:
      'Designed for working professionals and university students. Attend live interactive masterclasses online without interrupting daytime work or college hours.',
    highlights: [
      'Regular live learning and peer interaction',
      'Official live masterclass at 6:00 PM IST',
      'Immediate Q&A and live code resolution',
      'Recorded LMS access uploaded within 2 hours'
    ]
  },
  weekend: {
    title: 'Weekend Intensive Schedule',
    timings: 'Available from 7:00 AM to 10:00 PM IST',
    description:
      'Flexible, high-impact online weekend slots featuring hands-on implementation labs, capstone sprints, and 1-on-1 expert mentor reviews.',
    highlights: [
      'Flexible online learning and session timings',
      'Deep-dive system architecture labs',
      '1-on-1 code reviews with Industry Experts',
      'Dedicated doubt-clearing office hours'
    ]
  }
};

export const PLATFORM_FAQS = [
  {
    id: 'faq-remote-model',
    question: 'Is training conducted online, or do you have physical centers?',
    answer:
      'RIS NextGen operates on a 100% remote-first business model. We do not maintain physical office locations, branch offices, or offline training centers. All live masterclasses at 6:00 PM IST, 1-on-1 mentor code reviews, and career counseling are delivered 100% online. Our Location: Remote / Online | Work Model: 100% Remote | Training Mode: Online.'
  },
  {
    id: 'faq-availability',
    question: 'What courses are currently available for enrollment?',
    answer:
      'Our training programs span Cybersecurity & Cloud Defense, Artificial Intelligence & Machine Learning (AI/ML), Full Stack Software Engineering, Applied Data Science, Cloud DevOps & SRE, Database Engineering (SQL & MongoDB), Product Management, UI/UX Design, Mobile Engineering, and Corporate Financial Modeling.'
  },
  {
    id: 'faq-timings',
    question: 'What are the official live session timings?',
    answer:
      'Our official interactive live masterclasses commence at 6:00 PM IST on scheduled training days, with weekday evening training designed after 5:00 PM IST for working professionals and university students.'
  },
  {
    id: 'faq-schedule',
    question: 'How do the Weekday and Weekend schedules work?',
    answer:
      'We offer two flexible online learning tracks: Weekday Evening sessions after 5:00 PM IST with real-time doubt resolution, and Weekend Intensive labs scheduled between 7:00 AM and 10:00 PM IST.'
  },
  {
    id: 'faq-lms-access',
    question: 'How do I access the Student LMS portal and recorded sessions?',
    answer:
      'Confirmed students log in to the dedicated /learn Student LMS portal using secure account credentials. Inside, you gain access to enrolled courses, collapsible syllabus modules, resume-capable HD session recordings, downloadable PDFs, assignments, quizzes, and verifiable certificates.'
  },
  {
    id: 'faq-recorded-sessions',
    question: 'Are recorded sessions available if I miss a live class?',
    answer:
      'Yes. High-definition recordings of every live online class are published inside the Student LMS within 2 hours of completion and are authorized exclusively for verified enrolled learners.'
  },
  {
    id: 'faq-expert-mentorship',
    question: 'What remote mentorship support is provided during training?',
    answer:
      'Learners receive direct guidance from our 15+ verified Industry Experts who work as Senior Architects and Tech Leads. Mentorship includes live code reviews, architectural evaluations, and virtual 1-on-1 mock interviews.'
  },
  {
    id: 'faq-certificates',
    question: 'Do I receive a verifiable certificate upon completion?',
    answer:
      'Yes. Students who complete course modules and assessments receive a digitally verifiable RIS NextGen credential featuring a unique Certificate ID and public verification link.'
  },
  {
    id: 'faq-career-opportunities',
    question: 'What career guidance and hiring opportunities are offered?',
    answer:
      'We partner with verified hiring organizations including Eldeco System Indicator, Technowise Solution Limited, and RISIIT Sys LLC, offering technical mock interviews, resume engineering, and hiring referrals. We also invite practitioners to apply for 100% remote Tutor, Technical Mentor, and Career Guidance Expert roles.'
  },
  {
    id: 'faq-payments-emi',
    question: 'What payment and EMI options are available?',
    answer:
      'You can choose between Zero-Cost EMI plans (6, 9, or 12 installments) or One-Time Payment with an instant discount. Admissions advisors also assist with corporate L&D reimbursement documentation.'
  }
];

export const VERIFIED_LEARNER_OUTCOMES = [
  {
    id: 'out-1',
    name: 'Rohit Deshmukh',
    role: 'Security Operations Analyst',
    course: 'Cybersecurity, Ethical Hacking & Cloud Defense Fellowship',
    highlight: 'Batch 1 Online Cohort',
    quote:
      'Building real Sigma detection rules and dissecting PCAP incident logs in live evening classes gave me confidence to transition directly into cloud defense operations.'
  },
  {
    id: 'out-2',
    name: 'Sneha Nair',
    role: 'Applied AI Engineer',
    course: 'Artificial Intelligence & Machine Learning (AI/ML) Master Fellowship',
    highlight: '100% LMS Completion',
    quote:
      'The structured module recordings, 1-on-1 mentor code reviews, and RAG capstone evaluations made remote learning feel far more rigorous than any classroom program.'
  },
  {
    id: 'out-3',
    name: 'Aman Sharma',
    role: 'Cloud Full Stack Developer',
    course: 'Full Stack Software Engineering & Cloud Native Systems',
    highlight: 'Verified Certificate Earner',
    quote:
      'Having 24/7 LMS access, clear assignment feedback, and live 6:00 PM IST interactive workshops let me upskill online alongside my day-to-day engineering work.'
  }
];

export const REMOTE_OPPORTUNITIES = [
  {
    id: 'tutor',
    title: 'Tutor',
    badge: '100% Remote • Live Instruction',
    tagline: 'Lead live interactive training cohorts online and shape engineering fundamentals.',
    timings: 'Weekday evenings (after 5:00 PM IST) or Weekend sessions',
    commitment: '8 - 12 Hours / Week',
    remuneration: 'Competitive Monthly Honorarium',
    overview:
      'Deliver structured live online classes at 6:00 PM IST across Cybersecurity, AI/ML, Full Stack, or Database Architecture with real-time coding walkthroughs.'
  },
  {
    id: 'technical-mentor',
    title: 'Technical Mentor',
    badge: '100% Remote • 1-on-1 Mentorship',
    tagline: 'Conduct 1-on-1 code reviews, architectural critiques, and capstone evaluations online.',
    timings: 'Flexible Weekend slots (7:00 AM – 10:00 PM IST)',
    commitment: '4 - 6 Hours / Week',
    remuneration: '₹3,500 – ₹5,000 / Hour',
    overview:
      'Guide student cohorts virtually through enterprise system design reviews, pull request audits, and technical mock interviews.'
  },
  {
    id: 'career-guidance-expert',
    title: 'Career Guidance Expert',
    badge: '100% Remote • Career Advisory',
    tagline: 'Guide career transitions, optimize technical resumes, and coach interview strategy.',
    timings: 'Flexible Evening & Weekend windows',
    commitment: '3 - 6 Hours / Week',
    remuneration: 'Retainer + Placement Bonuses',
    overview:
      'Partner with students online on resume positioning, portfolio case studies, behavioral interviews, and salary negotiation.'
  }
];
