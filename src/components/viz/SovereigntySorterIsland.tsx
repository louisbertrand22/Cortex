import { motion } from 'motion/react';
import { useState } from 'react';

// Segmenter plutôt que purifier (PIT POV 22, « La souveraineté pour les nuls », cadre 5 / 15 / 80 des exposants)
type Tier = 'souv' | 'priv' | 'pub';
const tiers: { id: Tier; label: string; share: string; rule: string }[] = [
  { id: 'souv', label: 'Cloud souverain', share: '≈ 5 %', rule: 'Ce qui doit résister à un juge étranger' },
  { id: 'priv', label: 'Cloud privé ou sur site', share: '≈ 15 %', rule: 'Ce qui ne doit jamais s’arrêter' },
  { id: 'pub', label: 'Cloud public', share: '≈ 80 %', rule: 'Le coût et la vitesse l’emportent' },
];
// Exemples illustratifs (non tirés de l'exposé) pour une entreprise industrielle fictive
const items: { id: string; label: string; answer: Tier; why: string }[] = [
  { id: 'brevets', label: 'Plans et brevets d’un produit stratégique', answer: 'souv', why: 'Une injonction étrangère (CLOUD Act) ne doit pas pouvoir y donner accès.' },
  { id: 'sante', label: 'Dossiers médicaux de la médecine du travail', answer: 'souv', why: 'Données sensibles dont l’accès par un tiers étranger serait inacceptable.' },
  { id: 'mes', label: 'Pilotage des lignes de production (MES)', answer: 'priv', why: 'Un arrêt, ou un kill switch décidé ailleurs, stopperait l’usine : il faut maîtriser l’interrupteur.' },
  { id: 'cles', label: 'Clés de chiffrement et sauvegardes immuables', answer: 'priv', why: '« Immuniser » : posséder ses clés et des sauvegardes isolées, hors du fournisseur principal.' },
  { id: 'site', label: 'Site vitrine et blog', answer: 'pub', why: 'Données publiques, aucun enjeu de juridiction : le coût et la vitesse priment.' },
  { id: 'test', label: 'Environnements de développement et de test', answer: 'pub', why: 'Élasticité et services managés valent plus que le contrôle, tant qu’ils restent portables.' },
  { id: 'marketing', label: 'Campagnes marketing et analytics', answer: 'pub', why: 'Faible criticité : on accepte la dépendance, en connaissant son coût de sortie.' },
];

export default function SovereigntySorterIsland() {
  const [pick, setPick] = useState<Record<string, Tier>>({});
  const done = items.filter((i) => pick[i.id]).length;
  const right = items.filter((i) => pick[i.id] === i.answer).length;

  return (
    <div className="grid gap-4">
      <div className="grid gap-2 sm:grid-cols-3">
        {tiers.map((t, k) => (
          <div key={t.id} className="rounded-xl border border-line bg-bg p-3">
            <p className="font-mono text-[0.65rem] tracking-wider text-ink-3 uppercase">{t.share}</p>
            <p className={`font-medium ${k === 0 ? 'text-signal' : 'text-ink'}`}>{t.label}</p>
            <p className="text-sm text-ink-2">{t.rule}</p>
          </div>
        ))}
      </div>

      <ul className="grid gap-2">
        {items.map((it) => {
          const p = pick[it.id];
          const ok = p === it.answer;
          return (
            <li key={it.id} className="grid gap-2 rounded-xl border border-line p-3">
              <p className="font-medium text-ink">{it.label}</p>
              <div className="flex flex-wrap gap-1.5">
                {tiers.map((t) => (
                  <button key={t.id} type="button" aria-pressed={p === t.id} onClick={() => setPick((o) => ({ ...o, [it.id]: t.id }))}
                    className={`rounded-lg border px-2.5 py-1 text-sm ${p === t.id ? (ok ? 'border-synapse bg-synapse-soft text-ink' : 'border-amber text-ink') : 'border-line text-ink-2 hover:text-ink'}`}>
                    {t.label}
                  </button>
                ))}
              </div>
              {p ? (
                <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className={`text-sm ${ok ? 'text-synapse' : 'text-amber'}`}>
                  {ok ? '✓ ' : `✗ Plutôt : ${tiers.find((t) => t.id === it.answer)!.label.toLowerCase()}. `}{it.why}
                </motion.p>
              ) : null}
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-base font-semibold text-ink">{done === 0 ? 'Range chaque élément dans une zone.' : `${right} / ${items.length} rangés comme l’exposé le suggère`}</p>
        <button type="button" onClick={() => setPick({})} className="rounded-lg border border-line px-3 py-1.5 text-sm text-ink-2 hover:text-ink">Recommencer</button>
      </div>
      <p className="-mt-2 text-sm text-ink-2">Exemples illustratifs. Les pourcentages sont un ordre de grandeur proposé par les exposants, pas une mesure : tout ne mérite pas un bunker.</p>
    </div>
  );
}
