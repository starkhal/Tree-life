# 🌳 Evolution Tree — Game Design & Feuille de Route

> **Document de référence vivant.** On coche les cases au fur et à mesure de l'avancement.
> Quand une tâche est finie : passer `[ ]` → `[x]`, et ajouter une ligne au *Journal* (§7).
>
> **Dernière mise à jour : 2026-07-11**

**Légende :** `[ ]` à faire · `[x]` fait · 🔴 critique · 🟠 important · 🟡 confort

---

## 0. 🔖 Reprise rapide (lire en priorité en début de session)

**Dernière session : 2026-07-11.** Grosse session : farming, économie, donjons, refonte visuelle.

### ✅ Sur `main` (poussé sur GitHub — `starkhal/Tree-life`)
- **Farming** : cul-de-sac fermé (graines en boutique, recettes « Cuisine du jardin », parcelles herbes/arbres).
- **Économie** : **Trésorerie** (puits d'or durable, 5 amélios à coût exponentiel) + capacité d'inventaire déplacée dedans + **banque pleine = voiding** des ressources farmées.
- **Donjons** : hub des **3 portes** (Épreuves / Siège / Abîme) dans l'onglet Combat. **Porte 1 « Les Épreuves » jouable** (vagues + boss, `DUNGEONS`, matériau `fragment_epreuve` + gear placeholder, rejouable).
- **Design** : passe visuelle globale (relief/halo/mouvement), typo **Cinzel** (titres) + **Quicksand** (sidebar).
- **Combat** : refonte visuelle — zones en accordéon (monstres + drops %), écran de combat en **2 panneaux** (arbre / ennemi). Reste **100% auto-résolu** (fuir + manger manuel).

### 🌿 En attente sur la branche `combat-types` (NON mergée — à valider visuellement)
- **Triangle de types Foudre ⚡ / Eau 💧 / Terre ⛰️** : armes & monstres typés, avantage = +30 % dégâts infligés / −25 % subis. UI complète (badges, avantage en combat, type conseillé par donjon, légende).
- **Pour reprendre** : `git checkout combat-types` → `npm run dev` → tester en combat → si OK : `git checkout main && git merge combat-types`. Sinon ajuster (magnitude `TYPE_ADV`, thème des armes).

### ▶️ Prochaine étape décidée : **l'ÉQUIPEMENT**
- Piste privilégiée : **tier « post-divin » craftable** avec les `fragment_epreuve` (Sylvi/Botanique/Runologie gagnent un palier) — remplace les placeholders de donjon.
- Autres pistes : typer tout le gear de façon cohérente, styles d'attaque (`melee/range` inutilisés), vérifier les effets d'amulettes.
- Portes 2 (Siège + compagnons) & 3 (Abîme + monnaie) : **plus tard**.

### ⚙️ Lancer / valider
`npm run dev` → http://localhost:5173/ · `npm run build` avant de conclure · DevPanel pour ajouter niveaux/ressources.

---

## 1. Positionnement

Idle / incrémental de type *skilling*, clone assumé de **Melvor Idle**, thème du manhwa
*Evolution Begins With A Big Tree*. Le joueur **est** un arbre qui monte 13 compétences en
parallèle, récolte, fabrique, combat, collectionne des compagnons (gacha), les envoie en
expédition, et « évolue » (prestige).

**État actuel** : socle **très large mais peu profond**. Tous les systèmes d'un gros idle
sont présents en surface, mais beaucoup sont des **coquilles** (jolies, sans impact
mécanique ou sans boucle fermée). ~60 % en largeur, ~25 % en profondeur.

---

## 2. Objectif du jeu

| Horizon | Objectif joueur | État |
|---|---|---|
| **Court terme** (secondes) | Lancer une action, encaisser la ressource | ✅ En place |
| **Moyen terme** (session) | Monter un skill, débloquer un palier, crafter, battre une zone, tirer un compagnon | ⚠️ Peu guidé |
| **Long terme** (méta) | Cumuler les niveaux totaux → **Évoluer** → grimper les 6 stades → **Arbre Cosmique** | ⚠️ Punitif & plafonné |

**Condition de « victoire » implicite** : atteindre le **Stade 6 / Arbre Cosmique** (somme de
1000 niveaux). Après : plus aucun contenu.

🔴 **Problème d'objectif** : le fantasme narratif est *montré* (6 images d'arbre) mais jamais
*raconté*. Aucune intro, aucune quête, aucun premier objectif fléché.

