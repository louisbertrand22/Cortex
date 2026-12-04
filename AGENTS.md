# Cortex — guide pour les agents

Site de révision statique : des supports de cours transformés en pages visuelles, enrichies et interactives.
Astro 7 (output `static`) + MDX + Tailwind 4 + îlots React 19/motion + Mermaid 12 + Pagefind.
En ligne sur `cortex.louis-bertrand.fr` (Vercel). **Un push sur `main` = une mise en production.**

Ce fichier est la référence commune à tous les agents. Des guides plus précis vivent à côté du code :

| Fichier | Quand le lire |
| --- | --- |
| `src/content/lessons/AGENTS.md` | Rédiger ou modifier une leçon (frontmatter, structure, ton, modèle à copier) |
| `src/components/viz/AGENTS.md` | Créer une visualisation interactive (îlot React) |
| `src/pages/guide.mdx` → `/guide` | Voir le rendu de chaque composant MDX |

## Commandes

```bash
source ~/.nvm/nvm.sh && nvm use   # Node 24, obligatoire avant toute commande npm
npm run dev                       # http://localhost:4321 (la recherche n'y marche pas)
npm run build                     # astro build + index Pagefind : doit passer sans erreur
npm run preview                   # sert dist/ avec la recherche (démon Astro : `npx astro preview stop` pour l'arrêter)

# Vérification visuelle (après un build ; Chromium via playwright-core, captures dans .shots/)
npm run shots                     # toutes les leçons, 1440 px clair + 390 px sombre ; échoue si Mermaid/JS/débordement
npm run shots -- aiad/03 /guide/  # pages choisies (bout de chemin ou chemin complet)
npm run islands                   # actionne chaque contrôle de chaque îlot, capture avant/après ; échoue si erreur JS
npm run check:pwa                 # manifeste, installabilité, service worker, hors ligne, bouton Installer
npm run assets                    # régénère icônes PWA et public/og.png (logo ou accroche modifiés)
```

Les scripts de `scripts/` servent `dist/` eux-mêmes et s'arrêtent avec lui (port `PREVIEW_PORT`, 4329 par défaut).
Chromium : `CHROME_PATH`, sinon celui de playwright, sinon `~/.cache/ms-playwright`, sinon le navigateur système ;
s'il manque : `npx playwright install chromium`. Coupe les serveurs (dev/preview) que tu as lancés avant de rendre la main.

## Arborescence utile

```
src/content/subjects.json                 # une entrée par matière
src/content/lessons/<matière>/<NN-slug>.mdx
src/content.config.ts                     # schémas Zod des deux collections (source de vérité)
src/components/mdx/index.ts               # composants disponibles dans les leçons, sans import
src/components/viz/                       # îlots React + wrapper .astro (client:visible)
src/layouts/                              # BaseLayout (SEO, PWA), LessonLayout, GuideLayout
public/                                   # manifeste, service worker, icônes, og.png, robots.txt
scripts/                                  # vérification visuelle (playwright-core) et génération des icônes
```

## Intégrer un nouveau cours — procédure

L'utilisateur fournit en général un support (HTML exporté, PDF, notes) et demande « ajoute le cours ».
Un cours = une **matière** (`subjects.json`) découpée en **sessions** (une leçon MDX par session).

### 1. Lire le support en entier

- Les HTML de cours pèsent plusieurs Mo (polices et images en base64) : extraire le texte avec un parser HTML
  (Python `html.parser`/BeautifulSoup), en ignorant `<script>` et `<style>`. Ne jamais `cat` le fichier brut.
- PDF : extraire le texte page par page ; regarder les pages-schémas en image si elles portent du sens.
- Repérer : le plan, les définitions, les chiffres, les schémas, les « choses à retenir » / questions de quiz du prof.
- Repérer aussi les **trous** : puces sans explication, sigles non développés, schémas muets, enchaînements
  absents. Ce sont les endroits à rédiger et compléter à l'étape 3.

### 2. Déclarer la matière (si elle n'existe pas)

Ajouter un objet dans `src/content/subjects.json` :

