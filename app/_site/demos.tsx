"use client";
// Lab demos: shared logic, neutral `demo-*` classes styled by each concept. All data is mock data,
// every demo is labelled as a simulation, nothing calls an AI model or any external service.
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const Sim = ({ children }: { children?: React.ReactNode }) => <p className="demo-sim"><span className="placeholder-tag">Interactive demo: simulation</span> {children ?? "Mock data only. Nothing is sent or stored."}</p>;
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Enquiry qualification agent (rule-based simulation of an AI agent) */
type Match = { slug: string; title: string; href: string };
const rules: { re: RegExp; type: string; group: string; tags: string[] }[] = [
  { re: /scan|qr|receipt|raffle|promo|win|draw/i, type: "Promotion / microsite", group: "Campaigns & Experiences", tags: ["scan-and-win", "microsite"] },
  { re: /game|spin|wheel|play|quiz|memory/i, type: "Gamification", group: "Campaigns & Experiences", tags: ["game"] },
  { re: /film|video|ad|commercial|tvc|corporate|story/i, type: "Film & video", group: "Creative Production", tags: ["video"] },
  { re: /cgi|3d|render|product visual|animation/i, type: "CGI & animation", group: "Creative Production", tags: ["cgi"] },
  { re: /website|site|web app|portal|store|shop|e-?commerce/i, type: "Website / platform", group: "Digital Engineering", tags: ["web"] },
  { re: /ai|agent|chatbot|automat|workflow|assistant/i, type: "AI & automation", group: "AI & Automation", tags: ["ai"] },
  { re: /seo|social|marketing|ads|search|leads/i, type: "Growth & marketing", group: "Growth & Marketing", tags: ["growth"] },
];
export function EnquiryAgent({ examples, matches }: { examples: string[]; matches: Record<string, Match[]> }) {
  const [text, setText] = useState(examples[0]);
  const [steps, setSteps] = useState<string[]>([]);
  const [result, setResult] = useState<null | { type: string; group: string; urgency: string; market: string; work: Match[]; reply: string }>(null);
  const [approved, setApproved] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  function run() {
    timers.current.forEach(clearTimeout); setResult(null); setApproved(false); setSteps([]);
    const r = rules.find((x) => x.re.test(text)) ?? { type: "General enquiry", group: "To be routed by a person", tags: [] };
    const urgency = /urgent|asap|this week|next week|ramadan|eid|launch/i.test(text) ? "Time-sensitive" : "Standard";
    const market = /ksa|saudi|riyadh|jeddah/i.test(text) ? "KSA" : /gcc|region|multi/i.test(text) ? "GCC" : /uae|dubai|abu dhabi|sharjah/i.test(text) ? "UAE" : "Not stated";
    const work = (r.tags.flatMap((t) => matches[t] ?? [])).slice(0, 3);
    const reply = `Thank you for your enquiry. It sounds like a ${r.type.toLowerCase()} project${market !== "Not stated" ? ` for the ${market}` : ""}. ${work.length ? `Similar work we have delivered includes ${work.map((w) => w.title).join(", ")}. ` : ""}A member of our ${r.group} team will contact you to discuss scope and timing.`;
    const log = ["Reading the enquiry", `Classified: ${r.type}`, `Urgency: ${urgency} · Market: ${market}`, work.length ? `Matched ${work.length} published projects` : "No close project match", "Drafted a reply for approval"];
    const delay = reduced() ? 0 : 450;
    log.forEach((l, i) => timers.current.push(window.setTimeout(() => {
      setSteps((s) => [...s, l]);
      if (i === log.length - 1) setResult({ type: r.type, group: r.group, urgency, market, work, reply });
    }, delay * (i + 1))));
  }
  return (
    <div className="demo demo-agent">
      <Sim>Rule-based stand-in for an AI agent. No AI model is called; nothing is sent.</Sim>
      <label htmlFor="ag-in" className="ui-label">Incoming enquiry</label>
      <textarea id="ag-in" className="ui-input" rows={4} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="demo-row">
        {examples.map((e, i) => <button key={i} type="button" className="ui-chip-btn" onClick={() => setText(e)}>Example {i + 1}</button>)}
        <button type="button" className="ui-btn ui-btn-primary" onClick={run}>Run the agent</button>
      </div>
      <ol className="demo-log" aria-live="polite">{steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
      {result && (
        <div className="demo-result">
          <dl className="demo-facts"><div><dt>Type</dt><dd>{result.type}</dd></div><div><dt>Route to</dt><dd>{result.group}</dd></div><div><dt>Urgency</dt><dd>{result.urgency}</dd></div><div><dt>Market</dt><dd>{result.market}</dd></div></dl>
          {result.work.length > 0 && <p className="demo-matches">Relevant work: {result.work.map((w, i) => <span key={w.slug}>{i ? ", " : ""}<a href={w.href}>{w.title}</a></span>)}</p>}
          <p className="ui-label">Draft reply (waits for a person)</p>
          <blockquote className="demo-draft">{result.reply}</blockquote>
          <button type="button" className="ui-btn" onClick={() => setApproved(true)} disabled={approved}>{approved ? "Approved (simulated, not sent)" : "Approve draft"}</button>
        </div>
      )}
    </div>
  );
}

/* ---------- Workflow runner */
export type Flow = { id: string; name: string; trigger: string; steps: { label: string; detail: string; human?: boolean }[] };
export function WorkflowRunner({ flows }: { flows: Flow[] }) {
  const [id, setId] = useState(flows[0].id);
  const [at, setAt] = useState(-1);
  const [waiting, setWaiting] = useState(false);
  const flow = flows.find((f) => f.id === id)!;
  const t = useRef<number | null>(null);
  useEffect(() => () => { if (t.current) clearTimeout(t.current); }, []);
  function advance(from: number) {
    const next = from + 1;
    if (next >= flow.steps.length) return;
    t.current = window.setTimeout(() => {
      setAt(next);
      if (flow.steps[next].human) setWaiting(true); else advance(next);
    }, reduced() ? 0 : 700);
  }
  const start = () => { if (t.current) clearTimeout(t.current); setWaiting(false); setAt(-1); advance(-1); };
  return (
    <div className="demo demo-flow">
      <Sim />
      <div className="demo-row" role="group" aria-label="Choose a workflow">
        {flows.map((f) => <button key={f.id} type="button" className="ui-chip-btn" aria-pressed={f.id === id} onClick={() => { setId(f.id); setAt(-1); setWaiting(false); }}>{f.name}</button>)}
      </div>
      <p className="demo-trigger"><b>Trigger:</b> {flow.trigger}</p>
      <ol className="demo-steps">
        {flow.steps.map((st, i) => (
          <li key={st.label} data-state={i < at || (i === at && !waiting) ? "done" : i === at ? "waiting" : "todo"}>
            <b>{st.label}</b><span>{st.detail}</span>{st.human && <em>Human approval</em>}
          </li>
        ))}
      </ol>
      <p className="visually-hidden" aria-live="polite">{at >= 0 ? `Step ${at + 1} of ${flow.steps.length}: ${flow.steps[at].label}${waiting ? ", waiting for approval" : ""}` : ""}</p>
      <div className="demo-row">
        <button type="button" className="ui-btn ui-btn-primary" onClick={start}>{at < 0 ? "Run workflow" : "Run again"}</button>
        {waiting && <button type="button" className="ui-btn" onClick={() => { setWaiting(false); advance(at); }}>Approve and continue</button>}
        {at === flow.steps.length - 1 && !waiting && <span className="demo-done">Completed (simulated)</span>}
      </div>
    </div>
  );
}

/* ---------- Readiness check */
const qs = [
  { q: "How often does the task happen?", o: ["Daily", "Weekly", "Monthly or less"], w: [2, 1, 0] },
  { q: "Is the information already digital?", o: ["Yes", "Partly", "Mostly paper or calls"], w: [2, 1, 0] },
  { q: "Could someone write the rules down?", o: ["Yes, clearly", "Roughly", "It depends on judgement"], w: [2, 1, 0] },
  { q: "What happens if a step is wrong?", o: ["Easy to fix", "Some rework", "Serious impact"], w: [2, 1, 0] },
  { q: "Does it involve customers directly?", o: ["No, internal only", "Sometimes", "Always"], w: [2, 1, 0] },
];
export function Readiness() {
  const [a, setA] = useState<(number | null)[]>(qs.map(() => null));
  const done = a.every((x) => x !== null);
  const score = a.reduce<number>((n, x, i) => n + (x === null ? 0 : qs[i].w[x]), 0);
  const verdict = score >= 8 ? ["Strong candidate", "Start with a short pilot that automates the routine steps and keeps approvals with your team."] : score >= 5 ? ["Possible with care", "Automate the predictable parts first and keep people on the judgement calls."] : ["Not yet", "Digitise and document the process first; automation will be cheaper and safer afterwards."];
  return (
    <div className="demo demo-ready">
      <Sim>Indicative only. A guide, not an assessment.</Sim>
      {qs.map((x, i) => (
        <fieldset key={x.q} className="ui-options">
          <legend className="ui-label">{i + 1}. {x.q}</legend>
          {x.o.map((o, j) => <label key={o} className="ui-option"><input type="radio" name={`rq${i}`} checked={a[i] === j} onChange={() => setA(a.map((v, k) => (k === i ? j : v)))} /><span>{o}</span></label>)}
        </fieldset>
      ))}
      <div className="demo-result" aria-live="polite">
        {done ? <><p className="demo-score"><b>{verdict[0]}</b> · {score}/10</p><p>{verdict[1]}</p></> : <p>Answer all five questions to see the result ({a.filter((x) => x !== null).length}/5).</p>}
      </div>
    </div>
  );
}

/* ---------- Scratch & reveal */
const prizes = ["Free product voucher", "Try again", "20% off coupon", "Entry into the grand draw"];
export function ScratchCard() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [round, setRound] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const prize = prizes[round % prizes.length];
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d")!; const r = c.getBoundingClientRect(); c.width = r.width; c.height = r.height;
    ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = "#9a9aa6"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#ffffff"; ctx.font = "600 16px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText("Scratch here", c.width / 2, c.height / 2 + 6);
    setRevealed(false);
  }, [round]);
  function scratch(e: React.PointerEvent<HTMLCanvasElement>) {
    if (e.buttons !== 1 && e.pointerType === "mouse") return;
    const c = ref.current!; const ctx = c.getContext("2d")!; const r = c.getBoundingClientRect();
    ctx.globalCompositeOperation = "destination-out"; ctx.beginPath(); ctx.arc(e.clientX - r.left, e.clientY - r.top, 22, 0, Math.PI * 2); ctx.fill();
    const d = ctx.getImageData(0, 0, c.width, c.height).data; let clear = 0;
    for (let i = 3; i < d.length; i += 64) if (d[i] === 0) clear++;
    if (clear / (d.length / 64) > 0.45) setRevealed(true);
  }
  return (
    <div className="demo demo-scratch">
      <Sim>Prizes are fictional and cycle in a fixed order.</Sim>
      <div className="demo-card">
        <p className="demo-prize" aria-hidden={!revealed}>{prize}</p>
        {!revealed && <canvas ref={ref} className="demo-canvas" onPointerMove={scratch} onPointerDown={scratch} aria-hidden="true" />}
      </div>
      <p aria-live="polite" className="demo-status">{revealed ? `You revealed: ${prize}` : "Scratch with a finger or mouse, or use the button."}</p>
      <div className="demo-row">
        {!revealed && <button type="button" className="ui-btn" onClick={() => setRevealed(true)}>Reveal without scratching</button>}
        {revealed && <button type="button" className="ui-btn ui-btn-primary" onClick={() => setRound(round + 1)}>New card</button>}
      </div>
    </div>
  );
}

