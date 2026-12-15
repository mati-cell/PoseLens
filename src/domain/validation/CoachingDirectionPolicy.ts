export type CoachingDirection = 'LEFT' | 'RIGHT' | 'UP' | 'DOWN' | 'CLOSER' | 'NONE';

export const CoachingDirectionPolicy = {
  inferDirection(instruction: string): CoachingDirection {
    const normalized = instruction.trim().toLowerCase();
    if (normalized.length === 0) {
      return 'NONE';
    }

    if (normalized.includes('derecha')) {
      return 'RIGHT';
    }
    if (normalized.includes('izquierda')) {
      return 'LEFT';
    }
    if (normalized.includes('sub') || normalized.includes('arriba') || normalized.includes('elev')) {
      return 'UP';
    }
    if (normalized.includes('baj') || normalized.includes('abajo') || normalized.includes('ment')) {
      return 'DOWN';
    }
    if (normalized.includes('acerc')) {
      return 'CLOSER';
    }

    return 'NONE';
  },
};
