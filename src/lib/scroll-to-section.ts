/** Normalize hash or id string to a bare section element id */
export function normalizeSectionId(id: string) {
  return id.replace(/^#/, "");
}

/** Smooth-scroll to a homepage section by id */
export function scrollToSection(sectionId: string) {
  const id = normalizeSectionId(sectionId);
  const el = document.getElementById(id);
  if (!el) return false;

  el.scrollIntoView({ behavior: "smooth", block: "start" });
  return true;
}

export const HOME_SECTIONS = {
  tungkol: "tungkol",
  video: "video",
  pangkat: "pangkat",
} as const;

export type HomeSectionId = (typeof HOME_SECTIONS)[keyof typeof HOME_SECTIONS];
