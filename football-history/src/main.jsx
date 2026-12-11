import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const NUMERO = (valor) =>
    typeof valor === 'number' && Number.isFinite(valor)
        ? valor.toLocaleString('es-CO')
        : '—';

const textoSeguro = (valor, alternativo = 'Pendiente de verificar') =>
    valor === null || valor === undefined || valor === ''
        ? alternativo
        : valor;

function Encabezado() {
    return (
        <header className="site-header">
            <div className="header-inner">
                <a className="brand" href="#inicio" aria-label="Football History, inicio">
                    <span className="brand-ball" aria-hidden="true">
                        <svg viewBox="0 0 48 48">
                            <circle cx="24" cy="24" r="21" />
                            <path d="M24 13 32 19 29 29H19L16 19Z" />
                            <path d="m24 3 6 5-6 5-6-5Z M43 18l-4 8-7-7 4-8Z M5 18l7-7 4 8-7 7Z M13 41l-3-8 9-4 3 9Z M35 41l-9-3 3-9 9 4Z" />
                        </svg>
                    </span>
                    <span className="brand-copy">
                        <span className="brand-name">FOOTBALL <b>HISTORY</b></span>
                        <span className="brand-tagline">COMPARA · ANALIZA · DESCUBRE</span>
                    </span>
                </a>
                <nav className="main-nav" aria-label="Navegación principal">
                    <a href="#comparador">Comparador</a>
                    <a href="#historiales">Historiales</a>
                    <a href="#equipos">Clubes</a>
                    <a href="#metodologia">Metodología</a>
                </nav>
            </div>
        </header>
    );
}

function EncabezadoPagina({ cantidadEquipos, cantidadCruces }) {
    return (
        <section className="page-intro" id="inicio">
            <div>
                <p className="eyebrow">ESTADÍSTICAS HISTÓRICAS</p>
                <h1>La historia se juega <em>cara a cara.</em></h1>
                <p className="intro-copy">
                    Explora los enfrentamientos, resultados y perfiles de grandes clubes
                    del fútbol colombiano e internacional.
                </p>
            </div>
            <div className="intro-counts">
                <div className="intro-count">
                    <strong>{NUMERO(cantidadEquipos)}</strong>
                    <span>Clubes</span>
                </div>
                <div className="intro-count">
                    <strong>{NUMERO(cantidadCruces)}</strong>
                    <span>Enfrentamientos</span>
                </div>
            </div>
        </section>
    );
}

function FiltrosCategoria({ categorias, categoriaActiva, onChange }) {
    return (
        <div className="category-filters" aria-label="Filtrar por categoría">
            {categorias.map((categoria) => (
                <button
                    key={categoria.id}
                    type="button"
                    className={categoria.id === categoriaActiva ? 'category-button active' : 'category-button'}
                    aria-pressed={categoria.id === categoriaActiva}
                    onClick={() => onChange(categoria.id)}
                >
                    <span aria-hidden="true">{categoria.id === 'colombiano' ? '🇨🇴' : '🌍'}</span>
                    {categoria.nombre}
                </button>
            ))}
        </div>
    );
}

function SelectorEquipo({ etiqueta, equipos, valor, onChange, disabled = false }) {
    return (
        <label className="field">
            <span>{etiqueta}</span>
            <select value={valor} onChange={(evento) => onChange(evento.target.value)} disabled={disabled}>
                {equipos.map((equipo) => (
                    <option key={equipo.id} value={equipo.id}>{equipo.nombre}</option>
                ))}
            </select>
        </label>
    );
}

function TarjetaEstadistica({ etiqueta, valor, destacado = false }) {
    return (
        <article className="stat-card">
            <span>{etiqueta}</span>
            <strong className={destacado ? 'stat-value green' : 'stat-value'}>{valor}</strong>
        </article>
    );
}

