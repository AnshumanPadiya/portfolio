export interface Project {
  readonly title: string;
  readonly year?: string;
  readonly description: string;
  readonly tags: readonly string[];
  readonly href: string;
  readonly linkLabel?: string;
  readonly demoHref?: string;
  readonly demoLabel?: string;
}

export const projects: readonly Project[] = [
  {
    title: "Grommet (Open Source)",
    year: "Open Source",
    description:
      "Contributed to the open-source React UI library—fixing Firefox compatibility, resolving two keyboard accessibility issues, and improving system theme detection.",
    tags: ["React", "TypeScript", "Accessibility", "Open Source"],
    href: "https://github.com/grommet/grommet/pulls?q=is%3Apr+author%3AAnshumanPadiya",
    linkLabel: "View pull requests",
  },
  {
    title: "MapScape-AR",
    description:
      "An augmented reality application that reads real-world text via Tesseract OCR and dynamically renders the corresponding 3D model in ARCore for inspection from multiple angles.",
    tags: ["React", "JavaScript", "ARCore", "Tesseract OCR"],
    href: "https://github.com/AnshumanPadiya/MapScape-AR",
    linkLabel: "Source",
    demoHref: "https://www.veed.io/view/5cb8bdc0-9c52-4195-9f9a-3ad87c5878fa?panel=share",
    demoLabel: "Demo",
  },
  {
    title: "Co-write",
    description:
      "A real-time collaborative writing application built with JavaScript, focused on letting multiple authors draft and edit shared documents together in the browser.",
    tags: ["JavaScript", "Web", "Collaborative Editing"],
    href: "https://github.com/AnshumanPadiya/Co-write",
    linkLabel: "View source",
  },
  {
    title: "Groundwater Isotope Portal",
    year: "2022",
    description:
      "Smart India Hackathon 2022 national runner-up. Built a React and Plotly.js groundwater isotope analysis portal backed by a Node.js API and a Python coordinate-mapping microservice.",
    tags: ["React", "Plotly.js", "Node.js", "Python"],
    href: "https://github.com/Aaliya-Ali/CGWB",
    linkLabel: "Source",
    demoHref: "https://www.youtube.com/watch?v=7rEkJXEM0yA",
    demoLabel: "Demo",
  },
];
