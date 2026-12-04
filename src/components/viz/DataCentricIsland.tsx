import { motion } from 'motion/react';
import { useState } from 'react';

// SI centré applications ou centré data : combien de flux et de rapprochements quand on ajoute des usages ?
// (FDDM session 9, « Qu'est-ce qu'un SI centré sur ses data ? ») Chiffres illustratifs : 3 applications sources.
const apps = ['CRM', 'ERP', 'Site web'];
const usageNames = ['Tableau de bord commercial', 'Modèle de churn', 'Portail client', 'Ciblage marketing', 'Reporting RSE', 'Application mobile'];

type Mode = 'app' | 'data';

export default function DataCentricIsland() {
  const [mode, setMode] = useState<Mode>('app');
  const [k, setK] = useState(3);
  const usages = usageNames.slice(0, k);
  const n = apps.length;
  const flows = mode === 'app' ? n * k : n + k;
  const reconciliations = mode === 'app' ? k : 1;
  const otherFlows = mode === 'app' ? n + k : n * k;

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex gap-2" role="tablist" aria-label="Organisation du SI">
          {([['app', 'Centré applications'], ['data', 'Centré data']] as const).map(([m, label]) => (
            <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)}
              className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${mode === m ? 'border-signal bg-signal-soft text-ink' : 'border-line text-ink-2 hover:border-line-strong'}`}>
              {label}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2 text-sm text-ink-2">
          <span>Usages :</span>
          <button type="button" aria-label="Retirer un usage" onClick={() => setK((x) => Math.max(1, x - 1))} disabled={k <= 1}
            className="h-8 w-8 rounded-lg border border-line text-ink disabled:opacity-40">−</button>
          <span className="w-4 text-center font-mono text-ink">{k}</span>
          <button type="button" aria-label="Ajouter un usage" onClick={() => setK((x) => Math.min(usageNames.length, x + 1))} disabled={k >= usageNames.length}
            className="h-8 w-8 rounded-lg border border-line text-ink disabled:opacity-40">+</button>
        </div>
      </div>

      <div className="grid gap-3 rounded-xl border border-line bg-bg p-3">
        <div className="flex flex-wrap gap-2">
          {apps.map((a) => (
            <span key={a} className="rounded-md border border-line bg-surface-2 px-2 py-1 text-xs text-ink">{a} · données client</span>
          ))}
        </div>

        {mode === 'data' ? (
          <motion.div key="hub" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
            className="rounded-lg border border-signal bg-signal-soft px-3 py-2 text-sm text-ink">
            ↓ {n} flux d’alimentation · <strong>Plateforme de données</strong> · produit data « Client » rapproché une fois, décrit, de qualité ↓
          </motion.div>
        ) : (
          <motion.p key="mesh" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-ink-3">
            Chaque usage va chercher la donnée dans chaque application, puis la rapproche lui-même.
          </motion.p>
        )}

        <ul className="grid gap-1.5">
          {usages.map((u) => (
            <motion.li key={u} layout initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}
              className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-surface-2 px-2 py-1.5 text-xs text-ink">
              <span>{u}</span>
              <span className="font-mono text-ink-2">
                {mode === 'app' ? `${n} interfaces (${apps.join(', ')}) + son propre rapprochement` : '1 interface vers le produit data'}
              </span>
            </motion.li>
          ))}
        </ul>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-line p-3">
          <p className="font-mono text-[0.65rem] tracking-wider text-ink-3 uppercase">Flux à construire et maintenir</p>
          <motion.p key={`${mode}-${k}`} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-2xl font-semibold text-ink">
            {flows}
          </motion.p>
          <p className="text-xs text-ink-2">{mode === 'app' ? `${n} applications × ${k} usages` : `${n} alimentations + ${k} usages`} · l’autre modèle : {otherFlows}</p>
        </div>
        <div className="rounded-xl border border-line p-3">
          <p className="font-mono text-[0.65rem] tracking-wider text-ink-3 uppercase">Rapprochements de la donnée client</p>
          <p className={`text-2xl font-semibold ${reconciliations > 1 ? 'text-amber' : 'text-synapse'}`}>{reconciliations}</p>
          <p className="text-xs text-ink-2">{reconciliations > 1 ? '! Autant de versions possibles du « vrai » client' : '✓ Une seule version, partagée par tous les usages'}</p>
        </div>
      </div>
      <p className="text-xs text-ink-3">Chiffres illustratifs : trois applications sources, un usage = un consommateur de la donnée client.</p>
    </div>
  );
}
