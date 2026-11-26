export const siteInfo = {
  name: "[YOUR NAME]",
  title: "Designer, Video Editor & 3D Artist",
  location: "[CITY, COUNTRY]",
  email: "you@example.com",
  portrait: "/assets/placeholder-portrait.svg",
  bio: "I'm [YOUR NAME], a creative based in [CITY, COUNTRY]. I design brands, cut stories into video and build 3D worlds in Blender.",
  aboutBio:
    "I work across graphic design, video editing and 3D — helping brands, filmmakers and studios turn rough concepts into focused visual work. Whether I'm building an identity system, pacing a documentary cut or lighting a scene in Blender, I care about clarity, rhythm and craft.",
  available: true,
  stats: { projects: 50, clients: 30, years: 4 },
  socials: {
    instagram: "https://instagram.com/yourhandle",
    behance: "https://behance.net/yourhandle",
    youtube: "https://youtube.com/yourchannel",
    linkedin: "https://linkedin.com/in/yourhandle",
    artstation: "https://artstation.com/yourhandle",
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
    years: "2024 – Present",
    role: "Graphic Designer, Video Editor & 3D Artist",
    company: "Freelance",
    description:
      "Designing brand identities, editing narrative and commercial videos, and producing 3D scenes in Blender for independent studios and clients.",
    isEducation: false,
  },
  {
    years: "2022 – 2024",
    role: "Video Editor & Motion Designer",
    company: "Studio Name",
    description:
      "Edited short films, brand campaigns and social deliverables across Premiere Pro, After Effects and DaVinci Resolve.",
    isEducation: false,
  },
  {
    years: "2021",
    role: "B.A. in Visual Communication / Certification",
    company: "Institution Name",
    description:
      "Focused on typography, brand systems, post-production workflows and 3D visual storytelling.",
    isEducation: true,
  },
];
