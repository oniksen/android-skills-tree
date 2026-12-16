# Roadmap diagram edges Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Сделать связи на диаграмме `/roadmap` читаемыми: короткие маршруты вместо глобальной нижней дорожки, скруглённые углы с явными наконечниками, hover-подсветка связи с приглушением остальных.

**Architecture:** `src/core/domain/roadmap-layout.ts` получает маршрутизатор «лестницей»: вертикальные пробеги идут в свободных каналах между колонками, горизонтальные проходы — по зазорам между рядами; выбор высот прохода делает небольшой DP, минимизирующий сумму вертикальных пробегов (горизонтальная длина постоянна). `routeToPath` скругляет углы, `RoadmapDiagram` получает хит-линии, маркеры по типам связи и состояние hover.

**Tech Stack:** TypeScript, React 19, Next.js 16, Vitest (`environment: node`), SVG.

**Spec:** `docs/superpowers/specs/2026-12-16-roadmap-diagram-edges.md`

## Global Constraints

- Не подключать библиотеку графов; вся геометрия остаётся рукописной в `roadmap-layout.ts`.
- Точки маршрута остаются ортогональными: каждый соседний сегмент делит `x` или `y` (инвариант существующего теста).
- Маршрут не проходит сквозь внутренность узла (`segmentCrossesBox`).
- Не менять данные `src/data/roadmap-links.ts`, слои и топологию `roadmap-graph.ts`.
- Диаграмма рендерится только на `xl+`; hover — mouse/focus, без новых зависимостей.
- Проверка: `npm run lint`, `npm run typecheck`, `npm test`.
- Коммит делать только по отдельной просьбе пользователя (release workflow завязан на conventional commits).

## Review Focus

- Связь между дальними слоями при большом разрыве по Y: маршрут обязан остаться внутри блока узлов, которые пересекает, а не уходить под весь холст.
- Очень короткий сегмент у порта: радиус скругления не должен «съесть» сегмент или сдвинуть конец стрелки.
- Совпадающие маршруты нескольких связей в одном канале: вертикальные пробеги должны быть разнесены по ширине канала.
- Связи в обратном направлении (`to.x < from.x`) и внутри одной колонки (`from.x === to.x`): не должно быть петель и прохода сквозь узлы.
- Hover на перекрывающихся линиях: верхняя хит-линия получает событие, подсветка не должна оставлять «залипшее» состояние после ухода курсора.

---

### Task 1: Shortest-path router

**Files:**
- Modify: `src/core/domain/roadmap-layout.ts`
- Test: `src/core/domain/roadmap-layout.test.ts`

**Interfaces:**
- Produces: `buildRoadmapLayout(graph: RoadmapGraph): RoadmapLayout` (сигнатура не меняется), `RoadmapEdgeRoute { from, to, points }`, `segmentCrossesBox` (остаются).
- Internal: `columnGapCenters(boxes: RoadmapNodeBox[]): number[]`, `routeFor(...)`, `channelX(channel: number, lane: number): number`.

- [ ] **Step 1: Write the failing tests**

Добавить в `src/core/domain/roadmap-layout.test.ts`:

```ts
function node(skillId: string, layer: number, row: number) {
  return {
    skillId, name: skillId, categoryId: "c", categoryName: "C",
    directionId: "android", grade: "junior", status: "remaining" as const,
    completionPercent: 0, requiredForLevelUp: true, layer, row,
  };
}

it("keeps every route inside the block of nodes it passes", () => {
  const graph = buildRoadmapGraph({
    levelId: "junior", assessmentMap: {}, links: ROADMAP_LINKS,
  });
  const layout = buildRoadmapLayout(graph);
  const boxes = Object.values(layout.boxes);
  const maxBottom = Math.max(...boxes.map((b) => b.y + b.h));
  const minTop = Math.min(...boxes.map((b) => b.y));
  for (const route of layout.routes) {
    for (const [, y] of route.points) {
      expect(y, `${route.from}->${route.to}`).toBeLessThanOrEqual(maxBottom + 30);
      expect(y, `${route.from}->${route.to}`).toBeGreaterThanOrEqual(minTop - 30);
    }
  }
});

it("draws a straight route when source and target share a row", () => {
  const graph: RoadmapGraph = {
    directionId: "android", directionName: "Android", layers: 3,
    edges: [{ from: "a", to: "b", kind: "prerequisite" }],
    nodes: [node("a", 0, 0), node("b", 2, 0)],
  };
  const layout = buildRoadmapLayout(graph);
  const route = layout.routes[0];
  expect(new Set(route.points.map(([, y]) => y)).size).toBe(1);
  const length = route.points.slice(1).reduce((sum, [x, y], index) => {
    const [px, py] = route.points[index];
    return sum + Math.abs(x - px) + Math.abs(y - py);
  }, 0);
  const [startX] = route.points[0];
  const [endX] = route.points[route.points.length - 1];
  expect(length).toBe(endX - startX);
});
```

