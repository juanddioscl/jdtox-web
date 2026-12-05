// Contenido del sitio. Recetas y valores: "JDTOX - Resumen del proyecto" (3 dic 2026),
// calculados con datos de referencia del USDA por vaso de 12 oz, sin colar.

export type IngredientId =
  | "naranja" | "limon" | "pina" | "espinaca" | "apio" | "jengibre" | "manzana-verde" | "pepino"
  | "remolacha" | "manzana-roja" | "fresa"
  | "almendra" | "banano" | "coco" | "avena";

export type Ingredient = {
  id: IngredientId;
  name: string;
  amount: string;
  /** Beneficio demostrable del ingrediente. Sin promesas de salud (ver Resumen, sección 9). */
  benefit: string;
};

/** Foto sin fondo de cada ingrediente (recortes de las fotos de JDTOX y fotos de estudio generadas). */
/** Prefijo de la ruta del sitio ("/jdtox-web" en GitHub Pages; vacío en el resto). */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const ingImg = (id: IngredientId) => `${BASE}/img/ing/${id}.webp`;

export type Juice = {
  id: "verde" | "rojo" | "blanco";
  name: string;
  tagline: string;
  color: string;      // color del jugo (cursor de agua, acentos)
  light: string;      // degradado del fondo: zona clara…
  deep: string;       // …y zona profunda
  ink: string;        // texto sobre ese fondo (contraste AA)
  bottle: string;     // foto de la botella sola
  comp: string;       // foto de la botella con sus ingredientes
  ingredients: Ingredient[];
  macros: { label: string; value: number; unit: string }[];
  extras: { label: string; value: string }[];
  why: string[];
  prep: string[];
};

