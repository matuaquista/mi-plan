// Datos de la app: alimentos, recetas y rutinas.
// Valores nutricionales aproximados por 100 g (carnes, arroz, fideos y papas ya cocidos).
// p = proteína, c = carbohidratos, g = grasas. Las kcal se calculan: 4p + 4c + 9g.

const ALIMENTOS = {
  pollo:      { nombre: "pechuga de pollo (cocida)", p: 31, c: 0, g: 3.6 },
  carne:      { nombre: "carne magra (nalga, peceto, cuadril o lomo, cocida)", p: 30, c: 0, g: 6 },
  picada:     { nombre: "carne picada magra (cocida)", p: 27, c: 0, g: 10 },
  cerdo:      { nombre: "lomo de cerdo (cocido)", p: 29, c: 0, g: 6 },
  merluza:    { nombre: "merluza (cocida)", p: 20, c: 0, g: 1 },
  atun:       { nombre: "atún al natural (escurrido)", p: 26, c: 0, g: 1 },
  huevo:      { nombre: "huevo", p: 12.6, c: 0.7, g: 9.5, unidad: 50, uNombre: ["huevo", "huevos"] },
  clara:      { nombre: "claras de huevo", p: 11, c: 0.7, g: 0, unidad: 30, uNombre: ["clara", "claras"] },
  jamon:      { nombre: "jamón cocido magro", p: 18, c: 1, g: 4 },
  ricota:     { nombre: "ricota descremada", p: 11, c: 3, g: 4 },
  yogurP:     { nombre: "yogur alto en proteína", p: 10, c: 4, g: 0 },
  yogur:      { nombre: "yogur descremado natural", p: 4.5, c: 6, g: 0.1 },
  queso:      { nombre: "queso port salut light", p: 22, c: 1, g: 10 },
  leche:      { nombre: "leche descremada", p: 3.4, c: 5, g: 0.1, ml: true },
  whey:       { nombre: "proteína en polvo (whey)", p: 78, c: 7, g: 5, unidad: 30, uNombre: ["scoop de proteína", "scoops de proteína"] },
  arroz:      { nombre: "arroz (cocido)", p: 2.7, c: 28, g: 0.3 },
  fideos:     { nombre: "fideos (cocidos)", p: 5.8, c: 31, g: 0.9 },
  quinoa:     { nombre: "quinoa (cocida)", p: 4.4, c: 21, g: 1.9 },
  papa:       { nombre: "papa (cocida)", p: 2, c: 17, g: 0.1 },
  batata:     { nombre: "batata (cocida)", p: 1.6, c: 20, g: 0.1 },
  pan:        { nombre: "pan integral", p: 10, c: 43, g: 3.5, unidad: 30, uNombre: ["rebanada de pan integral", "rebanadas de pan integral"] },
  rapidita:   { nombre: "tortilla de trigo integral", p: 8, c: 48, g: 7, unidad: 40, uNombre: ["tortilla integral", "tortillas integrales"] },
  avena:      { nombre: "avena", p: 13, c: 60, g: 7 },
  lentejas:   { nombre: "lentejas (cocidas)", p: 9, c: 20, g: 0.4 },
  garbanzos:  { nombre: "garbanzos (cocidos)", p: 8.9, c: 27, g: 2.6 },
  choclo:     { nombre: "choclo en granos", p: 3.3, c: 19, g: 1.4 },
  banana:     { nombre: "banana", p: 1.1, c: 23, g: 0.3, unidad: 120, uNombre: ["banana", "bananas"] },
  manzana:    { nombre: "manzana", p: 0.3, c: 14, g: 0.2, unidad: 150, uNombre: ["manzana", "manzanas"] },
  frutillas:  { nombre: "frutillas", p: 0.7, c: 7.7, g: 0.3 },
  miel:       { nombre: "miel", p: 0.3, c: 82, g: 0 },
  cacao:      { nombre: "cacao amargo en polvo", p: 20, c: 58, g: 14 },
  aceite:     { nombre: "aceite de oliva", p: 0, c: 0, g: 100, unidad: 10, uNombre: ["cucharada", "cucharadas"] },
  mani:       { nombre: "mantequilla de maní", p: 25, c: 20, g: 50 },
  nueces:     { nombre: "nueces o almendras", p: 15, c: 14, g: 65 },
  palta:      { nombre: "palta", p: 2, c: 9, g: 15 },
  tomate:     { nombre: "tomate", p: 0.9, c: 3.9, g: 0.2 },
  salsa:      { nombre: "salsa de tomate", p: 1.5, c: 8, g: 0.2 },
  hojas:      { nombre: "lechuga, rúcula o espinaca", p: 1.4, c: 3, g: 0.2 },
  cebolla:    { nombre: "cebolla", p: 1.1, c: 9, g: 0.1 },
  morron:     { nombre: "morrón", p: 1, c: 6, g: 0.3 },
  zapallito:  { nombre: "zapallito o zucchini", p: 1.2, c: 3, g: 0.3 },
  brocoli:    { nombre: "brócoli", p: 2.8, c: 7, g: 0.4 },
  zanahoria:  { nombre: "zanahoria", p: 0.9, c: 10, g: 0.2 },
  verduras:   { nombre: "verduras para asar (zapallo, berenjena, morrón, cebolla)", p: 1.5, c: 7, g: 0.3 },
};

