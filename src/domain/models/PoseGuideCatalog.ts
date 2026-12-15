import type { PoseCategory, PoseGuide } from '@domain/models/PoseGuide';

const BUILT_IN_GUIDES: readonly PoseGuide[] = Object.freeze([
  {
    id: 'portrait-thirds',
    title: 'Retrato clásico',
    category: 'PORTRAIT',
    framingHint: 'Alinea los ojos en el tercio superior e inclina el mentón levemente hacia abajo.',
    landmarks: [
      { x: 0.5, y: 0.28, label: 'crown' },
      { x: 0.5, y: 0.36, label: 'eye-line' },
      { x: 0.34, y: 0.54, label: 'left-shoulder' },
      { x: 0.66, y: 0.54, label: 'right-shoulder' },
    ],
  },
  {
    id: 'portrait-over-shoulder',
    title: 'Sobre el hombro',
    category: 'PORTRAIT',
    framingHint: 'Gira el torso 45° y mira hacia la lente por encima del hombro cercano.',
    landmarks: [
      { x: 0.54, y: 0.31, label: 'eye-line' },
      { x: 0.44, y: 0.49, label: 'lead-shoulder' },
      { x: 0.68, y: 0.58, label: 'back-shoulder' },
    ],
  },
  {
    id: 'selfie-soft-angle',
    title: 'Selfie angular',
    category: 'SELFIE',
    framingHint: 'Eleva la cámara 15° sobre la línea de los ojos y gira el rostro un cuarto.',
    landmarks: [
      { x: 0.48, y: 0.32, label: 'eye-line' },
      { x: 0.52, y: 0.48, label: 'chin' },
      { x: 0.36, y: 0.65, label: 'left-shoulder' },
      { x: 0.68, y: 0.62, label: 'right-shoulder' },
    ],
  },
  {
    id: 'selfie-golden-angle',
    title: 'Selfie luz lateral',
    category: 'SELFIE',
    framingHint: 'Orienta la mejilla hacia la fuente de luz y deja espacio libre hacia donde miras.',
    landmarks: [
      { x: 0.4, y: 0.35, label: 'eye-line' },
      { x: 0.43, y: 0.51, label: 'chin' },
      { x: 0.28, y: 0.68, label: 'near-shoulder' },
    ],
  },
  {
    id: 'solo-editorial',
    title: 'Plano medio editorial',
    category: 'SOLO',
    framingHint: 'Deja aire sobre la cabeza y adelanta un hombro para generar profundidad.',
    landmarks: [
      { x: 0.5, y: 0.22, label: 'crown' },
      { x: 0.5, y: 0.31, label: 'eye-line' },
      { x: 0.33, y: 0.48, label: 'left-shoulder' },
      { x: 0.65, y: 0.52, label: 'right-shoulder' },
      { x: 0.42, y: 0.78, label: 'hip-left' },
      { x: 0.58, y: 0.78, label: 'hip-right' },
    ],
  },
  {
    id: 'couple-close',
    title: 'Dúo cercano',
    category: 'COUPLE',
    framingHint: 'Mantengan ambas miradas a la misma altura y acerquen los hombros al centro.',
    landmarks: [
      { x: 0.37, y: 0.34, label: 'subject-a-eyes' },
      { x: 0.63, y: 0.36, label: 'subject-b-eyes' },
      { x: 0.25, y: 0.58, label: 'subject-a-shoulder' },
      { x: 0.75, y: 0.58, label: 'subject-b-shoulder' },
    ],
  },
  {
    id: 'couple-walking',
    title: 'Dúo en movimiento',
    category: 'COUPLE',
    framingHint: 'Caminen despacio hacia el frente manteniendo un paso natural y relajado.',
    landmarks: [
      { x: 0.35, y: 0.26, label: 'subject-a-head' },
      { x: 0.64, y: 0.28, label: 'subject-b-head' },
      { x: 0.5, y: 0.55, label: 'center-hands' },
    ],
  },
]);

export const PoseGuideCatalog = {
  getAll(): readonly PoseGuide[] {
    return BUILT_IN_GUIDES;
  },

  getByCategory(category: PoseCategory): readonly PoseGuide[] {
    return BUILT_IN_GUIDES.filter((guide) => guide.category === category);
  },

  findById(id: string): PoseGuide | undefined {
    return BUILT_IN_GUIDES.find((guide) => guide.id === id);
  },
};
