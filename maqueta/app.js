const formulario = document.getElementById("formulario");
const pregunta = document.getElementById("pregunta");
const historial = document.getElementById("historial");
const estado = document.getElementById("estado");
const enviar = document.getElementById("enviar");
const nueva = document.getElementById("nueva");
const contactar = document.getElementById("contactar");
const contacto = document.getElementById("contacto");
const sugerencias = document.querySelectorAll(".sugerencia");
let temporizador;

// Base de conocimiento: preguntas conocidas con una respuesta y una fuente.
const conocimientos = [
    {
        preguntas: [
            "como debo cuidar los dientes de mi perro",
            "como cuido los dientes de mi perro",
            "cuidado dental",
            "como cuidar los dientes de mi gato",
            "como debo cuidar los dientes de mi gato"
        ],
        respuesta: "El cepillado regular ayuda a eliminar la placa dental. Consulta con tu veterinario sobre los productos adecuados para tu mascota. Si presenta dolor en la boca, consulta al veterinario antes de cepillarla.",
        fuente: "AVMA - Cuidado dental",
        url: "https://avma.org/petdental"
    },
    {
        preguntas: [
            "cuanta agua necesita mi perro",
            "cuanta agua debe tomar mi perro",
            "hidratacion",
            "mi perro necesita agua",
            "agua para mi perro"
        ],
        respuesta: "Tu perro debe tener agua limpia y fresca disponible en todo momento. Recuerda lavar su recipiente con frecuencia.",
        fuente: "ASPCA - Cuidado de perros",
        url: "https://www.aspca.org/pet-care/dog-care/general-dog-care"
    },
    {
        preguntas: [
            "mi perro necesita ejercicio",
            "como ejercitar a mi perro",
            "actividad fisica",
            "que ejercicio necesita mi perro"
        ],
        respuesta: "Los paseos y juegos supervisados ayudan a mantener activo a tu perro. Sus necesidades de ejercicio dependen de su edad, condición física y estado de salud.",
        fuente: "ASPCA - Cuidado de perros",
        url: "https://www.aspca.org/pet-care/dog-care/general-dog-care"
    },
    {
        preguntas: [
            "como limpio el arenero de mi gato",
            "cada cuanto limpio el arenero",
            "higiene del arenero",
            "cada cuanto debo limpiar el arenero de mi gato"
        ],
        respuesta: "Retira los residuos del arenero al menos una vez al día y ubícalo en un lugar tranquilo y accesible para tu gato.",
        fuente: "ASPCA - Cuidado de gatos",
        url: "https://www.aspca.org/pet-care/cat-care/general-cat-care"
    }
];

function normalizarPregunta(texto) {
    return texto.toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replaceAll("¿", "")
        .replaceAll("?", "")
        .trim();
}

function buscarRespuesta(texto) {
    const consulta = normalizarPregunta(texto);

    for (const conocimiento of conocimientos) {
        if (conocimiento.preguntas.includes(consulta)) {
            return conocimiento;
        }
    }

    return null;
}

function cambiarEstado(nombre) {
    estado.textContent = "Estado: " + nombre;
}

function agregarMensaje(tipo, autor, texto) {
    const mensaje = document.createElement("div");
    mensaje.className = "mensaje " + tipo;

    const nombre = document.createElement("strong");
    nombre.textContent = autor;

    const contenido = document.createElement("p");
    contenido.textContent = texto;

    mensaje.append(nombre, contenido);
    historial.appendChild(mensaje);
    historial.scrollTop = historial.scrollHeight;

    return mensaje;
}

function agregarFuente(mensaje, conocimiento) {
    const fuente = document.createElement("a");
    fuente.href = conocimiento.url;
    fuente.target = "_blank";
    fuente.rel = "noopener noreferrer";
    fuente.textContent = "Fuente: " + conocimiento.fuente;
    mensaje.appendChild(fuente);
    historial.scrollTop = historial.scrollHeight;
}

function bloquearEnvio(bloqueado) {
    pregunta.disabled = bloqueado;
    enviar.disabled = bloqueado;

    for (const sugerencia of sugerencias) {
        sugerencia.disabled = bloqueado;
    }
}

function consultar(texto) {
    texto = texto.trim();

    if (texto === "" || enviar.disabled) {
        return;
    }

    const bienvenida = document.getElementById("bienvenida");

    if (bienvenida) {
        bienvenida.remove();
    }

    // La maqueta no envía preguntas a una IA ni guarda la conversación.
    agregarMensaje("usuario", "Tú", texto);
    pregunta.value = "";
    cambiarEstado("Cargando");
    bloquearEnvio(true);
    const cargando = agregarMensaje("asistente cargando", "Huella IA", "Consultando información disponible...");

    // La espera simula la consulta al asistente.
    temporizador = setTimeout(function () {
        cargando.remove();

        const conocimiento = buscarRespuesta(texto);

        if (conocimiento !== null) {
            const respuesta = agregarMensaje(
                "asistente",
                "Huella IA",
                conocimiento.respuesta
            );

            agregarFuente(respuesta, conocimiento);
            cambiarEstado("Respuesta");
        } else {
            agregarMensaje(
                "asistente error",
                "Huella IA",
                "No tengo información suficiente para responder esta consulta. Puedes intentar con otra pregunta o hablar con un veterinario."
            );

            cambiarEstado("Error");
        }

        bloquearEnvio(false);
        pregunta.focus();
    }, 1300);
}

formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();
    consultar(pregunta.value);
});

for (const sugerencia of sugerencias) {
    sugerencia.addEventListener("click", function () {
        consultar(sugerencia.dataset.pregunta);
    });
}

nueva.addEventListener("click", function () {
    clearTimeout(temporizador);
    historial.innerHTML = '<div id="bienvenida" class="bienvenida"><span class="avatar grande" aria-hidden="true">🐾</span><h2>¿En qué puedo orientarte?</h2><p>Escribe una pregunta o selecciona una de las cuatro consultas de ejemplo.</p></div>';
    pregunta.value = "";
    cambiarEstado("Vacío");
    bloquearEnvio(false);
    pregunta.focus();
});

contactar.addEventListener("click", function () {
    if (contacto.hidden) {
        contacto.hidden = false;
        contactar.setAttribute("aria-expanded", "true");
    } else {
        contacto.hidden = true;
        contactar.setAttribute("aria-expanded", "false");
    }
});