// tipo: "desayuno", "comida" (almuerzo o cena) o "merienda" (merienda, colación o batido).
// fijo: true = no se escala (verduras libres, condimentos).
// Las cantidades son para una porción de referencia; la app las ajusta a cada persona.
const RECETAS = [
  // ---------- DESAYUNOS ----------
  {
    id: "revueltos", tipo: "desayuno", nombre: "Huevos revueltos con tostadas", emoji: "🍳", min: 10,
    ingredientes: [["huevo", 100], ["pan", 60], ["banana", 120], ["leche", 200]],
    pasos: [
      "Batí los huevos con una pizca de sal y pimienta.",
      "Cocinalos en una sartén antiadherente a fuego bajo, revolviendo hasta que estén cremosos.",
      "Tostá el pan y serví los huevos arriba.",
      "Acompañá con la banana y un café con la leche.",
    ],
  },
  {
    id: "avena-cocida", tipo: "desayuno", nombre: "Avena cremosa con banana y maní", emoji: "🥣", min: 8,
    ingredientes: [["avena", 50], ["leche", 250], ["whey", 15], ["banana", 100], ["mani", 15]],
    pasos: [
      "Poné la avena y la leche en una ollita a fuego medio.",
      "Revolvé 4 o 5 minutos hasta que espese.",
      "Apagá el fuego y mezclá la proteína en polvo (si queda espesa, agregá un chorrito de agua).",
      "Serví con la banana en rodajas y la mantequilla de maní arriba.",
    ],
  },
  {
    id: "tostadas-ricota", tipo: "desayuno", nombre: "Tostadas con ricota, miel y frutillas", emoji: "🍓", min: 5,
    ingredientes: [["pan", 60], ["ricota", 150], ["miel", 10], ["frutillas", 150]],
    pasos: [
      "Tostá el pan.",
      "Untá la ricota y agregá un hilo de miel.",
      "Cortá las frutillas y ponelas arriba o al costado.",
    ],
  },
  {
    id: "yogur-bowl", tipo: "desayuno", nombre: "Bowl de yogur, avena y fruta", emoji: "🍌", min: 3,
    ingredientes: [["yogurP", 300], ["avena", 40], ["banana", 100], ["nueces", 10]],
    pasos: [
      "Poné el yogur en un bowl.",
      "Sumá la avena cruda, la banana en rodajas y las nueces picadas.",
      "Si te gusta más blando, dejalo 10 minutos en la heladera antes de comer.",
    ],
  },
  {
    id: "panqueques", tipo: "desayuno", nombre: "Panqueques de avena y banana", emoji: "🥞", min: 15,
    ingredientes: [["avena", 50], ["banana", 100], ["huevo", 100], ["clara", 60], ["miel", 10]],
    pasos: [
      "Pisá la banana con un tenedor y mezclala con los huevos, las claras y la avena.",
      "Calentá una sartén antiadherente a fuego medio.",
      "Volcá la mezcla de a cucharones y cociná 2 minutos de cada lado.",
      "Serví con la miel arriba.",
    ],
  },
  {
    id: "tostado", tipo: "desayuno", nombre: "Tostado de jamón y queso con fruta", emoji: "🥪", min: 7,
    ingredientes: [["pan", 60], ["jamon", 60], ["queso", 30], ["tomate", 50], ["manzana", 150]],
    pasos: [
      "Armá el sándwich con el jamón, el queso y rodajas de tomate.",
      "Tostalo en tostadora o en sartén con tapa hasta que se derrita el queso.",
      "Acompañá con la manzana.",
    ],
  },

  // ---------- ALMUERZOS Y CENAS ----------
  {
    id: "pollo-arroz", tipo: "comida", nombre: "Pollo al horno con arroz y ensalada", emoji: "🍗", min: 30,
    ingredientes: [["pollo", 150], ["arroz", 200], ["aceite", 10], ["hojas", 80, true], ["tomate", 100, true], ["manzana", 150]],
    pasos: [
      "Condimentá el pollo con sal, pimentón, ajo y limón.",
      "Horno fuerte (200 °C) unos 20 a 25 minutos, hasta que esté dorado y sin rosado adentro.",
      "Mientras, hervé el arroz (1 taza de arroz crudo rinde unos 450 g cocido).",
      "Armá la ensalada y aliñala con el aceite medido.",
      "La manzana, de postre.",
    ],
  },
  {
    id: "bife-papas", tipo: "comida", nombre: "Bife magro con papas y verduras al horno", emoji: "🥩", min: 40,
    ingredientes: [["carne", 150], ["papa", 300], ["verduras", 200, true], ["aceite", 10]],
    pasos: [
      "Cortá las papas y las verduras en trozos, mezclalas con el aceite, sal y romero.",
      "Horno a 200 °C unos 35 minutos, dando vuelta a la mitad.",
      "Cociná la carne en plancha o sartén bien caliente, 3 a 4 minutos por lado.",
      "Dejala reposar 2 minutos antes de cortar.",
    ],
  },
  {
    id: "fideos-bolognesa", tipo: "comida", nombre: "Fideos con salsa bolognesa", emoji: "🍝", min: 25,
    ingredientes: [["fideos", 200], ["picada", 120], ["salsa", 150], ["cebolla", 60, true], ["aceite", 5]],
    pasos: [
      "Picá la cebolla y rehogala con el aceite 5 minutos.",
      "Sumá la carne picada y cociná hasta que pierda el color rosado.",
      "Agregá la salsa de tomate, sal, orégano y dejá 10 minutos a fuego bajo.",
      "Hervé los fideos y serví con la salsa arriba.",
    ],
  },
  {
    id: "wok-pollo", tipo: "comida", nombre: "Wok de pollo y verduras con arroz", emoji: "🥘", min: 20,
    ingredientes: [["pollo", 150], ["arroz", 180], ["morron", 80, true], ["zapallito", 100, true], ["cebolla", 50, true], ["aceite", 10]],
    pasos: [
      "Cortá el pollo y las verduras en tiras finas.",
      "Calentá el aceite en un wok o sartén grande a fuego fuerte.",
      "Saltá el pollo 5 minutos, después sumá las verduras 4 minutos más.",
      "Condimentá con salsa de soja (poca, es salada) y jengibre si tenés.",
      "Serví con el arroz.",
    ],
  },
  {
    id: "merluza-batata", tipo: "comida", nombre: "Merluza al horno con puré de batata", emoji: "🐟", min: 30,
    ingredientes: [["merluza", 200], ["batata", 250], ["brocoli", 150, true], ["aceite", 10]],
    pasos: [
      "Hervé la batata pelada y en cubos unos 15 minutos y hacé un puré con sal y nuez moscada.",
      "Poné la merluza en una fuente con limón, ajo, perejil y la mitad del aceite.",
      "Horno a 200 °C unos 12 a 15 minutos.",
      "Hervé o cociná al vapor el brócoli 5 minutos y aliñalo con el resto del aceite.",
    ],
  },
  {
    id: "ensalada-atun", tipo: "comida", nombre: "Ensalada completa de atún y garbanzos", emoji: "🥗", min: 10,
    ingredientes: [["atun", 120], ["huevo", 50], ["garbanzos", 150], ["hojas", 100, true], ["tomate", 100, true], ["aceite", 10]],
    pasos: [
      "Hervé el huevo 10 minutos y cortalo en cuartos.",
      "Enjuagá los garbanzos si son de lata.",
      "Mezclá todo con las hojas y el tomate.",
      "Aliñá con el aceite, limón o vinagre, sal y pimienta.",
    ],
  },
  {
    id: "hamburguesas", tipo: "comida", nombre: "Hamburguesas caseras con papas al horno", emoji: "🍔", min: 35,
    ingredientes: [["picada", 150], ["papa", 250], ["aceite", 5], ["hojas", 50, true], ["tomate", 100, true]],
    pasos: [
      "Cortá las papas en bastones, mezclalas con el aceite y sal, y llevalas al horno a 220 °C unos 30 minutos.",
      "Condimentá la carne con sal, pimienta y ajo en polvo y armá las hamburguesas.",
      "Cocinalas en plancha bien caliente, 3 o 4 minutos por lado.",
      "Serví con lechuga y tomate.",
    ],
  },
  {
    id: "wraps-pollo", tipo: "comida", nombre: "Wraps de pollo y palta", emoji: "🌯", min: 15,
    ingredientes: [["rapidita", 80], ["pollo", 130], ["palta", 50], ["tomate", 80, true], ["hojas", 40, true]],
    pasos: [
      "Cociná el pollo en tiras en una sartén con sal y pimentón.",
      "Pisá la palta con limón y sal.",
      "Untá las tortillas con la palta, sumá el pollo, el tomate y las hojas.",
      "Enrollá y, si querés, dorá 1 minuto en la sartén.",
    ],
  },
  {
    id: "lentejas-bowl", tipo: "comida", nombre: "Bowl de lentejas, arroz y huevo", emoji: "🍲", min: 25,
    ingredientes: [["lentejas", 200], ["arroz", 120], ["huevo", 100], ["zanahoria", 80, true], ["cebolla", 50, true], ["aceite", 10]],
    pasos: [
      "Rehogá la cebolla y la zanahoria picadas con el aceite.",
      "Sumá las lentejas cocidas (de lata, enjuagadas), comino y pimentón. Calentá 5 minutos.",
      "Serví sobre el arroz.",
      "Coroná con los huevos a la plancha o duros.",
    ],
  },
  {
    id: "cerdo-batata", tipo: "comida", nombre: "Lomo de cerdo con batatas", emoji: "🍖", min: 40,
    ingredientes: [["cerdo", 150], ["batata", 250], ["aceite", 10], ["hojas", 80, true], ["tomate", 100, true]],
    pasos: [
      "Cortá la batata en rodajas, mezclala con la mitad del aceite y horneala a 200 °C unos 30 minutos.",
      "Condimentá el cerdo con mostaza, sal y pimienta.",
      "Cocinalo en sartén o plancha 4 o 5 minutos por lado (por dentro apenas rosado está bien).",
      "Acompañá con una ensalada con el resto del aceite.",
    ],
  },
  {
    id: "omelette", tipo: "comida", nombre: "Omelette de verduras y queso con pan", emoji: "🥚", min: 15,
    ingredientes: [["huevo", 150], ["clara", 90], ["queso", 30], ["morron", 80, true], ["hojas", 60, true], ["pan", 60]],
    pasos: [
      "Saltá el morrón y la espinaca en una sartén antiadherente 3 minutos.",
      "Batí los huevos con las claras, sal y pimienta, y volcalos sobre las verduras.",
      "A fuego bajo, cuando esté casi cuajado, sumá el queso y doblalo a la mitad.",
      "Acompañá con el pan tostado.",
    ],
  },
  {
    id: "quinoa-pollo", tipo: "comida", nombre: "Quinoa con pollo y verduras asadas", emoji: "🥙", min: 35,
    ingredientes: [["pollo", 150], ["quinoa", 200], ["verduras", 200, true], ["choclo", 50], ["aceite", 10]],
    pasos: [
      "Enjuagá la quinoa y hervila 15 minutos (1 taza cruda rinde unos 550 g cocida).",
      "Asá las verduras al horno con el aceite unos 25 minutos.",
      "Cociná el pollo a la plancha y cortalo en tiras.",
      "Mezclá todo con el choclo, sal y limón.",
    ],
  },

  // ---------- MERIENDAS Y BATIDOS ----------
  {
    id: "batido-banana", tipo: "merienda", nombre: "Batido de banana, avena y maní", emoji: "🥤", min: 3,
    ingredientes: [["whey", 30], ["avena", 40], ["banana", 120], ["mani", 15], ["leche", 200]],
    pasos: [
      "Poné todo en la licuadora con unos cubitos de hielo.",
      "Licuá 30 segundos. Si queda muy espeso, sumá agua.",
      "Ideal antes o después de entrenar.",
    ],
  },
  {
    id: "batido-frutillas", tipo: "merienda", nombre: "Batido de frutillas y yogur", emoji: "🍓", min: 3,
    ingredientes: [["whey", 30], ["frutillas", 200], ["yogur", 150], ["avena", 30]],
    pasos: [
      "Poné todo en la licuadora con hielo.",
      "Licuá hasta que quede liso.",
    ],
  },
  {
    id: "ricota-cacao", tipo: "merienda", nombre: "Mousse de ricota con cacao y banana", emoji: "🍫", min: 5,
    ingredientes: [["ricota", 200], ["cacao", 10], ["miel", 10], ["banana", 100]],
    pasos: [
      "Mezclá la ricota con el cacao y la miel hasta que quede cremosa (con minipimer queda mejor).",
      "Serví con la banana en rodajas arriba.",
    ],
  },
  {
    id: "tostadas-mani", tipo: "merienda", nombre: "Tostadas con maní, banana y yogur", emoji: "🥜", min: 5,
    ingredientes: [["pan", 60], ["mani", 20], ["banana", 100], ["yogurP", 190]],
    pasos: [
      "Tostá el pan y untá la mantequilla de maní.",
      "Cubrí con rodajas de banana.",
      "Acompañá con el yogur.",
    ],
  },
  {
    id: "yogur-nueces", tipo: "merienda", nombre: "Yogur proteico con nueces y manzana", emoji: "🍎", min: 2,
    ingredientes: [["yogurP", 190], ["nueces", 15], ["manzana", 150]],
    pasos: [
      "Cortá la manzana en cubos.",
      "Mezclala con el yogur y las nueces picadas. Canela si te gusta.",
    ],
  },
];

