import { createContext, useContext, useReducer, useEffect, useRef, useCallback } from 'react';
import { saveKey, getSave, touchSave, setActiveSave } from './saves';
import {
  SKILLS, HARVEST_ACTIONS, CRAFT_RECIPES, ITEMS,
  xpForNextLevel, FARMING_PATCHES, FARMING_SEEDS, ASTROLOGY_CONSTELLATIONS, ASTRO_TREE_NODES,
  COMBAT_ZONES, MONSTERS, DUNGEONS, typeAdvantage, defenseAdvantage, TYPE_ADV, BASE_PLAYER_STATS, calcPlayerStats,
  COMPANIONS, BOOSTER_PACKS, RANK_BASE_STATS, EXPEDITION_ZONES,
  TREE_STAGES, ASCENSION_BONUSES,
  COMPANION_MAX_LEVEL, companionXpToNext, expeditionModifiers,
  masteryLevelFromXp, masteryDoubleChance,
  permaMultiplier, ascensionPointsForLevels, scaledQty,
  GOLD_UPGRADES, goldUpgradeCost,
} from '../data/gameData';

const GameContext = createContext(null);

// ─── ASTROLOGY HELPERS ───────────────────────────────────────────────────────
function getActiveAstroBonuses(astrology, skills, astrologyTree) {
  const bonuses = [];
  if (!astrologyTree) return bonuses;
  Object.entries(astrologyTree).forEach(([constId, constNodes]) => {
    const treeNodes = ASTRO_TREE_NODES[constId] || [];
    Object.entries(constNodes).forEach(([nodeId, rank]) => {
      if (rank <= 0) return;
      const node = treeNodes.find(n => n.id === nodeId);
      if (!node) return;
      bonuses.push({ ...node.effect, mult: node.effect.mult * rank });
    });
  });
  return bonuses;
}

function applyTimeMult(skillId, baseTime, astroBonuses) {
  let mult = 1;
  astroBonuses.forEach(b => {
    if (b.type === 'time_mult' && b.skill === skillId) mult += b.mult;
  });
  return Math.max(0.5, baseTime * mult);
}

// Bonus de production astral : cumule les multiplicateurs visant l'item récolté,
// puis convertit la fraction en quantité (partie entière garantie + reste probabiliste).
// WHY : avant, chaque bonus faisait floor(qty × mult) séparément ; pour des drops à
// qty:1 et des mults < 1 (0.06→0.60), ça valait toujours 0 → tous les nœuds de
// production de l'arbre astral étaient inertes.
function applyDropBonus(skillId, drop, astroBonuses) {
  const extraItems = {};
  const target = drop?.item;
  if (!target) return extraItems;

  let multTotal = 0;
  astroBonuses.forEach(b => {
    if (b.skill !== skillId) return;
    if (b.type === 'prod_mult'   && b.item === target) multTotal += b.mult;
    if (b.type === 'prod_double' && b.item === target) multTotal += 1; // ×2 = +100%
  });
  if (multTotal <= 0) return extraItems;

  const raw        = drop.qty * multTotal;
  const guaranteed = Math.floor(raw);
  const extra      = guaranteed + (Math.random() < raw - guaranteed ? 1 : 0);
  if (extra > 0) extraItems[target] = extra;
  return extraItems;
}

// ─── PROGRESSION HORS-LIGNE ────────────────────────────────────────────────────
const OFFLINE_CAP_MS = 12 * 60 * 60 * 1000; // 12 h max créditées

// Rejoue les cycles d'action manqués pendant l'absence du joueur.
// Ancre = action.startTime (figé tant qu'aucun cycle ne se termine hors-ligne).
// NE MUTE JAMAIS `state` → sûr pour la double-invocation StrictMode (aucune écriture
// localStorage ici, donc les deux appels partent du même state et produisent le même
// nombre de cycles). Renvoie { state, report } (report = null si rien à afficher).
function computeOfflineProgress(state, now) {
  const rawAway = now - (state.lastSaved || now);
  if (rawAway < 60_000) return { state, report: null }; // < 1 min : on ignore

  const astroBonuses = getActiveAstroBonuses(state.astrology, state.skills, state.astrologyTree);
  const ascB = getAscBonus(state);

  let working = { ...state, inventory: { ...state.inventory } };
  const newActive = { ...state.activeActions };
  const newMastery = { ...state.mastery };
  const report = {
    awayMs: Math.min(rawAway, OFFLINE_CAP_MS),
    xpBySkill: {}, itemsGained: {}, stars: 0,
    expeditionsReady: 0, patchesReady: 0,
  };
  let credited = false;

  for (const [slotId, action] of Object.entries(state.activeActions)) {
    if (!action || !action.duration) continue;
    const realSkillId = slotId === 'photosynthese_2' ? 'photosynthese' : slotId;
    const durationMs = action.duration * 1000;
    const capped = Math.min(Math.max(0, now - action.startTime), OFFLINE_CAP_MS);
    const maxCycles = Math.floor(capped / durationMs);
    if (maxCycles <= 0) continue;

    const xpMult = (1 + astroBonuses
      .filter(b => b.type === 'xp_bonus' && b.skill === realSkillId)
      .reduce((s, b) => s + b.mult, 0)) * ascB.xpMult;
    const dropChanceBonus = astroBonuses
      .filter(b => b.type === 'drop_chance' && b.skill === realSkillId)
      .reduce((s, b) => s + b.mult, 0);

    const gain = (item, qty) => {
      const before = working.inventory[item];
      working.inventory = addItem(working.inventory, item, qty, working.bankSlots);
      if (working.inventory[item] !== before) // non jeté par banque pleine
        report.itemsGained[item] = (report.itemsGained[item] || 0) + qty;
    };

    const aId = action.id;
    let ran = 0;
    for (let i = 0; i < maxCycles; i++) {
      // Maîtrise : niveau actuel (pour la chance de double) calculé avant le gain.
      const curMxp = aId ? ((newMastery[realSkillId]?.[aId]) || 0) : 0;
      const masteryDouble = aId ? (Math.random() < masteryDoubleChance(masteryLevelFromXp(curMxp))) : false;

      const recipe = action.craftRecipe || action.cookRecipe;
      if (recipe) {
        // Craft / cuisine : on vérifie les ingrédients d'abord, stop si épuisé.
        const canMake = recipe.ingredients.every(g => (working.inventory[g.item] || 0) >= g.qty);
        if (!canMake) break;
        recipe.ingredients.forEach(g => {
          working.inventory[g.item] -= g.qty;
          if (working.inventory[g.item] <= 0) delete working.inventory[g.item];
        });
        gain(recipe.output.item, recipe.output.qty);
        if (masteryDouble) gain(recipe.output.item, recipe.output.qty);
      } else {
        // Récolte / astrologie
        if (action.drop) {
          const q = scaledQty(action.drop.qty, ascB.prodMult);
          gain(action.drop.item, q);
          if (masteryDouble) gain(action.drop.item, q);
          Object.entries(applyDropBonus(realSkillId, action.drop, astroBonuses))
            .forEach(([it, qq]) => gain(it, qq));
        }
        if (action.drops) {
          action.drops.forEach(d => {
            if (Math.random() < Math.min(1, d.chance + dropChanceBonus)) {
              const q = scaledQty(d.qty, ascB.prodMult);
              gain(d.item, q);
              if (masteryDouble) gain(d.item, q);
            }
          });
        }
        if (slotId === 'astrologie' && Math.random() < 0.05) report.stars += 1;
      }

      // Cycle confirmé → on crédite l'XP de maîtrise de l'action.
      if (aId) newMastery[realSkillId] = { ...(newMastery[realSkillId] || {}), [aId]: curMxp + action.xpPerAction };

      const xp = Math.round(action.xpPerAction * xpMult);
      working = addXp(working, realSkillId, xp);
      report.xpBySkill[realSkillId] = (report.xpBySkill[realSkillId] || 0) + xp;
      ran++;

      if (action.cookRecipe && !state.upgrades?.auto_cuisine) break; // cuisine sans upgrade : 1 craft
    }

    if (ran > 0) {
      credited = true;
      const remainder = capped - ran * durationMs; // ∈ [0, durationMs)
      newActive[slotId] = { ...action, startTime: now - Math.max(0, remainder) };
    }
  }

  if (report.stars > 0)
    working = { ...working, astrologyStars: (working.astrologyStars || 0) + report.stars };

  // Rappels (pas de crédit auto — collecte manuelle conservée)
  report.expeditionsReady = (state.activeExpeditions || [])
    .filter(e => !e.collected && now >= e.endAt).length;
  report.patchesReady = Object.values(state.farming || {}).flat()
    .filter(p => p.plant && p.readyAt && now >= p.readyAt).length;

  const hasRecap = credited || report.expeditionsReady > 0 || report.patchesReady > 0;
  if (!hasRecap) return { state, report: null };

  return { state: { ...working, activeActions: newActive, mastery: newMastery }, report };
}