/* ---------- Prize dial (original mechanic: a segmented dial; outcome chosen up front and shown transparently) */
const segments = ["Voucher", "Try again", "Bonus entry", "Free sample", "Try again", "Gift"];
export function PrizeDial() {
  const [turn, setTurn] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [count, setCount] = useState(0);
  function spin() {
    if (spinning) return;
    const pick = (count * 7 + 3) % segments.length; // deterministic mock sequence, shown in the label
    const seg = 360 / segments.length;
    const target = turn + 360 * 4 + (360 - (turn % 360)) - pick * seg - seg / 2;
    setSpinning(true); setResult(null); setTurn(target); setCount(count + 1);
    window.setTimeout(() => { setSpinning(false); setResult(segments[pick]); }, reduced() ? 0 : 2600);
  }
  return (
    <div className="demo demo-dial">
      <Sim>Outcomes follow a fixed mock sequence. A real campaign would draw outcomes on the server under published rules.</Sim>
      <div className="demo-dial-wrap">
        <span className="demo-pointer" aria-hidden="true" />
        <div className="demo-dial-face" style={{ transform: `rotate(${turn}deg)`, transition: spinning && !reduced() ? "transform 2.6s cubic-bezier(.17,.67,.2,1)" : "none" }} aria-hidden="true">
          {segments.map((s, i) => <span key={i} className="demo-seg" style={{ "--i": i, "--n": segments.length } as React.CSSProperties}><span>{s}</span></span>)}
        </div>
      </div>
      <p aria-live="polite" className="demo-status">{spinning ? "Spinning…" : result ? `Result: ${result}` : "Press spin to play."}</p>
      <button type="button" className="ui-btn ui-btn-primary" onClick={spin} disabled={spinning}>Spin</button>
    </div>
  );
}