export const JUICES: Juice[] = [
  {
    id: "verde",
    name: "Jugo Verde",
    tagline: "Ocho ingredientes de supermercado. Más del 100 % de tu vitamina C del día.",
    color: "#8BD13F",
    light: "#C8F46E",
    deep: "#3F8A1C",
    ink: "#0E1A07",
    bottle: `${BASE}/img/botella-verde.webp`,
    comp: `${BASE}/img/comp-verde.webp`,
    ingredients: [
      { id: "naranja", name: "Jugo de naranja", amount: "3¾ oz", benefit: "Su vitamina C ayuda a formar colágeno y a absorber el hierro de los vegetales, como el de la espinaca." },
      { id: "limon", name: "Limón", amount: "1/5 en jugo", benefit: "Acidez y más vitamina C, sin sumar azúcar." },
      { id: "pina", name: "Piña", amount: "½ taza", benefit: "Dulzor natural con vitamina C y manganeso." },
      { id: "espinaca", name: "Espinaca", amount: "1 taza", benefit: "Aporta vitamina K y folato con apenas 6 kcal por taza." },
      { id: "apio", name: "Apio", amount: "1 tallo pequeño", benefit: "Casi todo agua: suma volumen y frescura sin calorías." },
      { id: "jengibre", name: "Jengibre", amount: "½ cdta", benefit: "Sabor intenso con calorías mínimas, para no depender del azúcar." },
      { id: "manzana-verde", name: "Manzana verde", amount: "1/5", benefit: "Aporta fibra si no cuelas el jugo." },
      { id: "pepino", name: "Pepino", amount: "⅓ taza", benefit: "Alrededor del 95 % es agua: textura ligera y fresca." },
    ],
    macros: [
      { label: "Calorías", value: 130, unit: "kcal" },
      { label: "Proteína", value: 3, unit: "g" },
      { label: "Carbohidratos", value: 31, unit: "g" },
      { label: "Fibra", value: 4, unit: "g" },
    ],
    extras: [
      { label: "Azúcares naturales", value: "22 g" },
      { label: "Grasa", value: "0,5 g" },
      { label: "Sodio", value: "30 mg" },
      { label: "Potasio", value: "610 mg" },
      { label: "Vitamina C", value: "≈105 mg" },
    ],
    why: [
      "Excelente fuente de vitamina C: más del 100 % del valor diario.",
      "Buena fuente de potasio: 13 % del valor diario.",
      "4 g de fibra si no lo cuelas.",
    ],
    prep: ["Lava muy bien frutas y verduras.", "Pela la piña y corta todo en trozos.", "Licúa con el jugo de naranja hasta que quede suave.", "Sirve frío. Si lo cuelas, tendrá menos fibra."],
  },
  {
    id: "rojo",
    name: "Jugo Rojo",
    tagline: "Remolacha, fresas y manzana. Color intenso, cinco ingredientes.",
    color: "#E8245A",
    light: "#FF4D78",
    deep: "#7A0024",
    ink: "#FFF2F5",
    bottle: `${BASE}/img/botella-rojo.webp`,
    comp: `${BASE}/img/comp-rojo.webp`,
    ingredients: [
      { id: "naranja", name: "Jugo de naranja", amount: "3¾ oz", benefit: "Base de vitamina C, que ayuda a formar colágeno." },
      { id: "remolacha", name: "Remolacha cruda", amount: "22 g", benefit: "Le da el color y aporta folato, una vitamina B que el cuerpo usa para formar células nuevas." },
      { id: "manzana-roja", name: "Manzana roja", amount: "½ pequeña", benefit: "Dulzor natural y fibra si no lo cuelas." },
      { id: "fresa", name: "Fresas", amount: "½ taza, unas 5", benefit: "Media taza aporta cerca de la mitad de la vitamina C del día." },
      { id: "jengibre", name: "Jengibre", amount: "½ cdta", benefit: "Un toque picante que equilibra el dulce de la fruta." },
    ],
    macros: [
      { label: "Calorías", value: 120, unit: "kcal" },
      { label: "Proteína", value: 2, unit: "g" },
      { label: "Carbohidratos", value: 30, unit: "g" },
      { label: "Fibra", value: 4, unit: "g" },
    ],
    extras: [
      { label: "Azúcares naturales", value: "22 g" },
      { label: "Grasa", value: "0,5 g" },
      { label: "Sodio", value: "20 mg" },
      { label: "Potasio", value: "490 mg" },
      { label: "Vitamina C", value: "≈100 mg" },
    ],
    why: [
      "Excelente fuente de vitamina C: más del 100 % del valor diario.",
      "Aporta potasio: 10 % del valor diario.",
      "4 g de fibra si no lo cuelas.",
    ],
    prep: ["Lava bien las fresas, la manzana y la remolacha.", "Pela la remolacha y corta todo en trozos.", "Licúa con el jugo de naranja hasta que quede suave.", "Sirve frío. Si lo cuelas, tendrá menos fibra."],
  },
  {
    id: "blanco",
    name: "Jugo Blanco",
    tagline: "Cremoso, con avena y banano. Un desayuno que se toma en vaso.",
    color: "#E3A56E",
    light: "#FFD9A8",
    deep: "#A9663A",
    ink: "#241206",
    bottle: `${BASE}/img/botella-blanco.webp`,
    comp: `${BASE}/img/comp-blanco.webp`,
    ingredients: [
      { id: "almendra", name: "Leche de almendras sin azúcar", amount: "7½ oz", benefit: "Base cremosa y ligera. Muchas marcas la fortifican con calcio y vitamina D: revisa la etiqueta." },
      { id: "banano", name: "Banano", amount: "1 pequeño", benefit: "Fuente de potasio, que participa en el funcionamiento normal de músculos y nervios." },
      { id: "coco", name: "Coco rallado sin azúcar", amount: "2 cdas", benefit: "Textura y sabor. Es rico en grasa: por eso va en poca cantidad." },
      { id: "avena", name: "Avena en hojuelas", amount: "½ taza escasa", benefit: "Fibra soluble (betaglucano) y la mayor parte de los 9 g de fibra del vaso." },
    ],
    macros: [
      { label: "Calorías", value: 340, unit: "kcal" },
      { label: "Proteína", value: 8, unit: "g" },
      { label: "Carbohidratos", value: 52, unit: "g" },
      { label: "Fibra", value: 9, unit: "g" },
    ],
    extras: [
      { label: "Azúcares naturales", value: "14 g" },
      { label: "Grasa", value: "12 g" },
      { label: "Sodio*", value: "160 mg" },
      { label: "Potasio", value: "710 mg" },
    ],
    why: [
      "Alto en fibra: 9 g, el 32 % del valor diario.",
      "8 g de proteína vegetal.",
      "Buena fuente de potasio: 15 % del valor diario.",
    ],
    prep: ["Pela el banano y córtalo en rodajas.", "Licúa todo hasta que quede cremoso.", "Si lo quieres más espeso, déjalo reposar 2 minutos.", "Sirve frío. Ideal como desayuno o merienda."],
  },
];

