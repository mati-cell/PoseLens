import { describe, expect, it } from 'vitest';
import {
  CoachingInstructionPolicy,
  DEFAULT_HUD_INSTRUCTION,
  MAX_HUD_INSTRUCTION_CHARS,
} from '@domain/validation/CoachingInstructionPolicy';

describe('CoachingInstructionPolicy', () => {
  it('trims and collapses extra whitespace on short instructions', () => {
    const formatted = CoachingInstructionPolicy.formatHudInstruction(
      '  Girá   la cabeza   a la izquierda.  ',
    );

    expect(formatted).toBe('Girá la cabeza a la izquierda.');
  });

  it('caps overly long instructions cleanly within MAX_HUD_INSTRUCTION_CHARS', () => {
    const verbose =
      'Por favor mueve lentamente la cabeza hacia el lado izquierdo y sonríe un poco más para mejorar el encuadre';
    const formatted = CoachingInstructionPolicy.formatHudInstruction(verbose);

    expect(formatted.length).toBeLessThanOrEqual(MAX_HUD_INSTRUCTION_CHARS);
    expect(formatted.endsWith('…')).toBe(true);
  });

  it('returns the default instruction when input is blank', () => {
    expect(CoachingInstructionPolicy.formatHudInstruction('   ')).toBe(DEFAULT_HUD_INSTRUCTION);
  });
});
