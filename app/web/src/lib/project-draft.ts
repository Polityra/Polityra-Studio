/** Prompt drafts survive the sign-up / sign-in round trip in sessionStorage. */
const KEY = "polityra.draft-prompt";

export interface ProjectDraft {
  prompt: string;
  framework: string;
}

export function saveDraft(draft: ProjectDraft) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    /* storage unavailable: the user simply retypes the prompt */
  }
}

export function readDraft(): ProjectDraft | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ProjectDraft>;
    if (typeof parsed.prompt !== "string" || !parsed.prompt.trim()) return null;
    return { prompt: parsed.prompt, framework: parsed.framework || "nextjs" };
  } catch {
    return null;
  }
}

export function clearDraft() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

/** The create-project API requires a name; derive a readable one from the brief. */
export function projectNameFromPrompt(prompt: string): string {
  const words = prompt
    .replace(/[^\p{L}\p{N}\s'-]/gu, " ")
    .split(/\s+/)
    .filter(Boolean)
    .filter((w) => !/^(a|an|the|for|of|and|with|that|my|me|i|want|need|build|create|make|please)$/i.test(w))
    .slice(0, 4);
  const name = words.join(" ").trim();
  if (!name) return "Untitled project";
  return (name.charAt(0).toUpperCase() + name.slice(1)).slice(0, 60);
}
