import type { PoseCategory, PoseGuide, PoseSubjectGender } from '@domain/models/PoseGuide';

const BUILT_IN_GUIDES: readonly PoseGuide[] = Object.freeze([
  {
    id: 'portrait-thirds',
    title: 'Retrato clásico',
    category: 'PORTRAIT',
    subjectGender: 'MALE',
    overlayKey: 'portrait_classic',
    framingHint: 'Hombros levemente girados (20°), torso erguido y mirada natural a la lente.',
    landmarks: [
      { x: 0.5, y: 0.28, label: 'crown' },
      { x: 0.5, y: 0.36, label: 'eye-line' },
      { x: 0.34, y: 0.54, label: 'left-shoulder' },
      { x: 0.66, y: 0.54, label: 'right-shoulder' },
    ],
  },
  {
    id: 'selfie-collar',
    title: 'Selfie ajustando cuello',
    category: 'SELFIE',
    subjectGender: 'MALE',
    overlayKey: 'selfie_angle',
    framingHint: 'Cabeza inclinada 15°, mano derecha rozando el cuello de la chaqueta y mirada relajada.',
    landmarks: [
      { x: 0.48, y: 0.32, label: 'eye-line' },
      { x: 0.52, y: 0.48, label: 'chin' },
      { x: 0.36, y: 0.65, label: 'left-shoulder' },
      { x: 0.68, y: 0.62, label: 'right-shoulder' },
    ],
  },
  {
    id: 'selfie-chest-up',
    title: 'Selfie plano pecho',
    category: 'SELFIE',
    subjectGender: 'MALE',
    overlayKey: 'portrait_classic',
    framingHint: 'Plano pecho arriba, hombros relajados y rostro centrado en el tercio superior.',
    landmarks: [
      { x: 0.5, y: 0.28, label: 'crown' },
      { x: 0.5, y: 0.36, label: 'eye-line' },
      { x: 0.34, y: 0.54, label: 'left-shoulder' },
      { x: 0.66, y: 0.54, label: 'right-shoulder' },
    ],
  },
  {
    id: 'solo-walking-pocket',
    title: 'Caminata mano en bolsillo',
    category: 'SOLO',
    subjectGender: 'MALE',
    overlayKey: 'walking_editorial',
    framingHint: 'Paso natural hacia adelante con una mano en el bolsillo del pantalón y chaqueta abierta.',
    landmarks: [
      { x: 0.5, y: 0.2, label: 'crown' },
      { x: 0.36, y: 0.42, label: 'left-shoulder' },
      { x: 0.64, y: 0.42, label: 'right-shoulder' },
      { x: 0.42, y: 0.78, label: 'hip-left' },
      { x: 0.58, y: 0.78, label: 'hip-right' },
    ],
  },
  {
    id: 'portrait-walking',
    title: 'Retrato cuerpo entero',
    category: 'PORTRAIT',
    subjectGender: 'MALE',
    overlayKey: 'walking_editorial',
    framingHint: 'De pie de cuerpo entero, peso en una pierna y mano relajada en el bolsillo.',
    landmarks: [
      { x: 0.5, y: 0.2, label: 'crown' },
      { x: 0.36, y: 0.42, label: 'left-shoulder' },
      { x: 0.64, y: 0.42, label: 'right-shoulder' },
    ],
  },
  {
    id: 'seated-relaxed',
    title: 'Sentado natural',
    category: 'SEATED',
    subjectGender: 'MALE',
    overlayKey: 'seated_relaxed',
    framingHint: 'Sentado con espalda recta, brazos apoyados suavemente cerca de las rodillas.',
    landmarks: [
      { x: 0.48, y: 0.25, label: 'head' },
      { x: 0.35, y: 0.44, label: 'left-shoulder' },
      { x: 0.62, y: 0.46, label: 'right-shoulder' },
      { x: 0.4, y: 0.72, label: 'lap-left' },
      { x: 0.64, y: 0.74, label: 'lap-right' },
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

  getByGender(gender: PoseSubjectGender): readonly PoseGuide[] {
    return BUILT_IN_GUIDES.filter(
      (guide) => guide.subjectGender === gender || guide.subjectGender === 'UNISEX',
    );
  },

  findById(id: string): PoseGuide | undefined {
    return BUILT_IN_GUIDES.find((guide) => guide.id === id);
  },
};
