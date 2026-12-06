
"use strict";

// ==========================================
// CONFIGURACIÓN
// ==========================================

const CONFIG = {
    archivoDatos: "./data/graduados.json",

    institucion: "Cruz Roja Boliviana",
    filial: "Guayaramerín",
    periodo: "4 de noviembre al 5 de diciembre de 2026",
    duracion: "20 horas reloj",
    modalidad: "Presencial",

    instructores: [
        "Téc. Sup. Silvestre Mauricio Melgar Coimbra",
        "Daniel Nils Cajareico Gonzáles"
    ],

    areas: [
        "Prevención y análisis del riesgo forestal",
        "Fundamentos y comportamiento del fuego",
        "Seguridad operacional y supervivencia",
        "Gestión y coordinación de emergencias",
        "Operaciones y organización de brigadas forestales"
    ]
};

// ==========================================
// ELEMENTOS
// ==========================================

const formulario = document.getElementById("formulario-validacion");
const campoCodigo = document.getElementById("codigo");
const resultado = document.getElementById("resultado");

let graduados = [];

// ==========================================
// CARGAR REGISTROS
// ==========================================

async function cargarGraduados() {
    try {
        const respuesta = await fetch(CONFIG.archivoDatos);

        if (!respuesta.ok) {
            throw new Error("No se pudo cargar el registro.");
        }

        const datos = await respuesta.json();

        // Compatible con el nuevo JSON y con el formato anterior.
        if (Array.isArray(datos)) {
            graduados = datos;
        } else if (datos && Array.isArray(datos.graduados)) {
            graduados = datos.graduados;
        } else {
            throw new Error("Formato de registro incorrecto.");
        }

        const parametros = new URLSearchParams(window.location.search);
        const codigoQR = parametros.get("codigo");

        if (codigoQR) {
            campoCodigo.value = codigoQR;
            verificarCertificado(codigoQR);
        }

    } catch (error) {
        console.error("Error al cargar registros:", error);

        mostrarMensaje(
            "No fue posible conectar con el registro de acreditaciones. " +
            "Intenta nuevamente más tarde.",
            "error"
        );
    }
}

// ==========================================
// ELEMENTOS HTML SEGUROS
// ==========================================

function crearElemento(etiqueta, clase, contenido) {
    const elemento = document.createElement(etiqueta);

    if (clase) {
        elemento.className = clase;
    }

    if (contenido !== undefined && contenido !== null) {
        elemento.textContent = contenido;
    }

    return elemento;
}

function crearDato(etiqueta, valor) {
    const dato = crearElemento("div", "ficha-dato");

    dato.append(
        crearElemento("span", "", etiqueta),
        crearElemento("strong", "", valor || "No registrado")
    );

    return dato;
}

function crearSeccion(titulo) {
    const seccion = crearElemento("section", "ficha-seccion");

    seccion.appendChild(
        crearElemento("h3", "ficha-seccion-titulo", titulo)
    );

    return seccion;
}

// ==========================================
// ABRIR VENTANA FLOTANTE
// ==========================================

function abrirVentana(contenido) {
    resultado.replaceChildren();

    const ventana = crearElemento("div", "resultado-ventana");

    ventana.setAttribute("role", "dialog");
    ventana.setAttribute("aria-modal", "true");
    ventana.setAttribute("aria-label", "Resultado de validación");

    const barra = crearElemento("div", "ventana-barra");

    barra.appendChild(
        crearElemento("span", "", "CONSULTA DE ACREDITACIÓN")
    );

    const botonCerrar = crearElemento("button", "boton-cerrar", "×");

    botonCerrar.type = "button";
    botonCerrar.setAttribute("aria-label", "Cerrar ventana");
    botonCerrar.addEventListener("click", cerrarVentana);

    barra.appendChild(botonCerrar);

    ventana.append(barra, contenido);

    const acciones = crearElemento("div", "ventana-acciones");

    const botonFinalizar = crearElemento(
        "button",
        "",
        "Cerrar consulta"
    );

    botonFinalizar.type = "button";
    botonFinalizar.addEventListener("click", cerrarVentana);

    acciones.appendChild(botonFinalizar);
    ventana.appendChild(acciones);

    resultado.appendChild(ventana);
    resultado.classList.add("visible");

    document.body.classList.add("modal-abierto");

    botonCerrar.focus();
}

// ==========================================
// CERRAR VENTANA
// ==========================================

function cerrarVentana() {
    resultado.classList.remove("visible");
    document.body.classList.remove("modal-abierto");

    resultado.replaceChildren();

    campoCodigo.focus();
}

resultado.addEventListener("click", function(evento) {
    if (evento.target === resultado) {
        cerrarVentana();
    }
});

document.addEventListener("keydown", function(evento) {
    if (
        evento.key === "Escape" &&
        resultado.classList.contains("visible")
    ) {
        cerrarVentana();
    }
});

// ==========================================
// MOSTRAR MENSAJES
// ==========================================

