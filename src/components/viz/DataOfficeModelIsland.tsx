import { motion } from 'motion/react';
import { useState } from 'react';

/**
 * Data office : trois options d'organisation (support FDDM, p126).
 * Le schéma montre qui porte le data management : les entités métiers, le data office, ou les deux.
 */
type Mode = 'decentralise' | 'federe' | 'centralise';

const MODES: Record<Mode, { name: string; cdo: string; cdoRole: string; strategy: string; coordination: string; fit: string }> = {
  decentralise: {
    name: 'Décentralisée',
    cdo: 'Facilitateur',
    cdoRole: 'Quand il existe. Fonction souvent cumulée avec un autre poste (BI, digital…).',
    strategy: 'Pas de stratégie data ni d’alignement entre métiers. Pas de méthode ni de cadre général de data management.',
    coordination: 'Chaque métier traite son data management seul, orienté par ses propres usages.',
    fit: 'Le point de départ de beaucoup d’organisations : rapide localement, mais les définitions, la qualité et les outils divergent d’un métier à l’autre.',
  },
  federe: {
    name: 'Fédérée',
    cdo: 'Pilote',
    cdoRole: 'Coordonne, facilite les usages de la data, est responsable du cadre général.',
    strategy: 'Une vision et une approche commune du data management, formalisée et partagée avec les entités.',
    coordination: 'Les métiers gèrent leurs usages et leurs initiatives, mais suivent des lignes directrices partagées.',
    fit: 'L’équilibre recherché par la plupart des grands groupes : le cadre est commun, l’exécution reste au plus près du métier.',
  },
  centralise: {
    name: 'Centralisée',
    cdo: 'Dirige',
    cdoRole: 'Tous les domaines de données sont gérés par le data office (CDO + équipe data).',
    strategy: 'Un cadre et une stratégie uniques, intégralement applicables, définis par l’équipe data centrale.',
    coordination: 'L’équipe centrale concentre les initiatives et opère tout ou partie du data management et de la data science.',
    fit: 'Cohérent et rapide à cadrer, mais l’équipe centrale peut devenir un goulot d’étranglement, loin du terrain.',
  },
};

const ENTITIES = [14, 38, 62, 86];

export default function DataOfficeModelIsland() {
  const [mode, setMode] = useState<Mode>('federe');
  const m = MODES[mode];
  const officeStrong = mode === 'centralise';
  const officeWeak = mode === 'decentralise';

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Option d’organisation du data office">
        {(Object.keys(MODES) as Mode[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setMode(k)}
            aria-pressed={mode === k}
            className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${mode === k ? 'border-signal bg-signal-soft text-ink' : 'border-line bg-surface text-ink-2 hover:text-ink'}`}
          >
            {MODES[k].name}
          </button>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-[1fr_1.3fr]">
        <svg viewBox="0 0 100 62" className="w-full" role="img" aria-label={`Schéma de l’organisation ${m.name.toLowerCase()}`}>
          {ENTITIES.map((x) => (
            <motion.line
              key={`l${x}`}
              x1={50}
              y1={18}
              x2={x}
              y2={40}
              stroke="var(--line)"
              strokeWidth={0.6}
              strokeDasharray={officeWeak ? '1.5 1.5' : undefined}
              animate={{ opacity: officeWeak ? 0.35 : 1 }}
            />
          ))}
          <motion.circle
            cx={50}
            cy={12}
            animate={{ r: officeStrong ? 9 : officeWeak ? 5 : 7, opacity: officeWeak ? 0.5 : 1 }}
            fill={officeStrong || mode === 'federe' ? 'var(--signal)' : 'var(--surface)'}
            stroke="var(--signal)"
            strokeWidth={0.8}
            strokeDasharray={officeWeak ? '1.5 1' : undefined}
          />
          <text x={50} y={27.5} textAnchor="middle" fontSize={3.8} fill="var(--ink-2)">
            Data office · CDO {m.cdo.toLowerCase()}
          </text>
          {ENTITIES.map((x, i) => (
            <g key={x}>
              <motion.rect
                x={x - 9}
                y={40}
                width={18}
                height={11}
                rx={1.5}
                animate={{ opacity: 1 }}
                fill={officeStrong ? 'var(--surface)' : 'var(--surface-2)'}
                stroke={officeStrong ? 'var(--line)' : 'var(--ink-3)'}
                strokeWidth={0.6}
              />
              {!officeStrong && (
                <motion.circle
                  cx={x}
                  cy={45.5}
                  r={2.6}
                  initial={false}
                  animate={{ opacity: 1 }}
                  fill={mode === 'federe' ? 'var(--signal)' : 'var(--amber)'}
                />
              )}
              <text x={x} y={57} textAnchor="middle" fontSize={3.6} fill="var(--ink-3)">
                Métier {i + 1}
              </text>
            </g>
          ))}
        </svg>

        <motion.div key={mode} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="grid content-start gap-3 rounded-xl border border-line bg-surface p-4">
          <p className="font-display text-3xl text-ink">{m.name}</p>
          <dl className="grid gap-2 text-sm">
            <div>
              <dt className="text-xs text-ink-3">Chief Data Officer</dt>
              <dd className="text-ink-2"><strong className="text-ink">{m.cdo}.</strong> {m.cdoRole}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-3">Stratégie et cadre de gouvernance</dt>
              <dd className="text-ink-2">{m.strategy}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-3">Type de coordination</dt>
              <dd className="text-ink-2">{m.coordination}</dd>
            </div>
          </dl>
          <p className="border-l-2 border-amber pl-3 text-sm text-ink-2">{m.fit}</p>
        </motion.div>
      </div>
      <p className="text-xs text-ink-3">
        Pastille dans un métier : il porte lui-même du data management ({mode === 'federe' ? 'selon le cadre commun' : mode === 'decentralise' ? 'chacun à sa façon' : 'ici, plus aucun : tout est au centre'}).
      </p>
    </div>
  );
}