Импорт `RoadmapGraph` из `@/core/domain/roadmap-graph`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/core/domain/roadmap-layout.test.ts`
Expected: FAIL — маршрут уходит ниже `maxBottom + 30`.

- [ ] **Step 3: Implement the router**

В `roadmap-layout.ts`:

- `columnGapCenters(boxes)`: отсортировать по `y`, вернуть `[first.y - ROW_GAP / 2, ...a.y + a.h + ROW_GAP / 2 между соседями, last.y + last.h + ROW_GAP / 2]`.
- Для ребра `from -> to`:
  - `fromLayer`/`toLayer` брать из узлов графа (передать `Map<string, number>` в `routeFor`), порты: вперёд — выход справа `from.x + from.w`, вход слева `to.x`; назад — выход слева `from.x`, вход справа `to.x + to.w`; та же колонка — выход и вход справа.
  - Промежуточные колонки между слоями (в порядке движения). Для каждой колонки кандидаты прохода = `columnGapCenters(boxes of column)`.
  - DP: состояние — выбранный `y` прохода предыдущей колонки, стоимость — сумма `|y - prevY|`; в конце добавить `|targetY - lastY|`. Хранить backpointer, восстановить последовательность.
  - Построить точки: стартовый порт → x первого канала → (для каждой колонки: вертикально к `y_c` в текущем канале, горизонтально к x следующего канала) → вертикально к `targetY` → конечный порт.
  - Если промежуточных колонок нет: `[[startX, y1], [channel, y1], [channel, y2], [endX, y2]]`.
  - Та же колонка: `[[from.x + from.w, y1], [channel, y1], [channel, y2], [to.x + to.w, y2]]`.
- `channelX(channel, lane)`: `PADDING + channel * (NODE_W + LAYER_GAP) + NODE_W + LAYER_GAP / 2 + ((lane % 9) - 4) * 8`. Счётчик lane на канал инкрементируется при использовании канала ребром.
- Дедуплицировать маршруты по паре `from -> to` (одна пара может встречаться с разными `kind`).
- Размер холста: `width = max(PADDING, все x точек и box.x + box.w) + PADDING`, `height = max(PADDING + HEADER_H, все y точек и box.y + box.h) + PADDING`. Глобальная нижняя полоса и её 8 дорожек удаляются.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/core/domain/roadmap-layout.test.ts`
Expected: PASS все 5 тестов.

- [ ] **Step 5: Run the full check**

Run: `npm run typecheck && npm test`
Expected: PASS.

---

### Task 2: Rounded corners

**Files:**
- Modify: `src/core/domain/roadmap-layout.ts` (`routeToPath`)
- Test: `src/core/domain/roadmap-layout.test.ts`

**Interfaces:**
- Produces: `routeToPath(points: [number, number][]): string` (сигнатура не меняется).

- [ ] **Step 1: Write the failing tests**

```ts
it("rounds a corner with a quadratic curve while keeping the endpoints", () => {
  const d = routeToPath([[0, 0], [10, 0], [10, 10]]);
  expect(d.startsWith("M 0 0")).toBe(true);
  expect(d.endsWith("L 10 10")).toBe(true);
  expect(d).toContain("Q 10 0");
});

it("caps the corner radius on short segments", () => {
  const d = routeToPath([[0, 0], [2, 0], [2, 20]]);
  expect(d).toContain("L 1 0");
  expect(d).toContain("Q 2 0 2 1");
});

it("returns a plain line for two points", () => {
  expect(routeToPath([[0, 0], [10, 0]])).toBe("M 0 0 L 10 0");
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/core/domain/roadmap-layout.test.ts`
Expected: FAIL — сейчас путь состоит только из `M`/`L`.