```json
{
  "id": "slug-court",
  "title": "Titre complet de l'UE",
  "short": "SIGLE",
  "description": "Une à deux phrases, 120-160 caractères : c'est aussi la meta description Google.",
  "teacher": "Prénom Nom",
  "semester": "S9",
  "domain": "ia",
  "accent": "signal",
  "order": 3,
  "plannedSessions": 5,
  "upcoming": [{ "session": 2, "title": "Titre annoncé", "description": "Optionnel" }]
}
```

- `domain` ∈ `ia | architecture | infrastructure | genie-logiciel | securite | data | economie | philosophie | autre`. Un nouveau domaine
  demande de l'ajouter à l'enum de `src/content.config.ts` **et** à `domainLabels` dans `src/lib/content.ts`.
- `plannedSessions` : nombre total de sessions de l'UE ; les sessions sans leçon s'affichent en pointillés « à venir ».
- `upcoming` : titres des sessions annoncées mais pas encore rédigées. **Retirer l'entrée dès que la leçon existe.**
- `order` : position dans la liste des cours (le plus petit en premier).
- `private` (optionnel, `false` par défaut) : matière visible par le seul propriétaire. Voir § Cours privés.
- `parts` (optionnel) : découpe la matière en parties, `[{ "title", "description", "from" }]`. Une partie commence à la
  session `from` et court jusqu'à la suivante ; son titre s'affiche sur la page de la matière et dans l'en-tête des leçons.

### 3. Rédiger la leçon

Fichier `src/content/lessons/<matière>/<NN>-<slug>.mdx` (`NN` = numéro de session sur deux chiffres).
Toutes les règles de rédaction, le frontmatter et un modèle complet sont dans **`src/content/lessons/AGENTS.md`**.

Les trois règles qui ne se négocient pas :

1. **Fidélité vs enrichissement.** Ce qui vient du support est rédigé dans le flux normal. Tout ce qui vient
   d'ailleurs (approfondissement, état de l'art, best practice, retour terrain) va dans `<DeepDive>` et cite
   sa source dans le frontmatter `sources`.
2. **Rédiger, pas recopier.** Un support PowerPoint est souvent une suite de puces faites pour l'oral : c'est à
   l'agent de compléter ce que le prof disait (reformuler, relier les idées, développer les sigles, expliquer le
   « pourquoi », détailler une slide trop elliptique) pour que la leçon se comprenne seule. Ces explications vont
   dans le flux ; les faits nouveaux, dans `<DeepDive>`. Détail dans `src/content/lessons/AGENTS.md`
   § « Du support à la leçon ».
3. **Visualiser chaque concept complexe** : Mermaid, `<Pipeline>`, `<BarChart>`, `<Compare>`… ou un nouvel îlot
   (`src/components/viz/AGENTS.md`) quand manipuler aide à comprendre.

### 4. Vérifier

- `npm run build` sans erreur ni avertissement de contenu. Pagefind doit indexer une page de plus.
- `npm run shots -- <matière>/<NN>` : vérifie automatiquement Mermaid, erreurs JS et débordement horizontal en
  **1440 px clair** et **390 px sombre** (code de sortie 1 en cas de problème).
- **Regarder les captures** de `.shots/pages/` (tranches de 2000 px) : le script ne voit pas tout. Contrôler que
  les titres de `<Compare>` s'affichent, que les `<Stat>` ne passent pas à la ligne bizarrement, que les schémas
  sont lisibles sur mobile.
- Si la leçon a des îlots : `npm run islands -- <matière>/<NN>`, puis regarder les captures avant/après de `.shots/islands/`.
- La page de la matière (`/cours/<matière>/`) montre la nouvelle session ; la recherche (Ctrl K) la trouve.

### 5. Livrer