// ─── STATE INIT ───────────────────────────────────────────────────────────────
function initState(saveId) {
  const saved = saveId ? localStorage.getItem(saveKey(saveId)) : null;
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      // Migrate: add new skills if missing + sync static fields (img, icon, name)
      if (parsed.skills) {
        Object.entries(SKILLS).forEach(([id, skill]) => {
          if (!parsed.skills[id]) {
            parsed.skills[id] = JSON.parse(JSON.stringify(skill));
          } else {
            // Toujours mettre à jour les champs statiques depuis la définition source
            parsed.skills[id].img  = skill.img;
            parsed.skills[id].icon = skill.icon;
            parsed.skills[id].name = skill.name;
          }
        });
      }
      // Migrate: add new constellations if missing
      if (parsed.astrology && parsed.astrology.length < ASTROLOGY_CONSTELLATIONS.length) {
        const existingIds = parsed.astrology.map(c => c.id);
        ASTROLOGY_CONSTELLATIONS.forEach(c => {
          if (!existingIds.includes(c.id)) parsed.astrology.push(JSON.parse(JSON.stringify(c)));
        });
      }
      if (!parsed.astrologyTree)      parsed.astrologyTree      = {};
      if (!parsed.companions)         parsed.companions         = [];
      if (!parsed.ownedBoosters)      parsed.ownedBoosters      = {};
      if (!parsed.activeExpeditions)  parsed.activeExpeditions  = [];
      if (!parsed.companionRest)      parsed.companionRest      = {};
      if (parsed.treeStage           === undefined) parsed.treeStage           = 0;
      if (parsed.totalAscensionPoints === undefined) parsed.totalAscensionPoints = 0;
      if (!parsed.allocatedBonuses)  parsed.allocatedBonuses  = {};
      if (!parsed.upgrades)          parsed.upgrades          = {};
      if (!parsed.mastery)           parsed.mastery           = {};
      if (!parsed.goldUpgrades)      parsed.goldUpgrades      = {};
      if (!parsed.dungeonClears)     parsed.dungeonClears      = {};
      if (parsed.lastDungeonResult === undefined) parsed.lastDungeonResult = null;
      if (parsed.combat && parsed.combat.dungeon === undefined) parsed.combat.dungeon = null;
      // Migration : la capacité d'inventaire (ex-boutique) devient une amélioration de Trésorerie.
      // Reflète les emplacements déjà achetés comme niveaux pour garder coût/affichage cohérents.
      if (parsed.goldUpgrades.inv_slot === undefined) {
        parsed.goldUpgrades.inv_slot = Math.max(0, Math.round(((parsed.bankSlots || 20) - 20) / 5));
      }
      if (parsed.combat && parsed.combat.autoEatFood === undefined) parsed.combat.autoEatFood = null;
      // Migrate: garantit la présence de tous les groupes/parcelles de farming
      if (!parsed.farming) parsed.farming = {};
      Object.entries(FARMING_PATCHES).forEach(([type, patches]) => {
        if (!parsed.farming[type]) {
          parsed.farming[type] = JSON.parse(JSON.stringify(patches));
        } else {
          patches.forEach(p => {
            if (!parsed.farming[type].some(x => x.id === p.id)) {
              parsed.farming[type].push(JSON.parse(JSON.stringify(p)));
            }
          });
        }
      });
      // Migration refonte du craft : purge les items disparus (anciens raffinés/
      // équipements remplacés) de l'inventaire et déséquipe les slots orphelins.
      if (parsed.inventory) {
        Object.keys(parsed.inventory).forEach(id => { if (!ITEMS[id]) delete parsed.inventory[id]; });
      }
      if (parsed.combat && parsed.combat.equipment) {
        let changed = false;
        Object.keys(parsed.combat.equipment).forEach(slot => {
          const id = parsed.combat.equipment[slot];
          if (id && !ITEMS[id]) { parsed.combat.equipment[slot] = null; changed = true; }
        });
        if (changed) {
          const ps = calcPlayerStats(parsed.combat.equipment);
          parsed.combat.playerAttack  = ps.attack;
          parsed.combat.playerDefense = ps.defense;
          parsed.combat.playerMaxHp   = ps.maxHp;
          if (parsed.combat.playerHp > ps.maxHp) parsed.combat.playerHp = ps.maxHp;
        }
      }
      // Crédite les cycles manqués pendant l'absence, puis attache le récap.
      const { state: withOffline, report } = computeOfflineProgress(parsed, Date.now());
      withOffline.offlineReport = report;
      withOffline.saveName = getSave(saveId)?.name || parsed.saveName || 'Sans nom';
      return withOffline;
    } catch {}
  }

  const playerStats = calcPlayerStats({ weapon: null, armor: null, shield: null });
  return {
    saveName: getSave(saveId)?.name || 'Sans nom',
    skills: JSON.parse(JSON.stringify(SKILLS)),
    inventory: {},
    gold: 0,
    bankSlots: 20,
    playTime: 0,
    activeActions: {},
    actionProgress: {},
    farming: JSON.parse(JSON.stringify(FARMING_PATCHES)),
    astrology: JSON.parse(JSON.stringify(ASTROLOGY_CONSTELLATIONS)),
    astrologyStars: 0,
    astrologyTree: {},
    combat: {
      active: false,
      zone: null,
      monsterIndex: 0,
      currentMonster: null,
      playerHp: playerStats.maxHp,
      playerMaxHp: playerStats.maxHp,
      playerAttack: playerStats.attack,
      playerDefense: playerStats.defense,
      attackStyle: 'melee',
      equipment: { weapon: null, armor: null, shield: null, amulet: null, ring: null },
      autoEatFood: null,
      dungeon: null,
      combatLog: [],
    },
    companions:            [],
    ownedBoosters:         {},
    activeExpeditions:     [],
    companionRest:         {},
    treeStage:             0,
    totalAscensionPoints:  0,
    allocatedBonuses:      {},
    upgrades:              {},
    mastery:               {},
    goldUpgrades:          {},
    dungeonClears:         {},
    lastDungeonResult:     null,
  };
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function addXp(state, skillId, xp) {
  const skill = { ...state.skills[skillId] };
  skill.xp = (skill.xp || 0) + xp;
  const needed = xpForNextLevel(skill.level);
  if (skill.level < 99 && skill.xp >= needed) {
    skill.level = Math.min(99, skill.level + 1);
    const newSkills = { ...state.skills, [skillId]: skill };
    // Unlock skills by unlockLevel
    Object.values(newSkills).forEach(s => {
      if (s.unlockLevel && !s.unlocked) {
        const maxLevel = Math.max(...Object.values(newSkills).map(sk => sk.level));
        if (maxLevel >= s.unlockLevel) newSkills[s.id] = { ...s, unlocked: true };
      }
    });
    return { ...state, skills: newSkills };
  }
  return { ...state, skills: { ...state.skills, [skillId]: skill } };
}