- [ ] **Step 3: Implement rounded corners**

`routeToPath(points)`:
- `M` первой точки.
- Для каждой средней точки: если предыдущая и следующая коллинеарны — `L` к точке; иначе `r = min(12, |prev-curr| / 2, |next-curr| / 2)`, `before = curr + unit(prev - curr) * r`, `after = curr + unit(next - curr) * r`, вывести `L before Q curr after`.
- `L` последней точки.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/core/domain/roadmap-layout.test.ts`
Expected: PASS.

---

### Task 3: Hover highlight, arrowheads and dimming

**Files:**
- Modify: `src/features/roadmap/components/RoadmapDiagram.tsx`
- Test: `src/features/roadmap/components/RoadmapDiagram.test.tsx`

**Interfaces:**
- Consumes: `buildRoadmapLayout`, `routeToPath` из Task 1–2.
- Produces: `export function edgeKey(edge: { from: string; to: string; kind: RoadmapLinkKind }): string`, `export function edgeOpacity(activeKey: string | null, key: string): number`.

- [ ] **Step 1: Write the failing tests**

```ts
it("renders a hit area and a title for every edge", () => {
  const html = renderToStaticMarkup(<RoadmapDiagram graph={graph} />);
  expect(html).toContain('data-edge-hit="true"');
  expect(html).toContain("Переменные → Типы данных");
});

it("renders one arrow marker per link kind", () => {
  const html = renderToStaticMarkup(<RoadmapDiagram graph={graph} />);
  for (const kind of ["prerequisite", "progression", "recommended_before", "related_to"]) {
    expect(html).toContain(`id="roadmap-arrow-${kind}"`);
  }
});

it("dims the edges that are not hovered", () => {
  expect(edgeOpacity(null, "a")).toBe(1);
  expect(edgeOpacity("a", "a")).toBe(1);
  expect(edgeOpacity("a", "b")).toBe(0.15);
});
```

Импортировать `edgeOpacity` из `./RoadmapDiagram`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/features/roadmap/components/RoadmapDiagram.test.tsx`
Expected: FAIL — атрибута, титула и функции нет.

- [ ] **Step 3: Implement the interaction**

- `useMemo(() => buildRoadmapLayout(graph), [graph])` до раннего возврата для пустого графа.
- Построить `nameById` и `routeByPair` (`Map` из `from->to`).
- `const [hoveredEdge, setHoveredEdge] = useState<RoadmapGraphEdge | null>(null)`; `activeKey = hoveredEdge ? edgeKey(hoveredEdge) : null`.
- `edgeOpacity(activeKey, key)`: `activeKey === null || activeKey === key ? 1 : 0.15`.
- Для каждой видимой связи группа `<g>`:
  - видимая `<path d markerEnd={url(#roadmap-arrow-${kind})} strokeWidth={hovered ? 2.5 : 1.5} opacity={edgeOpacity(...)} className={EDGE_CLASS[kind]}>`;
  - хит-линия `<path d fill="none" stroke="transparent" strokeWidth={14} pointerEvents="stroke" data-edge-hit="true" onMouseEnter onMouseLeave className="cursor-pointer">`;
  - `<title>{fromName} → {toName}</title>`.
  - `related_to` виден при hover на саму связь или на один из её узлов.
- Маркеры `defs`: по одному на `RoadmapLinkKind`, `id="roadmap-arrow-${kind}"`, `markerWidth/Height 8`, `refX 10`, `refY 5`, путь `M 0 0 L 10 5 L 0 10 z`, fill-класс совпадает с цветом линии.
- При `hoveredEdge` узлы `from`/`to` получают `strokeWidth={2.5}`.
- Обновить текст легенды: «Наведите на стрелку, чтобы увидеть зависимость; related_to показывается при наведении».

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/features/roadmap/components/RoadmapDiagram.test.tsx`
Expected: PASS.

- [ ] **Step 5: Final verification**

Run: `npm run lint && npm run typecheck && npm test`
Expected: PASS.