export type Billing = "mensual" | "trimestral" | "anual";

// shortcut: precios de ejemplo dentro del rango de mercado del Resumen (29–97 USD/mes);
// reemplazar por los precios reales y poner PRICES_ARE_EXAMPLES en false antes de publicar.
export const PRICES_ARE_EXAMPLES = true;


export type Plan = {
  id: "nutricional" | "premium" | "deluxe";
  name: string;
  short: string;      // nombre corto para la ficha que vuela al carrito
  kind: string;       // tipo de acompañamiento
  forWho: string;
  monthly: Record<Billing, number>; // precio equivalente por mes
  features: string[];
  become: { title: string; points: string[] };
  /** Tu mes con el plan, semana a semana, y el jugo que acompaña cada etapa. */
  journey: { week: string; title: string; text: string; juice: Juice["id"] }[];
  image: string;      // ilustración: en quién te conviertes con este plan
  accent: string;
  accentInk: string;
  featured?: boolean;
};

export const PLANS: Plan[] = [
  {
    id: "nutricional",
    name: "Plan Nutricional 1",
    short: "Nutricional 1",
    kind: "Contenido para empezar",
    forWho: "Si empiezas desde cero y quieres hábitos sencillos.",
    monthly: { mensual: 29, trimestral: 26, anual: 24 },
    features: ["Recetas únicas cada mes", "Tips semanales y guías", "Calculadora y registro de progreso", "Comunidad privada"],
    become: { title: "Quien ya sabe qué poner en el vaso", points: ["Haces tu lista de compras en minutos", "Preparas tus tres jugos sin mirar la receta", "Llevas tu progreso por escrito"] },
    journey: [
      { week: "Semana 1", title: "Tu cocina, lista", text: "Recibes el recetario del mes y tu lista de compras de supermercado.", juice: "verde" },
      { week: "Semana 2", title: "Tres jugos, cinco minutos", text: "Preparas el Verde, el Rojo y el Blanco sin complicarte.", juice: "rojo" },
      { week: "Semana 3", title: "Tips que se quedan", text: "Hidratación, compras y descanso: un consejo corto cada semana.", juice: "blanco" },
      { week: "Semana 4", title: "Tu registro", text: "Anotas tu progreso con la calculadora y repites lo que te gustó.", juice: "verde" },
    ],
    image: `${BASE}/img/planes/nutricional.webp`,
    accent: "#B8F15A",
    accentInk: "#120C16",
  },
  {
    id: "premium",
    name: "Plan Premium",
    short: "Premium",
    kind: "Acompañamiento en grupo",
    forWho: "Si ya lo intentaste y necesitas estructura y grupo.",
    monthly: { mensual: 59, trimestral: 53, anual: 49 },
    features: ["Todo lo del Plan Nutricional 1", "Programa guiado de 28 días", "Rutinas de ejercicio por niveles", "Videollamada grupal en vivo, 1 al mes", "Acceso anticipado al contenido"],
    become: { title: "Quien sostiene la rutina", points: ["Cuatro semanas completas, sin empezar de cero", "Te mueves a tu nivel, 3 a 5 días por semana", "Resuelves dudas en vivo con el grupo"] },
    journey: [
      { week: "Semana 1", title: "Arranque guiado", text: "Empiezas el programa de 28 días con tu menú de la semana.", juice: "blanco" },
      { week: "Semana 2", title: "Rutina a tu nivel", text: "Te mueves de 3 a 5 días; el Jugo Rojo va de merienda.", juice: "rojo" },
      { week: "Semana 3", title: "En vivo con el grupo", text: "Videollamada grupal: resuelves dudas y ajustas lo que no te funciona.", juice: "verde" },
      { week: "Semana 4", title: "Siguiente nivel", text: "Revisas tu mes y recibes antes que nadie el contenido nuevo.", juice: "blanco" },
    ],
    image: `${BASE}/img/planes/premium.webp`,
    accent: "#FF2E63",
    accentInk: "#FFF4E4",
    featured: true,
  },
  {
    id: "deluxe",
    name: "Plan Deluxe",
    short: "Deluxe",
    kind: "Mentoría privada",
    forWho: "Si quieres atención uno a uno, a tu ritmo.",
    monthly: { mensual: 97, trimestral: 87, anual: 81 },
    features: ["Todo lo del Plan Premium", "2 videollamadas privadas al mes", "Guía de hábitos a tu medida", "Chat directo", "Conferencias exclusivas"],
    become: { title: "Quien tiene a alguien en su esquina", points: ["Un plan de hábitos hecho para tu agenda", "Dos sesiones privadas cada mes", "Respuestas por chat cuando las necesitas"] },
    journey: [
      { week: "Semana 1", title: "Sesión privada", text: "Armas con tu mentor un plan de hábitos para tu agenda real.", juice: "verde" },
      { week: "Semana 2", title: "Tus jugos, a tu gusto", text: "Ajustamos las recetas a tus gustos y horarios.", juice: "rojo" },
      { week: "Semana 3", title: "Chat directo", text: "Preguntas cuando lo necesitas y recibes respuesta de tu mentor.", juice: "blanco" },
      { week: "Semana 4", title: "Segunda sesión", text: "Revisan juntos el mes y preparan el siguiente paso.", juice: "verde" },
    ],
    image: `${BASE}/img/planes/deluxe.webp`,
    accent: "#F7AE2D",
    accentInk: "#120C16",
  },
];