---

## 3. Mécaniques — catalogue & verdict

| Système | Rôle économique | Profondeur | Verdict |
|---|---|---|---|
| **Récolte** (photo, racines, branches, floraison, fruits) | Source primaire de matières | Moyenne (9 paliers) | ✅ Colonne vertébrale |
| **Craft** (sylvi, botanique, runologie, cuisine) | Matières → gear/food | Moyenne | ✅ Bien tiéré |
| **Combat** | Or + drops + XP combat | Faible (auto-résolu) | ⚠️ Sans décision |
| **Astrologie** (constellations + arbre) | Buffs de récolte | Moyenne (33 nœuds) | ⚠️ Effets fantômes restants |
| **Agriculture** | Duplique fruits/légumes | Très faible | 🔴 Cul-de-sac |
| **Gacha / Compagnons** | Collection | Nulle mécaniquement | 🔴 Coquille vide |
| **Expéditions** | Or + drops idle | Faible | 🔴 Indépendant du compagnon |
| **Boutique** | Puits d'or + upgrades | Faible | ⚠️ Se tarit vite |
| **Prestige / Ascension** | Méta-progression | Faible | 🔴 Punitif, plafonné, sans scaling |

### Les 3 « trous noirs » à corriger en priorité
- **🕳️ Gacha décoratif** : les stats atk/def/hp et le rang des compagnons ne sont **jamais lus**.
  Un SSR = un rang D en expédition. `level` figé à 1 (aucune XP compagnon).
