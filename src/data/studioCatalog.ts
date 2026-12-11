import { DietPlan, MembershipPlan, WorkoutPlan } from '../types/studio';

export const STUDIO_IMAGES = {
  hero: '/src/assets/images/hero_shakti_sanctuary_1797008726759.jpg',
  courtyard: '/src/assets/images/about_shakti_courtyard_1797008727253.jpg',
  strength: '/src/assets/images/equipment_strength_suite_1797008726973.jpg',
  cardio: '/src/assets/images/equipment_cardio_pavilion_1797008726824.jpg',
  coaching: '/src/assets/images/trainer_coaching_session_1797008726917.jpg',
  atelier: '/src/assets/images/gallery_functional_atelier_1797008729096.jpg',
} as const;

export const STUDIO_LOCATION = {
  name: 'STUDIO SHAKTI — Flagship Sanctuary',
  address: '42 Golf Links Road, Lodhi Estate, New Delhi 110003',
  phone: '+91 98110 42890',
  whatsappNumber: '919811042890',
  instagramHandle: '@studioshakti.club',
  instagramUrl: 'https://instagram.com',
  hoursWeekday: '05:30 AM – 10:30 PM',
  hoursWeekend: '06:30 AM – 09:00 PM',
  lat: 28.5974,
  lng: 77.2295,
};

export interface TrainerProfile {
  id: string;
  name: string;
  role: string;
  experience: string;
  specialty: string;
  credentials: string;
  bio: string;
  image?: string;
}

export const STUDIO_TRAINERS: TrainerProfile[] = [
  {
    id: 'tr-1',
    name: 'Aarav Rathore',
    role: 'Head of Strength & Biomechanics',
    experience: '12 Years',
    specialty: 'Powerlifting, Hypertrophy & Structural Alignment',
    credentials: 'CSCS · Precision Nutrition Level 2',
    bio: 'Former national strength coach blending anatomical precision with sustainable progressive overload.',
    image: STUDIO_IMAGES.coaching,
  },
  {
    id: 'tr-2',
    name: 'Meera Devgan',
    role: 'Director of Functional Longevity',
    experience: '9 Years',
    specialty: 'Mobility Architecture, Kettlebells & Conditioning',
    credentials: 'SFG II · FMS Level 2',
    bio: 'Designs resilient movement systems that pair athletic power with calm joint articulation.',
    image: STUDIO_IMAGES.atelier,
  },
  {
    id: 'tr-3',
    name: 'Kabir Malhotra',
    role: 'Lead Physique & Metabolic Specialist',
    experience: '10 Years',
    specialty: 'Body Recomposition, Bodybuilding & Metabolic Prep',
    credentials: 'ACE Certified · Sports Nutritionist',
    bio: 'Guides executive and competitive members through measurable physique transformations without burnout.',
    image: STUDIO_IMAGES.strength,
  },
];

export interface GymService {
  id: string;
  number: string;
  title: string;
  category: 'Strength' | 'Conditioning' | 'Transformation' | 'Coaching';
  summary: string;
  outcome: string;
  duration: string;
}

