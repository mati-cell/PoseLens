export const MAX_HUD_INSTRUCTION_CHARS = 56;
export const DEFAULT_HUD_INSTRUCTION = 'Encuadra dentro de la guía.';

export const CoachingInstructionPolicy = {
  formatHudInstruction(raw: string): string {
    const collapsed = raw.trim().replace(/\s+/g, ' ');
    if (collapsed.length === 0) {
      return DEFAULT_HUD_INSTRUCTION;
    }

    if (collapsed.length <= MAX_HUD_INSTRUCTION_CHARS) {
      return collapsed;
    }

    const slice = collapsed.slice(0, MAX_HUD_INSTRUCTION_CHARS - 1);
    const lastSpace = slice.lastIndexOf(' ');
    const cleanCut = lastSpace > 20 ? slice.slice(0, lastSpace) : slice;
    return `${cleanCut.trimEnd()}…`;
  },
};
