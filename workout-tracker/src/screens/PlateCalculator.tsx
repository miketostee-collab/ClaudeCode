import type { ReactNode } from 'react';
import { BAR_KG, MAX_TOTAL_KG, PLATES, STEP_KG, parseKg, plateLoad, type Plate } from '../plates';
import { fmtNum, usePref } from '../prefs';

/** Drawing size per plate (viewBox units): bigger plates are taller and thicker. */
const SIZE: Record<number, { h: number; w: number }> = {
  20: { h: 76, w: 15 },
  15: { h: 70, w: 13 },
  10: { h: 62, w: 11 },
  5: { h: 44, w: 9 },
  2.5: { h: 34, w: 8 },
};

const VIEW_W = 300;
const VIEW_H = 84;
const MID = VIEW_H / 2;
const SLEEVE = 96; // length of each loading sleeve
const COLLAR = 6; // collar between sleeve and the grip

/** A whole bar seen from the front, with the same plates on both sleeves (innermost = heaviest). */
function BarDiagram({ plates }: { plates: Plate[] }) {
  const leftCollar = SLEEVE;
  const rightCollar = VIEW_W - SLEEVE - COLLAR;
  const gap = 1.5;
  const rects: { x: number; p: Plate }[] = [];
  let l = leftCollar;
  let r = rightCollar + COLLAR;
  for (const p of plates) {
    const { w } = SIZE[p.kg];
    rects.push({ x: l - w, p });
    rects.push({ x: r, p });
    l -= w + gap;
    r += w + gap;
  }
  return (
    <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="plate-svg" aria-hidden="true">
      {/* sleeves and grip */}
      <rect x={4} y={MID - 4} width={SLEEVE - 4} height={8} rx={2} className="bar-steel" />
      <rect x={VIEW_W - SLEEVE} y={MID - 4} width={SLEEVE - 4} height={8} rx={2} className="bar-steel" />
      <rect x={SLEEVE + COLLAR} y={MID - 2.5} width={VIEW_W - 2 * (SLEEVE + COLLAR)} height={5} className="bar-steel" />
      <rect x={leftCollar} y={MID - 9} width={COLLAR} height={18} rx={1.5} className="bar-collar" />
      <rect x={rightCollar} y={MID - 9} width={COLLAR} height={18} rx={1.5} className="bar-collar" />
      {rects.map(({ x, p }, i) => {
        const { h, w } = SIZE[p.kg];
        return (
          <rect key={i} x={x} y={MID - h / 2} width={w} height={h} rx={2.5} fill={p.color} stroke="rgba(0,0,0,0.25)" strokeWidth={0.75} />
        );
      })}
    </svg>
  );
}

function sideText(plates: Plate[]) {
  return plates.map((p) => `${fmtNum(p.kg)} ${p.name.toLowerCase()}`).join(', ');
}

/** The next loadable total above (+1) or below (−1) what was typed, kept between the bar and the maximum. */
function stepFrom(text: string, dir: 1 | -1): number {
  const n = parseKg(text);
  if (n === null || Number.isNaN(n)) return BAR_KG;
  const k = (n - BAR_KG) / STEP_KG;
  const next = BAR_KG + (dir > 0 ? Math.floor(k + 1e-9) + 1 : Math.ceil(k - 1e-9) - 1) * STEP_KG;
  return Math.min(MAX_TOTAL_KG, Math.max(BAR_KG, next));
}

/**
 * Type a total weight and see the bar loaded with the plates for each side. Opened from Settings,
 * and from an exercise being logged in a workout (`initialWeight` is the weight typed there).
 */
export default function PlateCalculator({
  onBack,
  backLabel = '‹ Settings',
  initialWeight,
}: {
  onBack: () => void;
  backLabel?: string;
  initialWeight?: string;
}) {
  const [text, setText] = usePref<string>('plateWeight', '60', initialWeight);
  const load = plateLoad(text);
  const plates = load.kind === 'ok' ? load.plates : [];

  let message: ReactNode = null;
  if (load.kind === 'empty') message = <p className="muted small plate-msg">Type a weight to see the plates.</p>;
  else if (load.kind === 'invalid') message = <p className="error plate-msg">Type a number, like 82.5.</p>;
  else if (load.kind === 'below')
    message = (
      <p className="error plate-msg">
        {fmtNum(load.total)} kg is lighter than the {BAR_KG} kg bar on its own.
      </p>
    );
  else if (load.kind === 'above')
    message = (
      <p className="error plate-msg">
        The calculator goes up to {MAX_TOTAL_KG} kg. {fmtNum(load.total)} kg is too heavy.
      </p>
    );
  else if (load.kind === 'inexact')
    message = (
      <div className="plate-inexact">
        <p className="error plate-msg">
          {fmtNum(load.total)} kg can't be made exactly with these plates. Totals go up in {STEP_KG} kg steps.
        </p>
        <div className="plate-nearest">
          {[load.lower, load.upper]
            .filter((t, i, a) => a.indexOf(t) === i)
            .map((t) => (
              <button key={t} className="secondary" onClick={() => setText(String(t))}>
                Use {fmtNum(t)} kg
              </button>
            ))}
        </div>
      </div>
    );

  return (
    <div className="stack">
      <button className="link back-link" onClick={onBack}>
        {backLabel}
      </button>
      <h2 className="ex-title">Weight calculator</h2>

      <section className="card stack">
        <label className="label" htmlFor="plate-weight">
          Total weight, including the {BAR_KG} kg bar
        </label>
        <div className="stepper">
          <button className="step-btn" aria-label={`${STEP_KG} kg less`} onClick={() => setText(String(stepFrom(text, -1)))}>
            −
          </button>
          <div className="step-input-wrap">
            <input
              id="plate-weight"
              className="step-input"
              inputMode="decimal"
              enterKeyHint="done"
              autoComplete="off"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onFocus={(e) => e.target.select()}
            />
            <span className="step-suffix">kg</span>
          </div>
          <button className="step-btn" aria-label={`${STEP_KG} kg more`} onClick={() => setText(String(stepFrom(text, 1)))}>
            +
          </button>
        </div>

        {message}

        {load.kind === 'ok' && (
          <div className="plate-result" aria-live="polite">
            <div className="plate-head">
              <strong className="plate-total">{fmtNum(load.total)} kg</strong>
              <span className="plate-chips" aria-label={plates.length ? `Each side: ${sideText(plates)}` : 'Just the bar'}>
                {plates.length === 0 ? (
                  <span className="muted small">Just the bar</span>
                ) : (
                  <>
                    <span className="muted small">each side</span>
                    {plates.map((p, i) => (
                      <span key={i} className="plate-chip" style={{ background: p.color, color: p.text }}>
                        {fmtNum(p.kg)}
                      </span>
                    ))}
                  </>
                )}
              </span>
            </div>
            <BarDiagram plates={plates} />
          </div>
        )}
      </section>

      <section className="card stack">
        <p className="small" style={{ margin: 0 }}>
          Plates go on <strong>each side</strong>, using the fewest plates. Load the heaviest plates first, nearest the
          middle.
        </p>
        <ul className="plate-legend" aria-label="Plate colours">
          {PLATES.map((p) => (
            <li key={p.kg}>
              <span className="plate-chip" style={{ background: p.color, color: p.text }}>
                {fmtNum(p.kg)}
              </span>
              {p.name}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
