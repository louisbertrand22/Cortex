import { motion } from 'motion/react';
import { useState } from 'react';

// Consolider plusieurs enregistrements d'une même personne en un golden record (FDDM session 7, MDM).
// Exemple Dupond repris du support (CRM, site web), enrichi d'une troisième source illustrative (agence).
type Attr = 'nom' | 'prenom' | 'tel' | 'email';
type Src = { key: string; label: string; id: string; maj: string; values: Record<Attr, string> };

const attrs: { k: Attr; label: string }[] = [
  { k: 'nom', label: 'Nom' },
  { k: 'prenom', label: 'Prénom' },
  { k: 'tel', label: 'Tél.' },
  { k: 'email', label: 'Email' },
];

const sources: Src[] = [
  { key: 'crm', label: 'CRM', id: 'XYZ', maj: '2025-03-10', values: { nom: 'Dupond', prenom: 'Andrée', tel: '01 44 12 46 48', email: '' } },
  { key: 'web', label: 'Site web', id: '123RT', maj: '2026-06-02', values: { nom: 'Dupond', prenom: 'André', tel: '', email: 'a.dupond@gmail.com' } },
  { key: 'agence', label: 'Agence', id: 'AG-0457', maj: '2026-09-15', values: { nom: 'DUPOND', prenom: 'Andrée', tel: '06 12 34 56 78', email: '' } },
];

// Source de confiance retenue pour chaque attribut (règle « attribut par attribut »)
const trust: Record<Attr, string> = { nom: 'crm', prenom: 'crm', tel: 'agence', email: 'web' };

type Rule = 'record' | 'recent' | 'complet' | 'confiance';
const rules: { k: Rule; label: string; hint: string }[] = [
  { k: 'record', label: 'Source prioritaire', hint: 'On prend l’enregistrement entier de la source jugée la plus fiable. Simple, mais les trous de cette source restent des trous.' },
  { k: 'recent', label: 'Plus récent', hint: 'Attribut par attribut : la valeur non vide de la source mise à jour le plus récemment.' },
  { k: 'complet', label: 'Plus complet', hint: 'Attribut par attribut : la valeur non vide la plus longue (« Andrée » plutôt que « André »).' },
  { k: 'confiance', label: 'Source de confiance', hint: 'Attribut par attribut : une source désignée par attribut (identité au CRM, téléphone à l’agence, email au site web).' },
];

function consolidate(rule: Rule, prio: string): Record<Attr, { v: string; from: string | null }> {
  const out = {} as Record<Attr, { v: string; from: string | null }>;
  for (const { k } of attrs) {
    const filled = sources.filter((s) => s.values[k] !== '');
    let pick: Src | undefined;
    if (rule === 'record') pick = sources.find((s) => s.key === prio);
    else if (rule === 'recent') pick = [...filled].sort((a, b) => b.maj.localeCompare(a.maj))[0];
    else if (rule === 'complet') pick = [...filled].sort((a, b) => b.values[k].length - a.values[k].length)[0];
    else pick = sources.find((s) => s.key === trust[k]);
    out[k] = pick && pick.values[k] !== '' ? { v: pick.values[k], from: pick.key } : { v: '', from: null };
  }
  return out;
}

