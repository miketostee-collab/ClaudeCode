import { BAR_KG, PLATES, platesPerSide, referenceTotals, type Plate } from '../plates';
import { fmtNum } from '../prefs';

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

/** Reference page: which plates to load for every total from 20 to 160 kg in 5 kg steps. */
export default function PlateCalculator({ onBack }: { onBack: () => void }) {
  return (
    <div className="stack">
      <button className="link back-link" onClick={onBack}>
        ‹ Settings
      </button>
      <h2 className="ex-title">Weight calculator</h2>

      <section className="card stack">
        <p className="small" style={{ margin: 0 }}>
          Plates to put on <strong>each side</strong> of a {BAR_KG} kg bar, using the fewest plates. Load the heaviest
          plates first, nearest the middle.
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

      <ol className="plate-list card">
        {referenceTotals().map((total) => {
          const plates = platesPerSide(total) ?? [];
          return (
            <li key={total} className="plate-row">
              <div className="plate-head">
                <strong className="plate-total">{total} kg</strong>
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
            </li>
          );
        })}
      </ol>
    </div>
  );
}
