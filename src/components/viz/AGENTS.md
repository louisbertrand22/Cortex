# Créer une visualisation

Avant d'en créer une, vérifier qu'un composant MDX standard (`<Pipeline>`, `<BarChart>`, Mermaid, `<Compare>`…) ne
suffit pas. Un nouvel îlot se justifie quand **manipuler** fait comprendre (un curseur, un clic, une animation pas à pas).

## Deux sortes de composants

- **Statique** (`.astro` seul) : schéma sans interaction, rendu au build, zéro JavaScript envoyé.
  Exemples : `Layers`, `PriorityMatrix`, `RagTriangle`, `ValueChain`.
- **Îlot interactif** (React 19 + `motion`) : deux fichiers.
  - `NomIsland.tsx` : le composant React, `export default`.
  - `Nom.astro` : le wrapper qui porte la directive d'hydratation (MDX ne peut pas la porter lui-même) :

    ```astro
    ---
    import Island from './NomIsland';
    ---
    <Island client:visible {...Astro.props} />
    ```

    S'il prend des props, les typer dans le wrapper (`interface Props { … }`), comme `Pipeline.astro` ou `BarChart.astro`.

Puis **enregistrer** le wrapper dans `src/components/mdx/index.ts` (import + entrée dans `components`) : il devient
utilisable dans toutes les leçons sans import. L'ajouter aussi à la liste du cours concerné ci-dessous.

## Règles

- **Couleurs** : uniquement les tokens (`var(--signal)`, `var(--synapse)`, `var(--ink-2)`, `var(--line)`… ou les classes
  Tailwind `text-signal`, `bg-surface-2`, `border-line`). Jamais d'hexadécimal : le composant doit suivre le thème
  clair/sombre. Rappel du code couleur : `signal` = contenu du cours, `synapse` = enrichissement / réussite,
  `amber` = attention, `danger` = erreur.
- **SVG** : `viewBox` fixe et `className="w-full"`, pour s'adapter de 358 px (mobile) à 72rem. Texte SVG ≥ 3,5 unités
  pour un viewBox de 100 de large, sinon illisible sur mobile.
- **Animations** : `motion` (`motion.div`, `animate`, `useInView` pour démarrer à l'entrée dans l'écran), courbes sobres.
  Ne pas animer `points` d'un `<polygon>` dont le nombre de sommets varie (non interpolable) : utiliser un élément simple.
  `prefers-reduced-motion` : `src/styles/global.css` ne neutralise que les animations et transitions **CSS** ; celles de
  `motion` sont pilotées en JS. Pour une animation en boucle ou longue, lire `useReducedMotion()` (de `motion/react`)
  et afficher directement l'état final.
- **Accessibilité** : vrais `<button>`/`<input>`, `aria-label` sur les contrôles sans texte, état lisible sans la couleur
  (texte ou icône en plus).
