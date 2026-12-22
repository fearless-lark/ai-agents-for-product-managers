import { node, outline } from './AgentFlow';

/** Same part names as in the circle map of step 1. `tools` are products, `plain` is a hint where there is no product. */
const nodes = [
  { n: node(84, 236, 140, 56, 'input', 'Клієнт') },
  { n: node(302, 114, 180, 72, 'box', 'System prompt'), plain: 'файли .md' },
  { n: node(506, 114, 180, 72, 'box', 'Memory'), tools: 'PostgreSQL, Redis' },
  { n: node(710, 114, 180, 72, 'box', 'RAG'), tools: 'Qdrant, pgvector' },
  { n: node(1015, 114, 280, 72, 'box', 'LLM'), tools: 'GPT, Claude, Gemini, Llama' },
  { n: node(506, 236, 380, 72, 'box', 'Оркестратор'), tools: 'LangGraph, LangChain' },
  { n: node(506, 340, 270, 64, 'box', 'MCP'), plain: 'єдиний стандарт підключення' },
  { n: node(880, 340, 300, 64, 'box', 'Tools і API'), plain: 'каталог, склад, замовлення' },
  { n: node(340, 462, 330, 66, 'box', 'Evals: приклади діалогів'), tools: 'promptfoo, DeepEval', check: true },
  { n: node(880, 462, 360, 66, 'box', 'Моніторинг: кроки, час, вартість'), tools: 'Langfuse, LangSmith', check: true },
];

const oneWay = ['M506 200V168', 'M816 114H872', 'M1015 150V236H699'];
const bothWays = ['M157 236H313', 'M506 275V305', 'M644 340H727'];
const checks = ['M340 429V394', 'M880 429V394'];

/** The parts of the agent from step 1, now with the tools that implement them. */
export function ToolMap() {
  return (
    <div className="flow tool-map">
      <svg viewBox="0 0 1200 500" role="img" aria-label="Складові агента та інструменти: оркестратор збирає контекст для LLM, отримує відповідь і звертається до систем магазину">
        <defs>
          <marker id="tool-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0L8 4L0 8Z" fill="context-stroke" />
          </marker>
        </defs>
        <rect className="zone" x="176" y="2" width="1014" height="388" rx="14" />
        <text className="zone-name" x="196" y="24">Агент</text>
        <rect className="zone inner" x="196" y="34" width="620" height="130" rx="12" />
        <text className="zone-name" x="212" y="60">Контекстне вікно: діалог, інструкції та вибране з Memory і RAG</text>
        <g className="fe">
          {oneWay.map((d) => <path key={d} d={d} markerEnd="url(#tool-arrow)" />)}
          {bothWays.map((d) => <path key={d} d={d} markerStart="url(#tool-arrow)" markerEnd="url(#tool-arrow)" />)}
        </g>
        <g className="fe human">
          {checks.map((d) => <path key={d} d={d} markerEnd="url(#tool-arrow)" />)}
        </g>
        <text className="zone-name" x="354" y="415">До запуску</text>
        <text className="zone-name" x="894" y="415">Після запуску</text>
        {nodes.map(({ n, tools, plain, check }) => (
          <g key={n.lines[0]} className={`fn ${n.shape} ${check ? 'check' : ''}`}>
            <path d={outline(n)} />
            <text x={n.x} y={tools || plain ? n.y - 4 : n.y + 6}>{n.lines[0]}</text>
            {(tools || plain) && <text className={tools ? 'tools' : 'plain'} x={n.x} y={n.y + 20}>{tools ?? plain}</text>}
          </g>
        ))}
      </svg>
    </div>
  );
}