- Commit en français, au présent, qui dit ce qui change (« Ajoute la session 3 d'AIAD : RAG avancé »).
- `git push origin main` (SSH) déclenche le déploiement Vercel. Ne pousser qu'un build vérifié.
- Rendre compte : ce qui a été ajouté, les choix d'enrichissement faits, ce qui reste à faire (sessions à venir).

## Composants MDX (sans import)

Rendu de chacun sur `/guide`. Props exactes dans `src/components/mdx/*.astro`.

| Composant | Usage |
| --- | --- |
| `<Callout type="…" title="…">` | `note`, `tip`, `warning`, `danger`, `definition`, `exam` (point testé à l'examen) |
| `<DeepDive title="…" level="…">` | Enrichissement hors support. `level` : `approfondissement`, `best-practice`, `terrain`, `état-de-l-art` |
| `<Steps>` | Liste numérotée en frise (contenu = liste Markdown `1.`) |
| `<CardGrid cols={2\|3}>` + `<Card title kicker tone>` | Grille de cartes. `tone` : `default`, `signal`, `synapse`, `amber`, `danger`, `muted` |
| `<Compare leftTitle rightTitle>` | Deux colonnes, contenu dans `<Fragment slot="left">` / `<Fragment slot="right">` |
| `<Stat value label hint>` | Chiffre clé (valeur courte : « 1 000 Md », pas une phrase) |
| `<KeyIdea>` | La phrase à retenir d'une partie |
| `<Figure caption wide>` | Cadre + légende autour d'un schéma ou d'un îlot |
| `<Quiz question options={[…]} answer={i}>` | QCM, explication en contenu. `answer` = index à partir de 0 |
| `<Takeaways>` | « À retenir » final, 5 points maximum (liste `1.`) |
| `<Pipeline steps={[{title, caption, detail, tone}]}>` | Étapes séquentielles animées et cliquables |
| `<BarChart unit data={[{label, value, highlight}]}>` | Barres animées |

Îlots spécifiques à un cours : voir `src/components/viz/AGENTS.md`.

## Pièges connus

- **MDX — slot et prop de même nom** : un slot nommé (`<Fragment slot="x">`) écrase une prop `x`. D'où
  `leftTitle`/`rightTitle` sur `<Compare>`. Ne jamais donner à une prop le nom d'un slot.
- **Mermaid** :
  - `classDef x fill:var(--signal-soft),stroke:var(--signal);` est permis (les `var()` suivent le thème) ;
  - `#` dans un libellé le tronque : écrire `#35;`. Pas de `;` dans un libellé (séparateur d'instructions) ;
  - préférer `flowchart TB` avec des sous-graphes `direction LR` : un diagramme large devient illisible
    (colonne de 72rem max, ~50rem sur un portable, 358 px sur mobile).
- **Accolades en MDX** : `{` et `}` dans le texte sont interprétés comme du JS. Les échapper (`\{`) ou les mettre en code.
- **`<` en MDX** : `a < b` dans le texte casse le parseur ; écrire `&lt;` ou reformuler.
- **`middleware.ts`** : Vercel l'exécute en ESM Node.js natif, **sans bundle**. Un import JSON exige
  `with { type: 'json' }`, sinon tout le site tombe en `500 MIDDLEWARE_INVOCATION_FAILED`. Tester avec
  `node -e "import('./middleware.ts')"` (Node 22+ lit le TypeScript directement), pas avec esbuild.
- **Brouillon** : `draft: true` dans le frontmatter masque la leçon en production (visible en dev).

## Conventions de design

Papier/encre, accent `signal` (vermillon) = contenu du cours, `synapse` (teal) = enrichissement. Display : Instrument Serif
(titres d'exergue uniquement), texte : Geist, code : Geist Mono. Couleurs : **uniquement les tokens CSS**
(`var(--signal)`, `text-ink-2`…), jamais d'hexadécimal dans un composant. Animations sobres (`ease-out-expo`),
respect de `prefers-reduced-motion`. **Pas de dépendance réseau au runtime** (polices et scripts servis par le site).

## Cours privés

Une matière `"private": true` dans `subjects.json` est générée comme les autres (mêmes URL `/cours/<id>/…`), mais :

- **verrou serveur** : `middleware.ts` (Routing Middleware Vercel, à la racine) redirige toute requête vers
  `/cours/<id-privé>/…` ou `/prive/` sans cookie de session valide vers `/connexion/` ;
- connexion par mot de passe : variable d'environnement **`CORTEX_PASSWORD`** sur Vercel (sans elle, tout reste fermé).
  Cookie `HttpOnly`/`Secure` signé HMAC, 30 jours ; changer le mot de passe déconnecte toutes les sessions.
  `/deconnexion/` efface le cookie et le cache hors ligne ;
- **absente des pages publiques** (accueil, `/cours/`, navigation latérale des leçons publiques), de l'index
  Pagefind public, du sitemap, et en `noindex` ; listée sur `/prive/` (lien « Espace privé » en pied de page),
  avec sa navigation complète dans les leçons privées ;
- **visiteur connecté** : le middleware sert `/` et `/cours/` depuis `/prive/accueil/` et `/prive/cours/` (toutes les matières), les leçons publiques depuis leur copie `/prive/lecons/…` (navigation latérale
  complète), et la recherche
  fusionne un second index Pagefind, `/prive/pagefind/`, construit par `scripts/pagefind.mjs` (appelé par
  `npm run build`) et protégé comme le reste de `/prive/`. Le cookie `cortex_connecte=1`, lisible en JS, ne sert
  qu'à dire à la recherche de tenter la fusion : il n'ouvre aucun accès ;
- en local (`dev`, `preview`, scripts de captures) le middleware ne tourne pas : tout est visible, et
  `npm run shots` couvre aussi les pages privées (il parcourt `dist/`, plus le sitemap).

Les fichiers de `/_astro/` (images importées, scripts d'îlots) restent publics sous des noms hachés : ne pas y mettre
de secret.

## SEO et PWA

- `BaseLayout` gère canonical, Open Graph/Twitter (`/og.png`), JSON-LD (prop `jsonLd`, `@context` ajouté) et `noindex`
  (404 seulement). Les leçons émettent `LearningResource` + `BreadcrumbList`, les matières `Course`
  (helpers `author`/`breadcrumbLd` dans `src/lib/content.ts`). Rien à faire pour un nouveau cours : le `title` et la
  `description` du frontmatter deviennent le titre et la meta description.
- PWA : `public/manifest.webmanifest`, `public/sw.js` (pages réseau d'abord, `/_astro/` cache d'abord ; incrémenter
  `CACHE` si la stratégie change). `InstallButton` (en-tête) n'apparaît que si l'installation est possible, ou sur iOS.

## Cours existants

| id | Matière | Public | Particularités |
| --- | --- | --- | --- |
| `aiad` | Architecture AI Driven (S9, Gabriel Lion) | Étudiants ingénieurs | Dérivé des supports du prof ; tutoiement, ton direct, termes anglais conservés |
| `arcl` | Architecture Cloud (Yannick Neff) | Étudiants ingénieurs | Dérivé de supports PowerPoint datés (~2016) : les évolutions depuis (Broadcom/VMware, versions OpenStack, SLA AWS, réglementation) vont en `<DeepDive>` ; fil rouge TD « cloud hybride » en `<Callout type="tip" title="Côté TD">` |
| `ubsi` | Urbanisation des SI (Jean-Christophe Ferry) | Étudiants ingénieurs | Dérivé de supports PowerPoint (urbanisation ~2017, middleware promo 2026) ; ordre des sessions : urbanisation, puis services, puis cadre d'intégration ; exemples « Du métier aux applications » en exercices |
| `methodes` | Méthodes de développement (Hervé Durand) | Étudiants ingénieurs | Dérivé de supports PDF (2025) : introduction, XP, CMMI ; les approximations des supports (paternité d'UP, version du Scrum Guide, structure CMMI v1.1) sont signalées en `<DeepDive>` sans corriger le flux |
| `pit` | Perspective IT (exposés POV d'étudiants) | Étudiants ingénieurs | Une session = un exposé « POV » de deux étudiants SIGL, en anglais ; numéro de session = numéro du POV (les autres s'affichent « à venir ») ; chiffres et événements rapportés tels quels par les exposants, avec un avertissement en tête, les erreurs repérées en `<DeepDive>` |
| `arla` | Architecture logicielle (Nathan Prats & Mathieu Bouchet) | Étudiants ingénieurs | Dérivé de supports PowerPoint (promo 2027) ; fil rouge Expense.io (SaaS de notes de frais) gardé comme étude de cas ; débats, quiz de séance, projet et soutenance volontairement omis ; les questions des slides deviennent des `<Quiz>` |
| `gen-archi` | Génération Architecture (Yannick Neff) | Étudiants ingénieurs | Dérivé de supports PowerPoint (même prof qu'ARCL) : Platform 2 (datacenter, virtualisation) contre Platform 3 (cloud native) ; TD Terraform, suivis et soutenance volontairement omis ; approximations du support (« ACP », « CICS », *scale in*) signalées en `<Callout>` ou `<DeepDive>` |
| `acoo` | Analyse et conception orientée objet | Étudiants ingénieurs | Partie « Design patterns » (`parts`) dérivée d'exposés d'étudiants SIGL (PowerPoint, un pattern par groupe) : sessions 1 à 3 par famille du GoF (création, structure, comportement), puis une session par paire d'exposés (4 Composite/Flyweight, 5 Chain of Responsibility/Command, 6 Observer/Interpreter, 7 State/Strategy/Memento avec la vue d'ensemble) ; noms d'étudiants des exemples neutralisés ; avertissement « exposés d'étudiants » en tête ; erreurs des slides (rôles Target/Adaptee, code C#) signalées en `<DeepDive>` |
| `fddm` | Fondamentaux de la data et du management des données (Franck Bréchet, Tasmane) | Étudiants ingénieurs | Dérivé d'un support PDF unique de 160 slides (2026), découpé en 12 sessions et 4 `parts` suivant les parties du support (partie 2 : une session par brique A à G) ; carte `<DataMap active>` en tête des sessions de la partie 2 ; approximations du support (CAP, loi Lemaire, « open data » de Carrefour/Fnac Darty, chiffre Gartner) signalées en `<DeepDive>` |
| `ia-zero` | L'IA expliquée de zéro (Débutants) | Débutant non technique, tout âge (sessions 1-5 écrites pour des lycéens, exemples scolaires) | Pas de support : tout est rédigé ; tutoiement ; aucun terme non expliqué ; session 6 « Bien utiliser Claude Pro » pour adultes : encadré « 18 ans et plus » en tête (conditions d'Anthropic), offres, prix et limites datés de novembre 2026 d'après claude.com/pricing, à rafraîchir à chaque changement d'offre |
| `eco-finance` | Économie, finance et bourse (Adultes) | Adulte non spécialiste | Pas de support : tout est rédigé (plan validé : 10 sessions en 3 parties, macro, finance, bourse) ; tutoiement ; « le cœur dans le flux, le hors-programme dans `<DeepDive>` » ; chiffres datés et sourcés (Insee, BCE), à rafraîchir ; entreprise fictive Cycléa (chapitres 5-6) reprise d'une session à l'autre ; la session 10 (investir en France) porte un avertissement « pas un conseil en investissement » ; fiscalité et taux des livrets de novembre 2026 (flat tax 31,4 %, Livret A 1,7 %), à mettre à jour à chaque changement |
| `philo` | Philosophie : penser par soi-même (Adultes) | Adulte non spécialiste | Pas de support : tout est rédigé (plan validé : 12 sessions en 4 parties, outils, connaître, agir, exister) ; tutoiement ; culture générale par grandes questions, auteurs en interlocuteurs ; citations courtes via `<Quote>`, toujours avec œuvre et passage (traductions françaises usuelles), formules apocryphes signalées comme telles ; frise `PhiloTimeline` commune au cours (y mettre à jour le champ `sessions`) |

Toutes ces matières sont **privées** (`"private": true`) sauf `ia-zero`, `eco-finance` et `philo`, seules visibles publiquement. Une nouvelle
matière est publique par défaut : demander à l'utilisateur si elle doit être privée.
