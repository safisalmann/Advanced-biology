import type { BatchSchedule, CoachingEvent, McqQuestion, SuccessStudent } from '../types';

export const BRAND_ASSETS = {
  logo: '/assets/aistudio/Logo_Advanced_Biology_efc77d2d.jpg',
  mentorCutout: '/assets/aistudio/Saqlayeen_Saqib_bg_removed_5ba907eb.png',
  mentorPortrait: '/assets/aistudio/Saqlayeen_Saqib_17298b44.jpg',
  eventPoster: '/assets/aistudio/Event_1_0cb4d09b.jpg',
  batchPoster: '/assets/aistudio/Batch_Time_f49d393f.jpg',
};

export const MENTOR_MESSAGE = {
  name: 'ডা: সাকলাইন সাকিব',
  englishName: 'Dr. Saqlayeen Saqib',
  role: 'পরিচালক, Advanced Biology · সহকারী পরিচালক, DMC Scholar (খুলনা)',
  slogan: 'Feel The Biology✨',
  quote:
    'তোমাদের অনেকের মনে বায়োলজি নিয়ে একটি বদ্ধমূল ধারণা আছে যে, বায়োলজি মানেই মুখস্থ, বুঝে হোক বা না বুঝে হোক মুখস্থ করতেই হবে। তাই কলেজে উঠে বই হাতে পেয়েই তোমরা প্রথম পৃষ্ঠা থেকে টানা মুখস্থ করার চেষ্টা শুরু করে থাকো যেমনটা অনেকে এসএসসি-তে থাকতে করেছিলে। তারপর...... ২ ঘন্টা ধরে ১টা Topic মুখস্থ করতে না পেরে হতাশ হয়ে ভাবতে থাকো আমাকে দিয়ে বোধ হয় বায়োলজি হবে না। কিন্তু বিষয়টি একেবারেই তেমন নয়। বায়োলজি যে বোঝা যায়, Visualize করা যায় এবং সহজে মনে রাখা যায় এই সত্যটা তোমাদেরকে উপলব্ধি করাতেই সাথে আছে ADVANCED BIOLOGY',
  pillars: [
    {
      title: 'Basic Concept',
      subtitle: 'মুখস্থ নয়, মূল ধারণা স্পষ্ট করে শেখানো হয়।',
    },
    {
      title: '3D Visual Presentation',
      subtitle: 'জটিল অধ্যায়গুলো ৩ডি ভিজুয়াল ও অ্যানিমেশনে সহজ উপস্থাপন।',
    },
    {
      title: 'Smart Board',
      subtitle: 'স্মার্ট বোর্ডসমৃদ্ধ মাল্টিমিডিয়া ক্লাসরুমে ইন্টারেক্টিভ পাঠদান।',
    },
    {
      title: 'Smart Tricks',
      subtitle: 'বোর্ড ও মেডিকেল পরীক্ষার জন্য সহজে মনে রাখার স্মার্ট কৌশল।',
    },
  ],
};