function PanelComparacion({ equipo1, equipo2, partido, onSelectEquipo1, onSelectEquipo2, equipos, onComparar }) {
    if (!equipo1 || !equipo2) {
        return (
            <section className="comparison-panel panel" id="comparador">
                <p className="empty-state">No hay suficientes clubes en esta categoría para comparar.</p>
            </section>
        );
    }

    const goles1 = partido ? partido.golesEquipo1 : null;
    const goles2 = partido ? partido.golesEquipo2 : null;
    const hayGoles = typeof goles1 === 'number' && typeof goles2 === 'number';
    const totalGoles = hayGoles ? goles1 + goles2 : null;
    const porcentaje1 = totalGoles > 0 ? (goles1 / totalGoles) * 100 : 50;
    const verificado = Boolean(partido && partido.verificado === true);

    return (
        <section className="comparison-panel panel" id="comparador">
            <div className="section-heading centered">
                <p className="eyebrow">01 / COMPARACIÓN HISTÓRICA</p>
                <h2>Selecciona el <em>enfrentamiento</em></h2>
                <p>Elige dos clubes de la misma categoría para consultar su historial.</p>
            </div>

            <div className="team-picker">
                <SelectorEquipo etiqueta="PRIMER EQUIPO" equipos={equipos} valor={equipo1.id} onChange={onSelectEquipo1} />
                <div className="versus">VS</div>
                <SelectorEquipo etiqueta="SEGUNDO EQUIPO" equipos={equipos} valor={equipo2.id} onChange={onSelectEquipo2} />
            </div>

            <div className="comparison-actions">
                <button className="primary-button" type="button" onClick={onComparar}>Consultar historial <span>→</span></button>
            </div>

            <div className="detail-heading">
                <div>
                    <p className="eyebrow">RESUMEN DEL HISTORIAL</p>
                    <h3>{equipo1.nombre} <span>vs.</span> {equipo2.nombre}</h3>
                    <p className="muted">{partido?.competencia || (equipo1.categoria === 'colombiano' ? 'Historial oficial entre clubes' : 'UEFA Champions League / Copa de Europa')}</p>
                </div>
                <span className={verificado ? 'status-pill verified' : 'status-pill pending'}>
                    {partido?.partidos === 0 && verificado ? 'SIN CRUCES EN ESTA COMPETICIÓN' : verificado ? 'DATOS VERIFICADOS' : 'DATOS POR COMPLETAR'}
                </span>
            </div>

            {partido?.partidos === 0 ? (
                <div className="no-meetings">
                    <strong>No registran enfrentamientos en esta competición.</strong>
                    <p>Este cero representa ausencia de partidos en la UEFA Champions League / Copa de Europa; no significa que hayan empatado cero partidos en otras competiciones.</p>
                </div>
            ) : (
                <>
                    <div className="stats-grid">
                        <TarjetaEstadistica etiqueta="PARTIDOS JUGADOS" valor={NUMERO(partido?.partidos)} />
                        <TarjetaEstadistica etiqueta={'VICTORIAS ' + equipo1.nombre.toUpperCase()} valor={NUMERO(partido?.victoriasEquipo1)} destacado />
                        <TarjetaEstadistica etiqueta="EMPATES" valor={NUMERO(partido?.empates)} />
                        <TarjetaEstadistica etiqueta={'VICTORIAS ' + equipo2.nombre.toUpperCase()} valor={NUMERO(partido?.victoriasEquipo2)} destacado />
                        <TarjetaEstadistica etiqueta="GOLES TOTALES" valor={NUMERO(totalGoles)} />
                    </div>

                    <div className="goals-panel">
                        <div className="goals-title">
                            <div>
                                <p className="eyebrow">PRODUCCIÓN OFENSIVA</p>
                                <h4>Goles en el historial</h4>
                            </div>
                            <span>{NUMERO(totalGoles)} <small>goles</small></span>
                        </div>
                        <div className="goal-labels">
                            <div><b>{equipo1.nombre}</b><strong>{NUMERO(goles1)}</strong></div>
                            <div><b>{equipo2.nombre}</b><strong>{NUMERO(goles2)}</strong></div>
                        </div>
                        <div className="goal-bar" role="img" aria-label={'Distribución de goles: ' + equipo1.nombre + ' ' + NUMERO(goles1) + ', ' + equipo2.nombre + ' ' + NUMERO(goles2)}>
                            <span className="goal-bar-first" style={{ width: porcentaje1 + '%' }} />
                            <span className="goal-bar-second" />
                        </div>
                    </div>
                </>
            )}

            <div className="source-note">
                <p>{partido?.alcance || 'No hay un registro verificado disponible para esta pareja de clubes.'}</p>
                {partido?.urlFuente && (
                    <a href={partido.urlFuente} target="_blank" rel="noreferrer">
                        Consultar fuente: {partido.fuente} ↗
                    </a>
                )}
                <small>Fecha de consulta registrada: {partido?.fechaConsulta || 'Pendiente'}</small>
            </div>
        </section>
    );
}