- **Autonomie** : données en dur dans le fichier (pas de fetch), état initial déjà parlant (la capture d'écran sans
  interaction doit montrer quelque chose d'utile), un bouton « Recommencer » si l'état peut se perdre.
- **Textes** : en français, au ton du cours qui l'utilise. Un texte qui guide doit décrire l'interface réelle
  (« clique dans le graphique » et non « le dernier bouton » s'il n'y a pas de bouton).

## Vérifier

Dans une leçon (ou sur `/guide`) : build, puis rendu clair/sombre, 1440 px et 390 px, et **cliquer** sur chaque contrôle
(`npm run islands -- <page>` les actionne tous et capture avant/après dans `.shots/islands/` ; un scénario précis
— entraîner jusqu'au bout, enchaîner des choix — se teste à la main en preview). Aucune erreur dans la console.

## Îlots existants par cours

- **AIAD** : `AiNesting` · `Tokenizer` · `Temperature` · `PriorityMatrix` · `Maturity` · `Hosting` · `Tco` · `ContextWindow`
  · `EmbeddingMap` · `Chunking` · `RagTriangle` · `Layers` (bandeau TOGAF, prop `active`) · `ValueChain` (props `title`, `steps`).
- **ia-zero** : `Teach` (perceptron pommes/citrons) · `Neuron` (vote pondéré « aller au ciné ») · `NextWord` (mot suivant
  + température) · `PromptBuilder` (les 5 ingrédients d'un prompt) · `Refine`
  (itérer sur une réponse par relances) · `ClaudeToolPicker` (six situations, quel outil de Claude choisir, gratuit ou
  Pro, offres de novembre 2026) · `ConversationCost` (ce que le modèle relit à chaque message, coût d'une longue
  conversation, unités illustratives).
- **ARCL** : `ServiceModels` (IaaS/PaaS/SaaS, qui gère quelle couche) · `Scaling` (scale out vs scale in, panne d'un
  serveur) · `AzFailure` (mono-AZ, multi-AZ, multi-région face à une panne).
- **UBSI** : `SplitModels` (standard, ERP, data centric, micro services) · `Availability` (composants en série ou en
  parallèle) · `IntegrationTiers` (intégration manuelle, IHM, AS, batch, base de données).
- **MÉTHODES** : `EffortRatios` (méthode des ratios : une estimation, toutes les phases) · `Prioritize` (backlog classé
  par RICE ou WSJF) · `CmmiLevels` (CMMI étagé vs continu, les 25 secteurs clés).
- **PIT** : `Harness` (le harnais autour du LLM : quelles tâches deviennent possibles) · `RackDensity` (densité d'un rack,
  refroidissement et réseau imposés) · `ChangeRisk` (changement ITIL validé selon le risque vs circuit unique alourdi)
  · `WorkloadPlacement` (quelle charge, où : cloud, CapEx sur site/HaaS, edge ou hybride) · `LockInCheck` (innovation
  ou vendor lock-in : les quatre questions et les règles d'or) · `AutonomyGate` (AIOps : niveau d'autonomie selon la
  réversibilité de l'action, le rollback testé et le contexte) · `SimulationCost` (coût d'une simulation plus
  fine : maillage, 2D/3D, prévisions d'ensemble) · `KillChainControls` (Kyivstar : activer un contrôle par étape de l'attaque) · `CarbonAwareShift` (décaler un
  job vers un creux d'intensité carbone) · `SovereigntySorter` (ranger des données en souverain, privé ou public, cadre 5/15/80)
  · `EdgePlacementGrid` (POV 05 : cinq questions, vitesse, autonomie, gravité des données, loi sur site, mutualiser ;
  emplacement possible, de l'équipement au cloud, et verdict) · `EdgeFleetBill` (POV 05 : facture annuelle d'une flotte
  edge, matériel visible contre coûts cachés, coût par site) · `IncidentDefense` (POV 21 : choisir un incident, activer les défenses qui le
  couvrent vraiment).
- **ARLA** : `CapTheorem` (choisir deux garanties sur trois, le cas Expense.io multi-région) · `SyncAsync` (soumission
  synchrone vs asynchrone face à une API lente) · `ApiStyles` (REST, GraphQL, POST Action, gRPC selon le consommateur)
  · `Idempotence` (rejouer une requête : l'état final change-t-il ?).
- **GEN ARCHI** : `Partitioning` (cloisonnement d'un serveur, du standalone au conteneur : isolation vs agilité)
  · `Raid` (faire tomber des disques en RAID 0, 1, 5, 6, 10) · `IntegrationTopology` (point à point, EAI ou ESB :
  combien d'interfaces pour N applications) · `Monitoring` (push, pull ou remédiation automatique face à une panne).
- **ACOO** : `CloneDepth` (Prototype : copie superficielle ou profonde, modifier le clone touche-t-il le prototype ?)
  · `ClassExplosion` (Bridge : N × M classes en héritage contre N + M en composition) · `DecoratorStack` (Decorator :
  envelopper un café, délégation de `getCost()`, l'ordre des décorateurs) · `VisitorTradeoff` (Visitor : ajouter
  une opération ou un élément, quels fichiers changent) · `FlyweightMemory` (Flyweight : mémoire d'une forêt avec et
  sans partage) · `RefundChain` (Chain of Responsibility : remboursement qui remonte la chaîne) · `CommandRemote`
  (Command : télécommande de volet, historique, annuler/rétablir) · `ObserverMatch` (Observer : match et bots abonnés,
  push ou pull) · `RuleInterpreter` (Interpreter : évaluer l'arbre d'une règle selon le contexte) · `StatePlayer` (State : le
  lecteur multimédia, chaque état traite play/stop et choisit la transition) · `MementoHistory` (Memento : déplacer des
  formes et annuler, memento complet ou incrémental).
- **ÉCO** : `SupplyDemand` (offre et demande sur le marché des glaces, chocs et prix d'équilibre) · `PurchasingPower`
  (inflation, durée et taux d'un placement : pouvoir d'achat et rendement réel) · `DebtSnowball` (ratio dette/PIB
  sur 20 ans selon taux, croissance et solde primaire) · `CompoundGrowth` (intérêts composés : capital, versements,
  taux, durée, comparaison aux intérêts simples) · `IncomeWaterfall` (compte de résultat de Cycléa et levier opérationnel)
  · `BondPrice` (prix d'une obligation selon le taux du marché, coupon, durée, sensibilité) · `OrderBook` (carnet
  d'ordres de Cycléa : ordres au marché ou à cours limité) · `Diversify` (volatilité d'un portefeuille selon le nombre
  d'actions et leur corrélation, risque de marché et spécifique) · `DcaLump` (investir en une fois ou chaque mois selon
  trois trajectoires) · `EnvelopeTax` (impôt sur un gain en CTO, PEA, assurance-vie, règles 2026 simplifiées).
- **PHILO** : `PhiloTimeline` (frise des philosophes du cours, par époque, fiche avec citation et sessions) · `Syllogism`
  (syllogisme catégorique : diagramme de Venn, validité par recherche de contre-exemple, lecture moderne) · `FallacyHunt`
  (dix arguments, trouver le sophisme, score) · `CartesianDoubt` (les trois raisons de douter de Descartes appliquées à
  des croyances, jusqu'au cogito) · `InductionChicken` (le poulet de Russell, confiance selon la règle de Laplace jusqu'au
  jour de fête) · `ChineseRoom` (la chambre chinoise de Searle : répondre en chinois avec un manuel, sans comprendre)
  · `DesireSorter` (classer huit désirs selon Épicure) · `Trolley` (trois variantes du dilemme du tramway, réponse de
  chaque théorie morale) · `FreedomMap` (deux questions, quatre positions sur le libre arbitre) · `PrisonerDilemma`
  (dilemme du prisonnier, avec ou sans souverain qui punit : Hobbes) · `VeilOfIgnorance` (choisir une société puis lever
  le voile : Rawls, revenus illustratifs).
- **FDDM** : `DataMap` (statique : carte des outils data de l'entreprise, prop `active` = briques en surbrillance parmi
  `plateforme`, `echange`, `decisionnel`, `referentiels`, `qualite`, `metadonnees`, `sio`) · `ExchangePicker` (choisir une
  couche d'échange selon copie, rythme, transformation, volume, consommateurs : MFT, ETL, ESB, streaming ou data
  virtualisation) · `StarSchema` (modèle en étoile : choisir l'axe d'analyse, la mesure, un filtre, agrégat recalculé)
  · `QualityCheck` (fichier clients fictif, six dimensions de qualité, cellules fautives et score) · `GoldenRecord`
  (consolider trois enregistrements d'une cliente selon la règle choisie, golden record et transcodification)
  · `DataCentric` (SI centré applications ou centré data : flux N × M contre N + M) · `DataOfficeModel` (data office
  décentralisé, fédéré ou centralisé : rôle du CDO, stratégie, coordination) · `DataStrategyMatrix` (deux curseurs,
  matrice Performeurs / Champions / Dépassés / Faiseurs de marchés, exemples fictifs).
- **Génériques** : `Pipeline` · `BarChart` (valeurs formatées en `fr-FR` : passer des nombres, pas des chaînes).