export const GYM_SERVICES: GymService[] = [
  {
    id: 'srv-weight',
    number: '01',
    title: 'Weight Training',
    category: 'Strength',
    summary: 'Calibrated free-weight bays with Eleiko plates, custom dumbbells, and coached form checks.',
    outcome: 'Progressive skeletal density and balanced muscular symmetry.',
    duration: '60 min floor sessions',
  },
  {
    id: 'srv-personal',
    number: '02',
    title: 'Personal Training',
    category: 'Coaching',
    summary: 'Dedicated 1-on-1 coaching tailored to your biomechanics, schedule, and recovery telemetry.',
    outcome: 'Accelerated technique mastery with zero wasted volume.',
    duration: '60 min private coaching',
  },
  {
    id: 'srv-cardio',
    number: '03',
    title: 'Cardio Training',
    category: 'Conditioning',
    summary: 'Zone-2 aerobic base building and anaerobic threshold intervals on curved slat treadmills.',
    outcome: 'Elevated VO2 max and calm resting heart-rate efficiency.',
    duration: '45 min metabolic block',
  },
  {
    id: 'srv-strength',
    number: '04',
    title: 'Strength Training',
    category: 'Strength',
    summary: 'Periodized barbell squat, press, and pull cycles engineered for measurable force output.',
    outcome: 'Verifiable 1RM and work-capacity milestones every 8 weeks.',
    duration: '75 min structured lift',
  },
  {
    id: 'srv-bodybuilding',
    number: '05',
    title: 'Bodybuilding',
    category: 'Strength',
    summary: 'Targeted hypertrophy splits utilizing precision cable resistance and plate-loaded machines.',
    outcome: 'Refined muscular definition and joint-friendly volume control.',
    duration: '65 min hypertrophy split',
  },
  {
    id: 'srv-functional',
    number: '06',
    title: 'Functional Training',
    category: 'Conditioning',
    summary: 'Multi-planar turf sleds, gymnastic rings, kettlebells, and rotational core conditioning.',
    outcome: 'Real-world athleticism, balance, and injury resilience.',
    duration: '50 min studio circuit',
  },
  {
    id: 'srv-weightloss',
    number: '07',
    title: 'Weight Loss Programs',
    category: 'Transformation',
    summary: '12-week fat-loss architecture pairing resistance retention with sustainable calorie deficits.',
    outcome: 'Steady adipose reduction while preserving lean tissue.',
    duration: '12-week guided track',
  },
  {
    id: 'srv-muscle',
    number: '08',
    title: 'Muscle Building Programs',
    category: 'Transformation',
    summary: 'Hypertrophy mesocycles integrated with protein timing and progressive mechanical tension.',
    outcome: 'Lean mass accrual backed by bi-weekly body composition reviews.',
    duration: '16-week growth block',
  },
  {
    id: 'srv-assessment',
    number: '09',
    title: 'Fitness Assessment',
    category: 'Coaching',
    summary: 'Comprehensive baseline screening covering mobility, posture, body composition, and grip symmetry.',
    outcome: 'Clear diagnostic roadmap before your first training block.',
    duration: '45 min intake audit',
  },
  {
    id: 'srv-nutrition',
    number: '10',
    title: 'Diet and Nutrition Guidance',
    category: 'Coaching',
    summary: 'Whole-food Indian and global macro protocols crafted around travel, work, and recovery.',
    outcome: 'Sustainable energy, digestive clarity, and targeted physique fuel.',
    duration: 'Bi-weekly nutrition sync',
  },
];

export interface EquipmentItem {
  id: string;
  name: string;
  zone: 'Cardio Pavilion' | 'Free Weights' | 'Plate & Cable Suite' | 'Functional Atelier';
  image?: string;
  blueprintCode: string;
  muscleFocus: string;
  description: string;
  spec: string;
}

