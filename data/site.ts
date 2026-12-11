export interface SocialLink {
  readonly label: string;
  readonly href: string;
  readonly external?: boolean;
}

export const siteConfig = {
  name: "Anshuman Padiya",
  fullName: "Anshuman Padiya",
  title: "Anshuman Padiya — Software Engineer & Builder",
  description:
    "Hi, I am Anshuman Padiya, a Software Engineer who likes to build and break things, connecting dots across different domains.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://anshumanpadiya.dev",
  locale: "en_US",
  eyebrow: "Who am I",
  bio: [
    "Hi, I am Anshuman Padiya, a Software Engineer who likes to build and break things. I like connecting dots across different domains and building something at their intersection.",
    "Day to day, I spend most of my time working on backend systems and cloud infrastructure, making tricky pipelines faster, more reliable, and easier to reason about. Beyond that, I like tinkering with things as my curiosity guides me, and writing down what I learn along the way.",
    "Talk to me about tech, AI, space, chess, psychology, anything.",
  ],
  links: [
    {
      label: "GitHub",
      href: "https://github.com/AnshumanPadiya",
      external: true,
    },
    {
      label: "Email",
      href: "mailto:anshumanpadiya777@gmail.com",
      external: false,
    },
    { label: "X", href: "https://x.com/AnshumanPadiya", external: true },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/anshuman-padiya-103a2319b/",
      external: true,
    },
  ] satisfies readonly SocialLink[],
} as const;