export default function GoldenRecordIsland() {
  const [rule, setRule] = useState<Rule>('record');
  const [prio, setPrio] = useState('crm');
  const golden = consolidate(rule, prio);
  const filled = attrs.filter(({ k }) => golden[k].v !== '').length;
  const current = rules.find((r) => r.k === rule)!;

  return (
    <div className="grid gap-5">
      <div className="grid gap-2">
        <p className="font-mono text-[0.65rem] tracking-wider text-ink-3 uppercase">Règle de consolidation</p>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Règle de consolidation">
          {rules.map((r) => (
            <button key={r.k} type="button" role="tab" aria-selected={rule === r.k} onClick={() => setRule(r.k)}
              className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${rule === r.k ? 'border-signal bg-signal-soft text-ink' : 'border-line text-ink-2 hover:border-line-strong'}`}>
              {r.label}
            </button>
          ))}
        </div>
        {rule === 'record' && (
          <div className="flex flex-wrap items-center gap-2 text-sm text-ink-2">
            <span>Source prioritaire :</span>
            {sources.map((s) => (
              <button key={s.key} type="button" aria-pressed={prio === s.key} onClick={() => setPrio(s.key)}
                className={`rounded-md border px-2 py-0.5 text-xs transition-colors ${prio === s.key ? 'border-signal bg-signal-soft text-ink' : 'border-line text-ink-2 hover:border-line-strong'}`}>
                {s.label}
              </button>
            ))}
          </div>
        )}
        <p className="text-sm text-ink-2">{current.hint}</p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[34rem] whitespace-nowrap text-left text-xs">
          <thead className="bg-surface-2 text-ink-3">
            <tr>
              <th className="px-2 py-1.5 font-medium">Source</th>
              <th className="px-2 py-1.5 font-medium">Id source</th>
              {attrs.map((a) => <th key={a.k} className="px-2 py-1.5 font-medium">{a.label}</th>)}
              <th className="px-2 py-1.5 font-medium">Mis à jour</th>
            </tr>
          </thead>
          <tbody>
            {sources.map((s) => (
              <tr key={s.key} className="border-t border-line">
                <td className="px-2 py-1.5 font-semibold text-ink-2">{s.label}</td>
                <td className="px-2 py-1.5 font-mono text-ink-3">{s.id}</td>
                {attrs.map(({ k }) => {
                  const chosen = golden[k].from === s.key;
                  return (
                    <td key={k} className={`px-2 py-1.5 font-mono transition-colors ${chosen ? 'bg-signal-soft text-ink' : 'text-ink-2'}`}>
                      {s.values[k] || <span className="text-ink-3">—</span>}
                      {chosen && <span className="ml-1 text-signal" aria-label="valeur retenue">✓</span>}
                    </td>
                  );
                })}
                <td className="px-2 py-1.5 font-mono text-ink-3">{s.maj}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-signal/60 bg-bg">
              <td className="px-2 py-2 font-semibold text-signal">Golden</td>
              <td className="px-2 py-2 font-mono text-ink">105</td>
              {attrs.map(({ k }) => (
                <td key={k} className="px-2 py-2 font-mono text-ink">
                  <motion.span key={`${rule}-${prio}-${k}`} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="inline-block">
                    {golden[k].v || <span className="text-danger">vide</span>}
                  </motion.span>
                </td>
              ))}
              <td className="px-2 py-2 text-ink-3">Exposé par le référentiel</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-bg p-3">
          <p className="font-mono text-[0.65rem] tracking-wider text-ink-3 uppercase">Table de transcodification</p>
          <ul className="mt-2 grid gap-1 font-mono text-xs">
            {sources.map((s) => (
              <li key={s.key} className="flex justify-between rounded-md bg-surface-2 px-2 py-1 text-ink">
                <span>Id groupe 105</span>
                <span className="text-ink-3">↔</span>
                <span>{s.label} · {s.id}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-ink-2">Le référentiel garde ces liens : chaque application continue d’utiliser son propre identifiant.</p>
        </div>
        <div className="grid content-start gap-2 rounded-xl border border-line bg-bg p-3">
          <p className="font-mono text-[0.65rem] tracking-wider text-ink-3 uppercase">Résultat</p>
          <p className={`text-base font-semibold ${filled === attrs.length ? 'text-synapse' : 'text-amber'}`}>
            {filled === attrs.length ? '✓' : '!'} Golden record complet à {filled}/{attrs.length} attributs
          </p>
          <p className="text-xs text-ink-2">
            Aucune règle n’est « la bonne » dans l’absolu : la plus récente peut retenir « DUPOND » en capitales, la plus
            complète peut se tromper si la valeur longue est fausse. C’est un choix métier, à documenter.
          </p>
        </div>
      </div>
    </div>
  );
}
