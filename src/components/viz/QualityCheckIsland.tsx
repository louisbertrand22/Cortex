import { motion } from 'motion/react';
import { useState } from 'react';

// Les six dimensions de la qualité intrinsèque appliquées à un petit fichier clients (FDDM session 6).
type Col = 'nom' | 'email' | 'tel' | 'cp' | 'ville' | 'pays' | 'maj';
type Row = Record<Col, string> & { id: string };
type DimKey = 'completude' | 'unicite' | 'validite' | 'conformite' | 'exactitude' | 'actualisation';

const cols: { k: Col; label: string }[] = [
  { k: 'nom', label: 'Nom' },
  { k: 'email', label: 'E-mail' },
  { k: 'tel', label: 'Téléphone' },
  { k: 'cp', label: 'CP' },
  { k: 'ville', label: 'Ville' },
  { k: 'pays', label: 'Pays' },
  { k: 'maj', label: 'Mis à jour' },
];

// Fichier clients fictif, défauts volontaires
const rows: Row[] = [
  { id: 'C01', nom: 'Andrée Dupond', email: 'a.dupond@mail.fr', tel: '01 44 12 46 48', cp: '75011', ville: 'Paris', pays: 'FR', maj: '2026-09' },
  { id: 'C02', nom: 'Karim Benali', email: '', tel: '06 12 34 56 78', cp: '69003', ville: 'Lyon', pays: 'FR', maj: '2026-05' },
  { id: 'C03', nom: 'Léa Martin', email: 'lea.martin@mail', tel: '07 98 76 54 32', cp: '31000', ville: 'Toulouse', pays: 'FR', maj: '2025-11' },
  { id: 'C04', nom: 'André Dupond', email: 'a.dupond@mail.fr', tel: '01 44 12 46 48', cp: '75011', ville: 'Paris', pays: 'FR', maj: '2024-02' },
  { id: 'C05', nom: 'Hugo Leroy', email: 'h.leroy@mail.fr', tel: '', cp: '35000', ville: 'Rennes', pays: 'France', maj: '2026-01' },
  { id: 'C06', nom: 'Inès Moreau', email: 'ines.moreau@mail.fr', tel: '06 55 44 33 2X', cp: '6000', ville: 'Nice', pays: 'FR', maj: '2026-10' },
  { id: 'C07', nom: 'Paul Girard', email: 'p.girard@mail.fr', tel: '05 56 00 11 22', cp: '75001', ville: 'Bordeaux', pays: 'FR', maj: '2026-06' },
  { id: 'C08', nom: 'Sofia Rossi', email: 's.rossi@mail.it', tel: '+39 06 1234 5678', cp: '00184', ville: 'Roma', pays: 'Italie', maj: '2021-03' },
  { id: 'C09', nom: 'Nora Petit', email: 'nora.petit@mail.fr', tel: '02 40 11 22 33', cp: '44000', ville: 'Nantes', pays: 'FR', maj: '2019-07' },
  { id: 'C10', nom: 'Tom Bernard', email: 'tom.bernard@mail.fr', tel: '03 20 99 88 77', cp: '59000', ville: 'Lille', pays: 'FR', maj: '2026-08' },
];

type Dim = { label: string; question: string; rule: string; faults: { id: string; cols: Col[]; why: string }[] };

const dimensions: Record<DimKey, Dim> = {
  completude: {
    label: 'Complétude',
    question: 'Tous les attributs prévus sont-ils renseignés ?',
    rule: 'Règle : e-mail et téléphone obligatoires.',
    faults: [
      { id: 'C02', cols: ['email'], why: 'e-mail vide' },
      { id: 'C05', cols: ['tel'], why: 'téléphone vide' },
    ],
  },
  unicite: {
    label: 'Unicité',
    question: 'Chaque client n’est-il représenté qu’une seule fois ?',
    rule: 'Règle : un même e-mail et un même téléphone désignent la même personne.',
    faults: [
      { id: 'C01', cols: ['nom', 'email', 'tel'], why: 'doublon probable de C04' },
      { id: 'C04', cols: ['nom', 'email', 'tel'], why: 'doublon probable de C01 (André / Andrée)' },
    ],
  },
  validite: {
    label: 'Validité',
    question: 'Les valeurs respectent-elles la syntaxe définie (format, type) ?',
    rule: 'Règle : e-mail avec un domaine complet, téléphone en chiffres, code postal français sur 5 chiffres.',
    faults: [
      { id: 'C03', cols: ['email'], why: 'domaine incomplet' },
      { id: 'C06', cols: ['tel', 'cp'], why: 'lettre dans le téléphone, code postal à 4 chiffres' },
    ],
  },
  conformite: {
    label: 'Conformité',
    question: 'Les valeurs respectent-elles les normes et exigences métier ?',
    rule: 'Règle : le pays est un code ISO 3166 à deux lettres (FR, IT…).',
    faults: [
      { id: 'C05', cols: ['pays'], why: '« France » au lieu de FR' },
      { id: 'C08', cols: ['pays'], why: '« Italie » au lieu de IT' },
    ],
  },
  exactitude: {
    label: 'Exactitude',
    question: 'Les valeurs représentent-elles fidèlement la réalité ?',
    rule: 'Contrôle : le code postal correspond-il à la ville ?',
    faults: [{ id: 'C07', cols: ['cp', 'ville'], why: '75001 est à Paris, pas à Bordeaux : format valide, mais faux' }],
  },
  actualisation: {
    label: 'Actualisation',
    question: 'Les données sont-elles assez fraîches pour l’usage ?',
    rule: 'Seuil choisi par l’organisation : fiche revue depuis moins de 3 ans (après décembre 2023).',
    faults: [
      { id: 'C08', cols: ['maj'], why: 'dernière revue en 2021' },
      { id: 'C09', cols: ['maj'], why: 'dernière revue en 2019' },
    ],
  },
};

