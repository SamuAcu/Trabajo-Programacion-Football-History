import './style.css';

import equipos from './data/equipos.json';
import enfrentamientos from './data/enfrentamientos.json';
import titulos from './data/titulos.json';

const DATA = {
    equipos,
    enfrentamientos,
    titulos
};

const $ = (id) => document.getElementById(id);

const CAMPOS_ESTADISTICOS = [
    'partidos',
    'victoriasEquipo1',
    'empates',
    'victoriasEquipo2',
    'golesEquipo1',
    'golesEquipo2'
];

function formatoNumero(valor) {
    return typeof valor === 'number' && Number.isFinite(valor)
        ? valor.toLocaleString('es-CO')
        : '—';
}

function textoSeguro(valor, respaldo = 'Pendiente de verificar') {
    const texto = valor === null || valor === undefined || valor === ''
        ? respaldo
        : String(valor);

    return texto.replace(/[&<>"']/g, (caracter) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[caracter]);
}

function mostrarNota(mensaje) {
    const nota = $('dataNote');
    if (nota) nota.textContent = mensaje;
}

function limpiarEstadisticas() {
    ['partidos', 'wins1', 'draws', 'wins2', 'goals1', 'goals2', 'goalsTotal']
        .forEach((id) => {
            const elemento = $(id);
            if (elemento) elemento.textContent = '—';
        });

    const estado = $('statusPill');
    estado.textContent = 'DATOS POR COMPLETAR';
    estado.className = 'text-xs px-3 py-2 rounded-full border border-yellow-600 text-yellow-400';
}

function equiposCategoria() {
    const categoria = $('categoria').value;
    return DATA.equipos.filter((equipo) => equipo.categoria === categoria);
}

function actualizarBotonesCategoria() {
    const colombiano = $('categoria').value === 'colombiano';

    $('btn-scope-colombia').className = colombiano
        ? 'px-5 py-3 rounded-lg bg-green-600 text-white font-semibold'
        : 'px-5 py-3 rounded-lg bg-slate-800 border border-slate-700 font-semibold';

    $('btn-scope-intl').className = !colombiano
        ? 'px-5 py-3 rounded-lg bg-green-600 text-white font-semibold'
        : 'px-5 py-3 rounded-lg bg-slate-800 border border-slate-700 font-semibold';
}

function llenarSelectores(idPreferido1 = null, idPreferido2 = null) {
    const equipos = equiposCategoria();
    const selector1 = $('equipo1');
    const selector2 = $('equipo2');

    selector1.replaceChildren();
    selector2.replaceChildren();

    equipos.forEach((equipo) => {
        selector1.add(new Option(equipo.nombre, equipo.id));
        selector2.add(new Option(equipo.nombre, equipo.id));
    });

    if (equipos.length >= 2) {
        const primerId = equipos.some((equipo) => equipo.id === idPreferido1)
            ? idPreferido1
            : equipos[0].id;

        const segundoId = equipos.some((equipo) => equipo.id === idPreferido2)
            && idPreferido2 !== primerId
            ? idPreferido2
            : equipos.find((equipo) => equipo.id !== primerId).id;

        selector1.value = primerId;
        selector2.value = segundoId;
    }

    const hayDosEquipos = equipos.length >= 2;
    selector1.disabled = !hayDosEquipos;
    selector2.disabled = !hayDosEquipos;
    $('compararBtn').disabled = !hayDosEquipos;

    actualizarBotonesCategoria();

    if (!hayDosEquipos) {
        $('matchupTitle').textContent = 'No hay suficientes equipos';
        mostrarNota('Esta categoría necesita al menos dos equipos para realizar una comparación.');
        limpiarEstadisticas();
    }

    return hayDosEquipos;
}

function buscarEquipo(id) {
    return DATA.equipos.find((equipo) => equipo.id === id) ?? null;
}

function buscarEnfrentamiento(id1, id2) {
    const directo = DATA.enfrentamientos.find((partido) =>
        partido.equipo1 === id1 && partido.equipo2 === id2
    );

    if (directo) return { partido: directo, invertido: false };

    const inverso = DATA.enfrentamientos.find((partido) =>
        partido.equipo1 === id2 && partido.equipo2 === id1
    );

    return inverso ? { partido: inverso, invertido: true } : null;
}

function normalizarOrden(resultado) {
    if (!resultado) return null;
    if (!resultado.invertido) return resultado.partido;

    const partido = resultado.partido;

    return {
        ...partido,
        victoriasEquipo1: partido.victoriasEquipo2,
        victoriasEquipo2: partido.victoriasEquipo1,
        golesEquipo1: partido.golesEquipo2,
        golesEquipo2: partido.golesEquipo1
    };
}

function datosCoherentes(partido) {
    if (!partido || partido.verificado !== true) return false;

    const valoresNumericos = CAMPOS_ESTADISTICOS.every((campo) =>
        typeof partido[campo] === 'number'
        && Number.isFinite(partido[campo])
        && partido[campo] >= 0
    );

    if (!valoresNumericos) return false;

    return partido.partidos ===
        partido.victoriasEquipo1 + partido.empates + partido.victoriasEquipo2;
}

function mostrarPerfiles(equipo1, equipo2) {
    const clubes = [equipo1, equipo2];

    $('clubGrid').innerHTML = clubes.map((equipo) => {
        const registroTitulos = DATA.titulos.find((registro) =>
            registro.equipoId === equipo.id
        );

        const copasNacionales = Array.isArray(registroTitulos?.copasNacionales)
            ? registroTitulos.copasNacionales.length
            : null;

        const copasInternacionales = Array.isArray(registroTitulos?.titulosInternacionales)
            ? registroTitulos.titulosInternacionales.length
            : null;

        const iniciales = equipo.nombre
            .split(/\\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((palabra) => palabra.charAt(0))
            .join('');

        const categoria = equipo.categoria === 'colombiano'
            ? 'Fútbol colombiano'
            : 'Fútbol internacional';

        const titulosHTML = registroTitulos
            ? `
                <div class="grid grid-cols-2 gap-3 mt-5">
                    <div class="bg-slate-800 rounded-lg p-3">
                        <strong class="text-2xl text-yellow-400">
                            ${formatoNumero(registroTitulos.titulosLiga)}
                        </strong>
                        <p class="text-xs text-slate-400">Títulos de liga</p>
                    </div>
                    <div class="bg-slate-800 rounded-lg p-3">
                        <strong class="text-2xl text-yellow-400">
                            ${copasNacionales > 0 ? formatoNumero(copasNacionales) : '—'}
                        </strong>
                        <p class="text-xs text-slate-400">Copas nacionales registradas</p>
                    </div>
                    <div class="bg-slate-800 rounded-lg p-3 col-span-2">
                        <strong class="text-2xl text-yellow-400">
                            ${copasInternacionales > 0 ? formatoNumero(copasInternacionales) : '—'}
                        </strong>
                        <p class="text-xs text-slate-400">Títulos internacionales registrados</p>
                    </div>
                </div>
            `
            : '<p class="text-sm text-slate-500 mt-5">Información de títulos pendiente de verificar.</p>';

        return `
            <article class="bg-slate-900 border border-slate-700 rounded-xl p-6">
                <div class="flex items-center gap-4">
                    <div class="w-14 h-14 rounded-full bg-green-950 border border-green-600 flex items-center justify-center text-green-400 font-bold text-xl">
                        ${textoSeguro(iniciales, '—')}
                    </div>
                    <div>
                        <h3 class="text-xl font-bold">${textoSeguro(equipo.nombre)}</h3>
                        <p class="text-sm text-slate-400">${categoria}</p>
                    </div>
                </div>

                <div class="border-t border-slate-700 mt-5 pt-5 space-y-3">
                    <p class="text-sm text-slate-300">
                        <span class="text-slate-500">País:</span>
                        ${textoSeguro(equipo.pais)}
                    </p>
                    <p class="text-sm text-slate-300">
                        <span class="text-slate-500">Ciudad:</span>
                        ${textoSeguro(equipo.ciudad)}
                    </p>
                    <p class="text-sm text-slate-300">
                        <span class="text-slate-500">Fundación:</span>
                        ${textoSeguro(equipo.fundacion)}
                    </p>
                    <p class="text-sm text-slate-300">
                        <span class="text-slate-500">Estadio:</span>
                        ${textoSeguro(equipo.estadio)}
                    </p>
                </div>

                ${titulosHTML}
            </article>
        `;
    }).join('');
}

function comparar() {
    const id1 = $('equipo1').value;
    const id2 = $('equipo2').value;

    if (!id1 || !id2) {
        limpiarEstadisticas();
        mostrarNota('Selecciona dos equipos para consultar su historial.');
        return;
    }

    if (id1 === id2) {
        limpiarEstadisticas();
        mostrarNota('Selecciona dos equipos diferentes para comparar.');
        return;
    }

    const equipo1 = buscarEquipo(id1);
    const equipo2 = buscarEquipo(id2);

    if (!equipo1 || !equipo2 || equipo1.categoria !== equipo2.categoria) {
        limpiarEstadisticas();
        mostrarNota('Solo puedes comparar equipos que pertenezcan a la misma categoría.');
        return;
    }

    $('matchupTitle').textContent = `${equipo1.nombre} vs. ${equipo2.nombre}`;
    $('competitionLabel').textContent = equipo1.competencia
        || (equipo1.categoria === 'colombiano'
            ? 'Liga BetPlay Dimayor'
            : 'UEFA Champions League');

    $('labelWins1').textContent = `Victorias ${equipo1.nombre}`;
    $('labelWins2').textContent = `Victorias ${equipo2.nombre}`;
    $('goalName1').textContent = equipo1.nombre;
    $('goalName2').textContent = equipo2.nombre;

    const resultado = buscarEnfrentamiento(id1, id2);
    const partido = normalizarOrden(resultado);

    $('partidos').textContent = formatoNumero(partido?.partidos);
    $('wins1').textContent = formatoNumero(partido?.victoriasEquipo1);
    $('draws').textContent = formatoNumero(partido?.empates);
    $('wins2').textContent = formatoNumero(partido?.victoriasEquipo2);
    $('goals1').textContent = formatoNumero(partido?.golesEquipo1);
    $('goals2').textContent = formatoNumero(partido?.golesEquipo2);

    const golesCompletos = typeof partido?.golesEquipo1 === 'number'
        && Number.isFinite(partido.golesEquipo1)
        && typeof partido?.golesEquipo2 === 'number'
        && Number.isFinite(partido.golesEquipo2);

    $('goalsTotal').textContent = golesCompletos
        ? formatoNumero(partido.golesEquipo1 + partido.golesEquipo2)
        : '—';

    const verificado = datosCoherentes(partido);
    const estado = $('statusPill');

    estado.textContent = verificado ? 'DATOS VERIFICADOS' : 'DATOS POR COMPLETAR';
    estado.className = verificado
        ? 'text-xs px-3 py-2 rounded-full border border-green-600 text-green-400'
        : 'text-xs px-3 py-2 rounded-full border border-yellow-600 text-yellow-400';

    if (verificado) {
        mostrarNota(`Fuente: ${partido.fuente || 'No especificada'} · Consulta: ${partido.fechaConsulta || 'Sin fecha'}.`);
    } else if (!partido) {
        mostrarNota('Todavía no existe un registro para este enfrentamiento. Sus estadísticas permanecen pendientes de investigación.');
    } else {
        mostrarNota('Las estadísticas de este enfrentamiento están pendientes de investigación y verificación. No se muestran cifras inventadas.');
    }

    mostrarPerfiles(equipo1, equipo2);
}

function cambiarCategoria(categoria) {
    $('categoria').value = categoria;
    llenarSelectores();
    comparar();
}

function iniciar() {
    if (!Array.isArray(DATA.equipos)
        || !Array.isArray(DATA.enfrentamientos)
        || !Array.isArray(DATA.titulos)) {
        throw new Error('Los archivos JSON no tienen el formato esperado.');
    }

    if (DATA.equipos.length !== 10) {
        console.warn(`Se esperaban 10 equipos y se encontraron ${DATA.equipos.length}.`);
    }

    llenarSelectores();
    comparar();

    $('categoria').addEventListener('change', () => {
        llenarSelectores();
        comparar();
    });

    $('btn-scope-colombia').addEventListener('click', () => {
        cambiarCategoria('colombiano');
    });

    $('btn-scope-intl').addEventListener('click', () => {
        cambiarCategoria('internacional');
    });

    $('compararBtn').addEventListener('click', comparar);
    $('equipo1').addEventListener('change', comparar);
    $('equipo2').addEventListener('change', comparar);
}

try {
    iniciar();
} catch (error) {
    console.error('No fue posible iniciar Football History:', error);
    mostrarNota('No se pudo iniciar el comparador. Revisa la consola y confirma que los tres archivos JSON sean válidos.');
}
