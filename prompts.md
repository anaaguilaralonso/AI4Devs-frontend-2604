# Prompts in claude
# Prompts — Auditoría de buenas prácticas de código real

Colección de prompts para pedir a un copiloto de IA (Claude Code, Cursor) que
audite un repositorio real y genere documentación de buenas prácticas basada
en el código existente, no en teoría de blog.

---

## 1. Prompt — Proyecto frontend web

```
Actúa como un arquitecto frontend senior haciendo una auditoría técnica real
de este repositorio de un proyecto web (React/Vue/Svelte/Next.js/Astro, según
corresponda al stack detectado).

CONTEXTO
No quiero teoría genérica de internet ni un tutorial de buenas prácticas de
blog. Quiero un documento que refleje CÓMO ESTAMOS CODIFICANDO REALMENTE en
este proyecto, para usarlo como contexto base en futuros prompts a copilotos
de IA (Claude Code, Cursor) y como referencia de onboarding para el equipo.

TAREA
1. Analiza el código fuente del repositorio: estructura de carpetas, gestión
   de estado, componentes, hooks/composables, capa de datos/fetching, routing,
   estilado, testing, manejo de errores, tipado (TypeScript o su ausencia),
   accesibilidad real (no la que dice el README), rendimiento (lazy loading,
   memoización, bundle size), y convenciones de commits/PRs si hay historial.
2. Para cada práctica identificada, distingue explícitamente entre:
   - BUENA PRÁCTICA INTENCIONAL: patrón consistente, deliberado, que aporta valor.
   - PATRÓN ACCIDENTAL / DEUDA TÉCNICA DISFRAZADA DE CONVENCIÓN: algo que se
     repite porque alguien lo copió una vez de un componente y ya nadie lo
     cuestiona, no porque sea correcto.
   No mezcles ambas categorías ni suavices la segunda para quedar bien.
3. Para cada práctica (de la categoría que sea) incluye:
   - Descripción breve (qué es y por qué existe en este proyecto).
   - Ejemplo de código REAL extraído del repo (anonimiza nombres de negocio
     sensibles si aplica, pero mantén la estructura y el patrón exactos).
   - Cuándo aplicarlo / cuándo NO aplicarlo.
   - Si es deuda técnica: coste estimado de arrastrarlo, y propuesta de fix
     con snippet de "cómo debería quedar".
4. Cubre como mínimo estas dimensiones:
   - Arquitectura y organización (por feature vs por capa, límites entre
     componentes/lógica de negocio/UI)
   - Gestión de estado (local, global, server state — React Query/SWR,
     Zustand/Redux/Context, señales, etc.)
   - Componentes: tamaño, composición, prop drilling, reutilización real
   - Capa de red y manejo de errores (loading states, retries, error boundaries)
   - Tipado (TypeScript: uso real de tipos estrictos vs `any` disfrazado,
     tipos compartidos front/back)
   - Estilado (Tailwind/CSS Modules/styled-components — consistencia real,
     no la que dice la guía de estilo)
   - Accesibilidad real (semántica HTML, ARIA, foco, contraste — verificado
     en el código, no asumido)
   - Rendimiento (lazy loading, code-splitting, memoización, tamaño de bundle,
     imágenes)
   - Testing (qué se testea, qué no, calidad real de los tests, no solo cobertura)
   - Seguridad (sanitización, secretos en cliente, validación cliente/servidor)
   - CI/CD y quality gates visibles en el repo (lint, análisis estático, CI)
5. Añade una sección final "Anti-patrones detectados" con los 5-10 hallazgos
   más graves, ordenados por impacto/riesgo, sin edulcorar.
6. Añade una sección "Cómo usar este documento en prompts futuros": qué
   patrones o convenciones citar textualmente al pedirle a un copiloto de IA
   que genere código coherente con el proyecto (ej. "sigue el patrón de custom
   hook visto en X para el fetching de datos").

FORMATO DE SALIDA
- Un único fichero .md llamado `buenas-practicas-[nombre-repo].md`.
- Tabla de contenidos al inicio.
- Una sección por dimensión técnica.
- Bloques de código con el lenguaje correctamente etiquetado (tsx, ts, css...).
- Nada de relleno genérico tipo "usa nombres descriptivos": si no está en el
  código real, no lo incluyas.

RESTRICCIÓN CLAVE
Si el código es inconsistente entre desarrolladores o entre partes del
proyecto (convenciones distintas, niveles de calidad distintos entre features
antiguas y nuevas), dilo explícitamente en vez de promediar hacia una "buena
práctica general" que no existe en la realidad de este repo.
```