export const GYM_EQUIPMENT: EquipmentItem[] = [
  {
    id: 'eq-treadmills',
    name: 'Treadmills',
    zone: 'Cardio Pavilion',
    image: STUDIO_IMAGES.cardio,
    blueprintCode: 'EQ-01',
    muscleFocus: 'Aerobic Endurance · Posterior Chain',
    description: 'Hand-crafted walnut and matte-steel slat treadmills offering shock-absorbing stride mechanics and silent drive motors.',
    spec: '0.5–22 km/h · 15% incline · Slat belt',
  },
  {
    id: 'eq-dumbbells',
    name: 'Dumbbells',
    zone: 'Free Weights',
    image: STUDIO_IMAGES.hero,
    blueprintCode: 'EQ-02',
    muscleFocus: 'Unilateral Stabilization · Full Body',
    description: 'Precision-knurled matte urethane dumbbells from 2 kg to 50 kg seated on solid dark-olive oak racks.',
    spec: '2 kg – 50 kg · 2 kg increments',
  },
  {
    id: 'eq-barbells',
    name: 'Barbells',
    zone: 'Free Weights',
    image: STUDIO_IMAGES.coaching,
    blueprintCode: 'EQ-03',
    muscleFocus: 'Compound Strength · Olympic Lifts',
    description: 'Calibrated 20 kg and 15 kg Olympic competition bars with brushed bronze sleeves and needle-bearing rotation.',
    spec: '28 mm shaft · 215,000 PSI steel',
  },
  {
    id: 'eq-bench',
    name: 'Bench Press',
    zone: 'Free Weights',
    image: STUDIO_IMAGES.strength,
    blueprintCode: 'EQ-04',
    muscleFocus: 'Pectorals · Anterior Deltoids · Triceps',
    description: 'Competition-grade flat and multi-angle benches upholstered in warm cream full-grain leather with safety spotter arms.',
    spec: '7-position backrest · 450 kg load rating',
  },
  {
    id: 'eq-smith',
    name: 'Smith Machine',
    zone: 'Plate & Cable Suite',
    blueprintCode: 'EQ-05',
    muscleFocus: 'Guided Squats · Presses · Split Squats',
    description: 'Counter-balanced linear bearing vertical track enabling controlled overload through stabilized barbell paths.',
    spec: '0 kg counterbalance · Linear steel bearings',
  },
  {
    id: 'eq-cable',
    name: 'Cable Machines',
    zone: 'Plate & Cable Suite',
    image: STUDIO_IMAGES.cardio,
    blueprintCode: 'EQ-06',
    muscleFocus: 'Constant-Tension Hypertrophy · Core',
    description: 'Dual adjustable pulley towers finished in dark olive powder coat for seamless rotational, push, and pull arcs.',
    spec: '2:1 pulley ratio · Dual 95 kg stacks',
  },
  {
    id: 'eq-legpress',
    name: 'Leg Press',
    zone: 'Plate & Cable Suite',
    blueprintCode: 'EQ-07',
    muscleFocus: 'Quadriceps · Glutes · Hamstrings',
    description: '45-degree linear sled carriage engineered for deep hip flexion and lumbar-supported lower-body development.',
    spec: '45° carriage · Oversized textured footplate',
  },
  {
    id: 'eq-latpulldown',
    name: 'Lat Pulldown',
    zone: 'Plate & Cable Suite',
    blueprintCode: 'EQ-08',
    muscleFocus: 'Latissimus Dorsi · Scapular Retractors',
    description: 'Ergonomic thigh-pad vertical pull station with custom wide, neutral, and mag-grip attachments.',
    spec: '120 kg precision stack · Micro-load pin',
  },
  {
    id: 'eq-chestpress',
    name: 'Chest Press',
    zone: 'Plate & Cable Suite',
    blueprintCode: 'EQ-09',
    muscleFocus: 'Sternal & Clavicular Pectorals',
    description: 'Converging independent-arm press matching natural scapular motion for zero shoulder impingement.',
    spec: 'Converging dual axis · Gas-assisted seat',
  },
  {
    id: 'eq-functional',
    name: 'Functional Training Equipment',
    zone: 'Functional Atelier',
    image: STUDIO_IMAGES.atelier,
    blueprintCode: 'EQ-10',
    muscleFocus: 'Power · Agility · Mobility Flow',
    description: '20-meter olive turf track outfitted with competition kettlebells, birch gymnastic rings, plyo boxes, and battle ropes.',
    spec: '20 m turf · Kettlebells 4–32 kg · Rings',
  },
];

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Interior' | 'Equipment' | 'Training' | 'Trainers' | 'Activities' | 'Transformations';
  caption: string;
  image: string;
  metric?: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'The Travertine Sanctuary',
    category: 'Interior',
    caption: 'Arched limestone colonnades bathed in morning daylight inside the main strength gallery.',
    image: STUDIO_IMAGES.hero,
  },
  {
    id: 'gal-2',
    title: 'Olive Courtyard & Recovery Lounge',
    category: 'Interior',
    caption: 'Quiet reflection pool and botanical seating designed for post-session decompression.',
    image: STUDIO_IMAGES.courtyard,
  },
  {
    id: 'gal-3',
    title: 'Calibrated Strength Suite',
    category: 'Equipment',
    caption: 'Custom dark olive power racks, cream leather benches, and competition barbells.',
    image: STUDIO_IMAGES.strength,
  },
  {
    id: 'gal-4',
    title: 'Botanical Cardio Pavilion',
    category: 'Equipment',
    caption: 'Wood-slat treadmills and dual cable towers overlooking private courtyard greenery.',
    image: STUDIO_IMAGES.cardio,
  },
  {
    id: 'gal-5',
    title: 'Precision 1-on-1 Coaching',
    category: 'Trainers',
    caption: 'Coach Aarav guiding kettlebell hinge mechanics during a private morning assessment.',
    image: STUDIO_IMAGES.coaching,
  },
  {
    id: 'gal-6',
    title: 'Mobility & Ring Flow Atelier',
    category: 'Activities',
    caption: 'Guided hip-opener and gymnastic ring stability practice on the 20m olive turf.',
    image: STUDIO_IMAGES.atelier,
  },
  {
    id: 'gal-7',
    title: 'Rhea Kapoor · 16-Week Recomposition',
    category: 'Transformations',
    caption: 'Shifted from chronic lower-back stiffness to pain-free deadlifts and sustained metabolic energy.',
    image: STUDIO_IMAGES.coaching,
    metric: '−11.4 kg fat mass · +3.2 kg lean muscle in 16 weeks',
  },
  {
    id: 'gal-8',
    title: 'Vikramjit Sen · 12-Week Strength Cycle',
    category: 'Transformations',
    caption: 'Rebuilt aerobic capacity and upper-body strength with 3 weekly coached strength sessions.',
    image: STUDIO_IMAGES.strength,
    metric: '+45 kg deadlift · Resting HR 68 → 54 bpm in 12 weeks',
  },
];

