import { motion } from 'motion/react';
import { useState } from 'react';

// Modèle en étoile : une table de faits (ventes) entourée de dimensions (Temps, Produit, Client).
// Choisir un axe d'analyse = regrouper les faits par un attribut de dimension (FDDM session 4).
type Dim = 'temps' | 'produit' | 'client';
type Measure = 'ca' | 'quantite' | 'marge';

type Fact = { trimestre: string; gamme: string; region: string; quantite: number; ca: number; marge: number };

// Table de faits : granularité = une ligne par commande client et par jour (données fictives)
const facts: Fact[] = [
  { trimestre: 'T1', gamme: 'Vélos', region: 'Bretagne', quantite: 4, ca: 3200, marge: 900 },
  { trimestre: 'T1', gamme: 'Accessoires', region: 'Île-de-France', quantite: 30, ca: 1500, marge: 600 },
  { trimestre: 'T1', gamme: 'Pièces', region: 'Occitanie', quantite: 22, ca: 880, marge: 260 },
  { trimestre: 'T2', gamme: 'Vélos', region: 'Île-de-France', quantite: 9, ca: 7200, marge: 2100 },
  { trimestre: 'T2', gamme: 'Accessoires', region: 'Bretagne', quantite: 18, ca: 900, marge: 380 },
  { trimestre: 'T2', gamme: 'Vélos', region: 'Occitanie', quantite: 5, ca: 4000, marge: 1100 },
  { trimestre: 'T3', gamme: 'Vélos', region: 'Bretagne', quantite: 11, ca: 8800, marge: 2500 },
  { trimestre: 'T3', gamme: 'Pièces', region: 'Île-de-France', quantite: 40, ca: 1600, marge: 520 },
  { trimestre: 'T3', gamme: 'Accessoires', region: 'Occitanie', quantite: 26, ca: 1300, marge: 540 },
  { trimestre: 'T4', gamme: 'Accessoires', region: 'Île-de-France', quantite: 55, ca: 2750, marge: 1150 },
  { trimestre: 'T4', gamme: 'Vélos', region: 'Occitanie', quantite: 3, ca: 2400, marge: 650 },
  { trimestre: 'T4', gamme: 'Pièces', region: 'Bretagne', quantite: 15, ca: 600, marge: 170 },
];

const dims: Record<Dim, { label: string; attr: keyof Fact; attrLabel: string; values: string[] }> = {
  temps: { label: 'Temps', attr: 'trimestre', attrLabel: 'Trimestre', values: ['T1', 'T2', 'T3', 'T4'] },
  produit: { label: 'Produit', attr: 'gamme', attrLabel: 'Gamme', values: ['Vélos', 'Accessoires', 'Pièces'] },
  client: { label: 'Client', attr: 'region', attrLabel: 'Région', values: ['Bretagne', 'Île-de-France', 'Occitanie'] },
};

const measures: Record<Measure, { label: string; unit: string }> = {
  ca: { label: 'Chiffre d’affaires', unit: '€' },
  quantite: { label: 'Quantité', unit: 'u.' },
  marge: { label: 'Marge', unit: '€' },
};

const fmt = (n: number) => n.toLocaleString('fr-FR');

