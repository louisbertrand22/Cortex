import { motion } from 'motion/react';
import { useState } from 'react';

// PIT POV 21 « Hybrid Cloud by Design, vraiment ? » : chaque incident appelle sa défense
type Defense = 'provider' | 'region' | 'staged' | 'local' | 'access';
const defenses: { id: Defense; label: string }[] = [
  { id: 'provider', label: 'Un second fournisseur cloud' },
  { id: 'region', label: 'Une région ou un site de reprise testé' },
  { id: 'staged', label: 'Un déploiement progressif des mises à jour' },
  { id: 'local', label: 'Un mode local qui met les événements en attente' },
  { id: 'access', label: 'Un accès d’urgence indépendant (identité, secrets)' },
];

type Scenario = 'regional' | 'update' | 'identity' | 'link';
const scenarios: Record<Scenario, { title: string; kicker: string; text: string; covers: Defense[]; why: Partial<Record<Defense, string>> }> = {
  regional: {
    title: 'Panne d’un service régional',
    kicker: 'AWS · juin 2023',
    text: 'Une perturbation de Lambda dans la région us-east-1 touche les services qui en dépendent.',
    covers: ['region', 'provider'],
    why: {
      region: 'la reprise dans une autre région traite une panne régionale, à condition d’avoir été testée',
      provider: 'un autre fournisseur couvre aussi ce cas, si le service sait vraiment y redémarrer',
      staged: 'aucune mise à jour n’est en cause ici',
    },
  },
  update: {
    title: 'Une mise à jour défectueuse partout',
    kicker: 'CrowdStrike · juillet 2024',
    text: 'Une mise à jour de contenu fait planter les hôtes Windows équipés de l’agent, quel que soit leur hébergement.',
    covers: ['staged'],
    why: {
      staged: 'déployer par vagues limite le rayon d’impact d’une mauvaise mise à jour',
      provider: 'le même agent tourne chez les deux fournisseurs : la diversité ne retire pas l’exposition',
      region: 'la région de reprise reçoit la même mise à jour : elle tombe aussi',
    },
  },
  identity: {
    title: 'Un service d’identité partagé tombe',
    kicker: 'Scénario illustratif',
    text: 'Les deux environnements s’authentifient auprès du même fournisseur d’identité, qui devient indisponible.',
    covers: ['access'],
    why: {
      access: 'un accès d’urgence indépendant permet encore d’agir pendant l’incident',
      provider: 'le second cloud dépend de la même identité : personne ne peut s’y connecter',
      region: 'un déploiement de reprise qui ne peut pas obtenir ses identifiants n’est pas prêt',
    },
  },
  link: {
    title: 'Le lien magasin-cloud est coupé',
    kicker: 'Scénario illustratif · commerce',
    text: 'Un magasin perd sa connexion au cloud qui héberge l’analytique et le reporting central.',
    covers: ['local'],
    why: {
      local: 'les opérations essentielles continuent en local et les événements attendent la réconciliation',
      provider: 'le magasin n’atteint aucun cloud : en multiplier le nombre ne change rien',
      region: 'la région de reprise est elle aussi de l’autre côté du lien coupé',
    },
  },
};
const order: Scenario[] = ['regional', 'update', 'identity', 'link'];

export default function IncidentDefenseIsland() {
  const [sc, setSc] = useState<Scenario>('update');
  const [on, setOn] = useState<Set<Defense>>(() => new Set<Defense>(['provider']));
  const s = scenarios[sc];
  const toggle = (id: Defense) => setOn((prev) => { const t = new Set(prev); t.has(id) ? t.delete(id) : t.add(id); return t; });
  const covered = [...on].some((d) => s.covers.includes(d));

  return (
    <div className="grid gap-5">
      <div className="grid gap-2">
        <p className="text-sm text-ink-2">1. Choisis un incident :</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {order.map((id) => {
            const active = id === sc;
            return (
              <button key={id} type="button" aria-pressed={active} onClick={() => setSc(id)}
                className={`rounded-lg border px-3 py-2 text-left text-sm transition-colors ${active ? 'border-signal bg-signal-soft text-ink' : 'border-line text-ink-2 hover:border-line-strong'}`}>
                <span className="block font-mono text-[0.65rem] tracking-wider text-ink-3 uppercase">{scenarios[id].kicker}</span>
                <span className="font-semibold">{scenarios[id].title}</span>
              </button>
            );
          })}
        </div>
        <p className="text-sm text-ink-2">{s.text}</p>
      </div>

      <div className="grid gap-2">
        <p className="text-sm text-ink-2">2. Active les défenses que tu mettrais en place :</p>
        <div className="flex flex-wrap gap-2">
          {defenses.map((d) => {
            const active = on.has(d.id);
            return (
              <button key={d.id} type="button" aria-pressed={active} onClick={() => toggle(d.id)}
                className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${active ? 'border-signal bg-signal-soft text-ink' : 'border-line text-ink-2 hover:border-line-strong'}`}>
                {active ? '✓ ' : '+ '}{d.label}
              </button>
            );
          })}
        </div>
      </div>

      <motion.div key={sc + [...on].sort().join()} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
        className={`rounded-xl border p-4 ${covered ? 'border-synapse/50 bg-synapse-soft' : 'border-danger/40 bg-bg'}`}>
        <p className={`text-lg font-semibold ${covered ? 'text-synapse' : 'text-danger'}`}>
          {covered ? '✓ Le service tient' : on.size ? '✗ Le service tombe malgré tes défenses' : '✗ Aucune défense : le service tombe'}
        </p>
        <ul className="mt-2 grid gap-1 text-sm text-ink">
          {defenses.filter((d) => on.has(d.id)).map((d) => (
            <li key={d.id}>
              {s.covers.includes(d.id) ? '✓' : '✗'} <span className="font-medium">{d.label}</span> : {s.why[d.id] ?? 'ne traite pas ce mode de défaillance'}
            </li>
          ))}
        </ul>
        {!covered && (
          <p className="mt-2 text-sm text-ink-2">Ce qui aurait couvert ce cas : {defenses.filter((d) => s.covers.includes(d.id)).map((d) => d.label.toLowerCase()).join(', ou ')}.</p>
        )}
      </motion.div>

      <p className="text-sm text-ink-2">Cartographie les dépendances communes, pas seulement les fournisseurs : un agent, une identité ou un lien partagés traversent tous les environnements.</p>
      <button type="button" onClick={() => { setSc('update'); setOn(new Set<Defense>(['provider'])); }}
        className="justify-self-start rounded-xl bg-ink px-3 py-1.5 text-sm font-medium text-bg">Recommencer</button>
    </div>
  );
}