export const DEFAULT_PLANS: MembershipPlan[] = [
  {
    id: 'monthly',
    slug: 'monthly',
    name: 'Monthly Sanctuary',
    tagline: 'Flexible full-club access with foundational assessment',
    price: 6500,
    currency: 'INR',
    durationDays: 30,
    durationLabel: '1 Month',
    facilities: [
      'Full access to Strength Suite & Cardio Pavilion',
      '1 Baseline Fitness & Mobility Assessment',
      'Locker, herbal towel service & rainfall showers',
      'Member Portal workout & nutrition tracking',
    ],
    featured: false,
  },
  {
    id: 'quarterly',
    slug: 'quarterly',
    name: 'Quarterly Equilibrium',
    tagline: '90-day structured progression with coach check-ins',
    price: 17500,
    currency: 'INR',
    durationDays: 90,
    durationLabel: '3 Months',
    facilities: [
      'All Monthly Sanctuary privileges included',
      'Customized 12-week Workout & Diet Protocol',
      'Monthly InBody composition & strength review',
      '2 Guest passes per quarter',
    ],
    featured: false,
  },
  {
    id: 'half_yearly',
    slug: 'half_yearly',
    name: 'Half-Yearly Ascent',
    tagline: 'Six months of guided transformation & priority coaching',
    price: 32000,
    currency: 'INR',
    durationDays: 180,
    durationLabel: '6 Months',
    facilities: [
      'All Quarterly privileges included',
      '4 Private Personal Training sessions',
      'Bi-weekly nutritionist macro calibration',
      'Unlimited Functional Atelier group flow sessions',
    ],
    featured: true,
  },
  {
    id: 'annual',
    slug: 'annual',
    name: 'Annual Patron',
    tagline: 'Year-round bespoke performance, recovery & concierge care',
    price: 58000,
    currency: 'INR',
    durationDays: 365,
    durationLabel: '12 Months',
    facilities: [
      'Unlimited club, atelier & recovery lounge access',
      '12 Private Personal Training sessions annually',
      'Quarterly blood-marker-informed nutrition sync',
      'Complimentary freeze up to 30 days & 12 guest passes',
    ],
    featured: false,
  },
];

export const DEFAULT_WORKOUT_TEMPLATES: Omit<WorkoutPlan, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    title: 'Foundation Structural Strength',
    category: 'Beginner',
    durationWeeks: 8,
    sessionsPerWeek: 3,
    description: 'Full-body movement mastery focusing on hinge, squat, push, pull, and core stability.',
    scheduleSummary:
      'Day 1 (Mon): Goblet Squat 3x10, DB Bench Press 3x10, Lat Pulldown 3x12, Deadbug 3x10.\nDay 2 (Wed): Romanian Deadlift 3x10, Overhead DB Press 3x10, Cable Row 3x12, Plank 3x45s.\nDay 3 (Fri): Leg Press 3x12, Incline Push-Up 3x10, Split Squat 3x8/side, Farmers Carry 3x30m.',
    createdBy: 'Coach Aarav Rathore',
  },
  {
    title: 'Metabolic Precision Conditioning',
    category: 'Weight Loss',
    durationWeeks: 12,
    sessionsPerWeek: 4,
    description: 'High-output resistance circuits paired with Zone-2 slat treadmill intervals for fat loss.',
    scheduleSummary:
      'Mon: Upper Pull/Push Superset + 20m Zone-2 Treadmill.\nTue: Functional Turf Sled + Kettlebell Swings 5x15.\nThu: Lower Compound Lifts + 12x30s Sprint Intervals.\nSat: Full-Body Mobility & 40m Steady-State Incline Walk.',
    createdBy: 'Coach Meera Devgan',
  },
  {
    title: 'Classic Hypertrophy Architecture',
    category: 'Muscle Building',
    durationWeeks: 12,
    sessionsPerWeek: 5,
    description: 'Upper/Lower + Push/Pull/Legs hybrid split optimized for progressive mechanical tension.',
    scheduleSummary:
      'Mon: Upper Strength (Bench 4x6, Weighted Pull-Up 4x8).\nTue: Lower Hypertrophy (Squat 4x8, RDL 3x10, Leg Press 3x12).\nThu: Push Focus (Incline DB 4x10, Cable Fly 3x15, Lateral Raise 4x15).\nFri: Pull Focus (Lat Pulldown 4x10, Chest-Supported Row 4x10).\nSat: Posterior & Arms.',
    createdBy: 'Coach Kabir Malhotra',
  },
  {
    title: 'Barbell Force Periodization',
    category: 'Strength Training',
    durationWeeks: 10,
    sessionsPerWeek: 4,
    description: 'RPE-guided linear and undulating barbell progression across Squat, Bench, and Deadlift.',
    scheduleSummary:
      'Day 1: Back Squat 5x3 @ RPE 8, Pause Squat 3x5, Core.\nDay 2: Competition Bench 5x4 @ RPE 8, Weighted Dips 3x8.\nDay 4: Conventional Deadlift 4x3 @ RPE 8, Pendlay Row 4x6.\nDay 5: Overhead Press 4x5, Front Squat 3x6, Posterior Chain Accessories.',
    createdBy: 'Coach Aarav Rathore',
  },
];

