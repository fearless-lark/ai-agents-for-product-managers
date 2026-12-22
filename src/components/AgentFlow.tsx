import { useState } from 'react';

type Shape = 'box' | 'decision' | 'ask' | 'input' | 'end';
type Node = { x: number; y: number; w: number; h: number; shape: Shape; lines: string[] };

export const node = (x: number, y: number, w: number, h: number, shape: Shape, ...lines: string[]): Node => ({
  x, y, w, h, shape, lines,
});

const nodes: Record<string, Node> = {
  audio: node(70, 60, 120, 44, 'input', 'Голос'),
  transcribe: node(215, 60, 130, 44, 'box', 'Розпізнати мову'),
  image: node(70, 130, 120, 44, 'input', 'Фото'),
  ocr: node(215, 130, 130, 44, 'box', 'Прочитати фото'),
  text: node(70, 250, 120, 44, 'input', 'Текст'),
  router: node(215, 250, 130, 44, 'box', 'Визначити намір'),
  rewriter: node(388, 250, 140, 50, 'box', 'Перефразувати', 'запит'),
  extract: node(388, 130, 140, 56, 'box', 'Витягти дані:', 'VIN, деталь'),
  both: node(550, 130, 136, 92, 'decision', 'Є VIN', 'і деталь?'),
  missVin: node(735, 130, 130, 66, 'decision', 'Бракує VIN?'),
  askVin: node(846, 188, 108, 38, 'ask', 'Спитати VIN'),
  missPart: node(735, 245, 140, 84, 'decision', 'Не визначено', 'деталь?'),
  askPart: node(842, 303, 120, 50, 'ask', 'Спитати назву', 'чи код деталі'),
  need: node(735, 365, 150, 90, 'decision', 'Потрібне', 'функціональне', 'уточнення?'),
  clarify: node(735, 450, 120, 40, 'ask', 'Уточнюємо'),
  retrieve: node(975, 365, 116, 50, 'box', 'Знайти деталі', 'в каталозі'),
  fit: node(975, 265, 126, 74, 'decision', 'Підходить', 'до авто?'),
  rank: node(975, 110, 120, 50, 'box', 'Ранжувати', 'видачу пошуку'),
  analogs: node(1118, 265, 116, 74, 'decision', 'Є аналоги?'),
  suggest: node(1118, 186, 116, 40, 'box', 'Запропонувати'),
  result: node(1118, 110, 116, 44, 'input', 'Відповідь'),
  end: node(1118, 450, 90, 40, 'end', 'Кінець'),
};

type Edge = { d: string; label?: [number, number, string] };
const edges: Record<string, Edge> = {
  audio: { d: 'M120 60H150' },
  audioIn: { d: 'M280 60H388V102' },
  image: { d: 'M120 130H150' },
  imageIn: { d: 'M280 130H318' },
  text: { d: 'M120 250H150' },
  route: { d: 'M280 250H318' },
  rewrite: { d: 'M388 228V158' },
  check: { d: 'M458 130H482' },
  bothNo: { d: 'M618 130H670', label: [622, 121, 'НІ'] },
  bothYes: { d: 'M550 176V365H660', label: [558, 200, 'ТАК'] },
  vinYes: { d: 'M800 130H850V169', label: [806, 121, 'ТАК'] },
  vinNo: { d: 'M735 163V203', label: [709, 182, 'НІ'] },
  vinBack: { d: 'M815 188H737' },
  partYes: { d: 'M805 245H850V278', label: [806, 236, 'ТАК'] },
  partNo: { d: 'M735 287V320', label: [709, 297, 'НІ'] },
  partBack: { d: 'M790 303H737' },
  needYes: { d: 'M735 410V430', label: [743, 425, 'ТАК'] },
  needBack: { d: 'M690 450H659V388H697' },
  needNo: { d: 'M810 365H917', label: [816, 356, 'НІ'] },
  fit: { d: 'M975 340V302' },
  pass: { d: 'M975 228V135', label: [983, 214, 'ТАК'] },
  fail: { d: 'M1038 265H1060', label: [1036, 256, 'НІ'] },
  analogYes: { d: 'M1118 228V206', label: [1126, 224, 'ТАК'] },
  suggest: { d: 'M1118 166V132' },
  rank: { d: 'M1035 110H1065' },
  done: { d: 'M1165 110H1190V450H1163' },
  analogNo: { d: 'M1118 302V430', label: [1126, 322, 'НІ'] },
};

const start = 'text router rewriter extract both';
const startEdges = 'text route rewrite check';
const finish = 'retrieve fit rank result end';
const finishEdges = 'needNo fit pass rank done';

