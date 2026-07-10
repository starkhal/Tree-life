# CLAUDE.md — Référence projet

Jeu **idle / incrémental** dans le navigateur, inspiré de **Melvor Idle** (mécaniques) et du manhwa **"Evolution Begins With A Big Tree"** (thème). Tu incarnes un arbre qui monte des compétences, récolte des ressources, fabrique équipements/nourriture, combat des monstres, cultive des parcelles, étudie des constellations, collectionne des compagnons (gacha), les envoie en expédition, et « évolue » (prestige) pour gagner des points d'ascension permanents.

> ⚠️ Lancer : `npm run dev` (Vite) → `http://localhost:5173/`. `npm run build`, `npm run lint`, `npm run preview` disponibles.

---

## 1. Stack & conventions

- **React 19.2 + Vite 8**, JavaScript pur (pas de TypeScript), pas de Redux.
- **État global** : `Context API + useReducer`, un seul `GameContext`. Accès : `const { state, dispatch } = useGame()`.
- **Persistance** : `localStorage`, clé **`melvor_clone_save`**. Auto-save toutes les 30s. Migration au chargement dans `initState()` (ajoute skills/constellations/champs manquants, resynchronise les champs statiques `img`/`icon`/`name`).
- **Boucles de jeu** : deux `setInterval` dans `GameProvider` —
  - `TICK` toutes les **100 ms** (avance les actions actives de récolte/craft/cuisine).
  - `COMBAT_TICK` toutes les **2 s** (échange de coups en combat).
  - Les vues **n'ont pas** de RAF propre ; elles lisent `state.actionProgress` calculé par le reducer.