// Ajoute `qty` de `itemId` à l'inventaire.
// Si `bankSlots` est fourni ET que l'item est d'un type NOUVEAU alors que la banque
// est pleine (nb de types ≥ bankSlots), le gain est jeté (voided) — comportement
// « banque pleine » de Melvor. Les types déjà présents s'empilent toujours.
// Sans `bankSlots` (undefined) : capacité illimitée (crafts, achats, dev…).
function addItem(inventory, itemId, qty, bankSlots) {
  if (!itemId || qty <= 0) return inventory;
  if (bankSlots !== undefined
      && inventory[itemId] === undefined
      && Object.keys(inventory).length >= bankSlots) {
    return inventory; // banque pleine → nouveau type jeté
  }
  return { ...inventory, [itemId]: (inventory[itemId] || 0) + qty };
}

// ─── TRÉSORERIE HELPER ───────────────────────────────────────────────────────
// Agrège les niveaux d'améliorations dorées en multiplicateurs par canal.
function getGoldUpgradeBonus(state) {
  const gu = state.goldUpgrades || {};
  const acc = { goldMult: 1, prodMult: 1, xpMult: 1, combatDmgMult: 1, speedMult: 1 };
  for (const u of GOLD_UPGRADES) {
    if (!u.channel) continue; // ex. inv_slot : effet à valeur directe, pas un multiplicateur
    const lvl = gu[u.id] || 0;
    if (!lvl) continue;
    if (u.channel === 'speedMult') acc.speedMult *= Math.max(0.1, 1 - u.per * lvl); // réduit la durée
    else acc[u.channel] *= 1 + u.per * lvl;
  }
  return acc;
}

// ─── ASCENSION HELPER ────────────────────────────────────────────────────────
function getAscBonus(state) {
  const ab = state.allocatedBonuses || {};
  const perma = permaMultiplier(state.totalAscensionPoints); // multiplicateur permanent cumulatif
  const g = getGoldUpgradeBonus(state); // améliorations dorées (Trésorerie)
  return {
    speedMult:      (ab.recolte_acceleree ? 0.75 : 1) * g.speedMult,
    xpMult:         (ab.apprenti_beni     ? 1.5 : 1) * perma * g.xpMult,
    goldMult:       (ab.marchand_prospere ? 1.5 : 1) * perma * g.goldMult,
    prodMult:       perma * g.prodMult,
    farmTimeMult:   ab.jardinier_expert  ? 0.7  : 1,
    combatDmgMult:  (ab.guerrier_ne       ? 1.5  : 1) * g.combatDmgMult,
    keepCompanion:  !!ab.lien_ancestral,
  };
}