- ~~**🕳️ Agriculture cul-de-sac**~~ ✅ **RÉGLÉ (2026-07-10)** : graines achetables en boutique
  (elles n'avaient aucune source), légumes/herbes consommés par 6 recettes « Cuisine du jardin »,
  parcelles `herbes`/`arbres` affichées et débloquées par niveau.
- **🕳️ Prestige punitif** : reset total contre **+1 point plat**. Max **5 points** (6 stades),
  or les 6 bonus coûtent **8 points** → jamais tout débloquable. Aucun *scaling* entre runs.

---

## 4. Boucles & économie

**Boucle cœur (fonctionne bien) :**
```
Action de récolte → ressources → craft → meilleur gear/food
        ↑                                       ↓
        └──────── XP → niveaux → paliers ───────┘
```

**Flux économique :**
```
RÉCOLTE ─► matières ─► CRAFT ─► gear ─► COMBAT ─► or + drops
   │                      │                          │
   │                      └► food ─► COMBAT (heal)   │
   ▼                                                 ▼
ASTRO (buffs)                                  BOUTIQUE (or → upgrades, se tarit)
GACHA ─► compagnons ─► EXPÉDITIONS ─► or + drops   (boucle isolée)
FARMING ─► légumes ─► ✗ rien                       (cul-de-sac)
```

**Deux failles d'économie :**
1. ~~**L'or n'a pas de puits durable**~~ ✅ **RÉGLÉ (2026-07-10)** : la **Trésorerie** (améliorations
   dorées à coût exponentiel, cf. §6) absorbe l'or en continu et à chaque run.
2. **Le combat est semi-fermé** (on crafte pour combattre, on combat pour crafter) — il manque
   une raison *externe* de combattre.

---

## 5. Diagnostic

**✅ Forces**
- Architecture data-driven exemplaire (ajout de contenu = éditer `gameData.js`).
- DA cohérente et soignée.
- Ampleur : 13 skills, 5 zones, 24 compagnons, 33 nœuds astro.
- Boucle cœur récolte→craft→XP satisfaisante.

**🔴 Failles structurelles (par impact)**
1. **Pas de progression hors-ligne** — la feature qui *définit* le genre idle.
2. **Systèmes en silos** — gacha, expéditions, farming ne nourrissent presque rien.
3. **Coquilles vides** — compagnons, mastery (`masteryXp` inutilisé), styles d'attaque
   (`melee/range` inutilisés), effets astro fantômes, matériaux boutique sans recette, donjons.
4. **Prestige non gratifiant**.
5. **Zéro onboarding / feedback méta** — pas de tuto, stats, achievements, notifications.

---

## 6. Feuille de route

### ✅ Déjà fait (corrections — session du 2026-07-08)
- [x] 🔴 Bonus de production astral réparés (`applyDropBonus` : cumul + fraction probabiliste)
- [x] 🟠 `TICK` court-circuité au repos (fin du re-render global permanent)
- [x] 🟠 Horloge locale `useTicker` sur Agriculture + Expéditions (barres fluides malgré le TICK en veille)
- [x] 🟡 Autosave réparé (ref + interval monté une fois + `beforeunload`)
- [x] 🟡 Crash `setOpenResult` supprimé à l'ouverture de booster

### Phase 1 — Rendre vivant l'existant *(meilleur ROI)*
- [x] 🔴 **Progression hors-ligne** : au chargement, crédite les cycles manqués de l'action
      active (récolte/craft/cuisine/astro), cap 12 h, + récap `<OfflineModal>`. Expéditions &
      parcelles étaient déjà résolues au timestamp → juste signalées dans le récap.
      *(`computeOfflineProgress` dans GameContext ; 13 tests unitaires OK.)*
- [x] 🔴 **Compagnons utiles** : puissance (stats effectives) vs `recommendedPower` de zone →
      `rewardMult` ×0.5→×2.0 (or + drops) et `durationMult` ×1.0→×0.5. **XP compagnon** gagnée
      par expédition → niveau (cap 20, +8 %/niv des stats de base). UI : stats effectives +
      barre d'XP (CompanionsView), aperçu puissance/récompense dans le sélecteur (ExpeditionsView).
      *(`companionStats/Power`, `expeditionModifiers`, `companionXpToNext` ; 13 tests OK.)*
- [x] 🟠 **Mastery** (par action, style Melvor) : chaque action/recette a sa maîtrise 0→99
      (`state.mastery[skill][action]`), gagnée à chaque cycle (en ligne **et** hors-ligne).
      Bonus = **chance de double production** (0.5 %→50 %). UI : barre de maîtrise sur chaque
      carte de récolte/fruits + `<MasteryBar>` dans les vues de craft/cuisine.
      *(`masteryLevelFromXp/DoubleChance` ; 10 tests OK.)*
- [ ] 🟠 **Effets astro fantômes** : implémenter `rare_chance`, `rarity_up`, `passive`, `secret`

### Phase 2 — Économie & prestige
- [x] 🔴 **Prestige à scaling** (modèle « les deux ») : points = `max(1, ⌊niveaux/100⌋)`
      (récompense l'effort) **+** multiplicateur permanent cumulatif `×(1 + 0.10·points)` sur
      prod/XP/or (survit aux resets). Prestige **répétable** au stade max. UI TreeView (points à
      gagner, ×mult actuel→suivant, bouton Prestiger). *(`ascensionPointsForLevels`,
      `permaMultiplier`, `scaledQty` ; 13 tests OK.)*
- [x] 🟠 **Puits d'or durables** : **Trésorerie** (`GOLD_UPGRADES`) — 5 améliorations dorées
      achetables en continu à **coût exponentiel** (`baseCost·growth^niveau`), chacune ajoutant à
      un canal de `getAscBonus` (or combat / prod récolte / XP récolte / dégâts combat / vitesse).
      Réinitialisées à l'évolution → **puits d'or renouvelé à chaque run**. Vue dédiée 🏦 +
      `BUY_GOLD_UPGRADE`. Coût nivMax ~10⁸ or (runway quasi-infini). Build + validation OK.
- [~] 🟠 **Fermer les culs-de-sac** — *farming fait ; matériaux boutique restants* :
  - [x] Graines de potager/herbes achetables en **boutique** (`isSeed`, packs ×5) → l'agriculture
        avait des graines sans **aucune source** (ni drop ni achat) : système injouable, corrigé.
  - [x] **6 recettes « Cuisine du jardin »** consommant légumes (radis/carotte/tomate) et herbes
        (herbe fraîche/menthe/sauge) → nourriture de combat (25→400 PV). Nouvelle boucle fermée :
        `boutique → graines → agriculture → légumes/herbes → cuisine → food → combat`.
  - [ ] Matériaux boutique (`essence_vitale`, `cristal_temporel`, `larme_cosmique`) sans recette
- [x] 🟡 **Afficher les parcelles `herbes` et `arbres`** dans `FarmingView` (+ déblocage des
      parcelles par niveau, qui ne se produisait **jamais** — bug latent corrigé)

### Phase 3 — Contenu endgame
> **Décision (2026-07-10) — Modèle de combat : reste 100% auto-résolu.** Aucune capacité active.
> Les seules actions du joueur pendant un combat : **Fuir** et **manger manuellement** (déjà en
> place). Les donjons s'appuient donc sur le moteur de combat existant, sans refonte.
- [~] 🟠 **Donjons** (déjà annoncés) : combats à vagues + boss + récompenses uniques
  - [x] Hub des 3 portes (Épreuves / Siège / Abîme), intégré à l'onglet Combat.
  - [x] **Porte 1 « Les Épreuves »** : 3 donjons (`DUNGEONS`) = vagues + boss, réutilise le moteur
        de combat (`START_DUNGEON`, branche donjon dans `COMBAT_TICK`). Rejouable (farm des
        `fragment_epreuve`), gear unique placeholder garanti à la 1re victoire (`firstClear`),
        modale de butin. Pas de soin entre vagues. Reset au prestige.
  - [ ] Porte 2 « Le Siège » (bloquée : nécessite compagnons au combat)
  - [ ] Porte 3 « L'Abîme » (vagues infinies + monnaie spéciale)
- [ ] 🟡 Zones combat/expédition 6-10, paliers de récolte au-delà, tier gear post-divin
- [ ] 🟡 **Compagnons en combat** (équipe de soutien) → lier gacha ↔ combat

### Phase 4 — Rétention & méta
- [ ] 🟠 **Achievements / codex** (attraper les 24 compagnons, maxer un skill, jalons de stade)
- [ ] 🟡 **Écran de statistiques** (temps réel, ressources cumulées, drops rares)
- [ ] 🟡 Objectifs / événements quotidiens

### Phase 5 — Onboarding & polish
- [ ] 🟠 **Intro narrative** + premier objectif fléché
- [ ] 🟡 **Juice** : toasts level-up, flash drop légendaire, son
- [ ] 🟡 **Robustesse save** : versioning + export/import
- [ ] 🟡 Écran de réglages

**Chemin critique conseillé vers une v1.0 :**
`Offline progress → Compagnons utiles → Prestige à scaling → Puits d'or → Donjons → Onboarding`

---

## 7. Journal des modifications

| Date | Fait |
|---|---|
| 2026-07-08 | Création du document. Corrections : astro prod, TICK au repos, `useTicker`, autosave, crash booster. |
| 2026-07-08 | **Phase 1 — Progression hors-ligne** implémentée (`computeOfflineProgress`, `lastSaved`, `CLEAR_OFFLINE_REPORT`, `OfflineModal`). Build + 13 tests OK. |
| 2026-07-08 | Bouton dev « ⏪ Simuler 1h d'absence » + réparation du bouton Reset (garde `__EVOTREE_NOSAVE__`). |
| 2026-07-08 | **Phase 1 — Compagnons utiles** : puissance→récompenses/durée d'expédition, XP & niveaux compagnon (cap 20, +8 %/niv), UI stats effectives + aperçu. Build + 13 tests OK. |
| 2026-07-08 | Bouton dev « Simuler 1h » étendu à tous les timers (expéditions/repos/agriculture). |
| 2026-07-08 | **Phase 1 — Mastery par action** : maîtrise 0→99 par action (en ligne + hors-ligne), bonus chance de double production, UI barres partout (`MasteryBar`). Build + 10 tests OK. |
| 2026-07-08 | **Phase 2 — Prestige à scaling** (« les deux ») : points selon l'effort + multiplicateur permanent cumulatif (prod/XP/or via `scaledQty`), prestige répétable au stade max, UI TreeView refaite. Build + 13 tests OK. |
| 2026-07-10 | **Phase 2 — Cul-de-sac Farming fermé** : graines de potager/herbes achetables en boutique (elles n'avaient **aucune source**), 6 recettes « Cuisine du jardin » consommant légumes/herbes (25→400 PV), parcelles `herbes`/`arbres` affichées, déblocage des parcelles par niveau (bug latent). `FOOD_ITEMS` dérivé de `ITEMS.isFood`. Build OK + validation data (câblage graines/recettes/items). |
| 2026-07-10 | **Phase 2 — Puits d'or durable (Trésorerie)** : `GOLD_UPGRADES` (5 amélios à coût exponentiel) greffées dans `getAscBonus` (1 seul point d'intégration → profite à récolte/combat/XP/or/vitesse). Vue 🏦 `TresorerieView`, action `BUY_GOLD_UPGRADE`, reset à l'évolution. Build + validation OK. |
| 2026-07-10 | **Capacité d'inventaire déplacée** de la Boutique vers la Trésorerie (achat en or répétable → sa place logique), désormais à coût croissant (100→23k or, 20→220 empl.). Effet à valeur directe (`effect: 'bankSlots'`) géré hors multiplicateurs. Migration des saves (emplacements existants → niveaux). |
| 2026-07-10 | **Banque pleine = voiding** (style Melvor) : `addItem(inv, id, qty, bankSlots)` jette tout gain **farmé** d'un type absent quand la banque est pleine (les types présents s'empilent toujours). Appliqué à récolte/fruits/agriculture/combat/expéditions/hors-ligne ; crafts & achats restent illimités. Avertissement UI dans l'inventaire. Crée une pression « vendre ou agrandir » → soutient l'économie/puits d'or. 8 tests logiques OK. |
| 2026-07-10 | **Design** : passe design globale (relief/halo/mouvement via classes partagées), typo Cinzel + Quicksand, hub des 3 portes des donjons (dans l'onglet Combat). Décision : **combat reste 100% auto-résolu** (fuir + manger manuel uniquement). |
| 2026-07-11 | **Phase 3 — Porte 1 « Les Épreuves »** : 3 donjons vagues+boss (`DUNGEONS`), moteur réutilisé (`START_DUNGEON`, branche donjon `COMBAT_TICK`), matériau `fragment_epreuve` + gear placeholder post-divin, rejouable, modale de butin, reset au prestige. Build + validation OK. |
| 2026-07-11 | **Refonte visuelle du combat** : zones en accordéon (détail monstres + drops % sur place), écran de combat en 2 grands panneaux (arbre / ennemi, sans log central), retour à l'Équipement en fin de combat sans victoire. Mergé sur `main`. |
| 2026-07-11 | **Triangle de types (Foudre/Eau/Terre)** — *branche `combat-types`, non mergée* : `COMBAT_TYPES`, `typeAdvantage`, avantage ±30/25 % dans `COMBAT_TICK`, types sur armes/monstres/boss, `TypeBadge`, UI combat + donjons + légende. À valider visuellement puis merger. |
