import type { PoseCategory, PoseGuide, PoseSubjectGender } from '@domain/models/PoseGuide';

const BUILT_IN_GUIDES: readonly PoseGuide[] = Object.freeze([
  // A. STANDING (6)
  {
    id: 'standing_pockets_stride',
    title: 'Bolsillos + paso',
    category: 'STANDING',
    subjectGender: 'MALE',
    overlayKey: 'standing_pockets_stride',
    subjectCue: 'Una mano en el bolsillo del pantalón, la otra suelta, un pie adelante y torso en 3/4.',
    photographerCue: 'Tomar desde la altura de la cintura/pecho, dejando aire arriba.',
  },
  {
    id: 'standing_cuff_adjust',
    title: 'Ajustando puño o reloj',
    category: 'STANDING',
    subjectGender: 'MALE',
    overlayKey: 'standing_cuff_adjust',
    subjectCue: 'Mirando levemente hacia abajo mientras se acomoda el reloj o la manga con la otra mano.',
    photographerCue: 'Plano medio (desde las rodillas hacia arriba), luz lateral.',
  },
  {
    id: 'standing_arms_relaxed',
    title: 'Brazos cruzados relajados',
    category: 'STANDING',
    subjectGender: 'MALE',
    overlayKey: 'standing_arms_relaxed',
    subjectCue: 'Hombros abajo, brazos cruzados sin apretar, mentón apenas levantado, mirada al costado.',
    photographerCue: 'A la altura de los ojos, con fondo desenfocado si es posible.',
  },
  {
    id: 'standing_jacket_shoulder',
    title: 'Campera al hombro',
    category: 'STANDING',
    subjectGender: 'MALE',
    overlayKey: 'standing_jacket_shoulder',
    subjectCue: 'Campera o buzo colgado sobre un hombro sostenido con dos dedos; cuerpo recto y relajado.',
    photographerCue: 'Tomar de frente en 3/4 a distancia media.',
  },
  {
    id: 'standing_both_pockets',
    title: 'Doble bolsillo + mirada lateral',
    category: 'STANDING',
    subjectGender: 'MALE',
    overlayKey: 'standing_both_pockets',
    subjectCue: 'Ambas manos en los bolsillos (pulgares afuera), peso cargado en una pierna, cabeza girada.',
    photographerCue: 'Cuerpo entero o plano americano, ángulo recto.',
  },
  {
    id: 'standing_hair_fix',
    title: 'Mano en el pelo',
    category: 'STANDING',
    subjectGender: 'MALE',
    overlayKey: 'standing_hair_fix',
    subjectCue: 'Una mano pasando suavemente por el pelo o la nuca, la otra abajo, expresión tranquila.',
    photographerCue: 'Plano medio, aprovechar luz natural lateral.',
  },

  // B. LEANING (5)
  {
    id: 'leaning_wall_shoulder',
    title: 'Hombro en pared',
    category: 'LEANING',
    subjectGender: 'MALE',
    overlayKey: 'leaning_wall_shoulder',
    subjectCue: 'Un hombro apoyado en la pared, una pierna recta y la otra doblada con el pie atrás.',
    photographerCue: 'En ángulo diagonal (45°) respecto a la pared.',
  },
  {
    id: 'leaning_railing_back',
    title: 'De espaldas a la baranda',
    category: 'LEANING',
    subjectGender: 'MALE',
    overlayKey: 'leaning_railing_back',
    subjectCue: 'Apoyado con los antebrazos hacia atrás en un muro o baranda, mirando hacia el costado.',
    photographerCue: 'Encuadre amplio para mostrar el entorno.',
  },
  {
    id: 'leaning_railing_front',
    title: 'Asomado en baranda',
    category: 'LEANING',
    subjectGender: 'MALE',
    overlayKey: 'leaning_railing_front',
    subjectCue: 'Ambos antebrazos apoyados adelante en una baranda/balcón, cuerpo ligeramente inclinado.',
    photographerCue: 'Tomar un poco desde el costado a la altura del hombro.',
  },
  {
    id: 'leaning_back_wall_cross',
    title: 'Espalda en pared + tobillos cruzados',
    category: 'LEANING',
    subjectGender: 'MALE',
    overlayKey: 'leaning_back_wall_cross',
    subjectCue: 'Espalda apoyada en pared, una mano en el bolsillo, un tobillo cruzado sobre el otro.',
    photographerCue: 'Plano entero, centrando al sujeto en la vertical.',
  },
  {
    id: 'leaning_car_or_post',
    title: 'Apoyado en columna/poste',
    category: 'LEANING',
    subjectGender: 'MALE',
    overlayKey: 'leaning_car_or_post',
    subjectCue: 'Un brazo arriba apoyado en una columna o marco, cuerpo inclinado hacia el lado contrario.',
    photographerCue: 'Desde la altura del pecho, ángulo ligeramente abierto.',
  },

  // C. SEATED (5)
  {
    id: 'seated_steps_elbows',
    title: 'Escalón urbano abierto',
    category: 'SEATED',
    subjectGender: 'MALE',
    overlayKey: 'seated_steps_elbows',
    subjectCue: 'Sentado en escalón, codos apoyados sobre las rodillas, manos sueltas juntas, postura relajada.',
    photographerCue: 'Desde un poco más abajo para estilizar la postura.',
  },
  {
    id: 'seated_steps_chin',
    title: 'Escalón + mano en mentón',
    category: 'SEATED',
    subjectGender: 'MALE',
    overlayKey: 'seated_steps_chin',
    subjectCue: 'Una pierna estirada un escalón abajo y la otra doblada; codo en la rodilla sosteniendo el mentón.',
    photographerCue: 'Frente en 3/4, dejando espacio sobre la cabeza.',
  },
  {
    id: 'seated_chair_relaxed',
    title: 'Silla casual lateral',
    category: 'SEATED',
    subjectGender: 'MALE',
    overlayKey: 'seated_chair_relaxed',
    subjectCue: 'Sentado de costado en una silla, un brazo sobre el respaldo y la otra mano en el muslo.',
    photographerCue: 'A la altura de los ojos desde el frente.',
  },
  {
    id: 'seated_cafe_table',
    title: 'Mesa de café',
    category: 'SEATED',
    subjectGender: 'MALE',
    overlayKey: 'seated_cafe_table',
    subjectCue: 'Antebrazos apoyados en la mesa, cuerpo levemente hacia adelante junto a un café/vaso, mirada al costado.',
    photographerCue: 'Desde el asiento de enfrente a la altura del pecho.',
  },
  {
    id: 'seated_bench_wide',
    title: 'Banco relajado',
    category: 'SEATED',
    subjectGender: 'MALE',
    overlayKey: 'seated_bench_wide',
    subjectCue: 'Un brazo extendido sobre el respaldo del banco, piernas separadas de forma natural, cabeza apenas inclinada.',
    photographerCue: 'Plano medio-amplio desde diagonal frontal.',
  },

  // D. WALKING (4)
  {
    id: 'walking_side_stride',
    title: 'Caminata lateral',
    category: 'WALKING',
    subjectGender: 'MALE',
    overlayKey: 'walking_side_stride',
    subjectCue: 'Dando un paso firme de costado, manos sueltas o una en el bolsillo, mirando hacia adelante.',
    photographerCue: 'Usar ráfaga de 3 a 5 fotos siguiendo el paso.',
  },
  {
    id: 'walking_over_shoulder',
    title: 'Mirada sobre el hombro',
    category: 'WALKING',
    subjectGender: 'MALE',
    overlayKey: 'walking_over_shoulder',
    subjectCue: 'Caminando en diagonal de espaldas y girando solo la cabeza sobre el hombro hacia el lente.',
    photographerCue: 'Altura de pecho, dejar aire hacia el lado donde camina.',
  },
  {
    id: 'walking_towards_camera',
    title: 'Caminando de frente',
    category: 'WALKING',
    subjectGender: 'MALE',
    overlayKey: 'walking_towards_camera',
    subjectCue: 'Paso natural hacia la cámara, brazos en movimiento relajado, mirada al suelo o al frente.',
    photographerCue: 'Mantener la cámara estable a la altura de la cintura.',
  },
  {
    id: 'walking_sunglasses_fix',
    title: 'Caminando + lentes',
    category: 'WALKING',
    subjectGender: 'MALE',
    overlayKey: 'walking_sunglasses_fix',
    subjectCue: 'Caminando lento mientras acomoda los anteojos de sol con una mano.',
    photographerCue: 'Capturar en pleno movimiento con buena luz frontal.',
  },

  // E. MIRROR (4)
  {
    id: 'mirror_classic_chest',
    title: 'Espejo clásico',
    category: 'MIRROR',
    subjectGender: 'MALE',
    overlayKey: 'mirror_classic_chest',
    subjectCue: 'Celular a la altura del pecho (sin tapar la cara), mano libre en el bolsillo, peso en una pierna.',
    photographerCue: 'Mantener el teléfono recto y el lente limpio.',
  },
  {
    id: 'mirror_seated_low',
    title: 'Espejo sentado',
    category: 'MIRROR',
    subjectGender: 'MALE',
    overlayKey: 'mirror_seated_low',
    subjectCue: 'Sentado en cama o silla frente al espejo, celular en una mano a la altura del torso, otra mano en la rodilla.',
    photographerCue: 'Evitar encender flash para no quemar el reflejo.',
  },
  {
    id: 'mirror_hip_casual',
    title: 'Espejo de costado',
    category: 'MIRROR',
    subjectGender: 'MALE',
    overlayKey: 'mirror_hip_casual',
    subjectCue: 'Cuerpo girado 3/4 hacia el espejo, celular más bajo mirando hacia la pantalla o el reflejo.',
    photographerCue: 'Alinear el teléfono con el borde vertical del espejo.',
  },
  {
    id: 'mirror_face_hidden',
    title: 'Espejo estilo misterioso',
    category: 'MIRROR',
    subjectGender: 'MALE',
    overlayKey: 'mirror_face_hidden',
    subjectCue: 'Celular ligeramente más arriba cubriendo parcialmente la boca/mentón, hombros derechos, outfit protagonista.',
    photographerCue: 'Buscar luz uniforme desde arriba o costado.',
  },

  // F. SELFIE (4)
  {
    id: 'selfie_high_three_quarter',
    title: 'Ángulo alto 3/4',
    category: 'SELFIE',
    subjectGender: 'MALE',
    overlayKey: 'selfie_high_three_quarter',
    subjectCue: 'Brazo estirado levemente arriba y al costado, cara girada 20° para marcar mandíbula.',
    photographerCue: 'Buscar luz natural de frente o 45°, evitar contraluz.',
  },
  {
    id: 'selfie_eye_level_calm',
    title: 'Nivel de ojos natural',
    category: 'SELFIE',
    subjectGender: 'MALE',
    overlayKey: 'selfie_eye_level_calm',
    subjectCue: 'Teléfono frente a los ojos a brazo medio, hombros relajados, sonrisa sutil o gesto neutro.',
    photographerCue: 'Dejar aire sobre la cabeza sin cortar la frente.',
  },
  {
    id: 'selfie_hand_chin',
    title: 'Mano en mentón/cuello',
    category: 'SELFIE',
    subjectGender: 'MALE',
    overlayKey: 'selfie_hand_chin',
    subjectCue: 'Mano libre tocando suavemente la nuca, el mentón o la mandíbula; cabeza levemente inclinada.',
    photographerCue: 'Acercar la luz natural hacia el lado iluminado del rostro.',
  },
  {
    id: 'selfie_outdoor_horizon',
    title: 'Selfie con fondo amplio',
    category: 'SELFIE',
    subjectGender: 'MALE',
    overlayKey: 'selfie_outdoor_horizon',
    subjectCue: 'Brazo extendido en diagonal mostrando el lugar detrás, cuerpo un poco girado respecto al lente.',
    photographerCue: 'Usar angular normal (1×) sin acercar demasiado la cara.',
  },

  // G. PORTRAIT (4)
  {
    id: 'portrait_collar_adjust',
    title: 'Ajustando cuello o solapa',
    category: 'PORTRAIT',
    subjectGender: 'MALE',
    overlayKey: 'portrait_collar_adjust',
    subjectCue: 'Busto en 3/4 con una mano acomodando la solapa; hombros relajados y mirada calma al lente.',
    photographerCue: 'Plano medio corto desde el pecho, altura de los ojos y luz suave lateral.',
  },
  {
    id: 'portrait_profile_turn',
    title: 'Perfil 3/4 y mentón alto',
    category: 'PORTRAIT',
    subjectGender: 'MALE',
    overlayKey: 'portrait_profile_turn',
    subjectCue: 'Torso en diagonal y cabeza girada en perfil 3/4 con mentón levemente elevado.',
    photographerCue: 'Buscar luz lateral para perfilar la mandíbula y dejar aire hacia la mirada.',
  },
  {
    id: 'portrait_arms_folded_close',
    title: 'Brazos cruzados primer plano',
    category: 'PORTRAIT',
    subjectGender: 'MALE',
    overlayKey: 'portrait_arms_folded_close',
    subjectCue: 'Hombros bajos, antebrazos cruzados en el borde inferior y leve inclinación hacia adelante.',
    photographerCue: 'Usar zoom 1.5× o 2× a distancia corta para comprimir fondo y suavizar facciones.',
  },
  {
    id: 'portrait_over_shoulder_close',
    title: 'Mirada cercana sobre el hombro',
    category: 'PORTRAIT',
    subjectGender: 'MALE',
    overlayKey: 'portrait_over_shoulder_close',
    subjectCue: 'Espalda y torso girados tres cuartos, volviendo el rostro con calma por encima del hombro.',
    photographerCue: 'Altura de los ojos con fondo despejado en la dirección de la mirada.',
  },
]);

export const PoseGuideCatalog = {
  getAll(): readonly PoseGuide[] {
    return BUILT_IN_GUIDES;
  },

  getDefault(): PoseGuide {
    return BUILT_IN_GUIDES[0] as PoseGuide;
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
