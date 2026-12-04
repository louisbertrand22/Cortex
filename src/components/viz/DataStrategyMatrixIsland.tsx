import { motion } from 'motion/react';
import { useState } from 'react';

/**
 * Attitudes stratégiques vis-à-vis de la data (support FDDM, p159) :
 * intensité du recours aux data dans les processus internes (axe vertical)
 * et dans le modèle d'affaire / de service (axe horizontal).
 */
type Profile = { name: string; text: string };

const PROFILES: Record<string, Profile> = {
  'low-low': {
    name: 'Dépassés',
    text: 'La donnée ne pèse ni dans le fonctionnement interne ni dans l’offre. L’entreprise subit les concurrents qui, eux, s’en servent.',
  },
  'high-low': {
    name: 'Performeurs',
    text: 'La donnée sert d’abord à mieux piloter et à optimiser les processus internes (commerce, industrie, administration), sans changer ce qui est vendu.',
  },
  'low-high': {
    name: 'Faiseurs de marchés',
    text: 'La donnée est au cœur de l’offre et du modèle d’affaire (vendre, partager, monétiser), même si l’interne reste peu outillé.',
  },
  'high-high': {
    name: 'Champions',
    text: 'La donnée irrigue à la fois les processus internes et la proposition de valeur : elle est traitée comme un capital de l’entreprise.',
  },
};

const EXAMPLES = [
  { label: 'PME artisanale, pilotage au tableur', internal: 20, business: 15 },
  { label: 'Industriel qui optimise ses usines par capteurs', internal: 80, business: 25 },
  { label: 'Courtier qui revend des données qu’il agrège', internal: 30, business: 85 },
  { label: 'Plateforme qui vit de ses données et pilote tout par elles', internal: 85, business: 90 },
];

export default function DataStrategyMatrixIsland() {
  const [internal, setInternal] = useState(70);
  const [business, setBusiness] = useState(30);
  const key = `${internal >= 50 ? 'high' : 'low'}-${business >= 50 ? 'high' : 'low'}`;
  const p = PROFILES[key];

  // Coordonnées dans le carré 10..90
  const cx = 10 + (business / 100) * 80;
  const cy = 90 - (internal / 100) * 80;

  const quad = (name: string, x: number, y: number, k: string) => (
    <g key={k}>
      <rect x={x} y={y} width={40} height={40} fill={k === key ? 'var(--signal-soft)' : 'var(--surface)'} stroke="var(--line)" strokeWidth={0.4} />
      <text x={x + 20} y={y + 21.5} textAnchor="middle" fontSize={4.2} fill={k === key ? 'var(--ink)' : 'var(--ink-3)'} fontWeight={k === key ? 600 : 400}>
        {name}
      </text>
    </g>
  );

  return (
    <div className="grid gap-5 md:grid-cols-[1fr_1.2fr]">
      <svg viewBox="0 0 100 100" className="w-full max-w-md" role="img" aria-label={`Profil : ${p.name}`}>
        {quad('Performeurs', 10, 10, 'high-low')}
        {quad('Champions', 50, 10, 'high-high')}
        {quad('Dépassés', 10, 50, 'low-low')}
        {quad('Faiseurs de marchés', 50, 50, 'low-high')}
        <text x={50} y={97} textAnchor="middle" fontSize={3.6} fill="var(--ink-3)">Data dans le modèle d’affaire →</text>
        <text x={4} y={50} textAnchor="middle" fontSize={3.6} fill="var(--ink-3)" transform="rotate(-90 4 50)">Data dans les processus internes →</text>
        <motion.circle r={3} fill="var(--signal)" stroke="var(--surface)" strokeWidth={0.8} animate={{ cx, cy }} transition={{ type: 'spring', stiffness: 200, damping: 22 }} />
      </svg>

      <div className="grid content-start gap-4">
        <label className="grid gap-1 text-sm text-ink">
          <span>Intensité du recours aux data dans les <strong>processus internes</strong> : {internal} %</span>
          <input type="range" min={0} max={100} value={internal} onChange={(e) => setInternal(Number(e.target.value))} className="accent-[var(--signal)]" />
        </label>
        <label className="grid gap-1 text-sm text-ink">
          <span>Intensité du recours aux data dans le <strong>modèle d’affaire / de service</strong> : {business} %</span>
          <input type="range" min={0} max={100} value={business} onChange={(e) => setBusiness(Number(e.target.value))} className="accent-[var(--signal)]" />
        </label>

        <motion.div key={key} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="grid gap-1 rounded-xl border border-line bg-surface p-4">
          <p className="text-xs text-ink-3">Profil</p>
          <p className="font-display text-3xl text-ink">{p.name}</p>
          <p className="text-sm text-ink-2">{p.text}</p>
        </motion.div>

        <div className="grid gap-1.5">
          <p className="text-xs text-ink-3">Exemples fictifs, pour s’exercer :</p>
          <div className="flex flex-wrap gap-1.5">
            {EXAMPLES.map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => {
                  setInternal(ex.internal);
                  setBusiness(ex.business);
                }}
                className="rounded-full border border-line bg-surface px-3 py-1 text-xs text-ink-2 hover:text-ink"
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