export const MEDICAL_2026_STUDENTS: SuccessStudent[] = [
  {
    id: 'm26-1',
    name: 'মেডিকেল ২০২৬ চান্সপ্রাপ্ত শিক্ষার্থী',
    college: 'DMC Scholar · Advanced Biology সংবর্ধনা',
    collegeCode: 'DMC',
    meritPosition: 'মেডিকেল ২০২৬ সাফল্য #০১',
    batch: 'ডা: সাকলাইন সাকিবের বায়োলজি ব্যাচ',
    quote: 'নিয়মিত গাইডলাইন ও ভিজুয়াল কনসেপ্ট ক্লাসের মাধ্যমে মেডিকেল ভর্তি পরীক্ষায় দুর্দান্ত সাফল্য।',
    image: '/assets/aistudio/Medical_2026_Success1_e7fda5fd.jpg',
    initials: '০১',
    featured: true,
  },
  {
    id: 'm26-2',
    name: 'মেডিকেল ২০২৬ চান্সপ্রাপ্ত শিক্ষার্থী',
    college: 'DMC Scholar · Advanced Biology সংবর্ধনা',
    collegeCode: 'DMC',
    meritPosition: 'মেডিকেল ২০২৬ সাফল্য #০২',
    batch: 'ডা: সাকলাইন সাকিবের বায়োলজি ব্যাচ',
    quote: 'এপ্রন আর ফুলেল শুভেচ্ছায় গর্বিত মুহূর্ত — Advanced Biology পরিবারের পক্ষ থেকে অভিনন্দন।',
    image: '/assets/aistudio/Medical_2026_Success2_8d60e8db.jpg',
    initials: '০২',
    featured: true,
  },
  {
    id: 'm26-3',
    name: 'মেডিকেল ২০২৬ চান্সপ্রাপ্ত শিক্ষার্থী',
    college: 'DMC Scholar · Advanced Biology সংবর্ধনা',
    collegeCode: 'DMC',
    meritPosition: 'মেডিকেল ২০২৬ সাফল্য #০৩',
    batch: 'ডা: সাকলাইন সাকিবের বায়োলজি ব্যাচ',
    quote: 'বায়োলজি বুঝে পড়া ও নিয়মিত MCQ অনুশীলনই এনে দিয়েছে কাঙ্ক্ষিত মেডিকেল সাফল্য।',
    image: '/assets/aistudio/Medical_2026_Success3_0dd88725.jpg',
    initials: '০৩',
    featured: true,
  },
  {
    id: 'm26-4',
    name: 'মেডিকেল ২০২৬ চান্সপ্রাপ্ত শিক্ষার্থী',
    college: 'DMC Scholar · Advanced Biology সংবর্ধনা',
    collegeCode: 'DMC',
    meritPosition: 'মেডিকেল ২০২৬ সাফল্য #০৪',
    batch: 'ডা: সাকলাইন সাকিবের বায়োলজি ব্যাচ',
    quote: 'কঠোর পরিশ্রম ও সঠিক দিকনির্দেশনার অনন্য উদাহরণ।',
    image: '/assets/aistudio/Medical_2026_Success4_0843fed3.jpg',
    initials: '০৪',
    featured: true,
  },
  {
    id: 'm26-5',
    name: 'মেডিকেল ২০২৬ চান্সপ্রাপ্ত শিক্ষার্থী',
    college: 'DMC Scholar · Advanced Biology সংবর্ধনা',
    collegeCode: 'DMC',
    meritPosition: 'মেডিকেল ২০২৬ সাফল্য #০৫',
    batch: 'ডা: সাকলাইন সাকিবের বায়োলজি ব্যাচ',
    quote: 'ডাক্তারি পড়ার স্বপ্নপূরণের উজ্জ্বল মুহূর্ত — ডা: সাকলাইন সাকিব স্যারের সাথে।',
    image: '/assets/aistudio/Medical_2026_Success5_869b649e.jpg',
    initials: '০৫',
    featured: true,
  },
  {
    id: 'm26-6',
    name: 'হালিমা তুস সাদিয়া (১ম স্থান)',
    college: 'Advanced Biology Weekly Exam',
    collegeCode: 'DMC',
    meritPosition: 'সাপ্তাহিক পরীক্ষায় ১ম স্থান',
    batch: 'Govt. MM City College, Khulna',
    quote: 'নিয়মিত সাপ্তাহিক পরীক্ষায় ধারাবাহিক সাফল্য ও স্মার্ট বোর্ড ক্লাসের পুরস্কার গ্রহণ।',
    image: '/assets/aistudio/Medical_2026_Success6_10cc0121.jpg',
    initials: 'হা সা',
    featured: true,
  },
  {
    id: 'm26-7',
    name: 'কৃতী শিক্ষার্থী ও স্যার',
    college: 'Advanced Biology, খুলনা',
    collegeCode: 'DMC',
    meritPosition: 'মেডিকেল ২০২৬ সাফল্য #০৭',
    batch: 'ডা: সাকলাইন সাকিবের বায়োলজি ব্যাচ',
    quote: 'স্মার্ট বোর্ড ক্লাসরুমে ডা: সাকলাইন সাকিব স্যারের সাথে সাফল্যের স্মরণীয় মুহূর্ত।',
    image: '/assets/aistudio/Medical_2026_Success7_488ff7da.jpg',
    initials: '০৭',
    featured: false,
  },
  {
    id: 'm26-8',
    name: 'নওশীন তারিন (Champion)',
    college: 'Medi Boss Season-03 · Super 60 Pre-Medical',
    collegeCode: 'DMC',
    meritPosition: 'চ্যাম্পিয়ন — Medi Boss Season 03',
    batch: 'Govt. MM City College, Khulna',
    quote: 'Super 60 Pre-Medical ব্যাচে Medi Boss Season-03 চ্যাম্পিয়ন ক্রেস্ট গ্রহণ।',
    image: '/assets/aistudio/Medical_2026_Success8_3c522785.jpg',
    initials: 'ন তা',
    featured: true,
  },
  {
    id: 'm26-9',
    name: 'পুরস্কারপ্রাপ্ত কৃতী শিক্ষার্থী',
    college: 'DMC Scholar · Advanced Biology',
    collegeCode: 'DMC',
    meritPosition: '১ম স্থান ও বৃত্তি পুরস্কার',
    batch: 'ডা: সাকলাইন সাকিবের বায়োলজি ব্যাচ',
    quote: 'মেধা মূল্যায়ন পরীক্ষায় শীর্ষ স্থান অর্জন করে ক্রেস্ট ও পুরস্কার গ্রহণ।',
    image: '/assets/aistudio/Medical_2026_Success9_68eeb3d1.jpg',
    initials: '০৯',
    featured: false,
  },
];

