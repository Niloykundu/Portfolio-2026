export const siteInfo = {
  name: "Niloy Kundu",
  title: "Video Editor, Designer & 3D Artist",
  location: "Karimganj, Assam, India",
  phone: "+91 9678039381",
  email: "niloykundu2004@gmail.com",
  portrait: "/assets/images/profile-bw.jpg",
  bio: "I'm Niloy Kundu, a video editor and creative based in Karimganj, Assam. I craft marketing videos, YouTube stories, motion graphics, and 3D visuals.",
  aboutBio:
    "Hi, I'm Niloy — a video editor with hands-on experience creating marketing videos, promotional content, and YouTube content for real clients and channels. I'm skilled in DaVinci Resolve, Premiere Pro, After Effects, and Photoshop, and comfortable managing a project from raw footage to final cut — planning shots, editing for pacing and engagement, and delivering on deadline. Having completed my BCA alongside my editing work, I bring a sharp creative eye and reliability to every project.",
  available: true,
  stats: { projects: 35, clients: 15, years: 3 },
  socials: {
    instagram: "https://www.instagram.com/niloykundu.01/",
    linkedin: "https://www.linkedin.com/in/niloykundu01/",
  },
};

export const tools = [
  "Photoshop",
  "Illustrator",
  "Premiere Pro",
  "After Effects",
  "DaVinci Resolve",
  "Blender",
];

export const toolsDetail = [
  { name: "Photoshop", use: "Graphic design" },
  { name: "Illustrator", use: "Logos and vector" },
  { name: "Premiere Pro", use: "Video editing" },
  { name: "After Effects", use: "Motion graphics" },
  { name: "DaVinci Resolve", use: "Edit and color" },
  { name: "Blender", use: "3D and animation" },
];

export type ProcessShot = {
  id: string;
  url: string;
  caption?: string | null;
};

export type Project = {
  id: string;
  title: string;
  year: number;
  tags: string[];
  image: string;
  outputUrl?: string;
  outputMimeType?: string;
  videoUrl?: string;
  blendFileUrl?: string;
  blendFileName?: string;
  blendFileSize?: number;
  notes?: string;
  processShots?: ProcessShot[];
};

export const graphicProjects: Project[] = [
  {
    id: "g1",
    title: "Meridian Identity",
    year: 2026,
    tags: ["Branding", "Logo"],
    image: "/assets/placeholder-graphic.svg",
  },
  {
    id: "g2",
    title: "Volta Poster Series",
    year: 2025,
    tags: ["Poster", "Typography"],
    image: "/assets/placeholder-graphic.svg",
  },
  {
    id: "g3",
    title: "Kana Social Kit",
    year: 2025,
    tags: ["Social Media", "Direction"],
    image: "/assets/placeholder-graphic.svg",
  },
  {
    id: "g4",
    title: "Dusk Visual System",
    year: 2024,
    tags: ["Identity", "Print"],
    image: "/assets/placeholder-graphic.svg",
  },
];

export const videoProjects: Project[] = [
  {
    id: "v1",
    title: "Quiet Hours — Short Doc",
    year: 2026,
    tags: ["Documentary", "Edit"],
    image: "/assets/placeholder-video.svg",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
  },
  {
    id: "v2",
    title: "Northline Brand Film",
    year: 2025,
    tags: ["Commercial", "Color"],
    image: "/assets/placeholder-video.svg",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
  },
  {
    id: "v3",
    title: "Editing Showreel",
    year: 2025,
    tags: ["Showreel", "Motion"],
    image: "/assets/placeholder-video.svg",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
  },
];

export const blenderProjects: Project[] = [
  {
    id: "b1",
    title: "Brutalist Courtyard",
    year: 2026,
    tags: ["Blender", "Cycles"],
    image: "/assets/placeholder-blender.svg",
  },
  {
    id: "b2",
    title: "Product Turntable Study",
    year: 2025,
    tags: ["Blender", "Animation"],
    image: "/assets/placeholder-blender.svg",
    // Add a YouTube or Vimeo embed URL here to play video inside the 3D viewer:
    // videoUrl: "https://www.youtube.com/embed/YOUR_VIDEO_ID",
  },
];

export const experience = [
  {
    years: "2026 – Present",
    role: "Video Editor",
    company: "Kanikas Unboxing World (YouTube Channel)",
    description:
      "Editing and producing regular unboxing and lifestyle content for a growing YouTube channel — managing the full workflow from raw footage to publish-ready cuts, and shaping content plans to grow audience engagement.",
    isEducation: false,
  },
  {
    years: "2025 – 2026",
    role: "Video Editor (Freelance)",
    company: "RK ONP Multicare",
    description:
      "Edited and produced marketing and digital communication videos, working directly with the client to keep visuals consistent with brand guidelines and turnaround times short.",
    isEducation: false,
  },
  {
    years: "2024 – 2025",
    role: "Video Editor (Freelance)",
    company: "Unique Snapbox, Karimganj",
    description:
      "Wrote and edited marketing scripts, promotional videos, and social media content for a local business. Collaborated on campaign planning and content strategy to raise brand visibility across digital platforms.",
    isEducation: false,
  },
  {
    years: "2024",
    role: "Data Entry Assistant (Part-time)",
    company: "Labour Office",
    description:
      "Handled accurate data entry and record-keeping for confidential files, strengthening attention to detail and time management skills alongside editing work.",
    isEducation: false,
  },
  {
    years: "2023 – 2026",
    role: "Bachelor of Computer Applications (BCA)",
    company: "Karimganj College",
    description:
      "Completed undergraduate studies in Computer Applications alongside freelance and channel video editing work.",
    isEducation: true,
  },
  {
    years: "2021 – 2023",
    role: "Higher Secondary (XI – XII, 73%)",
    company: "Karimganj Senior Secondary School of Science",
    description:
      "Completed senior secondary education in Science (Junior Science College).",
    isEducation: true,
  },
  {
    years: "2020 – 2021",
    role: "Secondary Education (X, 85%)",
    company: "Saraswati Vidya Niketan",
    description: "Completed secondary schooling.",
    isEducation: true,
  },
];
