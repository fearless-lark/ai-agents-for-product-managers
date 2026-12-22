import { createContext, useContext, useRef, useState, type ReactNode } from 'react';

export const STEPS = 5;

/** `section` names the talk section that starts with this slide, `step` is its number in the plan. */
export type SlideDef = { id: string; Component: () => ReactNode; section?: string; step?: number };

type Position = { index: number; total: number; section?: string; step?: number };
export const PositionContext = createContext<Position | null>(null);

type FrameProps = {
  title?: ReactNode;
  lead?: ReactNode;
  note?: ReactNode;
  className?: string;
  children?: ReactNode;
};

/** Slide shell: title, body and the source or data note. */
export function Frame({ title, lead, note, className = '', children }: FrameProps) {
  const position = useContext(PositionContext);
  return (
    <div className={`frame ${className}`}>
      {position?.step && className !== 'statement' && (
        <p className="step"><b>Крок {position.step} із {STEPS}</b> {position.section}</p>
      )}
      {title && <h2>{title}</h2>}
      {lead && <p className="lead">{lead}</p>}
      <div className="body">{children}</div>
      {note && <p className="footnote">{note}</p>}
      <span className="page">
        {(position?.index ?? 0) + 1} / {position?.total}
      </span>
    </div>
  );
}

export function StepHeader({ step, title, children }: { step: number; title: string; children: ReactNode }) {
  return (
    <Frame className="statement">
      <p className="label">Крок {step} із {STEPS}</p>
      <h1>{title}</h1>
      <p className="lead">{children}</p>
    </Frame>
  );
}

export type MapItem = { name: string; heading?: string; content: ReactNode };

/** Clickable circle map: the first item sits in the center, the picked one is explained on the right. */
export function CircleMap({ title, items }: { title: string; items: MapItem[] }) {
  const [active, setActive] = useState(0);
  const { name, heading = name, content } = items[active];
  return (
    <Frame title={title}>
      <div className="anatomy">
        <div className="orbit">
          {items.map((item, i) => {
            const angle = ((i - 1) / (items.length - 1)) * 2 * Math.PI - Math.PI / 2;
            return (
              <button
                key={item.name}
                type="button"
                className={i ? undefined : 'core'}
                aria-pressed={i === active}
                style={i ? { left: `${50 + 38 * Math.cos(angle)}%`, top: `${50 + 42 * Math.sin(angle)}%` } : undefined}
                onClick={() => setActive(i)}
              >
                {item.name}
              </button>
            );
          })}
        </div>
        <div className="detail" aria-live="polite">
          <h3>{heading}</h3>
          {content}
        </div>
      </div>
    </Frame>
  );
}

export type Message = { from: 'user' | 'bot' | 'tool'; text: ReactNode };

export function Chat({ title, messages }: { title: string; messages: Message[] }) {
  return (
    <div className="chat">
      <div className="chat-bar">
        <i />
        {title}
      </div>
      <div className="chat-body">
        {messages.map((m, i) => (
          <p key={i} className={`msg ${m.from}`}>
            {m.text}
          </p>
        ))}
      </div>
    </div>
  );
}

/** Screenshot that opens full screen on click; a click or Esc closes it. */
export function Shot({ src, alt }: { src: string; alt: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="shot" title="Збільшити" onClick={() => dialog.current?.showModal()}>
        <img src={src} alt={alt} decoding="sync" />
      </button>
      <dialog
        ref={dialog}
        className="zoom"
        onClick={() => dialog.current?.close()}
        onKeyDown={(e) => {
          // Keep the keys away from reveal.js: it swallows Esc and would flip slides underneath.
          e.stopPropagation();
          if (e.key === 'Escape') dialog.current?.close();
        }}
      >
        <img src={src} alt={alt} />
      </dialog>
    </>
  );
}

/** Numbered card that hides its answer, and the color that gives it away, until the speaker clicks it. */
export function Reveal({
  number,
  question,
  answer,
  tone = 'green',
}: {
  number: number;
  question: ReactNode;
  answer: ReactNode;
  tone?: 'green' | 'red' | 'blue' | 'yellow';
}) {
  const [open, setOpen] = useState(false);
  return (
    <button type="button" className={`reveal-card ${open ? tone : ''}`} aria-expanded={open} onClick={() => setOpen(!open)}>
      <span className="q"><i>{number}</i>{question}</span>
      <span className="a">{open ? answer : <span className="hint">Натисніть, щоб відкрити</span>}</span>
    </button>
  );
}

export function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <table>
      <thead>
        <tr>
          {head.map((h) => (
            <th key={h} scope="col">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {row.map((cell, j) => (j ? <td key={j}>{cell}</td> : <th key={j} scope="row">{cell}</th>))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Source({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener">
      {children} ↗
    </a>
  );
}