export const DEFAULT_DIET_TEMPLATES: Omit<DietPlan, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    title: 'Lean Recomposition Protocol',
    category: 'Weight Loss',
    dailyCalories: 1950,
    proteinGrams: 150,
    carbsGrams: 185,
    fatsGrams: 62,
    description: 'Moderate calorie deficit with high satiety whole foods and 1.8g/kg protein retention.',
    mealPlanSummary:
      '07:30 Breakfast: 3 whole eggs + 3 whites, sourdough toast, avocado & black coffee.\n13:00 Lunch: 180g grilled chicken/paneer tikka, 150g basmati rice, cucumber-mint raita.\n17:00 Pre-Workout: 1 banana + 15g roasted almonds.\n20:30 Dinner: 180g tandoori fish/tofu, roasted broccoli & olive oil quinoa.',
    createdBy: 'Studio Shakti Nutrition',
  },
  {
    title: 'Clean Hypertrophy Surplus',
    category: 'Muscle Building',
    dailyCalories: 2850,
    proteinGrams: 185,
    carbsGrams: 350,
    fatsGrams: 78,
    description: 'Nutrient-dense surplus supporting 5 weekly hypertrophy sessions and optimal glycogen recovery.',
    mealPlanSummary:
      '08:00 Breakfast: Rolled oats 80g, whey isolate scoop, chia seeds & berries.\n13:00 Lunch: 220g chicken/soya, 250g rice, dal tadka & greens.\n17:30 Post-Workout: Whey shake + 2 dates + rice cakes.\n21:00 Dinner: 200g grilled salmon/paneer, sweet potato mash & sautéed spinach.',
    createdBy: 'Studio Shakti Nutrition',
  },
  {
    title: 'Vitality & Metabolic Balance',
    category: 'Balanced Nutrition',
    dailyCalories: 2300,
    proteinGrams: 140,
    carbsGrams: 260,
    fatsGrams: 75,
    description: 'Anti-inflammatory Mediterranean-Indian fusion plan designed for sustained executive focus.',
    mealPlanSummary:
      '08:00 Breakfast: Moong dal chilla with paneer filling & mint chutney.\n13:00 Lunch: Quinoa millet bowl, roasted chickpeas, grilled protein & olive oil dressing.\n17:00 Snack: Greek yogurt with walnuts and pomegranate.\n20:00 Dinner: Clear vegetable broth, herb chicken/tofu & steamed greens.',
    createdBy: 'Studio Shakti Nutrition',
  },
  {
    title: 'Hardgainer Clean Mass Fuel',
    category: 'Weight Gain',
    dailyCalories: 3350,
    proteinGrams: 195,
    carbsGrams: 430,
    fatsGrams: 95,
    description: 'Calorie-dense whole-food meals spaced across 5 feedings for steady lean mass gain.',
    mealPlanSummary:
      '08:00 Breakfast: 4 eggs, 2 multigrain rotis, peanut butter banana smoothie.\n12:30 Lunch: 220g chicken/paneer, 300g rice, ghee dal & salad.\n16:30 Pre-Training: 80g oats + honey + whey.\n20:30 Dinner: 220g protein, mashed potatoes & avocado salad.\n22:00 Night: Casein/Greek yogurt + almonds.',
    createdBy: 'Studio Shakti Nutrition',
  },
];
