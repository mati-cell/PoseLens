import { describe, expect, it } from 'vitest';
import { CoachingDirectionPolicy } from '@domain/validation/CoachingDirectionPolicy';

describe('CoachingDirectionPolicy', () => {
  it('detects directional cues from Spanish coaching instructions', () => {
    expect(CoachingDirectionPolicy.inferDirection('Mové la cabeza un poco a la derecha.')).toBe(
      'RIGHT',
    );
    expect(CoachingDirectionPolicy.inferDirection('Girá levemente a la izquierda.')).toBe('LEFT');
    expect(CoachingDirectionPolicy.inferDirection('Subí un poco la cámara.')).toBe('UP');
    expect(CoachingDirectionPolicy.inferDirection('Bajá el mentón suavemente.')).toBe('DOWN');
    expect(CoachingDirectionPolicy.inferDirection('Acercate un paso más.')).toBe('CLOSER');
  });

  it('returns NONE for expression or static instructions', () => {
    expect(CoachingDirectionPolicy.inferDirection('Abrí los ojos y sonreí con los dientes.')).toBe(
      'NONE',
    );
    expect(CoachingDirectionPolicy.inferDirection('')).toBe('NONE');
  });
});