const scenarios = [
  { name: 'Уся схема', nodes: '', edges: '' },
  {
    name: 'Просто «колодки»',
    nodes: `${start} missVin askVin missPart need clarify ${finish}`,
    edges: `${startEdges} bothNo vinYes vinBack vinNo partNo needYes needBack ${finishEdges}`,
  },
  {
    name: 'VIN + «передні колодки»',
    nodes: `${start} need ${finish}`,
    edges: `${startEdges} bothYes ${finishEdges}`,
  },
  {
    name: 'Деталь не підходить',
    nodes: `${start} need retrieve fit analogs suggest result end`,
    edges: `${startEdges} bothYes needNo fit fail analogYes suggest done`,
  },
].map((s) => ({ ...s, nodes: new Set(s.nodes.split(' ')), edges: new Set(s.edges.split(' ')) }));

export function outline({ x, y, w, h, shape }: Node) {
  const [l, r, t, b] = [x - w / 2, x + w / 2, y - h / 2, y + h / 2];
  if (shape === 'decision') return `M${x} ${t}L${r} ${y}L${x} ${b}L${l} ${y}Z`;
  if (shape === 'ask') return `M${l + 9} ${t}H${r - 9}L${r} ${b}H${l}Z`;
  if (shape === 'input') return `M${l + 12} ${t}H${r}L${r - 12} ${b}H${l}Z`;
  const q = shape === 'end' ? h / 2 : 7;
  return `M${l + q} ${t}H${r - q}A${q} ${q} 0 0 1 ${r} ${t + q}V${b - q}A${q} ${q} 0 0 1 ${r - q} ${b}H${l + q}A${q} ${q} 0 0 1 ${l} ${b - q}V${t + q}A${q} ${q} 0 0 1 ${l + q} ${t}Z`;
}

function FlowNode({ n, state }: { n: Node; state: string }) {
  return (
    <g className={`fn ${n.shape} ${state}`}>
      <path d={outline(n)} />
      {n.lines.map((line, i) => (
        <text key={line} x={n.x} y={n.y + 5 + (i - (n.lines.length - 1) / 2) * 16}>
          {line}
        </text>
      ))}
    </g>
  );
}

export function AgentFlow() {
  const [active, setActive] = useState(0);
  const [human, setHuman] = useState(false);
  const scenario = scenarios[active];
  const state = (set: Set<string>, id: string) => (active === 0 ? '' : set.has(id) ? 'lit' : 'dim');

  return (
    <div className="flow">
      <div className="chips">
        {scenarios.map((s, i) => (
          <button key={s.name} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>
            {s.name}
          </button>
        ))}
        <button type="button" className="ghost" aria-pressed={human} onClick={() => setHuman(!human)}>
          {human ? 'Сховати підказку' : 'Чого тут бракує?'}
        </button>
      </div>
      <svg viewBox="0 0 1200 505" role="img" aria-label="Флоу агента: від запиту покупця через цикл уточнень до перевіреної відповіді">
        <defs>
          <marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0L8 4L0 8Z" fill="context-stroke" />
          </marker>
        </defs>
        <rect className="zone" x="298" y="8" width="616" height="490" rx="14" />
        <text className="zone-name" x="314" y="30">State graph: агент пам’ятає, на якому він кроці</text>
        <rect className="zone inner" x="648" y="50" width="256" height="438" rx="12" />
        <text className="zone-name" x="664" y="74">Цикл уточнень</text>
        {Object.entries(edges).map(([id, e]) => (
          <g key={id} className={`fe ${human && id === 'analogNo' ? 'dim' : state(scenario.edges, id)}`}>
            <path d={e.d} markerEnd="url(#arrow)" />
            {e.label && <text x={e.label[0]} y={e.label[1]}>{e.label[2]}</text>}
          </g>
        ))}
        {Object.entries(nodes).map(([id, n]) => (
          <FlowNode key={id} n={n} state={state(scenario.nodes, id)} />
        ))}
        <text className="limit" x="803" y="440">до 3 спроб</text>
        <text className="limit" x="318" y="294">+ словник сленгу:</text>
        <text className="limit" x="318" y="310">«граната» → ШРУС</text>
        {human && (
          <g className="fe human">
            <path d="M785 450H915" markerEnd="url(#arrow)" />
            <path d="M1118 302V408H975V427" markerEnd="url(#arrow)" />
            <path d="M1033 450H1072" markerEnd="url(#arrow)" />
            <FlowNode n={node(975, 450, 116, 42, 'box', 'Менеджер')} state="human" />
          </g>
        )}
      </svg>
      <p className="flow-note">
        {human
          ? 'Після третьої спроби або без аналогів покупця приймає менеджер і бачить усю розмову.'
          : 'Клієнт тричі не зміг відповісти. Куди він потрапить за цією схемою?'}
      </p>
    </div>
  );
}
