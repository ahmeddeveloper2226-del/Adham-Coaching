export type MachineVariant =
  | 'incline_chest_press'
  | 'flat_chest_press'
  | 'cable_y_raise'
  | 'cable_pushdown'
  | 'pec_deck_fly'
  | 'dumbbell_lateral'
  | 'shoulder_press_machine'
  | 'cable_overhead_ext'
  | 'back_extension'
  | 'upper_back_row'
  | 'lat_pulldown'
  | 'vertical_shrugs'
  | 'seated_row'
  | 'preacher_curl'
  | 'incline_dumbbell_curl'
  | 'reverse_curl'
  | 'hammer_curl'
  | 'leg_press'
  | 'leg_curl'
  | 'leg_extension'
  | 'hip_adduction'
  | 'calf_raises'
  | 'ab_crunch'
  | 'wrist_curl'
  | 'core_mat'
  | 'tbar_row';

export interface MachineAsset {
  id: MachineVariant;
  nameAr: string;
  nameEn: string;
  image: string;
  stationTypeAr: string;
  targetMusclesAr: string;
  setupCueAr: string;
  executionCueAr: string;
  /** Demonstration videos (names in public/gym), see gymMedia.ts. */
  videos?: string[];
}

export interface Exercise {
  id: string;
  order: number;
  nameAr: string;
  nameEn: string;
  warmupSets: number;
  workingSets: number;
  intensityNoteAr: string;
  machineId: MachineVariant;
  /** Coach's edits to the machine photo and cues, for this exercise only. */
  custom?: Partial<Omit<MachineAsset, 'id'>>;
}

export interface WorkoutDay {
  dayNumber: number;
  titleAr: string;
  titleEn: string;
  splitLabelAr: string;
  isRestDay: boolean;
  restDescriptionAr?: string;
  exercises: Exercise[];
}

import IMG_CHEST_PRESS from '../assets/images/machine_chest_press_1797079241707.jpg';
import IMG_LAT_PULLDOWN from '../assets/images/machine_lat_pulldown_1797079243089.jpg';
import IMG_PEC_DECK from '../assets/images/machine_pec_deck_1797079243047.jpg';
import IMG_LEG_PRESS from '../assets/images/machine_leg_press_1797079243058.jpg';
import IMG_PREACHER_DUMBBELL from '../assets/images/machine_preacher_dumbbell_1797079242457.jpg';
import IMG_TBAR_BACK from '../assets/images/machine_tbar_back_1797079242838.jpg';

