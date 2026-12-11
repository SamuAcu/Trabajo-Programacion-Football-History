import './style.css';
const DATA = {
    equipos: [],
    enfrentamientos: [],
    titulos: []
};

const $ = id => document.getElementById(id);

const formato = valor =>
    valor === null || valor === undefined
        ? "—"
        : Number(valor).toLocaleString("es-CO");


// CARGAR JSON

async function cargarDatos() {
    try {
        const archivos = await Promise.all([
            fetch("data/equipos.json").then(r => {
                if (!r.ok) throw new Error("Error equipos.json");
                return r.json();
            }),
            fetch("data/enfrentamientos.json").then(r => {
                if (!r.ok) throw new Error("Error enfrentamientos.json");
                return r.json();
            }),
            fetch("data/titulos.json").then(r => {
                if (!r.ok) throw new Error("Error titulos.json");
                return r.json();
            })
        ]);

        DATA.equipos = archivos[0];
        DATA.enfrentamientos = archivos[1];
        DATA.titulos = archivos[2];

        iniciar();

    } catch (error) {
        console.error(error);
        $("dataNote").textContent =
            "Error al cargar los archivos JSON. Comprueba las rutas y abre el proyecto con Live Server.";
    }
}


// EQUIPOS POR CATEGORÍA

function equiposCategoria() {
    return DATA.equipos.filter(
        e => e.categoria === $("categoria").value
    );
}


// SELECTORES

function llenarSelectores(idPreferido1, idPreferido2) {
    const equipos = equiposCategoria();

    const opciones = equipos.map(e => `
        <option value="${e.id}">${e.nombre}</option>
    `).join("");

    $("equipo1").innerHTML = opciones;
    $("equipo2").innerHTML = opciones;

    if (equipos.length > 1) {
        $("equipo1").value =
            equipos.some(e => e.id === idPreferido1)
                ? idPreferido1
                : equipos[0].id;

        $("equipo2").value =
            equipos.some(e => e.id === idPreferido2) &&
            idPreferido2 !== $("equipo1").value
                ? idPreferido2
                : equipos.find(e => e.id !== $("equipo1").value).id;
    }

    actualizarBotonesCategoria();
}


// CATEGORÍA VISUAL

function actualizarBotonesCategoria() {
    const colombiano = $("categoria").value === "colombiano";

    $("btn-scope-colombia").className = colombiano
        ? "px-5 py-3 rounded-lg bg-green-600 text-white font-semibold"
        : "px-5 py-3 rounded-lg bg-slate-800 border border-slate-700 font-semibold";

    $("btn-scope-intl").className = !colombiano
        ? "px-5 py-3 rounded-lg bg-green-600 text-white font-semibold"
        : "px-5 py-3 rounded-lg bg-slate-800 border border-slate-700 font-semibold";
}


// BUSCAR EQUIPO

function buscarEquipo(id) {
    return DATA.equipos.find(e => e.id === id);
}


// BUSCAR ENFRENTAMIENTO

function buscarPartido(id1, id2) {
    const directo = DATA.enfrentamientos.find(p =>
        p.equipo1 === id1 && p.equipo2 === id2
    );

    if (directo) return { partido: directo, invertido: false };

    const inverso = DATA.enfrentamientos.find(p =>
        p.equipo1 === id2 && p.equipo2 === id1
    );

    return inverso
        ? { partido: inverso, invertido: true }
        : null;
}


// COMPARAR

