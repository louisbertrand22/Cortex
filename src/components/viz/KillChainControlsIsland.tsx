import { motion } from 'motion/react';
import { useState } from 'react';

// Kyivstar : contrôles connus à chaque étape (PIT POV 04, « Kyivstar: Known Controls at Each Stage »)
const stages = [
  { id: 'try', when: 'Mars 2023', step: 'Tentatives signalées', control: 'UEBA / SOC', effect: 'Corréler les tentatives répétées et l’activité anormale des comptes', gain: 'Détection plus précoce' },
  { id: 'entry', when: 'Mai 2023', step: 'Entrée : un compte salarié compromis', control: 'MFA résistant au phishing (FIDO2)', effect: 'Un mot de passe volé ne suffit plus à ouvrir le compte', gain: 'Moins de prises de compte' },
  { id: 'lateral', when: 'Mai → nov.', step: 'Mouvement latéral, compte après compte', control: 'Micro-segmentation · Zero Trust', effect: 'Chaque passage d’un système à l’autre est contrôlé', gain: 'Propagation limitée' },
  { id: 'admin', when: 'Nov. 2023', step: 'Escalade : droits administrateur', control: 'RBAC + Just-in-Time (PIM)', effect: 'Pas de droits admin permanents, élévations temporaires et journalisées', gain: 'Accès à privilèges maîtrisés' },
  { id: 'wiper', when: '12 déc. 2023', step: 'Wiper : des milliers de serveurs virtuels effacés', control: 'Sauvegardes isolées + IaC', effect: 'Restaurer depuis des copies hors d’atteinte, reconstruire l’infrastructure par le code', gain: 'Reprise plus rapide', impact: true },
];

export default function KillChainControlsIsland() {
  const [on, setOn] = useState<Record<string, boolean>>({});
  const n = stages.filter((s) => on[s.id]).length;
  const toggle = (id: string) => setOn((o) => ({ ...o, [id]: !o[id] }));

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-ink-2">Active un contrôle pour voir l’étape qu’il vise.</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => setOn(Object.fromEntries(stages.map((s) => [s.id, true])))} className="rounded-lg border border-line px-3 py-1.5 text-sm text-ink-2 hover:text-ink">Tout activer</button>
          <button type="button" onClick={() => setOn({})} className="rounded-lg border border-line px-3 py-1.5 text-sm text-ink-2 hover:text-ink">Recommencer</button>
        </div>
      </div>

      <ol className="grid gap-2">
        {stages.map((s, i) => {
          const active = !!on[s.id];
          return (
            <li key={s.id} className="grid gap-2 rounded-xl border border-line bg-bg p-3 sm:grid-cols-[1fr_auto] sm:items-center">
              <div>
                <p className="font-mono text-[0.65rem] tracking-wider text-ink-3 uppercase">{i === 0 ? s.when : `${i} · ${s.when}`}</p>
                <p className="font-medium text-ink">{s.step}</p>
                <motion.p key={String(active)} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className={`text-sm ${active ? 'text-synapse' : 'text-ink-3'}`}>
                  {active ? <>✓ {s.effect} · <strong>{s.gain}</strong>{s.impact ? ' (réduit l’impact, pas l’intrusion)' : ''}</> : '✗ Étape franchie, telle que rapportée'}
                </motion.p>
              </div>
              <button type="button" aria-pressed={active} onClick={() => toggle(s.id)}
                className={`rounded-lg border px-3 py-1.5 text-left text-sm sm:w-56 ${active ? 'border-synapse bg-synapse-soft text-ink' : 'border-line text-ink-2 hover:text-ink'}`}>
                {active ? '● ' : '○ '}{s.control}
              </button>
            </li>
          );
        })}
      </ol>

      <p className="text-base font-semibold text-ink">
        {n === 0 ? 'Aucun contrôle : l’attaquant traverse les cinq étapes.' : `${n} contrôle${n > 1 ? 's' : ''} sur 5 : ${n === 5 ? 'défense en profondeur' : 'des étapes restent ouvertes'}.`}
      </p>
      <p className="-mt-2 text-sm text-ink-2">
        Lecture des exposants : chaque contrôle peut réduire un risque, aucun ne garantit l’échec d’une campagne. Encore faut-il qu’il soit déployé, testé et maintenu.
      </p>
    </div>
  );
}