- **Styles** : CSS inline dans les composants + `index.css` global (pas d'`App.css`, pas de CSS modules).
- Pas de commentaires sauf WHY non-évident. Pas d'abstractions prématurées.

---

## 2. Structure des fichiers `src/`

```
src/
├── main.jsx                  # Monte <GameProvider><App/>
├── App.jsx                   # Routage de vues via activeView (useState). Skills verrouillés → LockedSkillView
├── index.css                 # Styles globaux
│
├── state/
│   └── GameContext.jsx       # TOUT le state : initState, reducer, GameProvider (boucles+save), useGame()
│
├── data/
│   └── gameData.js           # TOUTES les données du jeu (un seul fichier, ~856 lignes)
│
└── components/
    ├── Sidebar.jsx           # Nav latérale, sections depuis SECTIONS
    ├── TopBar.jsx            # Barre du haut (or, etc.)
    ├── DevPanel.jsx          # Panneau debug (add levels, max skills, give resources)
    │
    ├── TreeView.jsx          # Vue « arbre » (accueil) : stade de l'arbre + ÉVOLUTION/ascension
    ├── InventaireView.jsx    # Inventaire (state.inventory)
    ├── BankView.jsx          # Banque
    ├── ShopView.jsx          # Magasin (SHOP_ITEMS : consommables, matériaux, upgrades)
    │
    ├── HarvestView.jsx       # Vue générique récolte : photosynthese, racines, branches, floraison
    ├── FruitsView.jsx        # Fruits (drops probabilistes multi-items)
    ├── SylvicultureView.jsx  # Craft bois + armes  (CRAFT_RECIPES.sylviculture)
    ├── BotaniqueView.jsx     # Craft armures/boucliers/anneaux (CRAFT_RECIPES.botanique)
    ├── RunologieView.jsx     # Craft amulettes/talismans (CRAFT_RECIPES.runologie)
    ├── CuisineView.jsx       # Craft nourriture (CRAFT_RECIPES.cuisine, hpRestore)
    │
    ├── FarmingView.jsx       # Agriculture : parcelles potagers/herbes/arbres, engrais
    ├── AstrologyView.jsx     # Astrologie : constellations + étoiles
    ├── AstroTreeOverlay.jsx  # Overlay arbre de talents d'une constellation (ranks)
    │
    ├── CombatView.jsx        # Combat (zones/monstres, équipement, auto-eat) — plus gros composant
    ├── CompanionsView.jsx    # Collection de compagnons (gacha)
    ├── BoosterView.jsx       # Achat + ouverture de packs → compagnons
    ├── ExpeditionsView.jsx   # Envoi de compagnons en expédition
    └── LockedSkillView.jsx   # Affiché quand un skill n'est pas encore débloqué
```

---

## 3. Le `state` (voir `initState()` dans GameContext.jsx)

| Clé | Type | Rôle |
|---|---|---|
| `skills` | `Record<id, {id,name,icon,img,section,unlocked,level,xp,masteryXp,unlockLevel?}>` | Les 13 compétences (voir `SKILLS`) |
| `inventory` | `Record<itemId, number>` | Toutes les ressources/items/nourriture/graines/équipements |
| `gold` | number | Monnaie (combat, ventes, expéditions) |
| `bankSlots` | number | Capacité inventaire (start 20, +5 via shop) |
| `playTime` | number | Ticks écoulés |
| `activeActions` | `Record<skillId, actionEntry>` | Actions en cours (récolte/craft/cuisine) |
| `actionProgress` | `Record<skillId, 0..1>` | Progression calculée par TICK, lue par les vues |
| `farming` | `{ potagers[], herbes[], arbres[] }` | Parcelles (`FARMING_PATCHES`) |
| `astrology` | `Constellation[]` | Copie de `ASTROLOGY_CONSTELLATIONS` |
| `astrologyStars` | number | Monnaie de l'arbre de talents astral |
| `astrologyTree` | `Record<constId, Record<nodeId, rank>>` | Rangs achetés (max 3/nœud) |
| `combat` | objet | active, zone, currentMonster, playerHp/MaxHp/Attack/Defense, equipment, autoEatFood, combatLog |
| `companions` | `Companion[]` | Collection gacha (uid, animalId, rank, level, xp, atk, def, hp) |
| `ownedBoosters` | `Record<packId, number>` | Packs possédés non ouverts |
| `activeExpeditions` | `Expedition[]` | Expéditions en cours/terminées |
| `companionRest` | `Record<uid, timestamp>` | Fin de repos par compagnon |
| `treeStage` | number | Index dans `TREE_STAGES` (0→5) |
| `totalAscensionPoints` | number | Points de prestige cumulés |
| `allocatedBonuses` | `Record<bonusId, true>` | Bonus d'ascension actifs (`ASCENSION_BONUSES`) |
| `upgrades` | `Record<upgradeId, true>` | Améliorations achetées au shop |

---

## 4. Compétences (`SKILLS`, 13 au total)

Regroupées par `section` (voir `SECTIONS`) :

- **navigation** (pas des skills, vues) : arbre, magasin, inventaire, booster, compagnons
- **combat** : `combat`, `expeditions`
- **recolte** : `photosynthese`, `racines`, `branches`, `floraison` (unlock niv.15), `fruits` (unlock niv.20)
- **fabrication** : `sylviculture`, `botanique` (unlock niv.15), `runologie` (unlock niv.30), `cuisine`
- **support** : `astrologie`, `agriculture`

**Déblocage** : un skill à `unlocked:false` s'ouvre quand le **niveau max parmi tous les skills** atteint son `unlockLevel` (logique dans `addXp` et les actions DEV).

**Formule XP** : `XP_TABLE[i] = floor((i+1)·(i+2)·50)`. `xpForNextLevel(level)`. Cap **niveau 99**.

### Récolte (HarvestView / FruitsView)
Chaque action : `{ id, name, xpPerAction, timeSeconds, levelRequired, drop }` (ou `drops[]` probabilistes pour Fruits). Défini dans `HARVEST_ACTIONS`. Chaque skill a **9 paliers** (niv. 1→90).
- Photosynthèse a un **2ᵉ emplacement** (`photosynthese_2`) si l'upgrade **`photo_double`** est achetée — géré spécialement dans `START_ACTION`/`TICK`.

### Fabrication (Sylvi/Botanique/Runologie/Cuisine)
`CRAFT_RECIPES[skill]` : `{ ingredients[], output, timeSeconds, xpPerCraft, category, levelRequired }`. Catégories dans `CRAFT_CATEGORIES`.
- Sylvi/Botanique/Runologie s'**auto-répètent** tant qu'il y a des ingrédients (`craftRecipe` dans TICK).
- Cuisine ne se répète **que si** l'upgrade **`auto_cuisine`** est active ; sinon 1 craft puis stop. Les recettes cuisine portent un `hpRestore` → nourriture de combat.

### Agriculture (FarmingView)
`state.farming` : 3 types de parcelles (potagers/herbes/arbres), déblocage par `levelRequired`. `PLANT_SEED` (consomme graine, `FARMING_SEEDS`), `HARVEST_PATCH` (+20 XP agriculture). `HARVEST_ALL`/tout-planter via upgrade `gestion_agricole`. **Engrais** (`APPLY_FERTILIZER`) : -50% du temps restant, 1×/cycle.

### Astrologie (AstrologyView + AstroTreeOverlay)
5 constellations (`ASTROLOGY_CONSTELLATIONS`), chacune liée à un skill de récolte. Étudier astrologie donne **5% de chance/cycle de gagner 1 étoile** (`astrologyStars`). Les étoiles achètent des rangs dans `ASTRO_TREE_NODES` (3 tiers, max rang 3/nœud, tier 3 requiert ses 2 parents rang ≥1, et le skill lié au niveau `levelRequired`). Bonus agrégés par `getActiveAstroBonuses()` puis appliqués dans TICK/START_ACTION.

**Types d'effets astro** : `time_mult` (durée cycle), `prod_mult` (bonus sur un item), `prod_double`, `xp_bonus`, `drop_chance`, `rare_chance`/`rarity_up`/`passive`/`secret` (partiellement branchés).

### Combat (CombatView)
`COMBAT_ZONES` (5 zones, `levelRequired`) → `MONSTERS` (15). `COMBAT_TICK` (2s) : dégâts joueur = `max(1, playerAttack - def/2 + rand)`, ×`combatDmgMult` (ascension). Au kill → XP combat, or, drops, monstre suivant de la zone en boucle. À 0 PV → sortie de zone. **Équipement** (`EQUIP_ITEM`, slots weapon/armor/shield/amulet/ring) recalcule les stats via `calcPlayerStats`. **Auto-eat** : configurable (`SET_AUTO_EAT_FOOD`) + upgrades `auto_eat_1/2/3` (seuils 20/35/45% PV, heal ×0.67).

### Expéditions (ExpeditionsView)
`EXPEDITION_ZONES` (5). On assigne un **compagnon** à une zone (`START_EXPEDITION`, durée réelle), puis `COLLECT_EXPEDITION` après `endAt` → or + drops + XP expéditions, puis période de **repos** (`companionRest`).

---

## 5. Compagnons & Gacha

- `COMPANIONS` : liste d'animaux, chacun de rang fixe. Rangs : `D < C < B < A < S < SS < SSR` (`RANK_ORDER`, couleurs `RANK_COLORS`).
- **Stats garanties par rang** via `RANK_BASE_STATS` (min/max atk/def/hp) → SSR toujours > SS > … > D.
- `BOOSTER_PACKS` : coût en ressources de photosynthèse, taux (`rates`) de tirage par rang. `BUY_BOOSTER` puis `OPEN_BOOSTER` (roll pondéré → rang → animal aléatoire de ce rang → stats aléatoires dans la fourchette). `lastOpenedCompanion` sert à l'animation d'ouverture.

---

## 6. Évolution / Ascension (prestige — TreeView)

- `TREE_STAGES` (6 stades, seuil `min` = **somme des niveaux de tous les skills**).
- **`EVOLVE_TREE`** : passe au stade suivant si la somme des niveaux ≥ seuil ; **réinitialise quasiment tout** (skills, inventaire, or, farming, astro, combat, compagnons, boosters, expéditions, upgrades) mais **conserve** `treeStage`, gagne **+1 `totalAscensionPoints`**, et **réinitialise `allocatedBonuses`** (les points sont réattribuables). Si `lien_ancestral` est actif, garde le meilleur compagnon (reset lvl 1).
- `ASCENSION_BONUSES` : bonus permanents payés avec les points (`ALLOCATE_BONUS`/`DEALLOCATE_BONUS`). Appliqués via `getAscBonus(state)` :
  - `recolte_acceleree` → vitesse récolte ×0.75
  - `apprenti_beni` → XP ×1.5
  - `marchand_prospere` → or combat ×1.5
  - `jardinier_expert` → temps pousse ×0.7
  - `guerrier_ne` → dégâts combat ×1.5 (coût 2)
  - `lien_ancestral` → garde le meilleur compagnon à l'évolution (coût 2)

---

## 7. Actions du reducer (GameContext.jsx)

`TICK`, `START_ACTION`, `STOP_ACTION`, `SELL_ITEM`, `BUY_SHOP`, `SET_AUTO_EAT_FOOD`, `APPLY_FERTILIZER`, `PLANT_SEED`, `HARVEST_PATCH`, `HARVEST_ALL`, `EQUIP_ITEM`, `UNEQUIP_ITEM`, `EAT_FOOD`, `START_COMBAT`, `COMBAT_TICK`, `STOP_COMBAT`, `UPGRADE_ASTRO_NODE`, `BUY_BOOSTER`, `OPEN_BOOSTER`, `CLEAR_LAST_COMPANION`, `START_EXPEDITION`, `COLLECT_EXPEDITION`, `DISMISS_EXPEDITION`, `CLEAR_EXPEDITION_RESULT`, `EVOLVE_TREE`, `ALLOCATE_BONUS`, `DEALLOCATE_BONUS`, `LOAD`.
Dev : `DEV_ADD_LEVELS`, `DEV_MAX_SKILLS`, `DEV_GIVE_RESOURCES`.

---

## 8. Exports de `data/gameData.js`

`XP_TABLE`, `xpForLevel`, `xpForNextLevel`, `SKILLS`, `SECTIONS`, `HARVEST_ACTIONS`, `ITEMS`, `CRAFT_CATEGORIES`, `CRAFT_RECIPES`, `ASTROLOGY_CONSTELLATIONS`, `ASTRO_TREE_NODES`, `FARMING_PATCHES`, `FARMING_SEEDS`, `COMBAT_ZONES`, `MONSTERS`, `SHOP_ITEMS`, `RANK_ORDER`, `RANK_COLORS`, `RANK_BASE_STATS`, `COMPANIONS`, `BOOSTER_PACKS`, `TREE_STAGES`, `ASCENSION_BONUSES`, `EXPEDITION_ZONES`, `BASE_PLAYER_STATS`, `calcPlayerStats`.

`ITEMS[id]` = `{ name, icon, img?, value?, stats?, isFood?, hpRestore?, equipSlot? }`. Les stats d'équipement s'additionnent via `calcPlayerStats` (`BASE_PLAYER_STATS` = attack 5 / defense 2 / maxHp 100).

---

## 9. État / TODO connus

- Certains effets astro (`rare_chance`, `rarity_up`, `passive`, `secret`) sont définis mais **pas (ou partiellement) branchés** dans la logique de drop.
- Clé de save : `melvor_clone_save` (nom historique ; le jeu s'appelle Evolution Tree).
- Assets images sous `public/skills`, `public/items/photosynthese`, `public/trees` (le reste des skills utilise surtout des emojis `icon`).
</content>
</invoke>