function comparar() {
    const id1 = $("equipo1").value;
    const id2 = $("equipo2").value;

    if (!id1 || !id2 || id1 === id2) {
        $("dataNote").textContent =
            "Selecciona dos equipos diferentes para comparar.";
        return;
    }

    const e1 = buscarEquipo(id1);
    const e2 = buscarEquipo(id2);

    const resultado = buscarPartido(id1, id2);

    $("matchupTitle").textContent =
        `${e1.nombre} vs. ${e2.nombre}`;

    $("competitionLabel").textContent =
        e1.categoria === "colombiano"
            ? "Liga BetPlay Dimayor"
            : "UEFA Champions League";

    $("labelWins1").textContent =
        `VICTORIAS ${e1.nombre.toUpperCase()}`;

    $("labelWins2").textContent =
        `VICTORIAS ${e2.nombre.toUpperCase()}`;

    $("goalName1").textContent = e1.nombre;
    $("goalName2").textContent = e2.nombre;

    let p = resultado?.partido || null;

    if (p && resultado.invertido) {
        p = {
            ...p,
            victoriasEquipo1: p.victoriasEquipo2,
            victoriasEquipo2: p.victoriasEquipo1,
            golesEquipo1: p.golesEquipo2,
            golesEquipo2: p.golesEquipo1
        };
    }

    $("partidos").textContent = formato(p?.partidos);
    $("wins1").textContent = formato(p?.victoriasEquipo1);
    $("draws").textContent = formato(p?.empates);
    $("wins2").textContent = formato(p?.victoriasEquipo2);
    $("goals1").textContent = formato(p?.golesEquipo1);
    $("goals2").textContent = formato(p?.golesEquipo2);

    const campos = [
        "partidos",
        "victoriasEquipo1",
        "empates",
        "victoriasEquipo2",
        "golesEquipo1",
        "golesEquipo2"
    ];

    const verificado = Boolean(
        p &&
        p.verificado === true &&
        campos.every(campo => Number.isFinite(p[campo]))
    );

    $("statusPill").textContent = verificado
        ? "DATOS VERIFICADOS"
        : "DATOS POR COMPLETAR";

    $("statusPill").className = verificado
        ? "text-xs px-3 py-2 rounded-full border border-green-600 text-green-400"
        : "text-xs px-3 py-2 rounded-full border border-yellow-600 text-yellow-400";

    $("dataNote").textContent = verificado
        ? `Fuente: ${p.fuente || "No especificada"} · Consulta: ${p.fechaConsulta || "Sin fecha"}.`
        : "Las estadísticas de este enfrentamiento están pendientes de investigación y verificación. No se muestran cifras inventadas.";

    mostrarPerfiles(e1, e2);
}


// PERFILES DE CLUBES

function mostrarPerfiles(e1, e2) {
    const clubes = [e1, e2];

    $("clubGrid").innerHTML = clubes.map((equipo, i) => {
        const titulos = DATA.titulos.find(
            t => t.equipoId === equipo.id
        );

        const nombreCategoria =
            equipo.categoria === "colombiano"
                ? "Fútbol colombiano"
                : "Fútbol internacional";

        const listaTitulos = titulos
            ? `
                <div class="grid grid-cols-2 gap-3 mt-5">
                    <div class="bg-slate-800 rounded-lg p-3">
                        <strong class="text-2xl text-yellow-400">
                            ${formato(titulos.titulosLiga)}
                        </strong>
                        <p class="text-xs text-slate-400">Títulos de liga</p>
                    </div>
                    <div class="bg-slate-800 rounded-lg p-3">
                        <strong class="text-2xl text-yellow-400">
                            ${titulos.copasNacionales.length}
                        </strong>
                        <p class="text-xs text-slate-400">Copas registradas</p>
                    </div>
                </div>
            `
            : "";

        return `
            <article class="bg-slate-900 border border-slate-700 rounded-xl p-6">

                <div class="flex items-center gap-4">

                    <div class="w-14 h-14 rounded-full bg-green-950 border border-green-600 flex items-center justify-center text-green-400 font-bold text-xl">
                        ${equipo.nombre.split(" ").map(p => p[0]).slice(0, 2).join("")}
                    </div>

                    <div>
                        <h3 class="text-xl font-bold">
                            ${equipo.nombre}
                        </h3>

                        <p class="text-sm text-slate-400">
                            ${nombreCategoria}
                        </p>
                    </div>

                </div>

                <div class="border-t border-slate-700 mt-5 pt-5 space-y-3">

                    <p class="text-sm text-slate-300">
                        <span class="text-slate-500">País:</span>
                        ${equipo.pais || "Pendiente"}
                    </p>

                    <p class="text-sm text-slate-300">
                        <span class="text-slate-500">Ciudad:</span>
                        ${equipo.ciudad || "Pendiente de verificar"}
                    </p>

                    <p class="text-sm text-slate-300">
                        <span class="text-slate-500">Fundación:</span>
                        ${equipo.fundacion || "Pendiente de verificar"}
                    </p>

                    <p class="text-sm text-slate-300">
                        <span class="text-slate-500">Estadio:</span>
                        ${equipo.estadio || "Pendiente de verificar"}
                    </p>

                </div>

                ${listaTitulos}

            </article>
        `;
    }).join("");
}


// INICIAR

function iniciar() {
    llenarSelectores();

    comparar();

    $("categoria").addEventListener("change", () => {
        llenarSelectores();
        comparar();
    });

    $("btn-scope-colombia").addEventListener("click", () => {
        $("categoria").value = "colombiano";
        llenarSelectores();
        comparar();
    });

    $("btn-scope-intl").addEventListener("click", () => {
        $("categoria").value = "internacional";
        llenarSelectores();
        comparar();
    });

    $("compararBtn").addEventListener("click", comparar);

    $("equipo1").addEventListener("change", comparar);
    $("equipo2").addEventListener("change", comparar);
}

cargarDatos();