export const COACHING_EVENTS: CoachingEvent[] = [
  {
    id: 'ev-1',
    title: 'Meet The Stars — Pre-Medical Super 60 Batch',
    dateLabel: '২৫ ডিসেম্বর, শুক্রবার',
    timeLabel: 'বিকাল ৩:০০টা',
    location: 'হোটেল ক্যাসেল সালাম, খুলনা',
    category: 'মতবিনিময় ও গাইডলাইন সেশন',
    summary:
      "জাতীয় মেধায় ৪র্থ সহ ঢাকা মেডিকেল কলেজে চান্সপ্রাপ্ত শিক্ষার্থীদের সাথে মতবিনিময়। HSC'27 (জিনতত্ত্ব ও বিবর্তন, জীবপ্রযুক্তি — ৩০ মার্কের MCQ) এবং HSC'28 (রুইমাছ ও হাইড্রা — ৩০ মার্কের MCQ)। উভয় ব্যাচে ১ম–৫০তম পর্যন্ত মোট ১০০ জনের জন্য নিশ্চিত ক্রেস্ট ও পুরস্কার!",
  },
  {
    id: 'ev-2',
    title: "HSC'28 Zero Batch (সম্পূর্ণ নতুন ব্যাচ)",
    dateLabel: '১লা অক্টোবর, বৃহস্পতিবার থেকে শুরু',
    timeLabel: 'রবি · মঙ্গল · বৃহস্পতি — বিকাল ৩:০০ – ৪:০০টা',
    location: '48/4, Ahsan Ahmed Road, PTI Mor, Khulna',
    category: 'নতুন ব্যাচ ভর্তি',
    summary:
      'বেসিক কনসেপ্ট, ৩ডি ভিজুয়াল প্রেজেন্টেশন, স্মার্ট বোর্ড ক্লাস ও স্মার্ট ট্রিক্সসহ শুরু থেকেই Biology + Medical প্রস্তুতি।',
  },
];

