export interface ExperienceSection {
  readonly heading: string;
  readonly highlights: readonly string[];
}

export interface ExperienceEntry {
  readonly role: string;
  readonly company: string;
  readonly companyUrl?: string;
  readonly duration: string;
  readonly location?: string;
  readonly highlights?: readonly string[];
  readonly sections?: readonly ExperienceSection[];
}

export const experience: readonly ExperienceEntry[] = [
  {
    role: "Software Engineer",
    company: "House of X / Cüraa",
    duration: "Aug 2023 — Present",
    location: "Remote",
    sections: [
      {
        heading: "Payments, checkout and orders",
        highlights: [
          "Built Shopify order splitting and synchronization; the suborder rules contributed to a 30% increase in sales.",
          "Built a rules-based router that selects payment gateways for cards, UPI, pay-in-three and no/low-cost EMI, plus a native cash-on-delivery checkout flow.",
          "Cut refund-related escalations by 70% by fixing the automated refund pipeline with retries and vendor API health checks.",
          "Designed and built a price scheduler and sync service that lets marketing set date-range prices and syncs them to Amazon and other platforms, keeping prices consistent.",
          "Developed an Entity-Attribute-Value (EAV) module to manage descriptions and prices for products and variants in one place.",
        ],
      },
      {
        heading: "Performance and reliability",
        highlights: [
          "Cut keyword-metrics API latency from 20+ s to about 2 s with composite indexes and a simpler query without COALESCE or extra joins.",
          "Added exponential backoff and dead-letter queues to SQS consumers, isolating order-creation jobs that failed repeatedly.",
          "Built an SMS, WhatsApp, email and push notification service using SQS and EC2 consumers.",
          "Transformed high-volume Google Ads data for storage in DynamoDB using roughly 1 vCPU.",
          "Enabled direct-to-S3 customer review uploads with presigned URLs, reducing load on the API server.",
        ],
      },
      {
        heading: "Infrastructure and security",
        highlights: [
          "Cut deploy time by 80% with Docker caching and ISR; built blue-green releases to EC2 with GitHub Actions, Nginx and PM2.",
          "Deployed the storefront on ECS behind an ALB, with CloudWatch alarms and SNS alerts for API latency, errors and target health.",
          "Traced OTP abuse with ECS Exec and packet captures, then sharply reduced authentication API spam with per-IP AWS WAF limits.",
          "Migrated MySQL from EC2 to RDS; set up a NAT gateway for a fixed outbound IP to reach vendor APIs.",
        ],
      },
    ],
  },
  {
    role: "Cloud Infrastructure Consultant",
    company: "Flexxited",
    duration: "Feb 2025 — Nov 2025",
    highlights: [
      "Owned AWS infrastructure, set up staging and designed CI/CD pipelines for ECS deployments within budget.",
      "Designed an AWS pipeline that dynamically processes and resizes images for each device.",
    ],
  },
  {
    role: "Software Engineer Intern",
    company: "House of X",
    duration: "Feb 2023 — Aug 2023",
    highlights: [
      "Built SQS/ECS payment consumers for prepaid, pay-in-three and cash-on-delivery orders.",
      "Built and maintained an internal npm SDK so services could share Knex.js/MySQL connections and Redis utilities.",
      "Implemented OTP, WhatsApp, Truecaller and Google OAuth sign-in.",
    ],
  },
  {
    role: "Earlier Internships",
    company: "PlayerOrbit & Flexxited",
    duration: "2022",
    highlights: [
      "PlayerOrbit (Backend): designed three database schemas, built rate-limited APIs and cut large-file render time by 90% with Node.js streams.",
      "Flexxited (Software Developer): delivered two features and fixed 40+ bugs across four projects.",
    ],
  },
];