export const MACHINE_CATALOG: Record<MachineVariant, MachineAsset> = {
  incline_chest_press: {
    id: 'incline_chest_press',
    nameAr: 'جهاز ضغط الصدر المائل (Plate-Loaded)',
    nameEn: 'Incline Chest Press Machine',
    image: IMG_CHEST_PRESS,
    stationTypeAr: 'جهاز دفع حر بالأوزان',
    targetMusclesAr: 'أعلى الصدر · الكتف الأمامي · الترايسبس',
    setupCueAr: 'اضبط المقعد بحيث تكون المقابض بمحاذاة منتصف الصدر العلوي وثبّت لوحي الكتف للخلف.',
    executionCueAr: 'انزل بتحكم كامل حتى أقصى تمدد ثم ادفع للأمام مع الحفاظ على ثبات الكتفين.',
  },
  flat_chest_press: {
    id: 'flat_chest_press',
    nameAr: 'جهاز ضغط الصدر المستوي',
    nameEn: 'Flat Chest Press Machine',
    image: IMG_CHEST_PRESS,
    stationTypeAr: 'جهاز دفع مستوي',
    targetMusclesAr: 'منتصف الصدر · الكتف الأمامي · الترايسبس',
    setupCueAr: 'ارفع المقعد لضبط المقابض على مستوى خط منتصف الصدر واضغط القدمين بقوة على الأرض.',
    executionCueAr: 'تحكم في النزول لمدة ثانيتين مع الدفع بقوة وانفجارية للأمام دون قفل المرفقين بالكامل.',
  },
  cable_y_raise: {
    id: 'cable_y_raise',
    nameAr: 'محطة الكيبل المزدوجة (Y-Raises)',
    nameEn: 'Dual Cable Y-Raise Station',
    image: IMG_LAT_PULLDOWN,
    stationTypeAr: 'جهاز كيبل متعدد الزوايا',
    targetMusclesAr: 'الكتف الجانبي · الكتف الأمامي · الترابيس السفلي',
    setupCueAr: 'اختر بكرة منخفضة بدون مقابض أو بمقابض فردية وامسك الكيبل بشكل متقاطع.',
    executionCueAr: 'ارفع الذراعين بزاوية 45 درجة للأمام وللخارج على شكل حرف Y مع عدم هز الجذع.',
  },
  cable_pushdown: {
    id: 'cable_pushdown',
    nameAr: 'جهاز الكيبل العلوي للترايسبس (مسطرة / حبل)',
    nameEn: 'Cable Triceps Pushdown Station',
    image: IMG_LAT_PULLDOWN,
    stationTypeAr: 'بكرة كيبل علوية',
    targetMusclesAr: 'الترايسبس (الرأس الجانبي والإنسي)',
    setupCueAr: 'ثبّت المرفقين بجانب الجسم تماماً مع انحناءة خفيفة للأمام وأمسك المسطرة بإحكام.',
    executionCueAr: 'افرد الذراعين للأسفل بالكامل مع عصر عضلة الترايسبس، واصعد بتحكم لأعلى نقطة.',
  },
  pec_deck_fly: {
    id: 'pec_deck_fly',
    nameAr: 'جهاز تفتيح الصدر (Pec Deck / Chest Fly)',
    nameEn: 'Pec Deck Chest Fly Machine',
    image: IMG_PEC_DECK,
    stationTypeAr: 'جهاز عزل بالأسلاك',
    targetMusclesAr: 'عضلات الصدر الداخلية والخارجية',
    setupCueAr: 'اضبط المقعد حتى تكون الذراعان موازيتين للأرض مع انحناءة بسيطة ثابتة في المرفق.',
    executionCueAr: 'افتح الذراعين ببطء حتى التمدد المريح للصدر ثم قرّب اليدين معاً بعصر كامل في المنتصف.',
  },
  dumbbell_lateral: {
    id: 'dumbbell_lateral',
    nameAr: 'حامل الدمبلز الاحترافي (Dumbbell Station)',
    nameEn: 'Free Weight Dumbbells',
    image: IMG_PREACHER_DUMBBELL,
    stationTypeAr: 'أوزان حرة (دمبلز)',
    targetMusclesAr: 'الكتف الجانبي (Lateral Deltoid)',
    setupCueAr: 'اختر وزناً يسمح بالأداء النظيف وأمل الجذع للأمام بدرجة خفيفة.',
    executionCueAr: 'ارفع الدمبلز للخارج بمحاذاة مستوى الكتف مع قيادة الحركة بالكوع وليس بالرسغ.',
  },
  shoulder_press_machine: {
    id: 'shoulder_press_machine',
    nameAr: 'جهاز ضغط الكتف العلوي (Shoulder Press)',
    nameEn: 'Seated Shoulder Press Machine',
    image: IMG_CHEST_PRESS,
    stationTypeAr: 'جهاز دفع علوي موجه',
    targetMusclesAr: 'الكتف الأمامي · الكتف الجانبي · الترايسبس',
    setupCueAr: 'اضبط ارتفاع المقعد بحيث تبدأ المقابض عند مستوى الأذن أو أعلى الكتف مباشرة.',
    executionCueAr: 'ادفع للأعلى بسلاسة مع إبقاء الظهر ملاصقاً للمسند وتجنب تقوس أسفل الظهر.',
  },
  cable_overhead_ext: {
    id: 'cable_overhead_ext',
    nameAr: 'محطة الكيبل — التمديد فوق الرأس (Overhead Extension)',
    nameEn: 'Overhead Cable Triceps Station',
    image: IMG_LAT_PULLDOWN,
    stationTypeAr: 'بكرة كيبل متوسطة / سفلية',
    targetMusclesAr: 'الرأس الطويل لعضلة الترايسبس',
    setupCueAr: 'وجّه ظهرك نحو جهاز الكيبل وامسك الحبل أو المقبض فوق رأسك مع تثبيت الكوعين للأمام.',
    executionCueAr: 'اسمح بثني الكوع للخلف لأقصى تمدد مريح ثم افرد الذراعين للأمام والأعلى بالكامل.',
  },
  back_extension: {
    id: 'back_extension',
    nameAr: 'جهاز تمرين القطنية (45° Hyperextension)',
    nameEn: '45-Degree Back Extension Bench',
    image: IMG_TBAR_BACK,
    stationTypeAr: 'بنش القطنية وأسفل الظهر',
    targetMusclesAr: 'عضلات الإركتور سبيناي (القطنية) · الخلفيات',
    setupCueAr: 'اضبط الوسادة الأمامية أسفل عظمة الحوض مباشرة لتسمح بحركة كاملة للعمود الفقري والحوض.',
    executionCueAr: 'انزل ببطء مع تحكم ثم اصعد حتى استقامة الجذع دون المبالغة في تقويس الظهر للخلف.',
  },
  upper_back_row: {
    id: 'upper_back_row',
    nameAr: 'جهاز سحب أعلى الظهر (Upper Back Row)',
    nameEn: 'Chest-Supported Upper Back Machine',
    image: IMG_TBAR_BACK,
    stationTypeAr: 'جهاز سحب مسند الصدر',
    targetMusclesAr: 'أعلى الظهر · الترابيس الوسطى · الكتف الخلفي',
    setupCueAr: 'اسند الصدر على الوسادة واستخدم القبضة العريضة العلوية، ثم استعد لمجموعة الكيلسو شراجز.',
    executionCueAr: 'اسحب الكوعين للخلف وللخارج حتى الفشل، ثم واصل بهز الكتفين للخلف (Kelso Shrugs) حتى الفشل.',
  },
  lat_pulldown: {
    id: 'lat_pulldown',
    nameAr: 'جهاز السحب العالي للظهر (Lat Pulldown)',
    nameEn: 'Lat Pulldown Machine',
    image: IMG_LAT_PULLDOWN,
    stationTypeAr: 'جهاز سحب علوي بالأسلاك',
    targetMusclesAr: 'عضلات اللاتس (المجنص) · البايسبس',
    setupCueAr: 'ثبّت الفخذين أسفل الوسادة المخصصة وأمسك البار بقبضة أوسع قليلاً من عرض الكتفين.',
    executionCueAr: 'اسحب البار نحو أعلى الصدر بقيادة الكوعين للأسفل مع ثبات الجذع وصعود كامل للتمدد.',
  },
  vertical_shrugs: {
    id: 'vertical_shrugs',
    nameAr: 'جهاز الترابيس العمودي (Vertical Shrugs)',
    nameEn: 'Vertical Shrugs Machine',
    image: IMG_TBAR_BACK,
    stationTypeAr: 'جهاز ترابيس ومقابض جانبية',
    targetMusclesAr: 'الترابيس العلوي والوسطى',
    setupCueAr: 'قف باستقامة وأمسك المقابض الجانبية بقبضة محايدة مع فرد الذراعين بالكامل.',
    executionCueAr: 'ارفع الكتفين عمودياً نحو الأذنين مع ثانية ثبات في الأعلى ثم انزل ببطء لأقصى إطالة.',
  },
  seated_row: {
    id: 'seated_row',
    nameAr: 'جهاز السحب الأرضي (Seated Cable Row)',
    nameEn: 'Seated Cable Row Station',
    image: IMG_LAT_PULLDOWN,
    stationTypeAr: 'جهاز سحب أرضي بالكيبل',
    targetMusclesAr: 'اللاتس السفلي · منتصف الظهر',
    setupCueAr: 'ثبّت القدمين على الدعامة مع ثنية بسيطة في الركبتين واستقامة أسفل الظهر.',
    executionCueAr: 'اسحب المقبض نحو أسفل البطن مع إبقاء الكوعين قريبين من الجسم لاستهداف اللاتس.',
  },
  preacher_curl: {
    id: 'preacher_curl',
    nameAr: 'جهاز وبنش الارتكاز للبايسبس (Preacher Curl)',
    nameEn: 'Preacher Curl Station',
    image: IMG_PREACHER_DUMBBELL,
    stationTypeAr: 'بنش / جهاز ارتكاز البايسبس',
    targetMusclesAr: 'عضلة البايسبس (العزل الكامل)',
    setupCueAr: 'اضبط المقعد بحيث يستقر الإبطان بأريحية فوق حافة الوسادة المائلة.',
    executionCueAr: 'انزل بالوزن حتى فرد شبه كامل للذراع ثم اسحب للأعلى دون تحريك الكوع عن الوسادة.',
  },
  incline_dumbbell_curl: {
    id: 'incline_dumbbell_curl',
    nameAr: 'بنش مائل 45 درجة مع الدمبلز (Incline Curl)',
    nameEn: 'Incline Bench & Dumbbells',
    image: IMG_PREACHER_DUMBBELL,
    stationTypeAr: 'بنش مائل ودمبلز',
    targetMusclesAr: 'الرأس الطويل لعضلة البايسبس',
    setupCueAr: 'اضبط البنش على زاوية 45 درجة وأسند الظهر والرأس مع تدلي الذراعين عمودياً للأسفل.',
    executionCueAr: 'ارفع الدمبلز دون تقديم الكوع للأمام لتحقيق أقصى تمدد للبايسبس في النزول.',
  },
  reverse_curl: {
    id: 'reverse_curl',
    nameAr: 'بار متعرج / كيبل للقبضة المعكوسة (Reverse Curl)',
    nameEn: 'Reverse Grip Curl Station',
    image: IMG_PREACHER_DUMBBELL,
    stationTypeAr: 'بار EZ أو كيبل سفلي',
    targetMusclesAr: 'عضلة الساعد (Brachioradialis) · البايسبس',
    setupCueAr: 'أمسك البار بقبضة علوية (راحة اليد متجهة للأسفل) بعرض الكتفين.',
    executionCueAr: 'ارفع البار بثبات مع الحفاظ على استقامة الرسغ وثبات الكوعين بجانب الجسم.',
  },
  hammer_curl: {
    id: 'hammer_curl',
    nameAr: 'الدمبلز بالقبضة المحايدة (Hammer Curl)',
    nameEn: 'Dumbbell Hammer Curl Station',
    image: IMG_PREACHER_DUMBBELL,
    stationTypeAr: 'أوزان حرة (دمبلز)',
    targetMusclesAr: 'البريكياليس · الساعد · البايسبس',
    setupCueAr: 'قف باستقامة وأمسك الدمبلز بقبضة محايدة (الإبهام للأمام).',
    executionCueAr: 'ارفع الدمبلز بتحكم نحو الكتف مع ثبات الجزء العلوي من الذراع والنزول البطيء.',
  },
  leg_press: {
    id: 'leg_press',
    nameAr: 'جهاز دفع الأرجل المائل 45° (Leg Press)',
    nameEn: '45-Degree Leg Press Machine',
    image: IMG_LEG_PRESS,
    stationTypeAr: 'جهاز دفع أرجل بالأوزان',
    targetMusclesAr: 'العضلة الرباعية (الأماميات) · الجلوتس',
    setupCueAr: 'ضع القدمين في منتصف المنصة بعرض الكتفين وتأكد من بقاء أسفل الظهر ملاصقاً للمسند.',
    executionCueAr: 'انزل بالمنصة لأعمق مدى دون رفع الحوض عن المقعد ثم ادفع بقوة للأعلى.',
  },
  leg_curl: {
    id: 'leg_curl',
    nameAr: 'جهاز عضلات الفخذ الخلفية (Leg Curl Machine)',
    nameEn: 'Seated / Lying Leg Curl Machine',
    image: IMG_LEG_PRESS,
    stationTypeAr: 'جهاز عزل خلفيات الأرجل',
    targetMusclesAr: 'العضلة الخلفية للفخذ (Hamstrings)',
    setupCueAr: 'اضبط محور الجهاز بمحاذاة مفصل الركبة ووسادة الكاحل فوق العرقوب مباشرة.',
    executionCueAr: 'اثنِ الركبتين بقوة حتى أقصى انقباض ثم عُد ببطء للوضع الابتدائي لتمدد كامل.',
  },
  leg_extension: {
    id: 'leg_extension',
    nameAr: 'جهاز تمديد الأرجل الأمامية (Leg Extension)',
    nameEn: 'Leg Extension Machine',
    image: IMG_LEG_PRESS,
    stationTypeAr: 'جهاز عزل أماميات الأرجل',
    targetMusclesAr: 'العضلة الرباعية الأمامية (Quadriceps)',
    setupCueAr: 'اضبط مسند الظهر لتستقر الركبة على حافة المقعد تماماً مع تثبيت وسادة الكاحل.',
    executionCueAr: 'افرد الساقين للأعلى مع وقفة نصف ثانية عند الانقباض ثم انزل بتحكم تام.',
  },
  hip_adduction: {
    id: 'hip_adduction',
    nameAr: 'جهاز ضم الفخذين (Hip Adduction Machine)',
    nameEn: 'Seated Hip Adduction Machine',
    image: IMG_LEG_PRESS,
    stationTypeAr: 'جهاز عزل العضلة الضامة',
    targetMusclesAr: 'العضلات المقربة للفخذ (Adductors)',
    setupCueAr: 'اضبط فتحة الجهاز لأقصى تمدد مريح وضع الوسادات على الجزء الداخلي من الركبة.',
    executionCueAr: 'ضم الساقين معاً بتحكم دون خبط الأوزان وافتح ببطء لتحقيق تمدد عميق.',
  },
  calf_raises: {
    id: 'calf_raises',
    nameAr: 'جهاز تمرين السمانة (Calf Raises Machine)',
    nameEn: 'Standing / Seated Calf Raise Station',
    image: IMG_LEG_PRESS,
    stationTypeAr: 'جهاز عضلات السمانة',
    targetMusclesAr: 'عضلة السمانة (Gastrocnemius & Soleus)',
    setupCueAr: 'ضع مقدمة القدمين على الحافة مع تدلي الكعبين بحرية لأسفل.',
    executionCueAr: 'انزل بالكعب لأقصى إطالة مع وقفة ثانية في الأسفل لتجنب الارتداد ثم ارتفع بالكامل.',
  },
  ab_crunch: {
    id: 'ab_crunch',
    nameAr: 'جهاز تمرين البطن (Ab Crunch Machine)',
    nameEn: 'Seated Ab Crunch Machine',
    image: IMG_PEC_DECK,
    stationTypeAr: 'جهاز عزل عضلات البطن',
    targetMusclesAr: 'عضلات البطن المستقيمة (Rectus Abdominis)',
    setupCueAr: 'اضبط المقعد حتى يتركز الثقل على أعلى الصدر/الكتفين وأمسك المقابض بثبات.',
    executionCueAr: 'اثنِ العمود الفقري للأمام بعصر البطن وليس بثني الحوض، ثم اصعد ببطء.',
  },
  wrist_curl: {
    id: 'wrist_curl',
    nameAr: 'بنش السواعد والدمبل/البار (Wrist Curl)',
    nameEn: 'Forearm Wrist Curl Bench',
    image: IMG_PREACHER_DUMBBELL,
    stationTypeAr: 'بنش ارتكاز السواعد',
    targetMusclesAr: 'عضلات الساعد المثنية (Wrist Flexors)',
    setupCueAr: 'أسند الساعدين على البنش بحيث تبرز اليدان والرسغ خارج الحافة.',
    executionCueAr: 'انزل بالرسغ للأسفل بتحكم ثم اثنِ الرسغ للأعلى بعصر قوي لعضلة الساعد.',
  },
  core_mat: {
    id: 'core_mat',
    nameAr: 'منطقة تمارين الثبات والكور (Core Station)',
    nameEn: 'Core & Stability Training Zone',
    image: IMG_TBAR_BACK,
    stationTypeAr: 'منصة التوازن والثبات الأرضي',
    targetMusclesAr: 'الجذع العميق · البطن · الثبات',
    setupCueAr: 'تجهيز بساط التمرين أو جهاز تثبيت الأرجل مع الحفاظ على شد الجذع بالكامل.',
    executionCueAr: 'حافظ على تنفس منتظم وثبات العمود الفقري طوال مدة التمرين أو العدة.',
  },
  tbar_row: {
    id: 'tbar_row',
    nameAr: 'جهاز تي بار رو المسند للصدر (T-Bar Row)',
    nameEn: 'Chest-Supported T-Bar Row Machine',
    image: IMG_TBAR_BACK,
    stationTypeAr: 'جهاز سحب ثقيل مسند للصدر',
    targetMusclesAr: 'سماكة الظهر · اللاتس · الترابيس الوسطى',
    setupCueAr: 'اضبط دعامة القدمين وأسند الصدر بثبات على الوسادة وأمسك المقابض الأفقية أو المائلة.',
    executionCueAr: 'اسحب حتى الفيلير، ثم واصل فوراً بهزات الكيلسو شراجز (Kelso Shrugs) حتى الفيلير.',
  },
};