/* ---------- Pick a box */
export function PickBox() {
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const win = round % 3;
  return (
    <div className="demo demo-boxes">
      <Sim>The winning box moves in a fixed order each round.</Sim>
      <div className="demo-row demo-box-row" role="group" aria-label="Choose a box">
        {[0, 1, 2].map((i) => (
          <button key={i} type="button" className="demo-box" data-open={picked !== null} data-win={picked !== null && i === win} disabled={picked !== null} onClick={() => setPicked(i)}>
            <span>{picked === null ? `Box ${i + 1}` : i === win ? "Prize!" : "Empty"}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite" className="demo-status">{picked === null ? "Pick one box." : picked === win ? "You found the prize (simulated)." : `Not this time. The prize was in box ${win + 1}.`}</p>
      {picked !== null && <button type="button" className="ui-btn ui-btn-primary" onClick={() => { setPicked(null); setRound(round + 1); }}>Play again</button>}
    </div>
  );
}

/* ---------- Before/after comparison (accessible range input drives the split) */
export function Compare({ before, after, label }: { before: string; after: string; label: string }) {
  const [v, setV] = useState(50);
  return (
    <div className="demo demo-compare">
      <Sim>Authentic before/after material is awaited. These two published images only demonstrate the interaction.</Sim>
      <div className="demo-compare-frame" style={{ "--split": `${v}%` } as React.CSSProperties}>
        <Image src={before} alt={`${label}: first image`} fill sizes="(max-width: 900px) 100vw, 900px" />
        <div className="demo-compare-after"><Image src={after} alt={`${label}: second image`} fill sizes="(max-width: 900px) 100vw, 900px" /></div>
        <span className="demo-compare-line" aria-hidden="true" />
      </div>
      <label className="ui-label" htmlFor="cmp">Comparison position</label>
      <input id="cmp" type="range" min={0} max={100} value={v} onChange={(e) => setV(+e.target.value)} className="demo-range" />
    </div>
  );
}

/* ---------- Responsive showcase */
export function Responsive({ items }: { items: { title: string; image: string }[] }) {
  const [size, setSize] = useState<"phone" | "tablet" | "desktop">("phone");
  const [i, setI] = useState(0);
  return (
    <div className="demo demo-resp">
      <Sim>Shows published campaign imagery inside device frames.</Sim>
      <div className="demo-row" role="group" aria-label="Device">
        {(["phone", "tablet", "desktop"] as const).map((d) => <button key={d} type="button" className="ui-chip-btn" aria-pressed={size === d} onClick={() => setSize(d)}>{d}</button>)}
        <label className="ui-label demo-inline">Project <select className="ui-input" value={i} onChange={(e) => setI(+e.target.value)}>{items.map((x, k) => <option key={x.title} value={k}>{x.title}</option>)}</select></label>
      </div>
      <div key={size} className="demo-device" data-size={size}><Image src={items[i].image} alt={items[i].title} fill sizes="(max-width: 900px) 100vw, 800px" /></div>
    </div>
  );
}
