export type SectionId =
  "signal" | "work" | "kitchen" | "books" | "bunny" | "contact";

export interface PortfolioSection {
  id: SectionId;
  label: string;
  object: string;
  title: string;
  description: string;
  note?: string;
}

/** Replace the pending experience and education notes with supplied resume facts. */
export const portfolioSections: PortfolioSection[] = [
  {
    id: "signal",
    label: "DSP",
    object: "Oscilloscope",
    title: "DSP",
    description: "Change the frequency and sample rate to see aliasing.",
  },
  {
    id: "work",
    label: "Engineering",
    object: "Workbench",
    title: "Engineering",
    description: "",
    note: "Resume not added yet.",
  },
  {
    id: "kitchen",
    label: "Cooking",
    object: "Kitchen",
    title: "Cooking",
    description: "",
  },
  {
    id: "books",
    label: "Notes",
    object: "Bookshelf",
    title: "Notes",
    description: "Electrical engineering and digital signal processing.",
  },
  {
    id: "bunny",
    label: "Bunny",
    object: "Roommate",
    title: "Bunny",
    description: "Kirtan’s pet bunny.",
  },
  {
    id: "contact",
    label: "Contact",
    object: "Phone",
    title: "Contact",
    description: "",
    note: "Contact details coming soon.",
  },
];

export function findSection(id: string | null): PortfolioSection | undefined {
  return portfolioSections.find((section) => section.id === id);
}