function mostrarMensaje(mensaje, tipo) {
    const tarjeta = crearElemento(
        "div",
        tipo === "error"
            ? "resultado-mensaje resultado-error"
            : "resultado-mensaje resultado-no-vigente",
        mensaje
    );

    abrirVentana(tarjeta);
}

// ==========================================
// CONSTRUIR CABECERA DE LA FICHA
// ==========================================

function construirCabecera(persona, esInstitucional) {
    const cabecera = crearElemento("div", "ficha-cabecera");
    const institucion = crearElemento("div", "ficha-institucion");
    const identidad = crearElemento("div", "ficha-identidad");

    const logo = document.createElement("img");

    logo.src = "img/logo-cruz-roja.jpg";
    logo.alt = "Cruz Roja Boliviana";
    logo.className = "ficha-logo";

    const nombreInstitucion = crearElemento("div", "");

    nombreInstitucion.append(
        crearElemento("strong", "", CONFIG.institucion.toUpperCase()),
        crearElemento("span", "", "Filial " + CONFIG.filial)
    );

    identidad.append(logo, nombreInstitucion);

    const estado = crearElemento(
        "span",
        "estado-badge",
        "REGISTRO VIGENTE"
    );

    institucion.append(identidad, estado);

    const titulo = crearElemento("div", "ficha-titulo");

    titulo.append(
        crearElemento("span", "", "REGISTRO OFICIAL DE ACREDITACIÓN"),
        crearElemento(
            "h2",
            "",
            esInstitucional
                ? "Acreditación institucional"
                : "Bomberos Forestales"
        ),
        crearElemento("p", "", "PROMOCIÓN BOFO 2026")
    );

    cabecera.append(institucion, titulo);

    return cabecera;
}

// ==========================================
// CONSTRUIR IDENTIFICACIÓN
// ==========================================

function construirIdentificacion(persona, esInstitucional) {
    const seccion = crearSeccion("IDENTIFICACIÓN DEL ACREDITADO");

    const personaInfo = crearElemento("div", "ficha-persona");

    personaInfo.append(
        crearElemento("small", "", "NOMBRE COMPLETO"),
        crearElemento("h3", "", persona.nombre),
        crearElemento(
            "p",
            "",
            esInstitucional
                ? "Integrante del equipo de formación BOFO 2026"
                : "Participante del proceso de formación BOFO 2026"
        )
    );

    const datos = crearElemento("div", "ficha-datos");

    datos.append(
        crearDato("CÓDIGO DE ACREDITACIÓN", persona.codigo),
        crearDato("PROGRAMA", "Bomberos Forestales"),
        crearDato("INSTITUCIÓN EMISORA", CONFIG.institucion),
        crearDato("FILIAL", CONFIG.filial),
        crearDato("PERIODO DE FORMACIÓN", CONFIG.periodo),
        crearDato("CARGA HORARIA", CONFIG.duracion),
        crearDato("MODALIDAD", CONFIG.modalidad),
        crearDato("ESTADO DEL REGISTRO", "Vigente")
    );

    seccion.append(personaInfo, datos);

    return seccion;
}

// ==========================================
// CONSTRUIR ACREDITACIÓN OPERATIVA
// ==========================================

function construirAcreditacionOperativa(persona) {
    const seccion = crearSeccion("ACREDITACIÓN OPERATIVA");

    const contenido = crearElemento("div", "ficha-rol");

    contenido.append(
        crearElemento("span", "", "ROL OPERATIVO ACREDITADO"),
        crearElemento(
            "strong",
            "",
            persona.rol || "Pendiente de asignación"
        ),
        crearElemento(
            "p",
            "",
            "Rol registrado dentro del proceso de formación " +
            "de Bomberos Forestales, Promoción BOFO 2026."
        )
    );

    seccion.appendChild(contenido);

    return seccion;
}

// ==========================================
// CONSTRUIR ACREDITACIÓN INSTITUCIONAL
// ==========================================

function construirAcreditacionInstitucional(persona) {
    const seccion = crearSeccion("ACREDITACIÓN INSTITUCIONAL");

    const contenido = crearElemento("div", "ficha-rol");

    contenido.append(
        crearElemento("span", "", "FUNCIONES RECONOCIDAS"),
        crearElemento(
            "strong",
            "",
            "Equipo de formación BOFO 2026"
        )
    );

    const listaFunciones = crearElemento("div", "ficha-areas");

    if (Array.isArray(persona.funciones) && persona.funciones.length > 0) {
        persona.funciones.forEach(funcion => {
            listaFunciones.appendChild(
                crearElemento("div", "ficha-area", funcion)
            );
        });
    } else {
        listaFunciones.appendChild(
            crearElemento(
                "div",
                "ficha-area",
                "Funciones pendientes de registro"
            )
        );
    }

    contenido.appendChild(listaFunciones);

    contenido.appendChild(
        crearElemento(
            "p",
            "",
            "La presente acreditación reconoce las funciones " +
            "institucionales registradas para esta persona."
        )
    );

    seccion.appendChild(contenido);

    return seccion;
}

// ==========================================
// CONSTRUIR ÁREAS DE FORMACIÓN
// ==========================================

