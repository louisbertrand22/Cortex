import { motion } from 'motion/react';
import { useState } from 'react';

// Choisir une couche d'échange selon le besoin : MFT, ETL, ESB, data streaming ou data virtualisation
// (FDDM session 3, « Différents types de couches d'échange / middleware » et « La data virtualisation »)
type Rythme = 'batch' | 'evenement' | 'continu';
type Sol = 'mft' | 'etl' | 'esb' | 'stream' | 'virt';

const sols: { id: Sol; label: string; famille: string; text: string }[] = [
  { id: 'mft', label: 'MFT', famille: 'Point à point', text: 'Managed File Transfer : transfert « à plat » de fichiers d’un point à un autre, sans transformation. Les formats de sortie et d’entrée doivent déjà être compatibles.' },
  { id: 'etl', label: 'ETL', famille: 'Batch', text: 'Extract, Transform, Load : extraction, transformation et agrégation, typiquement du SI opérationnel vers le SI décisionnel.' },
  { id: 'esb', label: 'ESB', famille: 'Événementiel', text: 'Enterprise Service Bus : intégration distribuée vers plusieurs consommateurs, messages routés, transformés et sécurisés, gestion de processus.' },
  { id: 'stream', label: 'Data streaming', famille: 'Flux continu', text: 'Les producteurs publient des flux d’événements que les consommateurs lisent à leur rythme (asynchrone). Conçu pour de très gros volumes : logs, IoT, clickstream.' },
  { id: 'virt', label: 'Data virtualisation', famille: 'Accès direct', text: 'Une surcouche se connecte aux sources et présente les données en (quasi) temps réel, sans les copier.' },
];

function pick(copie: boolean, rythme: Rythme, transfo: boolean, gros: boolean, multi: boolean): { sol: Sol; why: string } {
  if (!copie) return { sol: 'virt', why: 'Tu ne veux pas répliquer les données : seule la data virtualisation lit directement les sources, sans copie physique.' };
  if (rythme === 'continu' || (gros && rythme === 'evenement'))
    return { sol: 'stream', why: 'Un flux continu d’événements, ou de très gros volumes au fil de l’eau : le streaming découple producteurs et consommateurs et absorbe le débit.' };
  if (rythme === 'evenement')
    return { sol: 'esb', why: multi || transfo
      ? 'Des messages à l’événement, à router et transformer vers plusieurs consommateurs : c’est le rôle du bus de services.'
      : 'Un échange à l’événement : l’ESB route le message et déclenche l’action côté consommateur, même s’il n’y en a qu’un.' };
  if (transfo || gros)
    return { sol: 'etl', why: 'Un traitement par lots qui doit transformer ou agréger les données avant de les charger : l’ETL est fait pour ça.' };
  return { sol: 'mft', why: multi
    ? 'Des fichiers déjà au bon format, envoyés par lots : un transfert à plat suffit, même vers plusieurs destinataires (un envoi par destinataire).'
    : 'Un fichier déjà au bon format, d’un point à un autre, par lots : le transfert à plat est le plus simple.' };
}

const Toggle = ({ label, value, on, options }: { label: string; value: string; on: (v: string) => void; options: { v: string; l: string }[] }) => (
  <div className="grid gap-1.5">
    <span className="text-sm text-ink-2">{label}</span>
    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.v} type="button" role="radio" aria-checked={value === o.v} onClick={() => on(o.v)}
          className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${value === o.v ? 'border-signal bg-signal-soft text-ink' : 'border-line text-ink-2 hover:border-line-strong'}`}>
          {o.l}
        </button>
      ))}
    </div>
  </div>
);

export default function ExchangePickerIsland() {
  const [copie, setCopie] = useState(true);
  const [rythme, setRythme] = useState<Rythme>('batch');
  const [transfo, setTransfo] = useState(true);
  const [gros, setGros] = useState(false);
  const [multi, setMulti] = useState(false);
  const r = pick(copie, rythme, transfo, gros, multi);

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Toggle label="Copier les données est-il acceptable ?" value={copie ? 'o' : 'n'} on={(v) => setCopie(v === 'o')}
          options={[{ v: 'o', l: 'Oui' }, { v: 'n', l: 'Non, lire à la source' }]} />
        <Toggle label="À quel rythme ?" value={rythme} on={(v) => setRythme(v as Rythme)}
          options={[{ v: 'batch', l: 'Par lots (la nuit)' }, { v: 'evenement', l: 'À l’événement' }, { v: 'continu', l: 'Flux continu' }]} />
        <Toggle label="Faut-il transformer ou agréger ?" value={transfo ? 'o' : 'n'} on={(v) => setTransfo(v === 'o')}
          options={[{ v: 'o', l: 'Oui' }, { v: 'n', l: 'Non, formats compatibles' }]} />
        <Toggle label="Quel volume ?" value={gros ? 'g' : 'm'} on={(v) => setGros(v === 'g')}
          options={[{ v: 'm', l: 'Modéré' }, { v: 'g', l: 'Très gros (logs, IoT)' }]} />
        <Toggle label="Combien de consommateurs ?" value={multi ? 'n' : '1'} on={(v) => setMulti(v === 'n')}
          options={[{ v: '1', l: 'Un seul' }, { v: 'n', l: 'Plusieurs' }]} />
      </div>

      <div className="grid gap-2 sm:grid-cols-5" aria-live="polite">
        {sols.map((s) => {
          const on = s.id === r.sol;
          return (
            <motion.div key={s.id} layout animate={{ scale: on ? 1 : 0.97, opacity: on ? 1 : 0.55 }} transition={{ duration: 0.3 }}
              className={`rounded-xl border p-3 ${on ? 'border-signal bg-signal-soft' : 'border-line bg-surface'}`}>
              <p className="font-mono text-[0.65rem] tracking-[0.1em] text-ink-3 uppercase">{s.famille}</p>
              <p className={`font-semibold ${on ? 'text-signal' : 'text-ink-2'}`}>{on ? '✓ ' : ''}{s.label}</p>
            </motion.div>
          );
        })}
      </div>

      <motion.div key={r.sol + r.why} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
        className="rounded-xl border border-line bg-surface-2 p-4 text-sm">
        <p className="text-ink"><span className="font-semibold text-signal">Recommandé : {sols.find((s) => s.id === r.sol)!.label}.</span> {r.why}</p>
        <p className="mt-2 text-ink-3">{sols.find((s) => s.id === r.sol)!.text}</p>
      </motion.div>
    </div>
  );
}
