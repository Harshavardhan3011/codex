import { stages } from "./selection.config";
import { site } from "./site.config";
import { feeRows, formatFee, totalFee } from "./fees.config";
export const info: Record<
  string,
  { title: string; intro: string; items: [string, string][] }
> = {
  about: {
    title: "Build skills that matter.",
    intro:
      "Learn about the two-month remote internship program at CodeXa Agency.",
    items: [
      ["Learn", "Domain-specific technical curriculum."],
      ["Build", "Practical projects and applied learning."],
      ["Deploy", "Practice delivering real technical solutions."],
      [
        "Grow",
        "Develop your technical profile and prepare for future opportunities.",
      ],
    ],
  },
  batches: {
    title: "Available batches",
    intro: "Upcoming internship batches will be announced here.",
    items: [
      [
        "Upcoming batches",
        "Dates, mentor and seat availability: not announced.",
      ],
    ],
  },
  eligibility: {
    title: "Eligibility",
    intro:
      "Requirements vary by internship domain and batch. Beginners may apply where eligible.",
    items: [
      [
        "Education",
        "Current students and graduates may submit their educational information.",
      ],
      ["Technical profile", "Applicants disclose their experience and skills."],
      [
        "Availability",
        "Applicants provide their daily availability, device and internet access.",
      ],
    ],
  },
  benefits: {
    title: "Internship benefits",
    intro: "Internship learning opportunities and program benefits.",
    items: [
      [
        "Practical learning",
        "Domain-specific curriculum and practical projects.",
      ],
      ["Mentorship", "Mentor information is configured per batch."],
      [
        "Developer tools",
        "The proposed fee includes an AI developer tools pack; actual benefits are to be confirmed.",
      ],
    ],
  },
  "selection-process": {
    title: "Your selection journey",
    intro:
      "Each stage unlocks after the preceding stage is completed or authorized for exemption.",
    items: stages.map((s, i) => [
      `${String(i + 1).padStart(2, "0")} · ${s}`,
      [
        "Choose the internship track that fits your interests.",
        "Complete the seven-step application and save the ID shown on your receipt.",
        "Eligibility checks.",
        "Resume and technical profile review.",
        "Complete the domain-specific test.",
        "Interview and final evaluation.",
        "Selection followed by payment verification.",
        "Accept your offer. The admin will provide account credentials when your access is ready.",
      ][i],
    ]),
  },
  fees: {
    title: "Transparent fee structure",
    intro:
      "The proposed " +
      formatFee(totalFee) +
      " fee applies after selection. Online payments are unavailable in this preview.",
    items: [
      ...feeRows(),
      [
        "Refunds",
        "Final refund conditions must be published before real admissions open.",
      ],
    ],
  },
  certification: {
    title: "Certification",
    intro: "Certificate requirements are managed by the internship program.",
    items: [
      [
        "Completion criteria",
        "Certification requirements will be announced by CodeXa Agency.",
      ],
    ],
  },
  faq: {
    title: "Frequently asked questions",
    intro: "Common questions about the internship application process.",
    items: [
      [
        "Is the internship remote?",
        "Yes, the proposed internship mode is remote.",
      ],
      [
        "How long is the internship?",
        "Two months, subject to batch configuration.",
      ],
      ["Can beginners apply?", "Yes, subject to domain-specific eligibility."],
      ["When is payment required?", "Only after selection."],
      ["How do I track my application?", "Open Track application and enter the ID shown after you submit. Preview IDs work in the browser where you applied."],
    ],
  },
  contact: {
    title: "Contact internship support",
    intro:
      "For official internship support, use the email listed in the specification.",
    items: [["Email", site.supportEmail]],
  },
  policies: {
    title: "Policies",
    intro:
      "Official internship policies will be published before admissions open.",
    items: [
      ["Privacy", "Do not submit personal information until admissions open."],
      ["Internship terms", "Awaiting approved terms."],
      ["Refund policy", "Awaiting approved refund conditions."],
    ],
  },
};