export const BATCH_SCHEDULES: BatchSchedule[] = [
  {
    id: 'b-1',
    batchName: "HSC'28 চলমান ব্যাচ — A",
    target: 'HSC Biology + Pre-Medical',
    days: 'শনি · সোম · বুধ',
    time: 'বিকাল ৬:০০ – ৭:০০টা',
    room: 'PTI Mor ক্যাম্পাস',
    status: 'চলমান',
  },
  {
    id: 'b-2',
    batchName: "HSC'28 চলমান ব্যাচ — B",
    target: 'HSC Biology + Pre-Medical',
    days: 'রবি · মঙ্গল · বৃহস্পতি',
    time: 'সকাল ৮:০০ – ৯:০০টা',
    room: 'PTI Mor ক্যাম্পাস',
    status: 'চলমান',
  },
  {
    id: 'b-3',
    batchName: "HSC'28 চলমান ব্যাচ — C",
    target: 'HSC Biology + Pre-Medical',
    days: 'রবি · মঙ্গল · বৃহস্পতি',
    time: 'বিকাল ৫:০০ – ৬:০০টা',
    room: 'PTI Mor ক্যাম্পাস',
    status: 'চলমান',
  },
  {
    id: 'b-4',
    batchName: "HSC'28 Zero Batch (নতুন ব্যাচ)",
    target: '১লা অক্টোবর, বৃহস্পতিবার থেকে শুরু',
    days: 'রবি · মঙ্গল · বৃহস্পতি',
    time: 'বিকাল ৩:০০ – ৪:০০টা',
    room: 'PTI Mor ক্যাম্পাস',
    status: 'ভর্তি চলছে',
  },
];

export const COACHING_CONTACT = {
  brandName: 'Advanced Biology',
  mentorName: 'ডা: সাকলাইন সাকিব',
  tagline: 'Feel The Biology✨',
  phone: '01986-923144',
  phoneRaw: '+8801986923144',
  officePhone: '01883-131120',
  officePhoneRaw: '+8801883131120',
  whatsappUrl: 'https://wa.me/8801986923144',
  youtubeUrl: 'https://www.youtube.com/@SaqlayeenSaqib',
  fbPageUrl: 'https://www.facebook.com/profile.php?id=100063706947168',
  fbMentorUrl: 'https://www.facebook.com/saqlayeen.saqib',
  address: '48/4, Ahsan Ahmed Road (Beside Coronation School, Rooster King এর গলি), PTI Mor, Khulna',
  officeHours: 'শনি – বৃহস্পতি: সকাল ০৮:০০ – রাত ০৮:০০',
  mapUrl: 'https://maps.google.com/?q=48%2F4+Ahsan+Ahmed+Road+PTI+Mor+Khulna+Bangladesh',
};