/** Ilustración del punto de partida para el comparador "Hoy / Con tu plan". */
export const TODAY_IMAGE = `${BASE}/img/planes/hoy.webp`;

export const BILLING_LABEL: Record<Billing, string> = {
  mensual: "Mensual",
  trimestral: "Trimestral",
  anual: "Anual · mejor precio",
};
export const FAQ = [
  { q: "¿Necesito saber cocinar?", a: "No. Las recetas tienen pocos pasos y usan ingredientes que encuentras en cualquier supermercado." },
  { q: "¿Puedo cancelar cuando quiera?", a: "La membresía mensual se cancela cuando quieras; la trimestral y la anual se pagan por adelantado. La política final de cancelación se confirma al elegir la plataforma de pagos." },
  { q: "¿Cómo funcionan las videollamadas?", a: "El Plan Premium incluye una sesión grupal en vivo al mes. El Deluxe suma dos sesiones privadas que agendas con tu mentor." },
  { q: "¿Esto reemplaza a mi médico o nutricionista?", a: "No. JDTOX es acompañamiento educativo y de hábitos. Si tienes una condición de salud, consulta siempre a tu profesional." },
  { q: "¿Y si tengo alergias o no me gustan algunos alimentos?", a: "Cuéntanos al registrarte y te sugerimos alternativas dentro de las recetas." },
];
