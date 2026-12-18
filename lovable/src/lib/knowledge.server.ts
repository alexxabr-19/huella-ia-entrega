import type { CatalogSource } from "./grounding";

// The only material the assistant may answer from. Each entry summarises a public
// page from a veterinary or animal-welfare organisation; the link is shown to the user.
export interface KnowledgeEntry extends CatalogSource {
  topic: string;
  facts: string[];
}

export const KNOWLEDGE: readonly KnowledgeEntry[] = [
  {
    id: "avma-dental",
    topic: "Cuidado dental en perros y gatos",
    title: "\"Doggie breath\" could be a sign of serious disease",
    publisher: "American Veterinary Medical Association (AVMA)",
    url: "https://www.avma.org/news/press-releases/avma-doggie-breath-could-be-sign-serious-disease",
    facts: [
      "La enfermedad periodontal afecta a casi el 80% de los perros y el 70% de los gatos a los tres años de edad.",
      "Suele avanzar bajo la línea de la encía y puede causar infección, pérdida de dientes, inflamación y dolor.",
      "Es una de las condiciones más comunes y también de las más prevenibles con revisiones y cepillado regular.",
      "Conviene que un veterinario revise los dientes si hay: mal aliento, dientes rotos o flojos, dientes de leche retenidos, dientes manchados o con sarro, masticación anormal, babeo o comida que se cae de la boca, menos apetito, dolor en la boca, sangrado o hinchazón alrededor de la boca.",
    ],
  },
  {
    id: "avma-dental-home",
    topic: "Cuidado dental en casa",
    title: "Pet Dental Care (folleto para tutores)",
    publisher: "American Veterinary Medical Association (AVMA)",
    url: "https://ebusiness.avma.org/files/productdownloads/MCM-ClientBrochures-20-PetDentalCare.pdf",
    facts: [
      "Con paciencia y refuerzo positivo, la mayoría de perros y gatos aceptan el cepillado de dientes.",
      "Hay muchos productos que dicen mejorar la salud dental, pero no todos son eficaces.",
      "Antes de usar productos dentales, premios, dietas dentales o empezar el cepillado en casa, conviene hablarlo con el veterinario.",
    ],
  },
  {
    id: "cornell-hydration",
    topic: "Hidratación en gatos",
    title: "Hydration",
    publisher: "Cornell Feline Health Center",
    url: "https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/hydration",
    facts: [
      "Un gato necesita cerca de 4 onzas (unos 120 ml) de agua por cada 5 libras (unos 2,3 kg) de peso magro al día; un gato promedio de 10 libras (4,5 kg) debería tomar cerca de una taza diaria.",
      "Los gatos que comen alimento húmedo, que puede tener hasta 80% de agua, suelen beber menos; los que comen alimento seco obtienen más agua bebiendo.",
      "La deshidratación puede causar problemas de salud serios, por eso es importante ayudar al gato a mantenerse hidratado.",
    ],
  },
  {
    id: "cornell-feeding",
    topic: "Agua disponible para gatos",
    title: "Feeding Your Cat",
    publisher: "Cornell Feline Health Center",
    url: "https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/feeding-your-cat",
    facts: ["Los gatos deben tener acceso a agua limpia y fresca en todo momento."],
  },
  {
    id: "vca-cat-water",
    topic: "Cómo animar a un gato a beber más agua",
    title: "How To Get Your Cat To Drink More Water",
    publisher: "VCA Animal Hospitals",
    url: "https://vcahospitals.com/resources/preventive-cat/nutrition/tips-to-encourage-cats-to-drink-more-water",
    facts: [
      "Las necesidades de agua varían con la temperatura, el peso, el tipo de alimento, la salud y la actividad; el veterinario es la mejor fuente para definir las de cada gato.",
      "Se puede ofrecer alimento húmedo o añadir poca agua al alimento seco e ir aumentándola; si el gato rechaza la comida humedecida, hay que volver a su comida habitual y no dejarlo sin comer.",
      "Ayuda cambiar el bebedero de lugar u ofrecer varios en distintos sitios tranquilos de la casa, siempre lejos del arenero.",
    ],
  },
  {
    id: "petmd-dog-water",
    topic: "Hidratación en perros",
    title: "How Much Water Should a Dog Drink?",
    publisher: "PetMD (revisado por veterinaria)",
    url: "https://www.petmd.com/dog/nutrition/evr_dg_the_importance_of_water",
    facts: [
      "En general, un perro debería tomar cerca de 1 onza de agua por libra de peso al día (unos 60 ml por kg), aunque varía según cada caso.",
      "No se debe restringir el agua; basta con asegurar agua fresca y limpia todos los días, sin medirla salvo indicación del veterinario.",
      "El bebedero se debe limpiar y rellenar a diario.",
      "Los perros que comen alimento húmedo o casero pueden beber menos porque reciben agua con la comida.",
      "Beber más de lo habitual puede ser señal de enfermedad y conviene consultarlo con el veterinario.",
    ],
  },
  {
    id: "ovc-hydration",
    topic: "Agua diaria en perros y gatos",
    title: "Beat the Heat: Your Guide to Pet Hydration",
    publisher: "Ontario Veterinary College, University of Guelph",
    url: "https://ovcpetnutrition.uoguelph.ca/2023/07/03/beat-the-heat-your-guide-to-pet-hydration/",
    facts: [
      "En general los perros requieren 60 a 80 ml de agua por kg de peso al día y los gatos 40 a 60 ml por kg.",
      "Cada mascota del hogar debe tener un recipiente con agua fresca y limpia en un lugar accesible; en hogares con varias mascotas conviene separar los puntos de agua.",
      "La cantidad depende de la especie, el peso y de si come alimento seco o húmedo; ante la duda, consultar al veterinario.",
    ],
  },
  {
    id: "pdsa-dog-exercise",
    topic: "Actividad física en perros",
    title: "Exercising your dog",
    publisher: "PDSA (organización veterinaria benéfica)",
    url: "https://www.pdsa.org.uk/pet-help-and-advice/looking-after-your-pet/puppies-dogs/how-much-exercise-does-your-dog-need",
    facts: [
      "El ejercicio regular es esencial para la forma física y la salud mental del perro; los perros activos tienen menos riesgo de artritis, obesidad y problemas de conducta.",
      "La cantidad depende de la raza, la edad, la salud y la condición física: algunas razas necesitan como mínimo una a dos horas al día y las de trabajo bastante más.",
      "En cachorros el ejercicio se introduce poco a poco para proteger las articulaciones; los perros mayores pueden necesitar algo menos.",
      "Si el perro está enfermo o lesionado, puede necesitar reposo y hay que seguir la indicación del veterinario; juegos de olfato o comederos interactivos ayudan a entretenerlo.",
      "La condición física se aumenta gradualmente; ante dudas sobre cuánto ejercicio, peso o estado físico, consultar al veterinario.",
    ],
  },
  {
    id: "pdsa-cat-exercise",
    topic: "Actividad física en gatos",
    title: "Exercising your Cat",
    publisher: "PDSA (organización veterinaria benéfica)",
    url: "https://www.pdsa.org.uk/pet-help-and-advice/looking-after-your-pet/kittens-cats/exercise-for-your-cat",
    facts: [
      "El ejercicio diario mantiene al gato sano, reduce el riesgo de diabetes, obesidad y artritis, y evita el aburrimiento.",
      "Los gatos son activos en ráfagas cortas; el juego que imita la caza (perseguir y saltar) es la mejor forma de ejercitarlos.",
      "Para gatos tranquilos, sin acceso al exterior o con sobrepeso, un buen comienzo son dos sesiones de 15 a 20 minutos al día, que se pueden aumentar poco a poco.",
      "Las sesiones deben ser cortas, con descanso entre ellas, y nunca se debe forzar al gato.",
      "Conviene ofrecer variedad de juguetes y rotarlos cada pocos días para mantener el interés.",
    ],
  },
  {
    id: "icatcare-litter",
    topic: "Higiene del arenero",
    title: "Choosing a litter tray for your cat",
    publisher: "International Cat Care",
    url: "https://icatcare.org/articles/choosing-a-litter-tray-for-your-cat",
    facts: [
      "El arenero es esencial para gatos de interior y recomendable incluso si el gato sale al exterior.",
      "La arena sucia se debe retirar con regularidad, idealmente en cuanto se ensucia; los gatos usan menos un arenero que ya está sucio.",
      "Los areneros cubiertos retienen el olor y pueden hacer menos agradable su uso; algunos gatos se sienten vulnerables en ellos.",
      "Sin un buen lugar para hacer sus necesidades son más probables los problemas de eliminación fuera del arenero y enfermedades relacionadas con el estrés.",
    ],
  },
  {
    id: "wihumane-litter",
    topic: "Cantidad y ubicación de areneros",
    title: "Litter Box Success",
    publisher: "Wisconsin Humane Society",
    url: "https://www.wihumane.org/resource/litter-box-success/",
    facts: [
      "La regla general es un arenero por gato más uno adicional (dos gatos, tres areneros).",
      "Algunos gatos prefieren orinar en uno y defecar en otro, o no usan uno que ya usó otro gato.",
      "Se recomiendan areneros descubiertos de al menos 56 x 40 cm (22 x 16 pulgadas) para un gato adulto.",
      "Deben estar en lugares tranquilos, privados y de fácil acceso, lejos de ruidos como la lavadora.",
    ],
  },
  {
    id: "hshbg-litter",
    topic: "Cuidado del arenero",
    title: "Litter Box Care",
    publisher: "Humane Society of Harrisburg Area – Veterinary Resource Center",
    url: "https://humanesocietyhbg.org/wp-content/uploads/2022/09/VRC-Litterbox-Care.pdf",
    facts: [
      "La mayoría de gatos prefieren 2,5 a 4 cm (1 a 1,5 pulgadas) de profundidad de arena.",
      "El arenero ideal mide 1,5 veces el largo del gato; los gatos mayores pueden necesitar bordes más bajos.",
      "Debe haber al menos 1,5 m (5 pies) entre el arenero y la comida y el agua.",
      "Los gatos suelen preferir arena aglomerante sin perfume.",
      "Si el gato deja de usar el arenero, hay que pedir cita con un veterinario para descartar una causa médica.",
    ],
  },
];
