import { motion } from 'motion/react';
import { useState } from 'react';

// Planification carbon-aware (PIT POV 17, « GreenOps, enfin du concret ? », cas UBS)
// Intensité carbone horaire illustrative d'un réseau électrique sur 24 h (gCO2e/kWh) : pic le soir, creux la nuit et l'après-midi solaire
const grid = [520, 500, 480, 470, 470, 490, 560, 640, 690, 650, 580, 510, 450, 420, 410, 430, 500, 600, 710, 740, 700, 650, 600, 550];
const H = grid.length;
const max = 800;

function avg(start: number, dur: number) {
  let s = 0;
  for (let i = 0; i < dur; i++) s += grid[(start + i) % H];
  return s / dur;
}

const now = 18; // le job arrive à 18 h
function bestStart(dur: number, slack: number) {
  let best = now;
  for (let t = now; t <= now + slack; t++) if (avg(t, dur) < avg(best, dur)) best = t;
  return best;
}

export default function CarbonAwareShiftIsland() {
  const [dur, setDur] = useState(3);
  const [slack, setSlack] = useState(12);
  const [start, setStart] = useState(() => bestStart(3, 12));
  const latest = now + slack;
  const s = Math.min(Math.max(start, now), latest);
  const base = avg(now, dur);
  const mine = avg(s, dur);
  const best = bestStart(dur, slack);
  const gain = ((base - mine) / base) * 100;
  const hour = (t: number) => `${t % 24} h`;

  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm">
          <span className="flex justify-between text-ink-2"><span>Durée du job</span><span className="font-mono text-ink">{dur} h</span></span>
          <input type="range" min={1} max={6} value={dur} onChange={(e) => setDur(Number(e.target.value))} className="accent-[var(--signal)]" />
        </label>
        <label className="grid gap-1.5 text-sm">
          <span className="flex justify-between text-ink-2"><span>Marge avant l'échéance</span><span className="font-mono text-ink">{slack === 0 ? 'urgent' : `${slack} h`}</span></span>
          <input type="range" min={0} max={18} value={slack} onChange={(e) => { setSlack(Number(e.target.value)); setStart(now); }} className="accent-[var(--signal)]" />
        </label>
      </div>

      <div className="grid gap-1">
        <svg viewBox="0 0 100 46" className="w-full" role="img" aria-label="Intensité carbone du réseau heure par heure, de 18 h au lendemain 17 h">
          {Array.from({ length: H }, (_, k) => {
            const t = now + k;
            const v = grid[t % H];
            const h = (v / max) * 36;
            const inWin = t >= now && t <= latest + dur - 1;
            const run = t >= s && t < s + dur;
            return (
              <g key={k}>
                <motion.rect x={k * (100 / H) + 0.3} width={100 / H - 0.6} animate={{ y: 38 - h, height: h }} rx={0.6}
                  style={{ fill: run ? 'var(--signal)' : inWin ? 'var(--ink-3)' : 'var(--line)' }} />
                {k % 3 === 0 ? <text x={k * (100 / H) + 0.5} y={44} fontSize={3.2} style={{ fill: 'var(--ink-3)' }}>{hour(t)}</text> : null}
              </g>
            );
          })}
        </svg>
      </div>

      <label className="grid gap-1.5 text-sm">
        <span className="flex justify-between text-ink-2"><span>Heure de lancement</span><span className="font-mono text-ink">{hour(s)}</span></span>
        <input type="range" min={now} max={latest} value={s} disabled={slack === 0} onChange={(e) => setStart(Number(e.target.value))} className="accent-[var(--signal)]" aria-valuetext={hour(s)} />
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setStart(best)} disabled={slack === 0} className="rounded-lg border border-line px-3 py-1.5 text-sm text-ink-2 hover:text-ink disabled:opacity-50">Trouver la meilleure fenêtre</button>
        <button type="button" onClick={() => setStart(now)} className="rounded-lg border border-line px-3 py-1.5 text-sm text-ink-2 hover:text-ink">Lancer tout de suite</button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-line bg-bg p-3">
          <p className="font-mono text-[0.65rem] tracking-wider text-ink-3 uppercase">Lancé à 18 h</p>
          <p className="mt-1 font-mono text-lg text-ink">{Math.round(base)} g/kWh</p>
        </div>
        <div className="rounded-xl border border-line bg-bg p-3">
          <p className="font-mono text-[0.65rem] tracking-wider text-ink-3 uppercase">Lancé à {hour(s)}</p>
          <p className={`mt-1 font-mono text-lg ${gain > 0.5 ? 'text-synapse' : 'text-ink'}`}>{Math.round(mine)} g/kWh</p>
        </div>
      </div>
      <p className="text-base font-semibold text-ink">
        {slack === 0 ? 'Job urgent : aucune marge, aucun gain possible.' : gain > 0.5 ? <>Intensité carbone réduite de <span className="font-mono text-synapse">{gain.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %</span>, pour le même calcul.</> : 'Pas de gain : déplace le lancement vers un creux.'}
      </p>
      <p className="-mt-2 text-sm text-ink-2">Courbe illustrative. Seuls les jobs décalables (non urgents) profitent du décalage : l'énergie consommée ne change pas, seule l'électricité qui l'alimente est moins carbonée.</p>
    </div>
  );
}