export default function QualityCheckIsland() {
  const [dim, setDim] = useState<DimKey>('completude');
  const d = dimensions[dim];
  const faultOf = (id: string) => d.faults.find((f) => f.id === id);
  const ok = rows.filter((r) => !faultOf(r.id)).length;
  const score = Math.round((ok / rows.length) * 100);

  // score global : lignes sans aucun défaut sur les six dimensions
  const allFaulty = new Set(Object.values(dimensions).flatMap((x) => x.faults.map((f) => f.id)));
  const globalOk = rows.length - allFaulty.size;

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Dimension de qualité">
        {(Object.keys(dimensions) as DimKey[]).map((k) => (
          <button key={k} type="button" role="tab" aria-selected={dim === k} onClick={() => setDim(k)}
            className={`rounded-lg border px-3 py-1.5 text-xs transition-colors ${dim === k ? 'border-signal bg-signal-soft text-ink' : 'border-line text-ink-2 hover:border-line-strong'}`}>
            {dimensions[k].label}
          </button>
        ))}
      </div>

      <div className="grid gap-1">
        <p className="text-sm font-semibold text-ink">{d.question}</p>
        <p className="text-xs text-ink-2">{d.rule}</p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[40rem] border-collapse text-xs">
          <thead>
            <tr className="bg-surface-2 text-left text-ink-3">
              <th className="px-2 py-1.5 font-mono font-normal">Id</th>
              {cols.map((c) => <th key={c.k} className="px-2 py-1.5 font-normal">{c.label}</th>)}
              <th className="px-2 py-1.5 font-normal">Contrôle</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const f = faultOf(r.id);
              return (
                <tr key={r.id} className="border-t border-line">
                  <td className="px-2 py-1.5 font-mono text-ink-3">{r.id}</td>
                  {cols.map((c) => {
                    const bad = f?.cols.includes(c.k);
                    return (
                      <motion.td key={`${dim}-${c.k}`} initial={false}
                        animate={{ backgroundColor: bad ? 'var(--danger-soft)' : 'rgba(0,0,0,0)' }}
                        transition={{ duration: 0.3 }}
                        className={`px-2 py-1.5 whitespace-nowrap ${bad ? 'font-semibold text-danger' : 'text-ink-2'}`}>
                        {r[c.k] || <span className="text-ink-3 italic">vide</span>}
                      </motion.td>
                    );
                  })}
                  <td className={`px-2 py-1.5 ${f ? 'text-danger' : 'text-synapse'}`}>{f ? `✕ ${f.why}` : '✓'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-bg p-3">
          <p className="font-mono text-[0.65rem] tracking-wider text-ink-3 uppercase">Score · {d.label}</p>
          <p className="mt-1 text-2xl font-semibold text-ink">{score} %</p>
          <div className="mt-2 h-2 overflow-hidden rounded bg-surface-2">
            <motion.div className={`h-full rounded ${score >= 90 ? 'bg-synapse' : 'bg-amber'}`} initial={false} animate={{ width: `${score}%` }} transition={{ duration: 0.4 }} />
          </div>
          <p className="mt-1 text-xs text-ink-2">{ok} lignes conformes sur {rows.length}</p>
        </div>
        <div className="rounded-xl border border-line bg-bg p-3">
          <p className="font-mono text-[0.65rem] tracking-wider text-ink-3 uppercase">Toutes dimensions confondues</p>
          <p className="mt-1 text-2xl font-semibold text-ink">{globalOk} / {rows.length}</p>
          <p className="mt-1 text-xs text-ink-2">lignes irréprochables. Chaque dimension prise seule semble correcte (80 à 90 %), mais leurs défauts ne tombent pas sur les mêmes lignes.</p>
        </div>
      </div>
    </div>
  );
}