// Rutina de gimnasio. Sin RIR: solo series, repeticiones y descanso.
const RUTINAS = {
  A: { nombre: "Día A · Pierna y pecho", ejercicios: [
    ["Sentadilla con barra", "3 × 6-8", "2-3 min"],
    ["Press banca con barra", "3 × 6-8", "2-3 min"],
    ["Remo con apoyo en el pecho", "3 × 8-10", "2 min"],
    ["Curl femoral sentado", "3 × 10-12", "90 s"],
    ["Elevaciones laterales con mancuernas", "3 × 12-15", "60 s"],
    ["Curl de bíceps con mancuernas", "2 × 10-12", "60 s"],
    ["Plancha", "3 × 30-45 s", "60 s"],
  ]},
  B: { nombre: "Día B · Espalda y hombros", ejercicios: [
    ["Peso muerto rumano", "3 × 6-8", "2-3 min"],
    ["Jalón al pecho (o dominadas)", "3 × 8-10", "2 min"],
    ["Press militar con mancuernas sentado", "3 × 8-10", "2 min"],
    ["Prensa de piernas", "3 × 10-12", "2 min"],
    ["Aperturas en polea o pec deck", "2 × 12-15", "60 s"],
    ["Extensión de tríceps en polea", "2 × 10-12", "60 s"],
    ["Elevación de gemelos", "3 × 10-15", "60 s"],
  ]},
  C: { nombre: "Día C · Pierna y glúteo", ejercicios: [
    ["Sentadilla búlgara con mancuernas", "3 × 8-10 por pierna", "2 min"],
    ["Press inclinado con mancuernas", "3 × 8-10", "2 min"],
    ["Remo en polea baja", "3 × 10-12", "90 s"],
    ["Hip thrust", "3 × 8-10", "2 min"],
    ["Extensión de cuádriceps", "2 × 12-15", "60 s"],
    ["Face pull", "2 × 12-15", "60 s"],
    ["Crunch en polea o rueda abdominal", "3 × 10-12", "60 s"],
  ]},
  D: { nombre: "Día D (extra) · Torso y brazos", ejercicios: [
    ["Jalón agarre neutro o dominadas asistidas", "3 × 8-10", "2 min"],
    ["Fondos en paralelas o press en máquina", "3 × 8-10", "2 min"],
    ["Remo unilateral con mancuerna", "2 × 10-12", "90 s"],
    ["Elevaciones laterales en polea", "3 × 12-15", "60 s"],
    ["Curl inclinado con mancuernas", "3 × 10-12", "60 s"],
    ["Extensión de tríceps sobre la cabeza", "3 × 10-12", "60 s"],
  ]},
  E: { nombre: "Día E (extra) · Pierna y cardio", ejercicios: [
    ["Hack squat o prensa", "3 × 10-12", "2 min"],
    ["Curl femoral acostado", "3 × 10-12", "90 s"],
    ["Abducción de cadera en máquina", "2 × 12-15", "60 s"],
    ["Elevación de gemelos sentado", "3 × 12-15", "60 s"],
    ["Cardio suave (bici, cinta o elíptico)", "20 min", "—"],
  ]},
  F: { nombre: "Día F (extra) · Cardio y abdominales", ejercicios: [
    ["Cardio suave, que puedas hablar", "30-40 min", "—"],
    ["Plancha lateral", "3 × 30 s por lado", "30 s"],
    ["Dead bug", "3 × 10 por lado", "30 s"],
    ["Pallof press", "3 × 12 por lado", "30 s"],
    ["Movilidad de cadera, tobillos y espalda", "10 min", "—"],
  ]},
};

// Qué día toca cada rutina según cuántos días entrenás (0 = domingo ... 6 = sábado).
const CALENDARIO = {
  3: { 1: "A", 3: "B", 5: "C" },
  4: { 1: "A", 2: "D", 4: "B", 6: "C" },
  5: { 1: "A", 2: "D", 3: "B", 5: "C", 6: "E" },
  6: { 1: "A", 2: "D", 3: "B", 4: "F", 5: "C", 6: "E" },
};