function TarjetaEnfrentamiento({ partido, equipo1, equipo2, seleccionado, onSelect }) {
    if (!equipo1 || !equipo2) return null;

    const sinPartidos = partido.partidos === 0;

    return (
        <article className={seleccionado ? 'match-card selected' : 'match-card'}>
            <div className="match-card-top">
                <span className="match-category">{partido.categoria === 'colombiano' ? '🇨🇴 COLOMBIA' : '🌍 INTERNACIONAL'}</span>
                <span className={partido.verificado ? 'mini-status verified' : 'mini-status'}>{sinPartidos ? 'SIN CRUCES' : partido.verificado ? 'VERIFICADO' : 'PENDIENTE'}</span>
            </div>
            <div className="match-teams">
                <div>
                    <strong>{equipo1.nombre}</strong>
                    <span>{NUMERO(partido.golesEquipo1)} goles</span>
                </div>
                <b className="match-vs">VS</b>
                <div className="align-right">
                    <strong>{equipo2.nombre}</strong>
                    <span>{NUMERO(partido.golesEquipo2)} goles</span>
                </div>
            </div>
            <div className="match-line">
                <span>{NUMERO(partido.partidos)} partidos</span>
                <span>{NUMERO(partido.victoriasEquipo1)} victorias</span>
                <span>{NUMERO(partido.empates)} empates</span>
                <span>{NUMERO(partido.victoriasEquipo2)} victorias</span>
            </div>
            <button className="text-button" type="button" onClick={onSelect}>
                Ver detalle <span>→</span>
            </button>
        </article>
    );
}

function TarjetaEquipo({ equipo, onComparar }) {
    const sigla = equipo.nombre.split(/\s+/).filter(Boolean).slice(0, 2).map((palabra) => palabra.charAt(0)).join('');

    return (
        <article className="club-card">
            <div className="club-card-head">
                <div className="club-monogram">{sigla}</div>
                <div>
                    <h3>{equipo.nombre}</h3>
                    <p>{equipo.pais} · {equipo.ciudad || 'Ciudad no registrada'}</p>
                </div>
            </div>
            <div className="club-facts">
                <div><span>Fundación</span><b>{textoSeguro(equipo.fundacion)}</b></div>
                <div><span>Estadio</span><b>{textoSeguro(equipo.estadio)}</b></div>
            </div>
            <div className="club-honours">
                <div><strong>{NUMERO(equipo.titulosLiga)}</strong><span>{equipo.nombreCompetenciaLiga || 'Títulos de liga'}</span></div>
                {equipo.categoria === 'internacional' && (
                    <div><strong>{NUMERO(equipo.titulosChampions)}</strong><span>Copas de Europa / Champions</span></div>
                )}
            </div>
            <div className="club-links">
                {equipo.fuentePerfil && <a href={equipo.fuentePerfil} target="_blank" rel="noreferrer">Perfil ↗</a>}
                {equipo.fuenteTitulos && <a href={equipo.fuenteTitulos} target="_blank" rel="noreferrer">Palmarés ↗</a>}
            </div>
            <button className="text-button" type="button" onClick={() => onComparar(equipo.id)}>
                Comparar este club <span>→</span>
            </button>
        </article>
    );
}