// ─── REDUCER ──────────────────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {

    case 'TICK': {
      // Aucune action de récolte/craft active → rien à avancer. On renvoie l'état
      // inchangé pour éviter un nouvel objet toutes les 100 ms (et donc un re-render
      // global permanent quand le jeu est au repos). Les vues temps-réel qui ne
      // modifient pas l'état (agriculture, expéditions) ont leur propre horloge locale.
      if (Object.keys(state.activeActions).length === 0) return state;
      const now = action.now;
      let newState = { ...state, playTime: state.playTime + 1 };
      const newActiveActions = { ...state.activeActions };
      const newActionProgress = { ...state.actionProgress };
      let newInventory = { ...state.inventory };
      const newMastery = { ...state.mastery };

      const astroBonuses = getActiveAstroBonuses(state.astrology, state.skills, state.astrologyTree);

      Object.entries(state.activeActions).forEach(([skillId, activeAction]) => {
        if (!activeAction) return;
        const realSkillId = skillId === 'photosynthese_2' ? 'photosynthese' : skillId;
        const startTime = activeAction.startTime;
        const duration = activeAction.duration * 1000;
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        newActionProgress[skillId] = progress;

        if (elapsed >= duration) {
          // XP with bonus
          const ascB = getAscBonus(newState);
          const xpMult = (1 + astroBonuses
            .filter(b => b.type === 'xp_bonus' && b.skill === realSkillId)
            .reduce((s, b) => s + b.mult, 0)) * ascB.xpMult;
          newState = addXp(newState, realSkillId, Math.round(activeAction.xpPerAction * xpMult));

          // Mastery (par action) : XP de maîtrise + chance de double production.
          const aId = activeAction.id;
          let masteryDouble = false;
          if (aId) {
            const curMxp = (newMastery[realSkillId]?.[aId]) || 0;
            masteryDouble = Math.random() < masteryDoubleChance(masteryLevelFromXp(curMxp));
            newMastery[realSkillId] = { ...(newMastery[realSkillId] || {}), [aId]: curMxp + activeAction.xpPerAction };
          }

          // Drop (single) — multiplicateur permanent + prod_mult astro + double maîtrise
          if (activeAction.drop) {
            const extras = applyDropBonus(realSkillId, activeAction.drop, astroBonuses);
            const q = scaledQty(activeAction.drop.qty, ascB.prodMult);
            newInventory = addItem(newInventory, activeAction.drop.item, q, state.bankSlots);
            if (masteryDouble) newInventory = addItem(newInventory, activeAction.drop.item, q, state.bankSlots);
            Object.entries(extras).forEach(([item, qty]) => { newInventory = addItem(newInventory, item, qty, state.bankSlots); });
          }
          // Drops (multi, fruits) with drop_chance bonus
          if (activeAction.drops) {
            const dropChanceBonus = astroBonuses
              .filter(b => b.type === 'drop_chance' && b.skill === realSkillId)
              .reduce((s, b) => s + b.mult, 0);
            activeAction.drops.forEach(d => {
              if (Math.random() < Math.min(1, d.chance + dropChanceBonus)) {
                const q = scaledQty(d.qty, ascB.prodMult);
                newInventory = addItem(newInventory, d.item, q, state.bankSlots);
                if (masteryDouble) newInventory = addItem(newInventory, d.item, q, state.bankSlots);
              }
            });
          }
          // Craft output (sylviculture auto-repeat)
          if (activeAction.craftRecipe) {
            const recipe = activeAction.craftRecipe;
            let canMake = recipe.ingredients.every(ing => (newInventory[ing.item] || 0) >= ing.qty);
            if (canMake) {
              recipe.ingredients.forEach(ing => {
                newInventory[ing.item] -= ing.qty;
                if (newInventory[ing.item] <= 0) delete newInventory[ing.item];
              });
              newInventory = addItem(newInventory, recipe.output.item, recipe.output.qty);
              if (masteryDouble) newInventory = addItem(newInventory, recipe.output.item, recipe.output.qty);
            } else {
              delete newActiveActions[skillId];
              delete newActionProgress[skillId];
              return;
            }
          }
          // Cuisine — auto-repeat seulement si upgrade auto_cuisine achetée
          if (activeAction.cookRecipe) {
            const recipe = activeAction.cookRecipe;
            const canCook = recipe.ingredients.every(ing => (newInventory[ing.item] || 0) >= ing.qty);
            if (canCook) {
              recipe.ingredients.forEach(ing => {
                newInventory[ing.item] -= ing.qty;
                if (newInventory[ing.item] <= 0) delete newInventory[ing.item];
              });
              newInventory = addItem(newInventory, recipe.output.item, recipe.output.qty);
              if (masteryDouble) newInventory = addItem(newInventory, recipe.output.item, recipe.output.qty);
              // Sans upgrade : stop après 1 craft
              if (!state.upgrades?.auto_cuisine) {
                delete newActiveActions[skillId];
                delete newActionProgress[skillId];
                return;
              }
            } else {
              delete newActiveActions[skillId];
              delete newActionProgress[skillId];
              return;
            }
          }

          // 5% chance de gagner une étoile par cycle
          if (skillId === 'astrologie' && Math.random() < 0.05) {
            newState = { ...newState, astrologyStars: (newState.astrologyStars || 0) + 1 };
          }

          newActiveActions[skillId] = { ...activeAction, startTime: now };
          newActionProgress[skillId] = 0;
        }
      });

      return { ...newState, activeActions: newActiveActions, actionProgress: newActionProgress, inventory: newInventory, mastery: newMastery };
    }

    case 'START_ACTION': {
      const { skillId, actionData } = action;
      const realSkillId = skillId === 'photosynthese_2' ? 'photosynthese' : skillId;
      const astroBonuses = getActiveAstroBonuses(state.astrology, state.skills, state.astrologyTree);
      let extraTimeMult = 0;
      const eq = state.combat?.equipment || {};
      Object.values(eq).forEach(itemId => {
        const it = itemId ? (ITEMS[itemId]) : null;
        if (it?.stats?.timeMult) extraTimeMult += it.stats.timeMult;
      });
      const ascB2 = getAscBonus(state);
      const effectiveDuration = Math.max(0.5, applyTimeMult(realSkillId, actionData.duration, astroBonuses) * (1 + extraTimeMult) * ascB2.speedMult);
      const newActionEntry = { ...actionData, duration: effectiveDuration, startTime: Date.now() };

      let newActiveActions;
      if (skillId === 'photosynthese_2') {
        // Keep slot 1, replace slot 2
        const keep1 = state.activeActions.photosynthese ? { photosynthese: state.activeActions.photosynthese } : {};
        newActiveActions = { ...keep1, photosynthese_2: newActionEntry };
      } else if (skillId === 'photosynthese') {
        // Keep slot 2 if upgrade active, replace slot 1
        const keep2 = (state.upgrades?.photo_double && state.activeActions.photosynthese_2)
          ? { photosynthese_2: state.activeActions.photosynthese_2 } : {};
        newActiveActions = { ...keep2, photosynthese: newActionEntry };
      } else {
        // Any other skill: clear everything
        newActiveActions = { [skillId]: newActionEntry };
      }

      const newActionProgress = {};
      Object.keys(newActiveActions).forEach(k => {
        newActionProgress[k] = k === skillId ? 0 : (state.actionProgress[k] || 0);
      });
      return { ...state, activeActions: newActiveActions, actionProgress: newActionProgress };
    }

    case 'STOP_ACTION': {
      const newActive = { ...state.activeActions };
      const newProg = { ...state.actionProgress };
      delete newActive[action.skillId];
      delete newProg[action.skillId];
      return { ...state, activeActions: newActive, actionProgress: newProg };
    }

    case 'SELL_ITEM': {
      const { itemId, qty } = action;
      const have = state.inventory[itemId] || 0;
      if (have < qty) return state;
      const sellQty = Math.min(have, qty);
      const earned = (ITEMS[itemId]?.value || 1) * sellQty;
      const newInv = { ...state.inventory };
      newInv[itemId] -= sellQty;
      if (newInv[itemId] <= 0) delete newInv[itemId];
      return { ...state, inventory: newInv, gold: state.gold + earned };
    }

    case 'BUY_SHOP': {
      const { item } = action;
      if (state.gold < item.cost) return state;
      if (item.isUpgrade && (state.upgrades || {})[item.id]) return state;
      if (item.requires && !(state.upgrades || {})[item.requires]) return state;
      let newState = { ...state, gold: state.gold - item.cost };
      if (item.id === 'engrais')       newState.inventory = addItem(newState.inventory, 'engrais', 1);
      else if (item.isSeed)            newState.inventory = addItem(newState.inventory, item.id, item.qty || 1);
      else if (item.isShopMaterial)    newState.inventory = addItem(newState.inventory, item.id, 1);
      else if (item.isUpgrade)         newState.upgrades  = { ...(newState.upgrades || {}), [item.id]: true };
      return newState;
    }

    case 'BUY_GOLD_UPGRADE': {
      const u = GOLD_UPGRADES.find(x => x.id === action.id);
      if (!u) return state;
      const lvl = (state.goldUpgrades || {})[u.id] || 0;
      if (lvl >= u.maxLevel) return state;
      const cost = goldUpgradeCost(u, lvl);
      if (state.gold < cost) return state;
      const next = {
        ...state,
        gold: state.gold - cost,
        goldUpgrades: { ...(state.goldUpgrades || {}), [u.id]: lvl + 1 },
      };
      // Effets à valeur directe (hors multiplicateurs de getAscBonus)
      if (u.effect === 'bankSlots') next.bankSlots = (state.bankSlots || 20) + u.per;
      return next;
    }

    case 'SET_AUTO_EAT_FOOD':
      return { ...state, combat: { ...state.combat, autoEatFood: action.itemId } };

    case 'APPLY_FERTILIZER': {
      const { patchType, patchId } = action;
      const engraisQty = state.inventory['engrais'] || 0;
      if (engraisQty <= 0) return state;
      const patches = state.farming[patchType];
      const patch = patches.find(p => p.id === patchId);
      if (!patch?.plant || !patch.readyAt || patch.fertilized) return state;
      const now = Date.now();
      if (now >= patch.readyAt) return state;
      const remaining = patch.readyAt - now;
      const newReadyAt = now + Math.floor(remaining * 0.5);
      const newPatches = patches.map(p =>
        p.id === patchId ? { ...p, readyAt: newReadyAt, fertilized: true } : p
      );
      return {
        ...state,
        inventory: addItem(state.inventory, 'engrais', -1),
        farming: { ...state.farming, [patchType]: newPatches },
      };
    }

    case 'PLANT_SEED': {
      const { patchType, patchId, seed } = action;
      if ((state.inventory[seed.id] || 0) <= 0) return state;
      const ascBF = getAscBonus(state);
      const growTime = Math.floor(seed.growTime * ascBF.farmTimeMult);
      const patches = state.farming[patchType].map(p =>
        p.id === patchId ? { ...p, plant: seed, readyAt: Date.now() + growTime * 1000 } : p
      );
      const newInv = { ...state.inventory };
      newInv[seed.id] = (newInv[seed.id] || 0) - 1;
      if (newInv[seed.id] <= 0) delete newInv[seed.id];
      return { ...state, inventory: newInv, farming: { ...state.farming, [patchType]: patches } };
    }

    case 'HARVEST_PATCH': {
      const { patchType, patchId } = action;
      const patch = state.farming[patchType].find(p => p.id === patchId);
      if (!patch?.plant || Date.now() < patch.readyAt) return state;
      const newInv = addItem(state.inventory, patch.plant.output.item, patch.plant.output.qty, state.bankSlots);
      let newState = addXp({ ...state, inventory: newInv }, 'agriculture', 20);
      const patches = state.farming[patchType].map(p =>
        p.id === patchId ? { ...p, plant: null, readyAt: null, fertilized: false } : p
      );
      return { ...newState, farming: { ...newState.farming, [patchType]: patches } };
    }

    case 'HARVEST_ALL': {
      let newState = { ...state };
      Object.entries(state.farming).forEach(([type, patches]) => {
        patches.forEach(p => {
          if (p.plant && Date.now() >= p.readyAt) {
            newState = reducer(newState, { type: 'HARVEST_PATCH', patchType: type, patchId: p.id });
          }
        });
      });
      return newState;
    }

    case 'EQUIP_ITEM': {
      const { itemId } = action;
      const item = ITEMS[itemId];
      if (!item?.equipSlot) return state;
      const slot = item.equipSlot;
      const newEquipment = { ...state.combat.equipment, [slot]: itemId };
      const stats = calcPlayerStats(newEquipment);
      return {
        ...state,
        combat: {
          ...state.combat,
          equipment: newEquipment,
          playerAttack: stats.attack,
          playerDefense: stats.defense,
          playerMaxHp: stats.maxHp,
          playerHp: Math.min(state.combat.playerHp, stats.maxHp),
        },
      };
    }

    case 'UNEQUIP_ITEM': {
      const { slot } = action;
      const newEquipment = { ...state.combat.equipment, [slot]: null };
      const stats = calcPlayerStats(newEquipment);
      return {
        ...state,
        combat: {
          ...state.combat,
          equipment: newEquipment,
          playerAttack: stats.attack,
          playerDefense: stats.defense,
          playerMaxHp: stats.maxHp,
          playerHp: Math.min(state.combat.playerHp, stats.maxHp),
        },
      };
    }

    case 'EAT_FOOD': {
      const { itemId } = action;
      const item = ITEMS[itemId];
      if (!item?.isFood || !state.inventory[itemId]) return state;
      const newHp = Math.min(state.combat.playerMaxHp, state.combat.playerHp + item.hpRestore);
      const newInv = { ...state.inventory };
      newInv[itemId] -= 1;
      if (newInv[itemId] <= 0) delete newInv[itemId];
      return {
        ...state,
        inventory: newInv,
        combat: {
          ...state.combat,
          playerHp: newHp,
          combatLog: [...(state.combat.combatLog || []).slice(-9), `🍽️ Vous mangez ${item.name} (+${item.hpRestore} PV).`],
        },
      };
    }

    case 'START_COMBAT': {
      const zone = COMBAT_ZONES.find(z => z.id === action.zoneId);
      if (!zone) return state;
      const monsterKey = zone.monsters[0];
      const monster = JSON.parse(JSON.stringify(MONSTERS[monsterKey]));
      return {
        ...state,
        combat: {
          ...state.combat,
          active: true,
          zone,
          monsterIndex: 0,
          currentMonster: monster,
          combatLog: [`Vous entrez dans ${zone.name}!`],
        },
      };
    }

    case 'START_DUNGEON': {
      const dungeon = DUNGEONS.find(d => d.id === action.dungeonId);
      if (!dungeon) return state;
      if ((state.skills['combat']?.level || 1) < dungeon.levelRequired) return state;
      const sequence = [...dungeon.waves, dungeon.boss]; // vagues puis boss
      const monster = JSON.parse(JSON.stringify(MONSTERS[sequence[0]]));
      return {
        ...state,
        combat: {
          ...state.combat,
          active: true,
          zone: null,
          monsterIndex: 0,
          currentMonster: monster,
          playerHp: state.combat.playerMaxHp, // départ à pleins PV, puis aucun soin gratuit
          dungeon: { id: dungeon.id, waveIndex: 0, total: sequence.length },
          combatLog: [`⚔️ Vous pénétrez dans ${dungeon.name}!`],
        },
        lastDungeonResult: null,
      };
    }

    case 'CLEAR_DUNGEON_RESULT':
      return { ...state, lastDungeonResult: null };

    case 'COMBAT_TICK': {
      if (!state.combat.active || !state.combat.currentMonster) return state;
      const combat = { ...state.combat };
      const monster = { ...combat.currentMonster };
      const log = [...(combat.combatLog || [])];

      const ascBC = getAscBonus(state);
      // OFFENSE : type de l'arme vs monstre → dégâts infligés (+30% / −25%).
      const playerType = ITEMS[combat.equipment?.weapon]?.combatType || null;
      const advAtk = typeAdvantage(playerType, monster.combatType);
      const dmgMult = advAtk > 0 ? TYPE_ADV.dmgUp : advAtk < 0 ? TYPE_ADV.dmgDown : 1;
      // DÉFENSE : types de l'armure + du bouclier vs monstre → dégâts subis.
      // Score dans [-1,1] (moyenne des pièces typées) interpolé sur ±25/30%.
      const armorType  = ITEMS[combat.equipment?.armor]?.combatType || null;
      const shieldType = ITEMS[combat.equipment?.shield]?.combatType || null;
      const defScore = defenseAdvantage(armorType, shieldType, monster.combatType);
      const takenMult = defScore > 0 ? 1 - (1 - TYPE_ADV.takenDown) * defScore
                      : defScore < 0 ? 1 + (TYPE_ADV.takenUp - 1) * (-defScore)
                      : 1;
      const playerDmg = Math.max(1, Math.round((combat.playerAttack - Math.floor(monster.defense / 2) + Math.floor(Math.random() * 4)) * ascBC.combatDmgMult * dmgMult));
      const monsterDmg = Math.max(1, Math.round((monster.attack - Math.floor(combat.playerDefense / 2) + Math.floor(Math.random() * 3)) * takenMult));

      monster.hp = Math.max(0, monster.hp - playerDmg);
      log.push(`⚔️ Vous infligez ${playerDmg} à ${monster.name}.`);

      if (monster.hp <= 0) {
        const goldEarned = Math.round(monster.gold * ascBC.goldMult);
        log.push(`💀 ${monster.name} vaincu! +${monster.xp} XP, +${goldEarned} or`);
        let newState = addXp({ ...state, combat: { ...combat, currentMonster: null } }, 'combat', monster.xp);
        newState.gold = (newState.gold || 0) + goldEarned;
        let newInv = { ...newState.inventory };
        monster.drops.forEach(d => { if (Math.random() < d.chance) newInv = addItem(newInv, d.item, d.qty, state.bankSlots); });
        newState.inventory = newInv;

        // ── Mode DONJON : avancer dans les vagues ──────────────────────────
        if (combat.dungeon) {
          const dungeon = DUNGEONS.find(d => d.id === combat.dungeon.id);
          const sequence = [...dungeon.waves, dungeon.boss];
          const nextWave = combat.dungeon.waveIndex + 1;
          if (nextWave < sequence.length) {
            // Vague suivante — pas de soin
            const nextMonster = JSON.parse(JSON.stringify(MONSTERS[sequence[nextWave]]));
            const isBoss = nextWave === sequence.length - 1;
            log.push(isBoss ? `👑 Le boss ${nextMonster.name} apparaît!` : `🌊 Vague ${nextWave + 1}/${sequence.length} — ${nextMonster.name}.`);
            newState.combat = {
              ...newState.combat,
              currentMonster: nextMonster,
              dungeon: { ...combat.dungeon, waveIndex: nextWave },
              combatLog: log.slice(-12),
            };
            return newState;
          }
          // Boss vaincu → donjon terminé
          const firstTime = ((state.dungeonClears || {})[dungeon.id] || 0) === 0;
          const gained = [];
          let dGold = dungeon.reward.gold;
          (dungeon.reward.drops || []).forEach(d => { newInv = addItem(newInv, d.item, d.qty); gained.push({ item: d.item, qty: d.qty }); });
          if (firstTime && dungeon.firstClear) {
            dGold += dungeon.firstClear.gold || 0;
            (dungeon.firstClear.items || []).forEach(it => { newInv = addItem(newInv, it.item, it.qty); gained.push({ item: it.item, qty: it.qty, unique: true }); });
          }
          newState.gold += dGold;
          newState.inventory = newInv;
          newState.dungeonClears = { ...(state.dungeonClears || {}), [dungeon.id]: ((state.dungeonClears || {})[dungeon.id] || 0) + 1 };
          log.push(`🏆 ${dungeon.name} vaincu! +${dGold} or`);
          newState.combat = {
            ...newState.combat,
            active: false, zone: null, currentMonster: null, dungeon: null,
            playerHp: combat.playerMaxHp, combatLog: log.slice(-12),
          };
          newState.lastDungeonResult = { dungeonId: dungeon.id, name: dungeon.name, icon: dungeon.icon, gold: dGold, items: gained, firstTime };
          return newState;
        }

        const zone = combat.zone;
        const nextIdx = (combat.monsterIndex + 1) % zone.monsters.length;
        const nextKey = zone.monsters[nextIdx];
        const nextMonster = JSON.parse(JSON.stringify(MONSTERS[nextKey]));
        newState.combat = { ...newState.combat, monsterIndex: nextIdx, currentMonster: nextMonster, combatLog: log.slice(-10) };
        return newState;
      }

      let newHp = Math.max(0, combat.playerHp - monsterDmg);
      log.push(`🩸 ${monster.name} vous inflige ${monsterDmg}.`);

      // ── Auto-eat ──────────────────────────────────────────────────────────
      let autoEatInv = { ...state.inventory };
      const autoEatFoodId = state.combat?.autoEatFood;
      if (autoEatFoodId && ITEMS[autoEatFoodId]) {
        const upg = state.upgrades || {};
        let threshold = 0;
        if (upg.auto_eat_3)      threshold = 0.45;
        else if (upg.auto_eat_2) threshold = 0.35;
        else if (upg.auto_eat_1) threshold = 0.20;
        if (threshold > 0 && newHp / combat.playerMaxHp < threshold) {
          const foodItem = ITEMS[autoEatFoodId];
          const qty = autoEatInv[autoEatFoodId] || 0;
          if (qty > 0 && foodItem?.isFood) {
            const heal = Math.floor(foodItem.hpRestore * 0.67);
            newHp = Math.min(combat.playerMaxHp, newHp + heal);
            autoEatInv[autoEatFoodId] = qty - 1;
            if (autoEatInv[autoEatFoodId] <= 0) delete autoEatInv[autoEatFoodId];
            log.push(`🤖 Auto-manger : ${foodItem.name} (+${heal} PV).`);
          }
        }
      }

      if (newHp <= 0) {
        log.push(combat.dungeon ? '💔 Vaincu dans le donjon! Il faudra recommencer.' : '💔 Vous êtes vaincu! Retour en zone sécurisée.');
        return {
          ...state,
          inventory: autoEatInv,
          combat: { ...combat, active: false, zone: null, currentMonster: null, dungeon: null, playerHp: combat.playerMaxHp, combatLog: log.slice(-10) },
        };
      }

      return { ...state, inventory: autoEatInv, combat: { ...combat, currentMonster: monster, playerHp: newHp, combatLog: log.slice(-10) } };
    }

    case 'STOP_COMBAT':
      return { ...state, combat: { ...state.combat, active: false, zone: null, currentMonster: null, dungeon: null, playerHp: state.combat.playerMaxHp } };

    case 'UPGRADE_ASTRO_NODE': {
      const { constellationId, nodeId } = action;
      const treeNodes = ASTRO_TREE_NODES[constellationId] || [];
      const node = treeNodes.find(n => n.id === nodeId);
      if (!node) return state;
      const constTree = (state.astrologyTree || {})[constellationId] || {};
      const currentRank = constTree[nodeId] || 0;
      if (currentRank >= 3) return state;
      const parentsOk = node.parents.every(pId => (constTree[pId] || 0) >= 1);
      if (!parentsOk) return state;
      const constData = state.astrology?.find(c => c.id === constellationId);
      const linkedLevel = constData ? (state.skills[constData.linkedSkill]?.level || 0) : 0;
      if (linkedLevel < node.levelRequired) return state;
      const cost = node.baseCost * (currentRank + 1);
      if ((state.astrologyStars || 0) < cost) return state;
      return {
        ...state,
        astrologyStars: state.astrologyStars - cost,
        astrologyTree: {
          ...(state.astrologyTree || {}),
          [constellationId]: { ...constTree, [nodeId]: currentRank + 1 },
        },
      };
    }

    // ── DEV ACTIONS ──────────────────────────────────────────────────────────
    case 'DEV_ADD_LEVELS': {
      const newSkills = { ...state.skills };
      Object.keys(newSkills).forEach(id => {
        newSkills[id] = { ...newSkills[id], level: Math.min(99, (newSkills[id].level || 1) + action.amount) };
      });
      // Unlock skills
      Object.values(newSkills).forEach(s => {
        if (s.unlockLevel) {
          const maxLvl = Math.max(...Object.values(newSkills).map(sk => sk.level));
          if (maxLvl >= s.unlockLevel) newSkills[s.id] = { ...newSkills[s.id], unlocked: true };
        }
      });
      return { ...state, skills: newSkills };
    }

    case 'DEV_SIMULATE_OFFLINE': {
      // Vraie machine à remonter le temps : recule TOUS les timestamps de `ms` (défaut 1 h)
      // pour simuler fidèlement une absence — actions récolte/craft (créditées), mais aussi
      // expéditions, repos des compagnons et pousses agricoles (basés sur l'horloge réelle).
      const ms = action.ms || 3600000;
      const simNow = Date.now();
      const shift = t => (typeof t === 'number' ? t - ms : t);
      const rewound = {
        ...state,
        lastSaved: simNow - ms,
        activeActions: Object.fromEntries(
          Object.entries(state.activeActions).map(([k, a]) =>
            [k, a ? { ...a, startTime: a.startTime - ms } : a]
          )
        ),
        activeExpeditions: (state.activeExpeditions || []).map(e =>
          ({ ...e, startAt: shift(e.startAt), endAt: shift(e.endAt) })
        ),
        companionRest: Object.fromEntries(
          Object.entries(state.companionRest || {}).map(([k, t]) => [k, shift(t)])
        ),
        farming: Object.fromEntries(
          Object.entries(state.farming || {}).map(([type, patches]) =>
            [type, patches.map(p => ({ ...p, readyAt: shift(p.readyAt) }))]
          )
        ),
      };
      const { state: credited, report } = computeOfflineProgress(rewound, simNow);
      return { ...credited, offlineReport: report };
    }

    case 'DEV_MAX_SKILLS': {
      const newSkills = { ...state.skills };
      Object.keys(newSkills).forEach(id => {
        newSkills[id] = { ...newSkills[id], level: action.level, unlocked: true };
      });
      return { ...state, skills: newSkills };
    }

    // ── BOOSTER ──────────────────────────────────────────────────────────────
    case 'BUY_BOOSTER': {
      const pack = BOOSTER_PACKS.find(p => p.id === action.packId);
      if (!pack) return state;
      const inv = { ...state.inventory };
      for (const { item, qty } of pack.cost) {
        if ((inv[item] || 0) < qty) return state;
        inv[item] = (inv[item] || 0) - qty;
      }
      const owned = { ...state.ownedBoosters, [pack.id]: (state.ownedBoosters[pack.id] || 0) + 1 };
      return { ...state, inventory: inv, ownedBoosters: owned };
    }

    case 'CLEAR_LAST_COMPANION':
      return { ...state, lastOpenedCompanion: null };

    case 'CLEAR_OFFLINE_REPORT':
      return { ...state, offlineReport: null };

    case 'OPEN_BOOSTER': {
      const { packId } = action;
      const pack = BOOSTER_PACKS.find(p => p.id === packId);
      if (!pack || (state.ownedBoosters[packId] || 0) <= 0) return state;

      // Pick rank by weighted roll
      const roll = Math.random();
      let cum = 0, pickedRank = 'D';
      for (const [rank, rate] of Object.entries(pack.rates)) {
        cum += rate;
        if (roll < cum) { pickedRank = rank; break; }
      }

      // Pick random companion matching the rolled rank
      const pool   = COMPANIONS.filter(c => c.rank === pickedRank);
      const animal = pool[Math.floor(Math.random() * pool.length)];
      const rs     = RANK_BASE_STATS[pickedRank];
      const ri     = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
      const newCompanion = {
        uid:      `${Date.now()}_${Math.floor(Math.random()*100000)}`,
        animalId: animal.id,
        rank:     pickedRank,
        level:    1,
        xp:       0,
        atk:      ri(rs.atkMin, rs.atkMax),
        def:      ri(rs.defMin, rs.defMax),
        hp:       ri(rs.hpMin,  rs.hpMax),
      };

      return {
        ...state,
        ownedBoosters: { ...state.ownedBoosters, [packId]: state.ownedBoosters[packId] - 1 },
        companions:    [...(state.companions || []), newCompanion],
        lastOpenedCompanion: newCompanion,
      };
    }

    // ── EXPEDITIONS ──────────────────────────────────────────────────────────
    case 'START_EXPEDITION': {
      const { zoneId, companionUid } = action;
      const zone = EXPEDITION_ZONES.find(z => z.id === zoneId);
      if (!zone) return state;
      const expSkill = state.skills['expeditions'];
      if (!expSkill || expSkill.level < zone.levelRequired) return state;
      // Companion must exist in collection
      const companion = (state.companions || []).find(c => c.uid === companionUid);
      if (!companion) return state;
      // Not already on expedition
      const alreadyOut = (state.activeExpeditions || []).some(
        e => e.companionUid === companionUid && !e.collected
      );
      if (alreadyOut) return state;
      // Not resting
      const restUntil = (state.companionRest || {})[companionUid] || 0;
      if (Date.now() < restUntil) return state;
      const now = Date.now();
      // La puissance du compagnon réduit la durée (jusqu'à -50 %).
      const { durationMult } = expeditionModifiers(companion, zone);
      const duration = Math.max(1, Math.round(zone.duration * durationMult));
      const newExp = {
        uid: `exp_${now}_${Math.random().toString(36).slice(2, 7)}`,
        zoneId,
        companionUid,
        startAt: now,
        endAt: now + duration * 1000,
        collected: false,
        rewards: null,
      };
      return { ...state, activeExpeditions: [...(state.activeExpeditions || []), newExp] };
    }

    case 'COLLECT_EXPEDITION': {
      const { expUid } = action;
      const exp = (state.activeExpeditions || []).find(e => e.uid === expUid);
      if (!exp || exp.collected || Date.now() < exp.endAt) return state;
      const zone = EXPEDITION_ZONES.find(z => z.id === exp.zoneId);
      if (!zone) return state;
      // La puissance du compagnon module or & taux de drop.
      const companion = (state.companions || []).find(c => c.uid === exp.companionUid);
      const rewardMult = companion ? expeditionModifiers(companion, zone).rewardMult : 1;
      // Generate rewards
      const baseGold = Math.floor(Math.random() * (zone.goldReward.max - zone.goldReward.min + 1)) + zone.goldReward.min;
      const gold = Math.floor(baseGold * rewardMult);
      let newInv = { ...state.inventory };
      const dropsReceived = [];
      zone.drops.forEach(d => {
        if (Math.random() < Math.min(1, d.chance * rewardMult)) {
          const before = newInv[d.item];
          newInv = addItem(newInv, d.item, d.qty, state.bankSlots);
          if (newInv[d.item] !== before) // non jeté par banque pleine
            dropsReceived.push({ item: d.item, qty: d.qty });
        }
      });
      // XP expéditions
      let newState = addXp(
        { ...state, inventory: newInv, gold: (state.gold || 0) + gold },
        'expeditions',
        zone.xpReward
      );
      // XP compagnon + montée de niveau
      let companionLevelUp = null;
      if (companion) {
        let level = companion.level || 1;
        let xp = (companion.xp || 0) + (zone.companionXp || 0);
        const fromLevel = level;
        while (level < COMPANION_MAX_LEVEL && xp >= companionXpToNext(level)) {
          xp -= companionXpToNext(level);
          level++;
        }
        if (level > fromLevel) companionLevelUp = { uid: companion.uid, level };
        newState = {
          ...newState,
          companions: newState.companions.map(c =>
            c.uid === companion.uid ? { ...c, level, xp } : c
          ),
        };
      }
      // Rest period
      const restUntil = Date.now() + zone.restDuration * 1000;
      const rewards = { gold, drops: dropsReceived };
      const newExps = (state.activeExpeditions || []).map(e =>
        e.uid === expUid ? { ...e, collected: true, rewards } : e
      );
      return {
        ...newState,
        activeExpeditions: newExps,
        companionRest: { ...(state.companionRest || {}), [exp.companionUid]: restUntil },
        lastExpeditionResult: { ...rewards, zoneName: zone.name, companionLevelUp },
      };
    }

    case 'DISMISS_EXPEDITION':
      return {
        ...state,
        activeExpeditions: (state.activeExpeditions || []).filter(e => e.uid !== action.expUid),
      };

    case 'CLEAR_EXPEDITION_RESULT':
      return { ...state, lastExpeditionResult: null };

    case 'EVOLVE_TREE': {
      const cur = state.treeStage || 0;
      const atMax = cur + 1 >= TREE_STAGES.length;
      // Au stade max : prestige RÉPÉTABLE (seuil = dernier stade), l'arbre ne change plus.
      const nextStage  = atMax ? cur : cur + 1;
      const threshold  = atMax ? TREE_STAGES[TREE_STAGES.length - 1].min : TREE_STAGES[cur + 1].min;
      const totalLvl   = Object.values(state.skills).reduce((s, sk) => s + (sk.level || 1), 0);
      if (totalLvl < threshold) return state;
      // Points gagnés selon l'effort (niveaux totaux atteints).
      const pointsEarned = ascensionPointsForLevels(totalLvl);

      // Keep best companion if Lien ancestral active
      let keptCompanion = null;
      if (state.allocatedBonuses?.lien_ancestral && (state.companions || []).length > 0) {
        const rankOrder = ['SSR','SS','S','A','B','C','D'];
        const sorted = [...state.companions].sort((a, b) =>
          rankOrder.indexOf(a.rank) - rankOrder.indexOf(b.rank)
        );
        keptCompanion = { ...sorted[0], level: 1, xp: 0 };
      }

      // Fresh stats
      const freshEquip = { weapon: null, armor: null, shield: null, amulet: null, ring: null };
      const ps = calcPlayerStats(freshEquip);

      return {
        // Keep meta progression
        treeStage:            nextStage,
        totalAscensionPoints: (state.totalAscensionPoints || 0) + pointsEarned,
        allocatedBonuses:     {}, // refund — points available again
        // Reset everything else
        skills:           JSON.parse(JSON.stringify(SKILLS)),
        inventory:        {},
        gold:             0,
        bankSlots:        20,
        playTime:         0,
        activeActions:    {},
        actionProgress:   {},
        farming:          JSON.parse(JSON.stringify(FARMING_PATCHES)),
        astrology:        JSON.parse(JSON.stringify(ASTROLOGY_CONSTELLATIONS)),
        astrologyStars:   0,
        astrologyTree:    {},
        combat: {
          active: false, zone: null, monsterIndex: 0, currentMonster: null,
          playerHp: ps.maxHp, playerMaxHp: ps.maxHp,
          playerAttack: ps.attack, playerDefense: ps.defense,
          attackStyle: 'melee', equipment: freshEquip, autoEatFood: null, dungeon: null, combatLog: [],
        },
        companions:        keptCompanion ? [keptCompanion] : [],
        ownedBoosters:     {},
        activeExpeditions: [],
        companionRest:     {},
        upgrades:              {},
        mastery:               {},
        goldUpgrades:          {}, // l'or reset → la Trésorerie aussi (puits d'or à chaque run)
        dungeonClears:         {},
        lastDungeonResult:     null,
        lastOpenedCompanion:   null,
        lastExpeditionResult:  null,
      };
    }

    case 'ALLOCATE_BONUS': {
      const { bonusId } = action;
      const bonus = ASCENSION_BONUSES.find(b => b.id === bonusId);
      if (!bonus) return state;
      if (state.allocatedBonuses?.[bonusId]) return state;
      const spent = Object.entries(state.allocatedBonuses || {}).reduce((sum, [id, active]) => {
        if (!active) return sum;
        return sum + (ASCENSION_BONUSES.find(b => b.id === id)?.cost || 0);
      }, 0);
      const available = (state.totalAscensionPoints || 0) - spent;
      if (available < bonus.cost) return state;
      return { ...state, allocatedBonuses: { ...(state.allocatedBonuses || {}), [bonusId]: true } };
    }

    case 'DEALLOCATE_BONUS': {
      const newBonuses = { ...(state.allocatedBonuses || {}) };
      delete newBonuses[action.bonusId];
      return { ...state, allocatedBonuses: newBonuses };
    }

    case 'DEV_GIVE_RESOURCES': {
      let newInv = { ...state.inventory };
      const targets = [
        // Photosynthèse
        'lumiere_diffuse', 'rayon_direct', 'lumiere_doree', 'communion_solaire', 'absorption_cosmique',
        // Racines
        'fibrille', 'sol_argileux', 'nappe_souterraine', 'veine_minerale', 'noyau_terrestre',
        // Branches
        'brindille', 'branche_solide', 'grande_branche', 'branche_ancestrale', 'branche_celeste', 'bois_divin',
        // Floraison
        'bourgeon_simple', 'fleur_sauvage', 'fleur_cristallisee', 'fleur_spirituelle', 'fleur_celeste',
        // Fruits
        'baie', 'pomme', 'fruit_acidule', 'fruit_cristallise', 'fruit_celeste', 'ambroisie',
      ];
      targets.forEach(item => { newInv = addItem(newInv, item, 500); });
      // Graines
      FARMING_SEEDS.forEach(seed => { newInv = addItem(newInv, seed.id, 50); });
      return { ...state, inventory: newInv };
    }

    case 'LOAD': return action.state;
    default: return state;
  }
}