export const WORKOUT_DAYS: WorkoutDay[] = [
  {
    dayNumber: 1,
    titleAr: 'اليوم الأول',
    titleEn: 'Push',
    splitLabelAr: 'دفع — صدر · كتف · ترايسبس',
    isRestDay: false,
    exercises: [
      {
        id: 'd1_e1',
        order: 1,
        nameAr: 'إنكلاين شيست بريس ماشين',
        nameEn: 'Incline Chest Press Machine',
        warmupSets: 2,
        workingSets: 3,
        intensityNoteAr: 'أول اتنين للفشل والتالت قبل الفشل بعدتين أو تلاتة',
        machineId: 'incline_chest_press',
      },
      {
        id: 'd1_e2',
        order: 2,
        nameAr: 'فلات شيست بريس ماشين',
        nameEn: 'Flat Chest Press Machine',
        warmupSets: 2,
        workingSets: 3,
        intensityNoteAr: 'أول اتنين للفشل والأخيرة قبل الفشل بعدتين أو تلاتة',
        machineId: 'flat_chest_press',
      },
      {
        id: 'd1_e3',
        order: 3,
        nameAr: 'Y raises',
        nameEn: 'Y Raises',
        warmupSets: 2,
        workingSets: 2,
        intensityNoteAr: 'للفشل',
        machineId: 'cable_y_raise',
      },
      {
        id: 'd1_e4',
        order: 4,
        nameAr: 'تراي بوش داون',
        nameEn: 'Triceps Pushdown',
        warmupSets: 2,
        workingSets: 2,
        intensityNoteAr: 'للفشل',
        machineId: 'cable_pushdown',
      },
      {
        id: 'd1_e5',
        order: 5,
        nameAr: 'شيست فلاي',
        nameEn: 'Chest Fly',
        warmupSets: 1,
        workingSets: 2,
        intensityNoteAr: 'للفشل',
        machineId: 'pec_deck_fly',
      },
      {
        id: 'd1_e6',
        order: 6,
        nameAr: 'رفرفة جانبي بالدمبل',
        nameEn: 'Dumbbell Lateral Raise',
        warmupSets: 1,
        workingSets: 2,
        intensityNoteAr: 'للفشل',
        machineId: 'dumbbell_lateral',
      },
      {
        id: 'd1_e7',
        order: 7,
        nameAr: 'شولدر بريس',
        nameEn: 'Shoulder Press',
        warmupSets: 1,
        workingSets: 2,
        intensityNoteAr: 'للفشل',
        machineId: 'shoulder_press_machine',
      },
      {
        id: 'd1_e8',
        order: 8,
        nameAr: 'أوفر هيد إكستنشن',
        nameEn: 'Overhead Triceps Extension',
        warmupSets: 1,
        workingSets: 2,
        intensityNoteAr: 'للفشل',
        machineId: 'cable_overhead_ext',
      },
    ],
  },
  {
    dayNumber: 2,
    titleAr: 'اليوم الثاني',
    titleEn: 'Pull',
    splitLabelAr: 'سحب — ظهر · بايسبس · سواعد',
    isRestDay: false,
    exercises: [
      {
        id: 'd2_e1',
        order: 1,
        nameAr: 'تمرين عضلات الإركتور سبيناي أو القطنية',
        nameEn: 'Erector Spinae / Back Extension',
        warmupSets: 2,
        workingSets: 2,
        intensityNoteAr: 'للفشل',
        machineId: 'back_extension',
      },
      {
        id: 'd2_e2',
        order: 2,
        nameAr: 'الأبر باك',
        nameEn: 'Upper Back Row',
        warmupSets: 2,
        workingSets: 2,
        intensityNoteAr: 'للفشل وبعد الفشل كيلسو شراجز للفشل تاني',
        machineId: 'upper_back_row',
      },
      {
        id: 'd2_e3',
        order: 3,
        nameAr: 'لات بول داون',
        nameEn: 'Lat Pulldown',
        warmupSets: 2,
        workingSets: 2,
        intensityNoteAr: 'للفشل',
        machineId: 'lat_pulldown',
      },
      {
        id: 'd2_e4',
        order: 4,
        nameAr: 'فيرتيكال شراجز',
        nameEn: 'Vertical Shrugs',
        warmupSets: 1,
        workingSets: 1,
        intensityNoteAr: 'للفشل',
        machineId: 'vertical_shrugs',
      },
      {
        id: 'd2_e5',
        order: 5,
        nameAr: 'سيتيد رو لاتس',
        nameEn: 'Seated Row (Lats)',
        warmupSets: 1,
        workingSets: 2,
        intensityNoteAr: 'للفشل',
        machineId: 'seated_row',
      },
      {
        id: 'd2_e6',
        order: 6,
        nameAr: 'بريتشر كيرل',
        nameEn: 'Preacher Curl',
        warmupSets: 2,
        workingSets: 2,
        intensityNoteAr: 'للفشل',
        machineId: 'preacher_curl',
      },
      {
        id: 'd2_e7',
        order: 7,
        nameAr: 'إنكلاين دمبل كيرل',
        nameEn: 'Incline Dumbbell Curl',
        warmupSets: 1,
        workingSets: 2,
        intensityNoteAr: 'للفشل',
        machineId: 'incline_dumbbell_curl',
      },
      {
        id: 'd2_e8',
        order: 8,
        nameAr: 'ريفيرز كيرل',
        nameEn: 'Reverse Curl',
        warmupSets: 1,
        workingSets: 2,
        intensityNoteAr: 'للفشل',
        machineId: 'reverse_curl',
      },
    ],
  },
  {
    dayNumber: 3,
    titleAr: 'اليوم الثالث',
    titleEn: 'Rest',
    splitLabelAr: 'ريست — راحة واستشفاء',
    isRestDay: true,
    restDescriptionAr:
      'يوم راحة كامل لإعادة بناء الألياف العضلية واستعادة كفاءة الجهاز العصبي. حافظ على شرب الماء، البروتين اليومي، ونوم 8 ساعات.',
    exercises: [],
  },
  {
    dayNumber: 4,
    titleAr: 'اليوم الرابع',
    titleEn: 'Arms',
    splitLabelAr: 'دراع — باي · تراي · كتف',
    isRestDay: false,
    exercises: [
      {
        id: 'd4_e1',
        order: 1,
        nameAr: 'Y raises',
        nameEn: 'Y Raises',
        warmupSets: 2,
        workingSets: 2,
        intensityNoteAr: 'للفشل',
        machineId: 'cable_y_raise',
      },
      {
        id: 'd4_e2',
        order: 2,
        nameAr: 'أوفر هيد إكستنشن',
        nameEn: 'Overhead Triceps Extension',
        warmupSets: 2,
        workingSets: 2,
        intensityNoteAr: 'للفشل',
        machineId: 'cable_overhead_ext',
      },
      {
        id: 'd4_e3',
        order: 3,
        nameAr: 'رفرفة جانبي بالدمبل',
        nameEn: 'Dumbbell Lateral Raise',
        warmupSets: 1,
        workingSets: 2,
        intensityNoteAr: 'للفشل',
        machineId: 'dumbbell_lateral',
      },
      {
        id: 'd4_e4',
        order: 4,
        nameAr: 'إنكلاين دمبل كيرل',
        nameEn: 'Incline Dumbbell Curl',
        warmupSets: 2,
        workingSets: 2,
        intensityNoteAr: 'للفشل',
        machineId: 'incline_dumbbell_curl',
      },
      {
        id: 'd4_e5',
        order: 5,
        nameAr: 'شولدر بريس',
        nameEn: 'Shoulder Press',
        warmupSets: 1,
        workingSets: 2,
        intensityNoteAr: 'للفشل',
        machineId: 'shoulder_press_machine',
      },
      {
        id: 'd4_e6',
        order: 6,
        nameAr: 'تراي بوش داون بالمسطرة',
        nameEn: 'Straight Bar Triceps Pushdown',
        warmupSets: 1,
        workingSets: 2,
        intensityNoteAr: 'للفشل',
        machineId: 'cable_pushdown',
      },
      {
        id: 'd4_e7',
        order: 7,
        nameAr: 'بريتشر كيرل',
        nameEn: 'Preacher Curl',
        warmupSets: 1,
        workingSets: 2,
        intensityNoteAr: 'للفشل',
        machineId: 'preacher_curl',
      },
      {
        id: 'd4_e8',
        order: 8,
        nameAr: 'همر كيرل',
        nameEn: 'Hammer Curl',
        warmupSets: 1,
        workingSets: 2,
        intensityNoteAr: 'للفشل',
        machineId: 'hammer_curl',
      },
    ],
  },
  {
    dayNumber: 5,
    titleAr: 'اليوم الخامس',
    titleEn: 'Leg',
    splitLabelAr: 'أرجل — أماميات · خلفيات · سمانة · بطن',
    isRestDay: false,
    exercises: [
      {
        id: 'd5_e1',
        order: 1,
        nameAr: 'ليج بريس',
        nameEn: 'Leg Press',
        warmupSets: 2,
        workingSets: 2,
        intensityNoteAr: 'مجاميع للفشل',
        machineId: 'leg_press',
      },
      {
        id: 'd5_e2',
        order: 2,
        nameAr: 'Leg Curl',
        nameEn: 'Leg Curl',
        warmupSets: 2,
        workingSets: 2,
        intensityNoteAr: 'مجاميع للفشل',
        machineId: 'leg_curl',
      },
      {
        id: 'd5_e3',
        order: 3,
        nameAr: 'Leg Extension',
        nameEn: 'Leg Extension',
        warmupSets: 1,
        workingSets: 2,
        intensityNoteAr: 'مجاميع للفشل',
        machineId: 'leg_extension',
      },
      {
        id: 'd5_e4',
        order: 4,
        nameAr: 'Hip Adduction',
        nameEn: 'Hip Adduction',
        warmupSets: 2,
        workingSets: 2,
        intensityNoteAr: 'مجاميع للفشل',
        machineId: 'hip_adduction',
      },
      {
        id: 'd5_e5',
        order: 5,
        nameAr: 'Calf Raises',
        nameEn: 'Calf Raises',
        warmupSets: 2,
        workingSets: 2,
        intensityNoteAr: 'مجاميع للفشل',
        machineId: 'calf_raises',
      },
      {
        id: 'd5_e6',
        order: 6,
        nameAr: 'Crunch',
        nameEn: 'Ab Crunch',
        warmupSets: 2,
        workingSets: 2,
        intensityNoteAr: 'مجاميع للفشل',
        machineId: 'ab_crunch',
      },
      {
        id: 'd5_e7',
        order: 7,
        nameAr: 'ريست',
        nameEn: 'Wrist Curl',
        warmupSets: 1,
        workingSets: 2,
        intensityNoteAr: 'مجاميع للفشل',
        machineId: 'wrist_curl',
      },
      {
        id: 'd5_e8',
        order: 8,
        nameAr: 'Core',
        nameEn: 'Core Stability',
        warmupSets: 0,
        workingSets: 2,
        intensityNoteAr: 'مجاميع للفشل',
        machineId: 'core_mat',
      },
    ],
  },
  {
    dayNumber: 6,
    titleAr: 'اليوم السادس',
    titleEn: 'Chest + Back',
    splitLabelAr: 'صدر + ظهر — كثافة عالية',
    isRestDay: false,
    exercises: [
      {
        id: 'd6_e1',
        order: 1,
        nameAr: 'إنكلاين شيست بريس ماشين',
        nameEn: 'Incline Chest Press Machine',
        warmupSets: 2,
        workingSets: 3,
        intensityNoteAr: 'أول اتنين للفيلير وآخر واحدة قبل الفيلير بعدتين أو تلاتة',
        machineId: 'incline_chest_press',
      },
      {
        id: 'd6_e2',
        order: 2,
        nameAr: 'القطنية',
        nameEn: 'Back Extension',
        warmupSets: 2,
        workingSets: 2,
        intensityNoteAr: 'مجاميع للفشل',
        machineId: 'back_extension',
      },
      {
        id: 'd6_e3',
        order: 3,
        nameAr: 'شيست فلاي',
        nameEn: 'Chest Fly',
        warmupSets: 1,
        workingSets: 2,
        intensityNoteAr: 'مجاميع للفشل',
        machineId: 'pec_deck_fly',
      },
      {
        id: 'd6_e4',
        order: 4,
        nameAr: 'لات بول داون',
        nameEn: 'Lat Pulldown',
        warmupSets: 2,
        workingSets: 2,
        intensityNoteAr: 'للفيلير',
        machineId: 'lat_pulldown',
      },
      {
        id: 'd6_e5',
        order: 5,
        nameAr: 'فلات شيست بريس',
        nameEn: 'Flat Chest Press Machine',
        warmupSets: 1,
        workingSets: 3,
        intensityNoteAr: 'أول اتنين للفيلير وآخر واحدة قبل الفيلير بعدتين أو تلاتة',
        machineId: 'flat_chest_press',
      },
      {
        id: 'd6_e6',
        order: 6,
        nameAr: 'تي بار رو',
        nameEn: 'T-Bar Row',
        warmupSets: 2,
        workingSets: 2,
        intensityNoteAr: 'للفيلير وبعد الفيلير كيلسو شراجز للفيلير',
        machineId: 'tbar_row',
      },
      {
        id: 'd6_e7',
        order: 7,
        nameAr: 'سيتيد رو',
        nameEn: 'Seated Cable Row',
        warmupSets: 1,
        workingSets: 2,
        intensityNoteAr: 'للفيلير',
        machineId: 'seated_row',
      },
      {
        id: 'd6_e8',
        order: 8,
        nameAr: 'فيرتيكال شراجز',
        nameEn: 'Vertical Shrugs',
        warmupSets: 0,
        workingSets: 1,
        intensityNoteAr: 'مجموعة واحدة مركزة',
        machineId: 'vertical_shrugs',
      },
    ],
  },
  {
    dayNumber: 7,
    titleAr: 'اليوم السابع',
    titleEn: 'Rest',
    splitLabelAr: 'ريست — راحة واستشفاء',
    isRestDay: true,
    restDescriptionAr:
      'نهاية الأسبوع التدريبي — راحة كاملة وتجهيز الجسم لبدء دورة جديدة من اليوم الأول (Push) بأعلى طاقة.',
    exercises: [],
  },
];

export function getWorkoutForDayOfMonth(dayOfMonth: number): WorkoutDay {
  const index = (dayOfMonth - 1) % WORKOUT_DAYS.length;
  return WORKOUT_DAYS[index];
}
