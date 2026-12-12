export type DemoOffer = {
  id: number;
  name: string;
  initials: string;
  accent: string;
  role: string;
  campus: string;
  teaches: string[];
  wants: string[];
  rating: number;
  sessions: number;
  availability: string;
  match: number;
  online?: boolean;
  description: string;
  category: string;
};

export const demoOffers: DemoOffer[] = [
  {
    id: 1,
    name: "Aminul Barbuiya",
    initials: "AB",
    accent: "violet",
    role: "Computer Science · 3rd year",
    campus: "Northbridge University",
    teaches: ["React", "JavaScript", "Web design"],
    wants: ["Product strategy", "Public speaking"],
    rating: 4.9,
    sessions: 18,
    availability: "Tue, Thu evenings",
    match: 96,
    online: true,
    description: "Build your first component, understand state, and ship a tiny project.",
    category: "Tech",
  },
  {
    id: 2,
    name: "Shreya Singha",
    initials: "SS",
    accent: "peach",
    role: "Visual Communication · 2nd year",
    campus: "Northbridge University",
    teaches: ["Figma", "Brand identity", "Illustration"],
    wants: ["Python basics", "Motion design"],
    rating: 4.8,
    sessions: 26,
    availability: "Mon, Wed afternoons",
    match: 91,
    online: true,
    description: "Build a tidy, reusable component library that makes your team faster.",
    category: "Design",
  },
  {
    id: 3,
    name: "Ankit Singha",
    initials: "AS",
    accent: "blue",
    role: "Business Analytics · 4th year",
    campus: "Northbridge University",
    teaches: ["Excel", "Data storytelling", "SQL"],
    wants: ["Photography", "UX research"],
    rating: 5,
    sessions: 11,
    availability: "Weekends",
    match: 87,
    description: "Turn messy spreadsheets into clear stories and confident decisions.",
    category: "Business",
  },
  {
    id: 4,
    name: "Sana Iyer",
    initials: "SI",
    accent: "lime",
    role: "Media Studies · 1st year",
    campus: "Northbridge University",
    teaches: ["Video editing", "Copywriting", "Podcasting"],
    wants: ["Illustration", "Social media"],
    rating: 4.7,
    sessions: 9,
    availability: "Flexible",
    match: 83,
    description: "Plan, record, and edit a small piece of content you can be proud of.",
    category: "Creative",
  },
];
