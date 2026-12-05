import { BACK_PATHS, FRONT_PATHS } from '../anatomyPaths';
import { activationFor, anatomicalNames, type Activation, type MuscleRegion } from '../muscleMap';
import type { ExerciseGuide } from '../exerciseGuide';
import { worseTrend, type Trend } from '../muscleTrend';

/*
 * Front and back anatomical figures (artwork from react-native-body-highlighter, MIT; see
 * src/anatomyPaths.ts). Each drawing group in anatomyPaths lights up when one of the regions
 * listed for it here is worked.
 */

/** For each drawing group, the regions that light it, per view. */
const FRONT_GROUPS: Record<string, MuscleRegion[]> = {
  chest: ['chest'],
  frontDelts: ['frontDelts', 'sideDelts'],
  traps: ['traps'],
  biceps: ['biceps'],
  triceps: ['triceps'],
  forearms: ['forearms'],
  abs: ['abs'],
  obliques: ['obliques'],
  quads: ['quads'],
  adductors: ['adductors'],
  calves: ['calves'],
  tibialis: ['tibialis'],
  neck: [],
};

const BACK_GROUPS: Record<string, MuscleRegion[]> = {
  traps: ['traps', 'upperBack'],
  rearDelts: ['rearDelts', 'sideDelts'],
  rotatorCuff: ['rotatorCuff'],
  teres: ['upperBack'],
  lats: ['lats'],
  lowerBack: ['lowerBack'],
  triceps: ['triceps'],
  forearms: ['forearms'],
  glutes: ['glutes'],
  hamstrings: ['hamstrings'],
  adductors: ['adductors'],
  calves: ['calves'],
  neck: [],
};

function groupActivation(regions: MuscleRegion[], active: Map<MuscleRegion, Activation>): Activation | undefined {
  const states = regions.map((r) => active.get(r));
  return states.includes('primary') ? 'primary' : states.includes('secondary') ? 'secondary' : undefined;
}

/** The least positive trend among a drawing group's regions that were trained. */
function groupTrend(regions: MuscleRegion[], trends: Map<MuscleRegion, Trend>): Trend | undefined {
  let out: Trend | undefined;
  for (const r of regions) {
    const t = trends.get(r);
    if (t) out = worseTrend(out, t);
  }
  return out;
}

/** One view; `stateOf` gives the class suffix (md-<state>) for a drawing group's regions, if lit. */
function Figure({ paths, groups, viewBox, label, stateOf }: {
  paths: Record<string, string[]>;
  groups: Record<string, MuscleRegion[]>;
  viewBox: string;
  label: string;
  stateOf: (regions: MuscleRegion[]) => string | undefined;
}) {
  return (
    <figure className="md-figure">
      <svg viewBox={viewBox} aria-hidden="true">
        {Object.entries(paths).map(([group, ds]) => {
          const state = group === 'body' ? undefined : stateOf(groups[group] ?? []);
          const cls = group === 'body' ? 'md-body' : state ? `md-muscle md-${state}` : 'md-muscle';
          return ds.map((d, i) => <path key={group + i} d={d} className={cls} data-group={group} />);
        })}
      </svg>
      <figcaption className="md-label">{label}</figcaption>
    </figure>
  );
}

const FRONT_VIEW = '43 86 642 1266';
const BACK_VIEW = '763 86 642 1266';

/** Anterior and posterior views with the exercise's primary muscles in red and secondary ones lighter. */
export function MuscleDiagram({ guide }: { guide: Pick<ExerciseGuide, 'primary' | 'secondary'> }) {
  const active = activationFor(guide);
  const names = anatomicalNames(guide);
  const stateOf = (regions: MuscleRegion[]) => groupActivation(regions, active);
  return (
    <div className="muscle-diagram">
      <div className="md-figures" role="img" aria-label={`Muscle diagram. Primary: ${names.primary.join(', ')}.${names.secondary.length ? ` Secondary: ${names.secondary.join(', ')}.` : ''}`}>
        <Figure paths={FRONT_PATHS} groups={FRONT_GROUPS} viewBox={FRONT_VIEW} label="Anterior" stateOf={stateOf} />
        <Figure paths={BACK_PATHS} groups={BACK_GROUPS} viewBox={BACK_VIEW} label="Posterior" stateOf={stateOf} />
      </div>
      <dl className="md-key small">
        <div>
          <dt><i className="md-swatch md-primary" /> Primary</dt>
          <dd>{names.primary.join(' · ')}</dd>
        </div>
        {names.secondary.length > 0 && (
          <div>
            <dt><i className="md-swatch md-secondary" /> Secondary</dt>
            <dd>{names.secondary.join(' · ')}</dd>
          </div>
        )}
      </dl>
      <p className="md-credit muted">
        Figures: react-native-body-highlighter (<a href="licenses/react-native-body-highlighter.txt">MIT licence</a>).
      </p>
    </div>
  );
}

const TREND_KEY: { trend: Trend | 'none'; label: string }[] = [
  { trend: 'up', label: 'Weight up' },
  { trend: 'same', label: 'Same' },
  { trend: 'down', label: 'Weight down' },
  { trend: 'none', label: 'Not trained' },
];

/**
 * The Home tab's muscle progress map: the same figures, each muscle coloured by the least positive
 * trend of the exercises that work it as a primary muscle (src/muscleTrend.ts); untrained ones grey.
 */
export function MuscleTrendMap({ trends }: { trends: Map<MuscleRegion, Trend> }) {
  const stateOf = (regions: MuscleRegion[]) => groupTrend(regions, trends);
  const summary = (t: Trend) => [...trends].filter(([, v]) => v === t).length;
  return (
    <div className="muscle-diagram trend-map">
      <div
        className="md-figures"
        role="img"
        aria-label={`Muscle progress map: ${summary('up')} muscle areas up, ${summary('same')} the same, ${summary('down')} down.`}
      >
        <Figure paths={FRONT_PATHS} groups={FRONT_GROUPS} viewBox={FRONT_VIEW} label="Anterior" stateOf={stateOf} />
        <Figure paths={BACK_PATHS} groups={BACK_GROUPS} viewBox={BACK_VIEW} label="Posterior" stateOf={stateOf} />
      </div>
      <ul className="trend-key small">
        {TREND_KEY.map((k) => (
          <li key={k.trend}><i className={`md-swatch md-${k.trend}`} /> {k.label}</li>
        ))}
      </ul>
      <p className="md-credit muted">
        Figures: react-native-body-highlighter (<a href="licenses/react-native-body-highlighter.txt">MIT licence</a>).
      </p>
    </div>
  );
}