function construirAreas() {
    const seccion = crearSeccion("ÁREAS DE FORMACIÓN");
    const lista = crearElemento("div", "ficha-areas");

    CONFIG.areas.forEach(area => {
        lista.appendChild(
            crearElemento("div", "ficha-area", area)
        );
    });

    seccion.appendChild(lista);

    return seccion;
}

// ==========================================
// CONSTRUIR EQUIPO DE FORMACIÓN
// ==========================================

function construirEquipoFormacion() {
    const seccion = crearSeccion("EQUIPO DE FORMACIÓN BOFO 2026");

    const lista = crearElemento("div", "ficha-instructores");

    CONFIG.instructores.forEach(instructor => {
        const tarjeta = crearElemento("div", "ficha-instructor");

        tarjeta.append(
            crearElemento("span", "", "Equipo de formación"),
            crearElemento("strong", "", instructor)
        );

        lista.appendChild(tarjeta);
    });

    seccion.appendChild(lista);

    return seccion;
}

// ==========================================
// CONSTRUIR RESPALDO INSTITUCIONAL
// ==========================================

function construirRespaldo() {
    const seccion = crearSeccion("RESPALDO INSTITUCIONAL");

    const respaldo = crearElemento("div", "ficha-respaldo");

    respaldo.append(
        crearElemento(
            "strong",
            "",
            "Cruz Roja Boliviana · Filial Guayaramerín"
        ),
        crearElemento(
            "p",
            "",
            "Este registro forma parte del sistema de consulta de " +
            "acreditaciones del Curso de Formación de Bomberos " +
            "Forestales, Promoción BOFO 2026."
        ),
        crearElemento(
            "small",
            "",
            "La consulta confirma la coincidencia del código con " +
            "el registro institucional publicado."
        )
    );

    seccion.appendChild(respaldo);

    return seccion;
}

// ==========================================
// CONSTRUIR FICHA COMPLETA
// ==========================================

function construirFicha(persona) {
    const ficha = crearElemento("article", "ficha");

    const esInstitucional =
        persona.tipo_acreditacion === "institucional";

    const cabecera = construirCabecera(persona, esInstitucional);

    const cuerpo = crearElemento("div", "ficha-cuerpo");

    const identificacion = construirIdentificacion(
        persona,
        esInstitucional
    );

    cuerpo.appendChild(identificacion);

    if (esInstitucional) {
        cuerpo.appendChild(
            construirAcreditacionInstitucional(persona)
        );
    } else {
        cuerpo.appendChild(
            construirAcreditacionOperativa(persona)
        );
    }

    cuerpo.appendChild(construirAreas());

    // Los participantes ven el equipo de formación.
    // Los instructores ya están identificados en su propia ficha.
    if (!esInstitucional) {
        cuerpo.appendChild(construirEquipoFormacion());
    }

    cuerpo.appendChild(construirRespaldo());

    const pie = crearElemento(
        "div",
        "ficha-pie",
        "SISTEMA DE VALIDACIÓN DE ACREDITACIONES · BOFO 2026"
    );

    ficha.append(cabecera, cuerpo, pie);

    return ficha;
}

// ==========================================
// MOSTRAR FICHA
// ==========================================

function mostrarCertificado(persona) {
    const ficha = construirFicha(persona);
    abrirVentana(ficha);
}

// ==========================================
// VERIFICAR CÓDIGO
// ==========================================

function verificarCertificado(codigo) {
    const codigoNormalizado = codigo.trim().toUpperCase();

    if (!codigoNormalizado) {
        mostrarMensaje(
            "Introduce un código de acreditación para continuar.",
            "error"
        );
        return;
    }

    const persona = graduados.find(registro =>
        String(registro.codigo || "").trim().toUpperCase() ===
        codigoNormalizado
    );

    if (!persona) {
        mostrarMensaje(
            "No se encontró ningún registro asociado al código " +
            codigoNormalizado +
            ". Comprueba el código e intenta nuevamente. " +
            "Si el problema continúa, comunícate con la institución emisora.",
            "error"
        );
        return;
    }

    if (persona.estado !== "vigente") {
        mostrarMensaje(
            "El registro fue localizado, pero actualmente no figura " +
            "como una acreditación vigente. Para más información, " +
            "comunícate con la Cruz Roja Boliviana, Filial Guayaramerín.",
            "no-vigente"
        );
        return;
    }

    mostrarCertificado(persona);
}

// ==========================================
// FORMULARIO
// ==========================================

formulario.addEventListener("submit", function(evento) {
    evento.preventDefault();

    const codigo = campoCodigo.value.trim();

    if (graduados.length === 0) {
        mostrarMensaje(
            "El registro de acreditaciones todavía no está disponible.",
            "error"
        );
        return;
    }

    verificarCertificado(codigo);
});

// ==========================================
// FORMATO DEL CÓDIGO
// ==========================================

campoCodigo.addEventListener("input", function() {
    campoCodigo.value = campoCodigo.value.toUpperCase();
});

// ==========================================
// INICIO
// ==========================================

cargarGraduados();