export default function StarSchemaIsland() {
  const [axis, setAxis] = useState<Dim>('temps');
  const [measure, setMeasure] = useState<Measure>('ca');
  const [filter, setFilter] = useState<string>('Toutes');

  // filtre sur la région (dimension Client), sauf si Client est l'axe d'analyse
  const filterable = axis !== 'client';
  const rows = facts.filter((f) => !filterable || filter === 'Toutes' || f.region === filter);
  const d = dims[axis];
  const groups = d.values.map((v) => ({ v, total: rows.filter((f) => f[d.attr] === v).reduce((s, f) => s + f[measure], 0) }));
  const max = Math.max(1, ...groups.map((g) => g.total));
  const grand = groups.reduce((s, g) => s + g.total, 0);

  const dimBox = (k: Dim, extra: string) => (
    <button
      type="button"
      onClick={() => setAxis(k)}
      aria-pressed={axis === k}
      className={`rounded-lg border px-2 py-1.5 text-left text-xs transition-colors ${extra} ${axis === k ? 'border-signal bg-signal-soft text-ink' : 'border-line bg-bg text-ink-2 hover:border-line-strong'}`}
    >
      <span className="block font-mono text-[0.6rem] tracking-wider text-ink-3 uppercase">Dimension</span>
      <span className="font-semibold">{dims[k].label}</span>
      <span className="block text-ink-3">{k === 'temps' ? 'date, mois, trimestre' : k === 'produit' ? 'libellé, gamme, famille' : 'nom, ville, région'}</span>
    </button>
  );

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        {/* L'étoile : faits au centre, dimensions autour (cliquables) */}
        <div className="grid grid-cols-3 grid-rows-3 items-center gap-2" aria-label="Schéma en étoile">
          {dimBox('temps', 'col-start-2 row-start-1')}
          {dimBox('produit', 'col-start-1 row-start-2')}
          <div className="col-start-2 row-start-2 rounded-lg border-2 border-signal bg-surface-2 px-2 py-2 text-center text-xs text-ink">
            <span className="block font-mono text-[0.6rem] tracking-wider text-signal uppercase">Faits</span>
            <span className="font-semibold">Ventes</span>
            <span className="block text-ink-3">{facts.length} lignes</span>
          </div>
          {dimBox('client', 'col-start-3 row-start-2')}
          <p className="col-span-3 row-start-3 text-center text-xs text-ink-3">Clique sur une dimension pour en faire l’axe d’analyse.</p>
        </div>

        {/* Résultat agrégé */}
        <div className="rounded-xl border border-line bg-bg p-3">
          <p className="font-mono text-[0.65rem] tracking-wider text-ink-3 uppercase">
            {measures[measure].label} par {d.attrLabel.toLowerCase()}
            {filterable && filter !== 'Toutes' ? ` · région ${filter}` : ''}
          </p>
          <ul className="mt-3 grid gap-2">
            {groups.map((g) => (
              <li key={`${axis}-${g.v}`} className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-2 text-xs">
                <span className="truncate text-ink-2">{g.v}</span>
                <div className="h-3 overflow-hidden rounded bg-surface-2">
                  <motion.div className="h-full rounded bg-signal" initial={false} animate={{ width: `${(g.total / max) * 100}%` }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} />
                </div>
                <span className="font-mono text-ink">{fmt(g.total)} {measures[measure].unit}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 border-t border-line pt-2 text-xs text-ink-2">
            Total : <span className="font-mono text-ink">{fmt(grand)} {measures[measure].unit}</span> · {rows.length} faits agrégés, une seule jointure par dimension
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[0.65rem] tracking-wider text-ink-3 uppercase">Mesure</span>
        {(Object.keys(measures) as Measure[]).map((m) => (
          <button key={m} type="button" aria-pressed={measure === m} onClick={() => setMeasure(m)}
            className={`rounded-lg border px-3 py-1 text-xs transition-colors ${measure === m ? 'border-signal bg-signal-soft text-ink' : 'border-line text-ink-2 hover:border-line-strong'}`}>
            {measures[m].label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[0.65rem] tracking-wider text-ink-3 uppercase">Filtre région</span>
        {['Toutes', ...dims.client.values].map((r) => (
          <button key={r} type="button" aria-pressed={filter === r} disabled={!filterable} onClick={() => setFilter(r)}
            className={`rounded-lg border px-3 py-1 text-xs transition-colors disabled:opacity-40 ${filter === r ? 'border-synapse bg-synapse-soft text-ink' : 'border-line text-ink-2 hover:border-line-strong'}`}>
            {r}
          </button>
        ))}
        {!filterable && <span className="text-xs text-ink-3">(la région est déjà l’axe d’analyse)</span>}
      </div>

      <p className="text-sm text-ink-2">
        Les faits ne bougent pas : seul le regroupement change. C’est ce qui rend l’étoile facile à naviguer, et ce qui garantit
        qu’un chiffre global reste le même quel que soit l’axe choisi.
      </p>
    </div>
  );
}
