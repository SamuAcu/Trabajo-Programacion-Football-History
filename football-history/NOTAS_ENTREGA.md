# Football History — notas de la Entrega 2

## Descripción

Aplicación en React + Vite para consultar perfiles de clubes y comparar historiales entre parejas de equipos. La interfaz conserva el diseño oscuro, los acentos verdes y dorados, y la navegación superior del prototipo.

## Modelo de datos

La base de datos académica es `public/datos.json`, que React carga con `fetch('/datos.json')`.

- **Entidad principal: enfrentamientos.** 20 registros, uno por cada pareja de clubes seleccionada.
- **Entidad relacionada: equipos.** 10 registros, cada uno con un `id` único.
- **Relación:** cada enfrentamiento contiene `equipo1Id` y `equipo2Id`, que apuntan a los identificadores de `equipos`.
- **Campos de detalle:** partidos, victorias de cada equipo, empates, goles de cada equipo, competencia, alcance, fuente, URL de fuente y fecha de consulta.
- **Categorías:** se descubren desde los registros de equipos y enfrentamientos. El nombre visible se toma de `categorias`; si aparece una categoría nueva sin metadato, se genera una etiqueta legible automáticamente.

## Requisitos de la rúbrica

| Requisito | Implementación |
|---|---|
| React creado con Vite | `src/main.jsx`, `createRoot` y Vite |
| Componentes con props | `FiltrosCategoria`, `SelectorEquipo`, `TarjetaEstadistica`, `PanelComparacion`, `TarjetaEnfrentamiento`, `TarjetaEquipo`, `SeccionMetodologia` |
| Estado con useState | Datos, errores, categoría, equipos seleccionados, búsqueda y filtro de verificación |
| Datos en public/datos.json | `useEffect` ejecuta `fetch('/datos.json')` |
| Mínimo 20 registros principales | 20 enfrentamientos |
| Mínimo 5 registros secundarios | 10 clubes |
| Dos entidades relacionadas | `equipo1Id` y `equipo2Id` relacionan cada cruce con equipos |
| Filtros combinables | Categoría + texto de búsqueda + solo verificados; se aplican en cadena |
| Opciones de categoría desde datos | `map` + `Set` a partir de categorías presentes en equipos y enfrentamientos |
| Tarjetas y detalle dinámicos | Se generan con `map` y componentes que reciben props |
| HTML semántico | `header`, `nav`, `main`, `section`, `article`, `footer` |
| CSS propio | `src/style.css`, con Grid/Flexbox y media queries |
| map, filter y reduce | Listas, filtros y resumen de resultados |
| useEffect justificado | Lectura asíncrona del archivo JSON público y control de desmontaje |

## Alcance y criterio de las estadísticas

- **Clubes colombianos:** los historiales de SAGfutbol incluyen los partidos oficiales que aparecen en la ficha de cada pareja (Primera A y las copas indicadas). No son cifras exclusivas de Liga BetPlay. Los amistosos se excluyen; los partidos definidos por penales se cuentan como empate.
- **Clubes internacionales:** los cara a cara corresponden exclusivamente a UEFA Champions League / Copa de Europa, no a todas las competiciones entre esos clubes.
- **Manchester United vs Liverpool:** UEFA informa que no se han enfrentado en Champions League; los ceros significan ausencia de partidos en esa competición, no resultados empatados.
- Cada enfrentamiento conserva URL, fuente, fecha de consulta y alcance para permitir auditoría.
- Corte de datos registrado: 10 de diciembre de 2026. Las fuentes pueden actualizar sus cifras.

## Cambios respecto al prototipo de la Entrega 1

1. Se implementó la interfaz en React y se organizó el proyecto con Vite.
2. Los datos se centralizaron en `public/datos.json`, en vez de mantener arreglos independientes dentro del código.
3. Se añadieron filtros combinables por categoría, texto y estado de verificación.
4. Los botones de categoría se generan a partir de los datos, para admitir nuevas categorías sin editar los componentes.
5. Se añadieron referencias y notas de alcance para que las estadísticas no se presenten sin contexto.
6. Se mantuvo la estética visual del prototipo; se retiró el código JavaScript antiguo que manipulaba el DOM para dejar una sola implementación React.

## Pruebas para la defensa

1. **Agregar un club:** duplicar un objeto de `equipos` en `public/datos.json`, asignarle un `id` único y una categoría existente. El club debe aparecer en las tarjetas y selectores de su categoría.
2. **Agregar una categoría:** agregar un equipo con una categoría nueva y agregar esa categoría a `enfrentamientos` con sus IDs relacionados. El botón de categoría debe aparecer sin cambiar React. Si se desea un nombre personalizado, agregar también el objeto correspondiente a `categorias`.
3. **Cruzar filtros:** elegir una categoría, escribir parte del nombre de uno de sus clubes y activar “Solo datos verificados”. La lista debe cumplir las tres condiciones simultáneamente.
4. **Ver relación:** abrir un cruce y comprobar que los nombres, resultados y perfiles se resuelven desde los IDs de `equipos`.

## Comandos

Desde la carpeta `football-history`:

```bash
npm install
npm run dev
npm run build
npm run preview
```
