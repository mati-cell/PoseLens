import type { PoseCategory, PoseGuide, PoseSubjectGender } from '@domain/models/PoseGuide';

const BUILT_IN_GUIDES: readonly PoseGuide[] = Object.freeze([
  {
    id: 'portrait-thirds',
    title: 'Retrato clásico',
    category: 'PORTRAIT',
    subjectGender: 'MALE',
    overlayKey: 'portrait_classic',
    framingHint: 'Alinea los ojos en el tercio superior e inclina el mentón levemente hacia abajo.',
    landmarks: [
      { x: 0.5, y: 0.28, label: 'crown' },
      { x: 0.5, y: 0.36, label: 'eye-line' },
      { x: 0.34, y: 0.54, label: 'left-shoulder' },
      { x: 0.66, y: 0.54, label: 'right-shoulder' },
    ],
    connections: [
      ['crown', 'eye-line'],
      ['left-shoulder', 'right-shoulder'],
      ['eye-line', 'left-shoulder'],
      ['eye-line', 'right-shoulder'],
    ],
  },
  {
    id: 'portrait-over-shoulder',
    title: 'Sobre el hombro',
    category: 'PORTRAIT',
    subjectGender: 'MALE',
    overlayKey: 'portrait_classic',
    framingHint: 'Gira el torso 45° y mira hacia la lente por encima del hombro cercano.',
    landmarks: [
      { x: 0.54, y: 0.31, label: 'eye-line' },
      { x: 0.44, y: 0.49, label: 'lead-shoulder' },
      { x: 0.68, y: 0.58, label: 'back-shoulder' },
    ],
    connections: [
      ['eye-line', 'lead-shoulder'],
      ['lead-shoulder', 'back-shoulder'],
    ],
  },
  {
    id: 'selfie-soft-angle',
    title: 'Selfie angular',
    category: 'SELFIE',
    subjectGender: 'MALE',
    overlayKey: 'selfie_angle',
    framingHint: 'Eleva la cámara 15° sobre la línea de los ojos y gira el rostro un cuarto.',
    landmarks: [
      { x: 0.48, y: 0.32, label: 'eye-line' },
      { x: 0.52, y: 0.48, label: 'chin' },
      { x: 0.36, y: 0.65, label: 'left-shoulder' },
      { x: 0.68, y: 0.62, label: 'right-shoulder' },
    ],
    connections: [
      ['eye-line', 'chin'],
      ['chin', 'left-shoulder'],
      ['chin', 'right-shoulder'],
      ['left-shoulder', 'right-shoulder'],
    ],
  },
  {
    id: 'selfie-golden-angle',
    title: 'Selfie luz lateral',
    category: 'SELFIE',
    subjectGender: 'MALE',
    overlayKey: 'selfie_angle',
    framingHint: 'Orienta la mejilla hacia la fuente de luz y deja espacio libre hacia donde miras.',
    landmarks: [
      { x: 0.4, y: 0.35, label: 'eye-line' },
      { x: 0.43, y: 0.51, label: 'chin' },
      { x: 0.28, y: 0.68, label: 'near-shoulder' },
    ],
    connections: [
      ['eye-line', 'chin'],
      ['chin', 'near-shoulder'],
    ],
  },
  {
    id: 'solo-editorial',
    title: 'Caminata editorial',
    category: 'SOLO',
    subjectGender: 'MALE',
    overlayKey: 'walking_editorial',
    framingHint: 'Deja aire sobre la cabeza y adelanta un hombro para generar profundidad.',
    landmarks: [
      { x: 0.5, y: 0.22, label: 'crown' },
      { x: 0.5, y: 0.31, label: 'eye-line' },
      { x: 0.33, y: 0.48, label: 'left-shoulder' },
      { x: 0.65, y: 0.52, label: 'right-shoulder' },
      { x: 0.42, y: 0.78, label: 'hip-left' },
      { x: 0.58, y: 0.78, label: 'hip-right' },
    ],
    connections: [
      ['crown', 'eye-line'],
      ['left-shoulder', 'right-shoulder'],
      ['left-shoulder', 'hip-left'],
      ['right-shoulder', 'hip-right'],
      ['hip-left', 'hip-right'],
    ],
  },
  {
    id: 'mirror-classic',
    title: 'Espejo clásico',
    category: 'MIRROR',
    subjectGender: 'MALE',
    overlayKey: 'portrait_classic',
    framingHint: 'Sostén el teléfono a la altura del pecho, sin cubrir el rostro, y adelanta una pierna.',
    landmarks: [
      { x: 0.5, y: 0.24, label: 'head' },
      { x: 0.36, y: 0.42, label: 'left-shoulder' },
      { x: 0.64, y: 0.42, label: 'right-shoulder' },
      { x: 0.52, y: 0.48, label: 'phone-level' },
      { x: 0.43, y: 0.74, label: 'hip-left' },
      { x: 0.57, y: 0.74, label: 'hip-right' },
    ],
    connections: [
      ['left-shoulder', 'right-shoulder'],
      ['right-shoulder', 'phone-level'],
      ['left-shoulder', 'hip-left'],
      ['right-shoulder', 'hip-right'],
      ['hip-left', 'hip-right'],
    ],
  },
  {
    id: 'mirror-seated',
    title: 'Espejo sentado',
    category: 'MIRROR',
    subjectGender: 'MALE',
    overlayKey: 'seated_relaxed',
    framingHint: 'Inclina el torso hacia un costado y apoya el codo libre sobre la rodilla.',
    landmarks: [
      { x: 0.48, y: 0.27, label: 'head' },
      { x: 0.35, y: 0.45, label: 'left-shoulder' },
      { x: 0.62, y: 0.47, label: 'right-shoulder' },
      { x: 0.46, y: 0.52, label: 'phone-hand' },
      { x: 0.58, y: 0.76, label: 'knee-support' },
    ],
    connections: [
      ['left-shoulder', 'right-shoulder'],
      ['left-shoulder', 'phone-hand'],
      ['right-shoulder', 'knee-support'],
    ],
  },
  {
    id: 'seated-relaxed',
    title: 'Sentado natural',
    category: 'SEATED',
    subjectGender: 'MALE',
    overlayKey: 'seated_relaxed',
    framingHint: 'Mantén la espalda erguida, gira las rodillas 30° y apoya una mano relajada.',
    landmarks: [
      { x: 0.48, y: 0.25, label: 'head' },
      { x: 0.35, y: 0.44, label: 'left-shoulder' },
      { x: 0.62, y: 0.46, label: 'right-shoulder' },
      { x: 0.4, y: 0.72, label: 'lap-left' },
      { x: 0.64, y: 0.74, label: 'lap-right' },
    ],
    connections: [
      ['left-shoulder', 'right-shoulder'],
      ['left-shoulder', 'lap-left'],
      ['right-shoulder', 'lap-right'],
      ['lap-left', 'lap-right'],
    ],
  },
  {
    id: 'seated-editorial',
    title: 'Sentado editorial',
    category: 'SEATED',
    subjectGender: 'MALE',
    overlayKey: 'seated_relaxed',
    framingHint: 'Adelanta un hombro hacia la cámara y deja espacio aireado sobre la cabeza.',
    landmarks: [
      { x: 0.52, y: 0.23, label: 'head' },
      { x: 0.38, y: 0.42, label: 'front-shoulder' },
      { x: 0.66, y: 0.47, label: 'back-shoulder' },
      { x: 0.44, y: 0.68, label: 'elbow-rest' },
    ],
    connections: [
      ['front-shoulder', 'back-shoulder'],
      ['front-shoulder', 'elbow-rest'],
    ],
  },
  {
    id: 'couple-close',
    title: 'Dúo cercano',
    category: 'COUPLE',
    subjectGender: 'UNISEX',
    overlayKey: 'walking_editorial',
    framingHint: 'Mantengan ambas miradas a la misma altura y acerquen los hombros al centro.',
    landmarks: [
      { x: 0.37, y: 0.34, label: 'subject-a-eyes' },
      { x: 0.63, y: 0.36, label: 'subject-b-eyes' },
      { x: 0.25, y: 0.58, label: 'subject-a-shoulder' },
      { x: 0.75, y: 0.58, label: 'subject-b-shoulder' },
    ],
    connections: [
      ['subject-a-eyes', 'subject-a-shoulder'],
      ['subject-b-eyes', 'subject-b-shoulder'],
      ['subject-a-shoulder', 'subject-b-shoulder'],
    ],
  },
  {
    id: 'couple-walking',
    title: 'Dúo en movimiento',
    category: 'COUPLE',
    subjectGender: 'UNISEX',
    overlayKey: 'walking_editorial',
    framingHint: 'Caminen despacio hacia el frente manteniendo un paso natural y relajado.',
    landmarks: [
      { x: 0.35, y: 0.26, label: 'subject-a-head' },
      { x: 0.64, y: 0.28, label: 'subject-b-head' },
      { x: 0.5, y: 0.55, label: 'center-hands' },
    ],
    connections: [
      ['subject-a-head', 'center-hands'],
      ['subject-b-head', 'center-hands'],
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
