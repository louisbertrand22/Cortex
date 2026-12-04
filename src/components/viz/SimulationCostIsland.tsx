import { motion } from 'motion/react';
import { useState } from 'react';

// Coût d'une simulation plus fine (PIT POV 03, « Why the race for supercomputers? », hypothèse 1 : ×16)
const factors = [1, 1.5, 2, 3, 4, 6, 8, 10];
const fmt = (x: number) =>
  x >= 1e6 ? `${(x / 1e6).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} million${x >= 2e6 ? 's' : ''}` : x.toLocaleString('fr-FR', { maximumFractionDigits: 1 });

export default function SimulationCostIsland() {
  const [dim, setDim] = useState<2 | 3>(3);
  const [i, setI] = useState(2);
  const [ens, setEns] = useState(false);
  const k = factors[i];
  const cells = k ** dim;
  const steps = k;
  const members = ens ? 51 : 1;
  const cost = cells * steps * members;
  // échelle log : 1 → 1e6 (deux sauts de ×1000, téra → péta → exa)
  const width = Math.min(100, (Math.log10(cost) / 6) * 100);
  const perExa = 1000 ** (1 / (dim + 1));

  const btn = (on: boolean) =>
    `rounded-lg border px-3 py-1.5 text-sm ${on ? 'border-signal bg-signal-soft text-ink font-medium' : 'border-line text-ink-2 hover:text-ink'}`;

  return (
    <div className="grid gap-5">
      <div className="grid gap-3 sm:grid-cols-[auto_1fr]">
        <div className="grid gap-1.5 text-sm">
          <span className="text-ink-2">Espace simulé</span>
          <div className="flex gap-2">
            <button type="button" className={btn(dim === 2)} aria-pressed={dim === 2} onClick={() => setDim(2)}>2D</button>
            <button type="button" className={btn(dim === 3)} aria-pressed={dim === 3} onClick={() => setDim(3)}>3D</button>
            <button type="button" className={btn(ens)} aria-pressed={ens} onClick={() => setEns(!ens)}>
              {ens ? '51 prévisions' : '1 prévision'}
            </button>
          </div>
        </div>
        <label className="grid gap-1.5 text-sm">
          <span className="flex justify-between text-ink-2">
            <span>Maillage plus fin de</span>
            <span className="font-mono text-ink">×{k.toLocaleString('fr-FR')}</span>
          </span>
          <input type="range" min={0} max={factors.length - 1} step={1} value={i} onChange={(e) => setI(Number(e.target.value))}
            className="accent-[var(--signal)]" aria-valuetext={`maillage ${k} fois plus fin`} />
        </label>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          { l: 'Cellules', v: `×${fmt(cells)}`, h: `${k.toLocaleString('fr-FR')}${dim === 3 ? '³' : '²'}` },
          { l: 'Pas de temps', v: `×${fmt(steps)}`, h: 'pas plus courts' },
          { l: 'Prévisions', v: `×${members}`, h: ens ? 'ensemble ECMWF' : 'une seule' },
        ].map((c) => (
          <div key={c.l} className="rounded-xl border border-line bg-bg p-3">
            <p className="font-mono text-[0.65rem] tracking-wider text-ink-3 uppercase">{c.l}</p>
            <p className="mt-1 font-mono text-lg text-ink">{c.v}</p>
            <p className="text-xs text-ink-3">{c.h}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-1.5">
        <div className="relative h-4 overflow-hidden rounded-full bg-surface-2" aria-hidden>
          <motion.div className="h-full rounded-full" animate={{ width: `${Math.max(width, 1.5)}%` }} style={{ background: cost >= 1000 ? 'var(--signal)' : 'var(--amber)' }} />
          <span className="absolute inset-y-0 left-1/2 w-px bg-ink-3" />
        </div>
        <div className="flex justify-between font-mono text-[0.65rem] text-ink-3" aria-hidden>
          <span>×1</span><span>×1 000 (péta → exa)</span><span>×1 million</span>
        </div>
      </div>

      <p className="text-base font-semibold text-ink">
        Coût du calcul : <span className="font-mono text-signal">×{fmt(cost)}</span>
        {cost >= 1000 ? <span className="font-normal text-ink-2"> · plus qu'un saut complet d'unité de FLOPS</span> : null}
      </p>
      <p className="-mt-3 text-sm text-ink-2">
        À l'inverse, une machine 1 000 fois plus puissante n'affine un maillage {dim}D que de{' '}
        <span className="font-mono text-ink">×{perExa.toLocaleString('fr-FR', { maximumFractionDigits: 1 })}</span> : la science consomme chaque génération de machines.
      </p>
    </div>
  );
}
