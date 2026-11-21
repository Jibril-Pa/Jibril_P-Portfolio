export type Project = {
  title: string;
  year?: string;
  description: string;
  stack: string[];
  repo?: string;
};

/** Newest first. */
export const projects: Project[] = [
  {
    title: "KitHub",
    year: "2025",
    description:
      "A social network where cat owners post photos of their cats and everyone else likes and comments. Post data and database secrets live in AWS so it runs the same on any machine.",
    stack: ["React", "Flask", "MySQL", "AWS"],
    repo: "https://github.com/Jibril-Pa/KitHub-Project",
  },
  {
    title: "Heat of the Beat",
    year: "2025",
    description:
      "A VR rhythm game that sits you behind a drum kit in the middle of a desert and has you hit the beats as they come.",
    stack: ["Unity", "C#", "Blender"],
    repo: "https://github.com/Jibril-Pa/HEAT-OF-THE-BEATT",
  },
  {
    title: "Squid Game Clone",
    year: "2025",
    description:
      "A Squid Game style scoreboard for an EPIC Movement event. Each player gets a photo card taken on the spot, and the hosts add or dock points as the games go on.",
    stack: ["React", "Vite"],
    repo: "https://github.com/Jibril-Pa/Epic_Squid_Game",
  },
  {
    title: "ByteSwap",
    year: "2024",
    description:
      "An Android app for sharing food posts, with a database behind the logins and the feed. I led the student team and ran the weekly meetings.",
    stack: ["Java", "Android Studio", "SQLite"],
  },
  {
    title: "Credit Confidence",
    year: "2024",
    description:
      "A budgeting app built at TAMUhack 2024. Make a budget for each category, then log what you spend against it.",
    stack: ["React Native", "Expo", "Firebase"],
    repo: "https://github.com/Jibril-Pa/TamuHack2024",
  },
  {
    title: "Quick Maths",
    // TODO: add the year, and a link if the code is public anywhere.
    description:
      "A Chrome extension with a chatbot that works through math problems step by step. Type a question or capture one straight from the page.",
    stack: ["JavaScript", "Chrome extension"],
  },
];