// ─── PROVIDER ─────────────────────────────────────────────────────────────────
export function GameProvider({ children, saveId }) {
  const [state, dispatch] = useReducer(reducer, saveId, initState);
  useEffect(() => { if (saveId) setActiveSave(saveId); }, [saveId]);
  const tickRef = useRef(null);
  const combatTickRef = useRef(null);

  const tick = useCallback(() => dispatch({ type: 'TICK', now: Date.now() }), []);
  const combatTick = useCallback(() => dispatch({ type: 'COMBAT_TICK' }), []);

  useEffect(() => {
    tickRef.current = setInterval(tick, 100);
    combatTickRef.current = setInterval(combatTick, 2000);
    return () => {
      clearInterval(tickRef.current);
      clearInterval(combatTickRef.current);
    };
  }, [tick, combatTick]);

  // Auto-save toutes les 30 s + à la fermeture de l'onglet.
  // WHY : l'état courant est lu via une ref pour que l'interval soit monté UNE seule
  // fois. Avant, la dépendance [state] recréait l'interval à chaque TICK (100 ms), si
  // bien qu'il n'atteignait jamais 30 s → la sauvegarde ne se déclenchait jamais.
  const stateRef = useRef(state);
  useEffect(() => { stateRef.current = state; }); // garde la ref à jour après chaque render
  useEffect(() => {
    const save = () => {
      // Permet aux actions dev (reset) d'empêcher la sauvegarde beforeunload de
      // ressusciter l'état juste avant un rechargement volontaire.
      if (window.__EVOTREE_NOSAVE__ || !saveId) return;
      try {
        // lastSaved sert d'ancre pour la progression hors-ligne au prochain chargement.
        const st = stateRef.current;
        const snapshot = { ...st, lastSaved: Date.now(), offlineReport: null };
        localStorage.setItem(saveKey(saveId), JSON.stringify(snapshot));
        // Métadonnées pour la liste « Charger » (nom déjà stocké dans le registre).
        const totalLevels = Object.values(st.skills || {}).reduce((a, s) => a + (s.level || 0), 0);
        touchSave(saveId, { summary: { treeStage: st.treeStage || 0, totalLevels } });
      } catch { /* quota plein ou storage indisponible : on ignore */ }
    };
    const t = setInterval(save, 30000);
    window.addEventListener('beforeunload', save);
    return () => { clearInterval(t); window.removeEventListener('beforeunload', save); };
  }, [saveId]);

  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  return useContext(GameContext);
}