export const SAMPLE_BIOLOGY_EXAMS: Array<{
  title: string;
  subject: string;
  description: string;
  durationMinutes: number;
  negativeMarking: boolean;
  negativeMarkValue: number;
  offsetStartHours: number;
  offsetEndHours: number;
  questions: McqQuestion[];
}> = [
  {
    title: 'কোষ ও এর গঠন — মেডিকেল স্ট্যান্ডার্ড MCQ পরীক্ষা',
    subject: 'উদ্ভিদবিজ্ঞান (১ম পত্র)',
    description: 'এই পরীক্ষায় প্রতিটি প্রশ্নের সঠিক উত্তরে ১ নম্বর এবং প্রতিটি ভুল উত্তরে ০.২৫ নম্বর কাটা যাবে। একটি অপশন নির্বাচন করলে আর পরিবর্তন করা যাবে না।',
    durationMinutes: 10,
    negativeMarking: true,
    negativeMarkValue: 0.25,
    offsetStartHours: -2,
    offsetEndHours: 72,
    questions: [
      {
        id: 'sq-1',
        question: 'কোষের কোন অঙ্গাণুকে “কোষের পাওয়ার হাউস” বলা হয়?',
        options: ['গলজি বডি', 'মাইটোকন্ড্রিয়া', 'লাইসোজোম', 'রাইবোজোম'],
        correctIndex: 1,
        explanation: 'মাইটোকন্ড্রিয়ায় সবাত শ্বসনের ক্রেবস চক্র ও ইলেকট্রন ট্রান্সপোর্ট সিস্টেম সম্পন্ন হয়ে ATP উৎপন্ন হয়।',
      },
      {
        id: 'sq-2',
        question: 'প্রোটিন সংশ্লেষণের সাথে সরাসরি জড়িত কোষীয় অঙ্গাণু কোনটি?',
        options: ['রাইবোজোম', 'পেরোক্সিজোম', 'সেন্ট্রিওল', 'কোষ গহ্বর'],
        correctIndex: 0,
        explanation: 'রাইবোজোম mRNA-এর নির্দেশনা অনুযায়ী অ্যামিনো অ্যাসিড যুক্ত করে প্রোটিন তৈরি করে।',
      },
      {
        id: 'sq-3',
        question: 'DNA-এর ডাবল হেলিক্স মডেল কে আবিষ্কার করেন?',
        options: ['রবার্ট হুক', 'ওয়াটসন ও ক্রিক', 'লিউয়েন হুক', 'রবার্ট ব্রাউন'],
        correctIndex: 1,
        explanation: '১৯৫৩ সালে জেমস ওয়াটসন ও ফ্রান্সিস ক্রিক DNA-এর ডাবল হেলিক্স গঠন প্রস্তাব করেন।',
      },
      {
        id: 'sq-4',
        question: 'নিচের কোনটি প্রকৃত কোষে (Eukaryotic) পাওয়া যায় না?',
        options: ['নিউক্লিয়াস', '৭০S রাইবোজোম সাইটোপ্লাজমে', 'এন্ডোপ্লাজমিক রেটিকুলাম', 'মাইটোকন্ড্রিয়া'],
        correctIndex: 1,
        explanation: 'প্রকৃত কোষের সাইটোপ্লাজমে ৮০S রাইবোজোম থাকে; ৭০S রাইবোজোম কেবল মাইটোকন্ড্রিয়া ও ক্লোরোপ্লাস্টে দেখা যায়।',
      },
      {
        id: 'sq-5',
        question: '“আত্মঘাতী থলি” (Suicidal Bag) নামে পরিচিত কোন অঙ্গাণু?',
        options: ['গ্লাইঅক্সিজোম', 'লাইসোজোম', 'প্লাস্টিড', 'নিউক্লিওলাস'],
        correctIndex: 1,
        explanation: 'লাইসোজোমে প্রায় ৪০–৫০ ধরনের হাইড্রোলাইটিক এনজাইম থাকে যা প্রয়োজনে অটোলাইসিস ঘটাতে পারে।',
      },
      {
        id: 'sq-6',
        question: 'উদ্ভিদ কোষপ্রাচীরের প্রধান গাঠনিক উপাদান কোনটি?',
        options: ['কাইটিন', 'পেপটিডোগ্লাইক্যান', 'সেলুলোজ', 'গ্লাইকোজেন'],
        correctIndex: 2,
        explanation: 'উদ্ভিদের কোষপ্রাচীর প্রধানত সেলুলোজ নির্মিত; ছত্রাকের ক্ষেত্রে কাইটিন ও ব্যাকটেরিয়ায় পেপটিডোগ্লাইক্যান।',
      },
      {
        id: 'sq-7',
        question: 'নিউক্লিয়াস কে আবিষ্কার করেন?',
        options: ['রবার্ট ব্রাউন', 'রবার্ট হুক', 'স্লেইডেন', 'শোয়ান'],
        correctIndex: 0,
        explanation: '১৮৩১ সালে রবার্ট ব্রাউন অর্কিড পাতার কোষে নিউক্লিয়াস আবিষ্কার করেন।',
      },
      {
        id: 'sq-8',
        question: 'ক্লোরোপ্লাস্টের কোন অংশে আলোক-নিরপেক্ষ (অন্ধকার) পর্যায় ঘটে?',
        options: ['থাইলাকয়েড', 'গ্রানাম', 'স্ট্রোমা', 'বহিঃআবরণী'],
        correctIndex: 2,
        explanation: 'সালোকসংশ্লেষণের ক্যালভিন চক্র বা অন্ধকার পর্যায় ক্লোরোপ্লাস্টের স্ট্রোমাতে সম্পন্ন হয়।',
      },
      {
        id: 'sq-9',
        question: 'কোষঝিল্লির ফ্লুইড মোজাইক মডেল কত সালে প্রস্তাবিত হয়?',
        options: ['১৯৫৩', '১৯৬২', '১৯৭২', '১৯৮০'],
        correctIndex: 2,
        explanation: 'সিঙ্গার ও নিকলসন ১৯৭২ সালে কোষঝিল্লির ফ্লুইড মোজাইক মডেল প্রস্তাব করেন।',
      },
      {
        id: 'sq-10',
        question: 'মানুষের দেহকোষে ক্রোমোজোমের সংখ্যা কতটি?',
        options: ['২৩টি', '৪৪টি', '৪৬টি', '৪৮টি'],
        correctIndex: 2,
        explanation: 'মানুষের ডিপ্লয়েড দেহকোষে ২৩ জোড়া বা মোট ৪৬টি ক্রোমোজোম থাকে।',
      },
    ],
  },
  {
    title: 'রুইমাছ ও হাইড্রা — Meet The Stars স্পেশাল MCQ',
    subject: 'প্রাণিবিজ্ঞান (২য় পত্র)',
    description: "HSC'28 ব্যাচের জন্য রুইমাছ ও হাইড্রা অধ্যায়ের ওপর ৩০ মার্কের মডেল প্রস্তুতির নমুনা টেস্ট।",
    durationMinutes: 8,
    negativeMarking: true,
    negativeMarkValue: 0.25,
    offsetStartHours: -1,
    offsetEndHours: 120,
    questions: [
      {
        id: 'sq2-1',
        question: 'হাইড্রার কোন কোষটি নিমাটোসিস্ট ধারণ করে?',
        options: ['ইন্টারস্টিশিয়াল কোষ', 'নিডোসাইট কোষ', 'সংবেদী কোষ', 'গ্রন্থি কোষ'],
        correctIndex: 1,
        explanation: 'হাইড্রার এপিডার্মিসের নিডোসাইট (নিডোব্লাস্ট) কোষে নিমাটোসিস্ট থাকে যা শিকার ধরা ও আত্মরক্ষায় কাজ করে।',
      },
      {
        id: 'sq2-2',
        question: 'রুইমাছের হৃৎপিণ্ডকে কী ধরনের হৃৎপিণ্ড বলা হয়?',
        options: ['দ্বি-প্রকোষ্ঠী ভেনাস হৃৎপিণ্ড', 'ত্রি-প্রকোষ্ঠী হৃৎপিণ্ড', 'চতুঃপ্রকোষ্ঠী হৃৎপিণ্ড', 'আর্টেরিয়াল হৃৎপিণ্ড'],
        correctIndex: 0,
        explanation: 'রুইমাছের হৃৎপিণ্ডে কেবল CO₂ যুক্ত রক্ত প্রবাহিত হয় বলে একে ভেনাস হৃৎপিণ্ড বলে।',
      },
      {
        id: 'sq2-3',
        question: 'হাইড্রার গ্যাস্ট্রোভাসকুলার গহ্বরের অপর নাম কী?',
        options: ['সিলোম', 'সিলেন্টেরন', 'হিমোসিল', 'ব্লাস্টোসিল'],
        correctIndex: 1,
        explanation: 'হাইড্রার দেহের কেন্দ্রীয় পরিপাক ও সংবহন গহ্বরকে সিলেন্টেরন বলে।',
      },
      {
        id: 'sq2-4',
        question: 'রুইমাছের আঁইশ কোন ধরনের?',
        options: ['প্লাকয়েড', 'সাইক্লয়েড', 'গ্যানয়েড', 'টিনয়েড'],
        correctIndex: 1,
        explanation: 'রুইমাছের দেহ সাইক্লয়েড ধরনের ডার্মাল আঁইশ দ্বারা আবৃত থাকে।',
      },
      {
        id: 'sq2-5',
        question: 'হাইড্রার দ্রুত চলন পদ্ধতি কোনটি?',
        options: ['লুপিং', 'সমারসল্টিং', 'গ্লাইডিং', 'ভাসা'],
        correctIndex: 1,
        explanation: 'সমারসল্টিং বা ডিগবাজি হলো হাইড্রার দ্রুততম চলন প্রক্রিয়া।',
      },
    ],
  },
];
