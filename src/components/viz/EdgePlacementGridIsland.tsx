import { motion } from 'motion/react';
import { useState } from 'react';

// Grille de placement (PIT POV 05, slide 15) : cinq questions par fonction, elles disent où la faire tourner
type Place = 'device' | 'site' | 'dc' | 'cloud';
type Q = 'q1' | 'q2' | 'q3' | 'q4' | 'q5';

const places: { id: Place; label: string }[] = [
  { id: 'device', label: 'Équipement' },
  { id: 'site', label: 'Site' },
  { id: 'dc', label: 'Datacenter' },
  { id: 'cloud', label: 'Cloud' },
];

const questions: { id: Q; text: string; driver: string; where: Place[] }[] = [
  { id: 'q1', text: 'Doit-elle réagir en millisecondes ?', driver: 'Vitesse', where: ['device', 'site'] },
  { id: 'q2', text: 'Doit-elle continuer sans réseau ?', driver: 'Autonomie', where: ['device', 'site'] },
  { id: 'q3', text: 'Produit-elle trop de données brutes pour les envoyer ?', driver: 'Gravité', where: ['site'] },
  { id: 'q4', text: 'Utilise-t-elle des données qui ne doivent pas quitter le site ?', driver: 'Loi sur site', where: ['site'] },
  { id: 'q5', text: 'A-t-elle besoin d’une vue globale ou d’entraîner un modèle ?', driver: 'Mutualiser', where: ['dc', 'cloud'] },
];

const examples: { label: string; yes: Q[] }[] = [
  { label: 'Freinage du train (Rio Tinto)', yes: ['q1', 'q2'] },
  { label: 'Pilotage d’une ligne (Audi)', yes: ['q1', 'q2', 'q4'] },
  { label: 'Analyse vidéo dans 300 magasins', yes: ['q3', 'q5'] },
  { label: 'Routage des trains depuis Perth', yes: ['q5'] },
  { label: 'Application de paie', yes: [] },
];

function verdict(yes: Set<Q>): { lit: Set<Place>; title: string; text: string } {
  const local = questions.filter((q) => q.id !== 'q5' && yes.has(q.id));
  const global = yes.has('q5');
  if (local.length === 0) {
    return {
      lit: new Set<Place>(['dc', 'cloud']),
      title: 'Reste au datacenter ou dans le cloud',
      text: global
        ? 'Aucun « oui » de Q1 à Q4 et un besoin de vue globale : le centre est la bonne place.'
        : 'Aucun « oui » de Q1 à Q4 : aucun moteur ne justifie de sortir des murs. Garder l’existant est une réponse valable.',
    };
  }
  // Intersection des emplacements possibles pour les questions locales
  let lit = new Set<Place>(local[0].where);
  for (const q of local.slice(1)) lit = new Set([...lit].filter((p) => q.where.includes(p)));
  const names = [...lit].map((p) => places.find((x) => x.id === p)!.label.toLowerCase()).join(' ou ');
  if (global) {
    return {
      lit: new Set<Place>([...lit, 'dc', 'cloud']),
      title: 'À découper en deux',
      text: `La partie qui réagit tourne sur ${names} ; la vue d’ensemble et l’entraînement remontent au centre. Le site envoie des résultats, pas des flux bruts.`,
    };
  }
  return {
    lit,
    title: `Sur le terrain : ${names}`,
    text: 'Au moins un moteur métier impose de traiter au plus près de la machine. Le centre reste la tour de contrôle qui déploie et supervise.',
  };
}

export default function EdgePlacementGridIsland() {
  const [yes, setYes] = useState<Set<Q>>(() => new Set<Q>(['q3', 'q5']));
  const toggle = (id: Q) => setYes((s) => { const t = new Set(s); t.has(id) ? t.delete(id) : t.add(id); return t; });
  const v = verdict(yes);

  return (
    <div className="grid gap-5">
      <div className="grid gap-2">
        <p className="text-sm text-ink-2">Choisis une fonction, ou réponds toi-même aux cinq questions :</p>
        <div className="flex flex-wrap gap-2">
          {examples.map((e) => {
            const active = e.yes.length === yes.size && e.yes.every((q) => yes.has(q));
            return (
              <button key={e.label} type="button" aria-pressed={active} onClick={() => setYes(new Set(e.yes))}
                className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${active ? 'border-signal bg-signal-soft text-ink' : 'border-line text-ink-2 hover:border-line-strong'}`}>
                {e.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[34rem] text-left text-sm">
          <thead className="bg-surface-2 text-xs text-ink-3">
            <tr>
              <th className="px-3 py-2 font-medium">La fonction…</th>
              <th className="px-2 py-2 font-medium">Réponse</th>
              {places.map((p) => <th key={p.id} className="px-2 py-2 text-center font-medium">{p.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {questions.map((q, i) => {
              const on = yes.has(q.id);
              return (
                <tr key={q.id} className="border-t border-line">
                  <td className="px-3 py-2">
                    <span className="font-mono text-xs text-ink-3">Q{i + 1} · {q.driver}</span>
                    <span className="block text-ink">{q.text}</span>
                  </td>
                  <td className="px-2 py-2">
                    <button type="button" aria-pressed={on} onClick={() => toggle(q.id)}
                      aria-label={`Q${i + 1} : ${on ? 'oui' : 'non'}`}
                      className={`w-14 rounded-md border px-2 py-1 text-xs font-semibold transition-colors ${on ? 'border-signal bg-signal-soft text-signal' : 'border-line text-ink-3'}`}>
                      {on ? 'Oui' : 'Non'}
                    </button>
                  </td>
                  {places.map((p) => {
                    const mark = q.where.includes(p.id);
                    return (
                      <td key={p.id} className="px-2 py-2 text-center">
                        {mark ? (
                          <span className={`inline-block size-3 rounded-full ${on ? 'bg-signal' : 'bg-line-strong'}`} aria-label={on ? 'emplacement possible' : 'emplacement si oui'} />
                        ) : <span className="text-ink-3">·</span>}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {places.map((p) => {
          const lit = v.lit.has(p.id);
          return (
            <motion.div key={p.id} animate={{ opacity: lit ? 1 : 0.45 }} transition={{ duration: 0.3 }}
              className={`rounded-lg border px-3 py-2 text-center text-sm ${lit ? 'border-signal bg-signal-soft font-semibold text-ink' : 'border-line text-ink-3'}`}>
              {lit ? '✓ ' : ''}{p.label}
            </motion.div>
          );
        })}
      </div>

      <motion.div key={v.title} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-line bg-bg p-4">
        <p className="font-mono text-[0.65rem] tracking-wider text-ink-3 uppercase">Verdict</p>
        <p className="mt-1 text-lg font-semibold text-signal">{v.title}</p>
        <p className="mt-1 text-sm text-ink-2">{v.text}</p>
      </motion.div>

      <button type="button" onClick={() => setYes(new Set<Q>(['q3', 'q5']))} className="justify-self-start rounded-xl bg-ink px-3 py-1.5 text-sm font-medium text-bg">Recommencer</button>
    </div>
  );
}
