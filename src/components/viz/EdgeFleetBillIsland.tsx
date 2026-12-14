import { motion } from 'motion/react';
import { useState } from 'react';

// Facture réelle d'une flotte edge (PIT POV 05, slide 13 « The real bill »).
// Valeurs par défaut = scénario illustratif de l'exposé : 300 sites, 3 serveurs, 5 ans, 2 ETP → ≈ 755 k€/an.
const DEFAULT = { sites: 300, servers: 3, life: 5, fte: 2 };

const SERVER_PRICE = 1000; // € par serveur, amorti sur la durée de vie
const LICENCE = 300; // € par serveur et par an
const FTE_COST = 90_000; // € par ETP et par an
const DEPLOY = 200; // € par site et par an
const SECURITY = 50_000 / 300; // ≈ 167 € par site et par an
const VISITS = 50; // € par site et par an

const eur = (n: number) =>
  n >= 1_000_000
    ? `${(n / 1_000_000).toFixed(2).replace('.', ',')} M€`
    : `${Math.round(n / 1000).toLocaleString('fr-FR')} k€`;

export default function EdgeFleetBillIsland() {
  const [s, setS] = useState(DEFAULT);
  const set = (k: keyof typeof DEFAULT, v: number) => setS((x) => ({ ...x, [k]: v }));

  const lines = [
    { id: 'hw', label: 'Matériel (amorti)', value: (s.sites * s.servers * SERVER_PRICE) / s.life, visible: true },
    { id: 'lic', label: 'Licences logicielles', value: s.sites * s.servers * LICENCE, visible: false },
    { id: 'ops', label: 'Équipe d’exploitation', value: s.fte * FTE_COST, visible: false },
    { id: 'dep', label: 'Déploiement', value: s.sites * DEPLOY, visible: false },
    { id: 'sec', label: 'Sécurité', value: s.sites * SECURITY, visible: false },
    { id: 'int', label: 'Interventions sur site', value: s.sites * VISITS, visible: false },
  ];
  const total = lines.reduce((p, l) => p + l.value, 0);
  const visible = lines[0].value;
  const hiddenShare = Math.round(((total - visible) / total) * 100);
  const perSite = total / s.sites;

  const sliders: { k: keyof typeof DEFAULT; label: string; min: number; max: number; step: number; fmt: (v: number) => string }[] = [
    { k: 'sites', label: 'Nombre de sites', min: 10, max: 1000, step: 10, fmt: (v) => v.toLocaleString('fr-FR') },
    { k: 'servers', label: 'Serveurs par site', min: 1, max: 6, step: 1, fmt: (v) => String(v) },
    { k: 'life', label: 'Durée de vie du matériel', min: 3, max: 8, step: 1, fmt: (v) => `${v} ans` },
    { k: 'fte', label: 'Équipe d’exploitation (ETP)', min: 0.5, max: 8, step: 0.5, fmt: (v) => v.toString().replace('.', ',') },
  ];

  return (
    <div className="grid gap-5">
      <div className="grid gap-3 sm:grid-cols-2">
        {sliders.map((sl) => (
          <label key={sl.k} className="grid gap-1.5 text-sm">
            <span className="flex justify-between text-ink-2">
              <span>{sl.label}</span>
              <span className="font-mono text-ink">{sl.fmt(s[sl.k])}</span>
            </span>
            <input type="range" min={sl.min} max={sl.max} step={sl.step} value={s[sl.k]}
              onChange={(e) => set(sl.k, Number(e.target.value))} className="accent-[var(--signal)]" />
          </label>
        ))}
      </div>

      <div className="grid gap-2">
        <div className="flex justify-between text-xs text-ink-3">
          <span>Visible : le matériel</span>
          <span>Caché : tout le reste ({hiddenShare} %)</span>
        </div>
        <div className="flex h-5 overflow-hidden rounded-full border border-line bg-surface-2" role="img"
          aria-label={`Matériel ${100 - hiddenShare} %, coûts cachés ${hiddenShare} %`}>
          <motion.div className="h-full bg-signal" animate={{ width: `${100 - hiddenShare}%` }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} />
          <motion.div className="h-full bg-line-strong" animate={{ width: `${hiddenShare}%` }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-line">
        <table className="w-full text-sm">
          <tbody>
            {lines.map((l) => (
              <tr key={l.id} className="border-b border-line last:border-0">
                <td className="px-3 py-1.5 text-ink-2">
                  {l.label}
                  <span className={`ml-2 font-mono text-[0.65rem] ${l.visible ? 'text-signal' : 'text-ink-3'}`}>{l.visible ? 'visible' : 'caché'}</span>
                </td>
                <td className="whitespace-nowrap px-3 py-1.5 text-right font-mono text-ink">{eur(l.value)}</td>
                <td className="w-14 whitespace-nowrap px-3 py-1.5 text-right font-mono text-xs text-ink-3">{Math.round((l.value / total) * 100)} %</td>
              </tr>
            ))}
            <tr className="bg-surface-2">
              <td className="px-3 py-2 font-medium text-ink">Total par an</td>
              <td className="whitespace-nowrap px-3 py-2 text-right font-mono font-semibold text-ink">{eur(total)}</td>
              <td />
            </tr>
          </tbody>
        </table>
      </div>

      <motion.div key={Math.round(perSite / 100)} initial={{ opacity: 0.6, y: 4 }} animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border-2 border-signal bg-signal-soft p-4">
        <p className="text-base font-semibold text-ink">
          ≈ <span className="font-mono">{Math.round(perSite).toLocaleString('fr-FR')} €</span> par site et par an
        </p>
        <p className="mt-1 text-sm text-ink-2">
          La question du directeur financier : chaque site gagne-t-il plus que ≈ {Math.round(perSite).toLocaleString('fr-FR')} € par an
          (une heure d’arrêt évitée, de la bande passante économisée, une décision plus rapide) ? Sinon, le terrain coûte plus qu’il ne rapporte.
        </p>
      </motion.div>

      <div>
        <button type="button" onClick={() => setS(DEFAULT)} className="rounded-xl bg-ink px-3 py-1.5 text-sm font-medium text-bg">Recommencer</button>
      </div>
    </div>
  );
}