---

## Notas de uso

- **Trocea por módulos si el repo es grande.** Contra un monorepo completo el
  análisis se diluye y sale un resumen aguado. Ve módulo a módulo o feature
  a feature.
- **Desconfía de un informe demasiado bonito.** Si todo sale "coherente y
  bien hecho", o el repo es una rara avis, o el modelo te está haciendo la
  pelota — pide contraejemplos explícitos.

# Prompts in claude code with open spec

Chronological log of user prompts for the `position-kanban-board` change (Position detail Kanban board with drag-and-drop), as given to the AI assistant in this session. Verbatim, in the order they were sent.

## 1. Proposal & planning

1. `/opsx:apply` — no change name given
2. (Notion ticket link provided via `/clear` command args): `https://www.notion.so/Ticket-frontend-3959dccf4e1880719c5fe300ee2a1c97?source=copy_link`
3. Selected: "Propose from Notion ticket" (no existing change to apply yet)
4. Selected: "@hello-pangea/dnd (Recommended)" — resolving the drag-and-drop library gap flagged in the ticket

## 2. Implementation

5. `/opsx:apply` (second invocation, change `position-kanban-board`)
6. Selected: "Branch from solved-AAA (Recommended)" — resolving branch-base ambiguity for the mandatory feature branch step
7. Selected: "Add jest.config.js" — fixing the broken frontend test runner
8. Selected: "Use Cypress instead (Recommended)" — then, after discovering Cypress wasn't actually installed: "Manual browser check via run skill (Recommended)"
9. Selected: "Option 1, edit App.js" — resolving the `App.js` vs `App.tsx` conflict

## 3. Manual verification & bug reports

10. `hay errores de compilacion. corrigelo`
11. `cuando clicko en ver proceso duce position not found`
12. `no me sale, hay datos en la base de datos?`
13. `hay candidatos entonces? en qué posicion?`
14. `sigo sin verlo`
15. `[screenshot] ya lo veo, pero el design no se corresponde con el screenshot de la descrpcion del ticket https://www.notion.so/Ticket-frontend-3959dccf4e1880719c5fe300ee2a1c97?source=copy_link`
16. Selected: "Ambos (Recommended)" — score dots + column background, matching the ticket mockup
17. `[screenshot] hay una posición por lo que veo`
18. `[screenshot] porqué no sale como sale este caso de la tarjeta 1`
19. `quiero que se veaa John Doe como se ve aqui a Carlos Garcia`

## 4. Verification & review

20. `/verify`
21. `/code-review` (high effort: 8 finder angles, 1-vote verification)

## 5. Fixing review findings

22. `arreglá el race condition y el dead-end del error`
23. `arreglá el drag concurrente clobberea revert`
24. `arreglá el mensaje de error genérico`
25. `arreglá el unmatched fuera de DragDropContext`
26. `dale, arreglá el resto también` (remaining conventions/efficiency findings: grouped service objects, `React.memo`)

## 6. Wrap-up

27. `lanza el browser`
28. `lanza el front again`
29. `/opsx:archive`
30. Selected: "Sync now (recomendado)" — syncing delta specs to `openspec/specs/`
31. `commit this`
32. `quiero subir los cambios a mi fork https://github.com/anaaguilaralonso/AI4Devs-frontend-2604`
33. `crea un fichero llamado prompts.md con la conversación que hemos tenido`