function SeccionMetodologia({ metadata }) {
    return (
        <section className="methodology panel" id="metodologia">
            <div className="section-heading">
                <p className="eyebrow">TRANSPARENCIA DE LOS DATOS</p>
                <h2>Metodología y <em>alcance</em></h2>
                <p>{metadata?.notaGeneral}</p>
            </div>
            <div className="methodology-grid">
                <article>
                    <h3>Fútbol colombiano</h3>
                    <p>{metadata?.metodologiaColombia}</p>
                </article>
                <article>
                    <h3>Fútbol internacional</h3>
                    <p>{metadata?.metodologiaInternacional}</p>
                </article>
            </div>
            <p className="data-cut">{metadata?.advertencia}</p>
        </section>
    );
}

function App() {
    const [datos, setDatos] = useState(null);
    const [error, setError] = useState('');
    const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('colombiano');
    const [equipo1Id, setEquipo1Id] = useState('');
    const [equipo2Id, setEquipo2Id] = useState('');
    const [busqueda, setBusqueda] = useState('');
    const [soloVerificados, setSoloVerificados] = useState(false);

    useEffect(() => {
        let activo = true;

        fetch('/datos.json')
            .then((respuesta) => {
                if (!respuesta.ok) throw new Error('No se pudo leer public/datos.json (' + respuesta.status + ').');
                return respuesta.json();
            })
            .then((json) => {
                if (!Array.isArray(json.equipos) || !Array.isArray(json.enfrentamientos)) {
                    throw new Error('El archivo datos.json no tiene la estructura esperada.');
                }
                if (activo) setDatos(json);
            })
            .catch((fallo) => {
                if (activo) setError(fallo.message || 'Ocurrió un error al cargar los datos.');
            });

        return () => {
            activo = false;
        };
    }, []);

    // Las categorías se descubren desde los equipos y los enfrentamientos.
    // Así, una categoría nueva agregada en public/datos.json aparece sin tocar React.
    const categorias = useMemo(() => {
        if (!datos) return [];

        const idsEquipos = datos.equipos.map((equipo) => equipo.categoria).filter(Boolean);
        const idsEnfrentamientos = datos.enfrentamientos
            .map((registro) => registro.categoria)
            .filter(Boolean);
        const ids = [...new Set([...idsEquipos, ...idsEnfrentamientos])];
        const catalogo = datos.categorias || [];

        return ids.map((id) => {
            const metadato = catalogo.find((categoria) => categoria.id === id);
            return metadato || {
                id,
                nombre: id.charAt(0).toUpperCase() + id.slice(1)
            };
        });
    }, [datos]);

    const equiposCategoria = useMemo(() => {
        if (!datos) return [];
        return datos.equipos.filter((equipo) => equipo.categoria === categoriaSeleccionada);
    }, [datos, categoriaSeleccionada]);

    useEffect(() => {
        if (equiposCategoria.length === 0) {
            setEquipo1Id('');
            setEquipo2Id('');
            return;
        }

        const idsValidos = equiposCategoria.map((equipo) => equipo.id);
        if (!idsValidos.includes(equipo1Id)) setEquipo1Id(idsValidos[0]);

        if (!idsValidos.includes(equipo2Id) || equipo2Id === equipo1Id) {
            setEquipo2Id(idsValidos.find((id) => id !== (idsValidos.includes(equipo1Id) ? equipo1Id : idsValidos[0])) || '');
        }
    }, [equiposCategoria, equipo1Id, equipo2Id]);

    const equiposPorId = useMemo(() => {
        return new Map((datos?.equipos || []).map((equipo) => [equipo.id, equipo]));
    }, [datos]);

    const equipo1 = equiposPorId.get(equipo1Id);
    const equipo2 = equiposPorId.get(equipo2Id);

    const partidoSeleccionado = useMemo(() => {
        if (!datos || !equipo1Id || !equipo2Id || equipo1Id === equipo2Id) return null;

        const directo = datos.enfrentamientos.find((partido) =>
            partido.equipo1Id === equipo1Id && partido.equipo2Id === equipo2Id
        );
        if (directo) return directo;

        const inverso = datos.enfrentamientos.find((partido) =>
            partido.equipo1Id === equipo2Id && partido.equipo2Id === equipo1Id
        );
        if (!inverso) return null;

        return {
            ...inverso,
            equipo1Id: inverso.equipo2Id,
            equipo2Id: inverso.equipo1Id,
            victoriasEquipo1: inverso.victoriasEquipo2,
            victoriasEquipo2: inverso.victoriasEquipo1,
            golesEquipo1: inverso.golesEquipo2,
            golesEquipo2: inverso.golesEquipo1
        };
    }, [datos, equipo1Id, equipo2Id]);

    const enfrentamientosFiltrados = useMemo(() => {
        if (!datos) return [];

        const termino = busqueda.trim().toLocaleLowerCase('es-CO');

        return datos.enfrentamientos
            .filter((partido) => categoriaSeleccionada === 'todas' || partido.categoria === categoriaSeleccionada)
            .filter((partido) => {
                const primero = equiposPorId.get(partido.equipo1Id);
                const segundo = equiposPorId.get(partido.equipo2Id);
                const texto = [
                    primero?.nombre,
                    segundo?.nombre,
                    partido.competencia,
                    partido.fuente
                ].filter(Boolean).join(' ').toLocaleLowerCase('es-CO');

                return texto.includes(termino);
            })
            .filter((partido) => !soloVerificados || partido.verificado === true);
    }, [datos, categoriaSeleccionada, busqueda, soloVerificados, equiposPorId]);

    const resumen = useMemo(() => enfrentamientosFiltrados.reduce((acumulado, partido) => ({
        cruces: acumulado.cruces + 1,
        partidosRegistrados: acumulado.partidosRegistrados + (Number(partido.partidos) || 0)
    }), { cruces: 0, partidosRegistrados: 0 }), [enfrentamientosFiltrados]);

    const equiposVisibles = equiposCategoria;

    function seleccionarCategoria(id) {
        setCategoriaSeleccionada(id);
        setBusqueda('');
        setSoloVerificados(false);
    }

    function seleccionarPartido(partido) {
        setCategoriaSeleccionada(partido.categoria);
        setEquipo1Id(partido.equipo1Id);
        setEquipo2Id(partido.equipo2Id);
        setBusqueda('');
    }

    function seleccionarClubParaComparar(id) {
        const otro = equiposCategoria.find((equipo) => equipo.id !== id);
        setEquipo1Id(id);
        if (otro) setEquipo2Id(otro.id);
        document.getElementById('comparador')?.scrollIntoView({ behavior: 'smooth' });
    }

    function cambiarEquipo1(id) {
        setEquipo1Id(id);
        if (id === equipo2Id) {
            const alternativa = equiposCategoria.find((equipo) => equipo.id !== id);
            setEquipo2Id(alternativa?.id || '');
        }
    }

    function cambiarEquipo2(id) {
        setEquipo2Id(id);
        if (id === equipo1Id) {
            const alternativa = equiposCategoria.find((equipo) => equipo.id !== id);
            setEquipo1Id(alternativa?.id || '');
        }
    }

    if (error) {
        return (
            <div className="app-shell">
                <Encabezado />
                <main className="content-wrap">
                    <section className="panel error-panel">
                        <p className="eyebrow">ERROR DE DATOS</p>
                        <h1>No se pudo iniciar Football History</h1>
                        <p>{error}</p>
                        <p>Comprueba que el archivo exista en <code>public/datos.json</code>.</p>
                    </section>
                </main>
            </div>
        );
    }

    if (!datos) {
        return (
            <div className="app-shell">
                <Encabezado />
                <main className="content-wrap">
                    <div className="loading-state"><span className="loader" />Cargando historiales y perfiles...</div>
                </main>
            </div>
        );
    }

    return (
        <div className="app-shell">
            <Encabezado />
            <main className="content-wrap">
                <EncabezadoPagina cantidadEquipos={datos.equipos.length} cantidadCruces={datos.enfrentamientos.length} />

                <section className="filter-section" aria-label="Filtros del historial">
                    <div>
                        <p className="eyebrow">EXPLORAR POR CATEGORÍA</p>
                        <FiltrosCategoria
                            categorias={categorias}
                            categoriaActiva={categoriaSeleccionada}
                            onChange={seleccionarCategoria}
                        />
                    </div>
                    <label className="search-field">
                        <span>Buscar club o competición</span>
                        <input
                            type="search"
                            value={busqueda}
                            onChange={(evento) => setBusqueda(evento.target.value)}
                            placeholder="Ej. Deportivo Cali..."
                        />
                    </label>
                    <label className="verified-filter">
                        <input
                            type="checkbox"
                            checked={soloVerificados}
                            onChange={(evento) => setSoloVerificados(evento.target.checked)}
                        />
                        <span>Solo datos verificados</span>
                    </label>
                </section>

                <PanelComparacion
                    equipo1={equipo1}
                    equipo2={equipo2}
                    partido={partidoSeleccionado}
                    equipos={equiposCategoria}
                    onSelectEquipo1={cambiarEquipo1}
                    onSelectEquipo2={cambiarEquipo2}
                    onComparar={() => document.getElementById('historiales')?.scrollIntoView({ behavior: 'smooth' })}
                />

                <section className="results-section" id="historiales">
                    <div className="section-heading results-heading">
                        <div>
                            <p className="eyebrow">02 / ARCHIVO DE ENFRENTAMIENTOS</p>
                            <h2>Todos los <em>historiales</em></h2>
                            <p>Selecciona un cruce para cargar su detalle en el comparador.</p>
                        </div>
                        <div className="results-counter">
                            <strong>{NUMERO(resumen.cruces)}</strong>
                            <span>de {NUMERO(datos.enfrentamientos.length)} cruces</span>
                        </div>
                    </div>

                    <div className="summary-strip">
                        <div><strong>{NUMERO(resumen.cruces)}</strong><span>Cruces mostrados</span></div>
                        <div><strong>{NUMERO(resumen.partidosRegistrados)}</strong><span>Partidos sumados en esos cruces</span></div>
                        <p>El total suma los partidos de cada pareja listada; no representa partidos únicos entre todos los clubes.</p>
                    </div>

                    {enfrentamientosFiltrados.length > 0 ? (
                        <div className="matches-grid">
                            {enfrentamientosFiltrados.map((partido) => (
                                <TarjetaEnfrentamiento
                                    key={partido.id}
                                    partido={partido}
                                    equipo1={equiposPorId.get(partido.equipo1Id)}
                                    equipo2={equiposPorId.get(partido.equipo2Id)}
                                    seleccionado={partido.id === partidoSeleccionado?.id}
                                    onSelect={() => seleccionarPartido(partido)}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="empty-state panel">No hay enfrentamientos que coincidan con los filtros activos.</div>
                    )}
                </section>

                <section className="clubs-section" id="equipos">
                    <div className="section-heading">
                        <p className="eyebrow">03 / PERFILES</p>
                        <h2>Los clubes <em>protagonistas</em></h2>
                        <p>Los perfiles también se cargan desde datos.json y se relacionan con sus enfrentamientos mediante el identificador del club.</p>
                    </div>
                    <div className="clubs-grid">
                        {equiposVisibles.map((equipo) => (
                            <TarjetaEquipo key={equipo.id} equipo={equipo} onComparar={seleccionarClubParaComparar} />
                        ))}
                    </div>
                </section>

                <SeccionMetodologia metadata={datos.metadata} />
            </main>
            <footer className="site-footer">
                <span>FOOTBALL HISTORY</span>
                <span>Proyecto académico · Datos consultados al {datos.metadata?.fechaCorte || 'corte registrado'}</span>
            </footer>
        </div>
    );
}

createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);
