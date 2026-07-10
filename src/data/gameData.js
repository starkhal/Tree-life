// ─── XP TABLE ──────────────────────────────────────────────────────────────
export const XP_TABLE = Array.from({ length: 99 }, (_, i) => {
  const level = i + 1;
  return Math.floor(level * (level + 1) * 50);
});

export function xpForLevel(level) {
  if (level <= 1) return 0;
  return XP_TABLE[level - 2];
}

export function xpForNextLevel(level) {
  if (level >= 99) return Infinity;
  return XP_TABLE[level - 1];
}

// ─── MASTERY (par action, style Melvor) ──────────────────────────────────────
// Chaque action/recette a sa propre maîtrise (0→99), stockée en XP cumulée dans
// state.mastery[skillId][actionId]. Réutilise la table d'XP des compétences.
export const MASTERY_MAX_LEVEL = 99;

export function masteryLevelFromXp(xp) {
  let lvl = 1;
  while (lvl < MASTERY_MAX_LEVEL && (xp || 0) >= XP_TABLE[lvl - 1]) lvl++;
  return lvl;
}

export function masteryXpForLevel(level) {
  return level <= 1 ? 0 : XP_TABLE[level - 2];
}

// Bonus de maîtrise : chance de DOUBLER la production de cette action.
// Niveau 1 ≈ 0.5 %, niveau 99 = 50 % (plafond).
export function masteryDoubleChance(level) {
  return Math.min(0.5, level * 0.005);
}

// ─── SKILLS ────────────────────────────────────────────────────────────────
export const SKILLS = {
  photosynthese: { id: 'photosynthese', name: 'Photosynthèse', icon: '☀️', img: '/skills/photosynthese.png', section: 'recolte',      unlocked: true,  level: 1, xp: 0, masteryXp: 0 },
  racines:       { id: 'racines',       name: 'Racines',        icon: '🌱', img: '/skills/racines.png',       section: 'recolte',      unlocked: true,  level: 1, xp: 0, masteryXp: 0 },
  branches:      { id: 'branches',      name: 'Branches',       icon: '🍃', img: '/skills/branches.png',      section: 'recolte',      unlocked: true,  level: 1, xp: 0, masteryXp: 0 },
  floraison:     { id: 'floraison',     name: 'Floraison',      icon: '🌺', img: '/skills/floraison.png',     section: 'recolte',      unlocked: false, level: 1, xp: 0, masteryXp: 0, unlockLevel: 15 },
  fruits:        { id: 'fruits',        name: 'Fruits',         icon: '🍎', img: '/skills/fruits.png',        section: 'recolte',      unlocked: false, level: 1, xp: 0, masteryXp: 0, unlockLevel: 20 },
  sylviculture:  { id: 'sylviculture',  name: 'Sylviculture',   icon: '🌲', img: '/skills/sylviculture.png',  section: 'fabrication',  unlocked: true,  level: 1, xp: 0, masteryXp: 0 },
  botanique:     { id: 'botanique',     name: 'Botanique',      icon: '🌿', img: '/skills/botanique.png',     section: 'fabrication',  unlocked: false, level: 1, xp: 0, masteryXp: 0, unlockLevel: 15 },
  runologie:     { id: 'runologie',     name: 'Runologie',      icon: '🔮', img: '/skills/runologie.png',     section: 'fabrication',  unlocked: false, level: 1, xp: 0, masteryXp: 0, unlockLevel: 30 },
  cuisine:       { id: 'cuisine',       name: 'Cuisine',        icon: '🍳', img: '/skills/cuisine.png',       section: 'fabrication',  unlocked: true,  level: 1, xp: 0, masteryXp: 0 },
  astrologie:    { id: 'astrologie',    name: 'Astrologie',     icon: '✨', img: '/skills/astrologie.png',    section: 'support',      unlocked: true,  level: 1, xp: 0, masteryXp: 0 },
  agriculture:   { id: 'agriculture',   name: 'Agriculture',    icon: '🌾', img: '/skills/agriculture.png',   section: 'support',      unlocked: true,  level: 1, xp: 0, masteryXp: 0 },
  combat:        { id: 'combat',        name: 'Combat',         icon: '⚔️', img: '/skills/combat.png',        section: 'combat',       unlocked: true,  level: 1, xp: 0, masteryXp: 0 },
  expeditions:   { id: 'expeditions',   name: 'Expéditions',    icon: '🗺️', img: '/skills/expeditions.png',   section: 'combat',       unlocked: true,  level: 1, xp: 0, masteryXp: 0 },
};

export const SECTIONS = [
  { id: 'navigation',   label: 'NAVIGATION',  items: ['arbre', 'magasin', 'tresorerie', 'inventaire', 'booster', 'compagnons'] },
  { id: 'combat',       label: 'COMBAT',      items: ['combat', 'expeditions'] },
  { id: 'recolte',      label: 'RÉCOLTE',     items: ['photosynthese', 'racines', 'branches', 'floraison', 'fruits'] },
  { id: 'fabrication',  label: 'FABRICATION', items: ['sylviculture', 'botanique', 'runologie', 'cuisine'] },
  { id: 'support',      label: 'SUPPORT',     items: ['astrologie', 'agriculture'] },
];

// ─── HARVEST ACTIONS ────────────────────────────────────────────────────────
export const HARVEST_ACTIONS = {
  photosynthese: [
    { id: 'lumiere_diffuse',         name: 'Lumière diffuse',          icon: '🌤️', img: '/items/photosynthese/lumiere_diffuse.png',         xpPerAction: 8,   timeSeconds: 2,  levelRequired: 1,  drop: { item: 'lumiere_diffuse',         qty: 1 } },
    { id: 'rayon_direct',            name: 'Rayon direct',             icon: '🌅', img: '/items/photosynthese/rayon_direct.png',            xpPerAction: 15,  timeSeconds: 3,  levelRequired: 10, drop: { item: 'rayon_direct',            qty: 1 } },
    { id: 'lumiere_doree',           name: 'Lumière dorée',            icon: '🌞', img: '/items/photosynthese/lumiere_doree.png',           xpPerAction: 30,  timeSeconds: 5,  levelRequired: 25, drop: { item: 'lumiere_doree',           qty: 1 } },
    { id: 'communion_solaire',       name: 'Communion solaire',        icon: '⭐', img: '/items/photosynthese/communion_solaire.png',       xpPerAction: 60,  timeSeconds: 8,  levelRequired: 35, drop: { item: 'communion_solaire',       qty: 1 } },
    { id: 'absorption_cosmique',     name: 'Absorption cosmique',      icon: '🌌', img: '/items/photosynthese/absorption_cosmique.png',     xpPerAction: 100, timeSeconds: 12, levelRequired: 45, drop: { item: 'absorption_cosmique',     qty: 1 } },
    { id: 'fusion_solaire',          name: 'Fusion solaire',           icon: '💫', img: '/items/photosynthese/fusion_solaire.png',          xpPerAction: 150, timeSeconds: 15, levelRequired: 55, drop: { item: 'fusion_solaire',          qty: 1 } },
    { id: 'rayonnement_divin',       name: 'Rayonnement divin',        icon: '✨', img: '/items/photosynthese/rayonnement_divin.png',       xpPerAction: 200, timeSeconds: 20, levelRequired: 60, drop: { item: 'rayonnement_divin',       qty: 1 } },
    { id: 'transcendance_lumineuse', name: 'Transcendance lumineuse',  icon: '🌠', img: '/items/photosynthese/transcendance_lumineuse.png', xpPerAction: 300, timeSeconds: 25, levelRequired: 75, drop: { item: 'transcendance_lumineuse', qty: 1 } },
    { id: 'eveil_cosmique',          name: 'Éveil cosmique',           icon: '👑', img: '/items/photosynthese/eveil_cosmique.png',          xpPerAction: 500, timeSeconds: 30, levelRequired: 90, drop: { item: 'eveil_cosmique',          qty: 1 } },
  ],
  racines: [
    { id: 'fibrille',            name: 'Fibrille',             icon: '🌱', img: '/items/racines/fibrille.png',           xpPerAction: 4,   timeSeconds: 2,  levelRequired: 1,  drop: { item: 'fibrille',            qty: 1 } },
    { id: 'sol_argileux',        name: 'Sol argileux',         icon: '🐛', img: '/items/racines/sol_argileux.png',       xpPerAction: 15,  timeSeconds: 3,  levelRequired: 10, drop: { item: 'sol_argileux',        qty: 1 } },
    { id: 'nappe_souterraine',   name: 'Nappe souterraine',    icon: '💧', img: '/items/racines/nappe_souterraine.png',  xpPerAction: 30,  timeSeconds: 5,  levelRequired: 25, drop: { item: 'nappe_souterraine',   qty: 1 } },
    { id: 'veine_minerale',      name: 'Veine minérale',       icon: '⛏️', img: '/items/racines/veine_minerale.png',     xpPerAction: 60,  timeSeconds: 8,  levelRequired: 35, drop: { item: 'veine_minerale',      qty: 1 } },
    { id: 'noyau_terrestre',     name: 'Noyau terrestre',      icon: '🌍', img: '/items/racines/noyau_terrestre.png',    xpPerAction: 100, timeSeconds: 12, levelRequired: 45, drop: { item: 'noyau_terrestre',     qty: 1 } },
    { id: 'cristal_profond',     name: 'Cristal profond',      icon: '💎', img: '/items/racines/cristal_profond.png',    xpPerAction: 150, timeSeconds: 15, levelRequired: 55, drop: { item: 'cristal_profond',     qty: 1 } },
    { id: 'magma_racinaire',     name: 'Magma racinaire',      icon: '🌋', img: '/items/racines/magma_racinaire.png',    xpPerAction: 200, timeSeconds: 20, levelRequired: 60, drop: { item: 'magma_racinaire',     qty: 1 } },
    { id: 'essence_tellurique',  name: 'Essence tellurique',   icon: '🏺', img: '/items/racines/essence_tellurique.png', xpPerAction: 300, timeSeconds: 25, levelRequired: 75, drop: { item: 'essence_tellurique',  qty: 1 } },
    { id: 'racine_primordiale',  name: 'Racine primordiale',   icon: '🌐', img: '/items/racines/racine_primordiale.png', xpPerAction: 500, timeSeconds: 30, levelRequired: 90, drop: { item: 'racine_primordiale',  qty: 1 } },
  ],
  branches: [
    { id: 'brindille',           name: 'Brindille',            icon: '🍃', xpPerAction: 6,   timeSeconds: 2,  levelRequired: 1,  drop: { item: 'brindille',           qty: 1 } },
    { id: 'branche_solide',      name: 'Branche solide',       icon: '🌿', xpPerAction: 15,  timeSeconds: 3,  levelRequired: 10, drop: { item: 'branche_solide',      qty: 1 } },
    { id: 'grande_branche',      name: 'Grande branche',       icon: '🌲', xpPerAction: 30,  timeSeconds: 5,  levelRequired: 25, drop: { item: 'grande_branche',      qty: 1 } },
    { id: 'branche_ancestrale',  name: 'Branche ancestrale',   icon: '🌲', xpPerAction: 60,  timeSeconds: 8,  levelRequired: 35, drop: { item: 'branche_ancestrale',  qty: 1 } },
    { id: 'branche_celeste',     name: 'Branche céleste',      icon: '🎋', xpPerAction: 100, timeSeconds: 12, levelRequired: 45, drop: { item: 'branche_celeste',     qty: 1 } },
    { id: 'branche_doree',       name: 'Branche dorée',        icon: '✨', xpPerAction: 150, timeSeconds: 15, levelRequired: 55, drop: { item: 'branche_doree',       qty: 1 } },
    { id: 'bois_divin',          name: 'Bois divin',           icon: '🌟', xpPerAction: 200, timeSeconds: 20, levelRequired: 60, drop: { item: 'bois_divin',          qty: 1 } },
    { id: 'branche_eternelle',   name: 'Branche éternelle',    icon: '🌳', xpPerAction: 300, timeSeconds: 25, levelRequired: 75, drop: { item: 'branche_eternelle',   qty: 1 } },
    { id: 'arbre_monde',         name: 'Arbre monde',          icon: '🗺️', xpPerAction: 500, timeSeconds: 30, levelRequired: 90, drop: { item: 'arbre_monde',         qty: 1 } },
  ],
  floraison: [
    { id: 'bourgeon_simple',     name: 'Bourgeon simple',      icon: '🌸', xpPerAction: 8,   timeSeconds: 2,    levelRequired: 1,  drop: { item: 'bourgeon_simple',     qty: 1 } },
    { id: 'fleur_sauvage',       name: 'Fleur sauvage',        icon: '🌼', xpPerAction: 15,  timeSeconds: 3.5,  levelRequired: 10, drop: { item: 'fleur_sauvage',       qty: 1 } },
    { id: 'fleur_cristallisee',  name: 'Fleur cristallisée',   icon: '💠', xpPerAction: 30,  timeSeconds: 6,    levelRequired: 25, drop: { item: 'fleur_cristallisee',  qty: 1 } },
    { id: 'fleur_spirituelle',   name: 'Fleur spirituelle',    icon: '🔮', xpPerAction: 60,  timeSeconds: 10,   levelRequired: 35, drop: { item: 'fleur_spirituelle',   qty: 1 } },
    { id: 'fleur_celeste',       name: 'Fleur céleste',        icon: '🌺', xpPerAction: 100, timeSeconds: 15,   levelRequired: 45, drop: { item: 'fleur_celeste',       qty: 1 } },
    { id: 'fleur_divine',        name: 'Fleur divine',         icon: '✨', xpPerAction: 150, timeSeconds: 18,   levelRequired: 55, drop: { item: 'fleur_divine',        qty: 1 } },
    { id: 'fleur_eternelle',     name: 'Fleur éternelle',      icon: '🌟', xpPerAction: 200, timeSeconds: 22,   levelRequired: 60, drop: { item: 'fleur_eternelle',     qty: 1 } },
    { id: 'fleur_du_neant',      name: 'Fleur du néant',       icon: '🕳️', xpPerAction: 300, timeSeconds: 28,   levelRequired: 75, drop: { item: 'fleur_du_neant',      qty: 1 } },
    { id: 'fleur_primordiale',   name: 'Fleur primordiale',    icon: '👑', xpPerAction: 500, timeSeconds: 35,   levelRequired: 90, drop: { item: 'fleur_primordiale',   qty: 1 } },
  ],
  fruits: [
    {
      id: 'baie_simple',      name: 'Baie simple',       icon: '🍇', xpPerAction: 8,   timeSeconds: 3,  levelRequired: 1,
      drops: [{ item: 'baie',              qty: 1, chance: 0.70, label: 'Commun'    },
              { item: 'graine_de_baie',    qty: 1, chance: 0.25, label: 'Rare'      },
              { item: 'baie_rare',         qty: 1, chance: 0.05, label: 'Légendaire'}],
    },
    {
      id: 'pomme',            name: 'Pomme',             icon: '🍎', xpPerAction: 15,  timeSeconds: 5,  levelRequired: 10,
      drops: [{ item: 'pomme',             qty: 1, chance: 0.70, label: 'Commun'    },
              { item: 'graine_de_pomme',   qty: 1, chance: 0.25, label: 'Rare'      },
              { item: 'pomme_doree',       qty: 1, chance: 0.05, label: 'Légendaire'}],
    },
    {
      id: 'fruit_acidule',    name: 'Fruit acidulé',     icon: '🍋', xpPerAction: 30,  timeSeconds: 8,  levelRequired: 25,
      drops: [{ item: 'fruit_acidule',     qty: 1, chance: 0.65, label: 'Commun'    },
              { item: 'graine_acidulee',   qty: 1, chance: 0.25, label: 'Rare'      },
              { item: 'fruit_rare',        qty: 1, chance: 0.10, label: 'Légendaire'}],
    },
    {
      id: 'fruit_cristallise', name: 'Fruit cristallisé', icon: '💎', xpPerAction: 60,  timeSeconds: 12, levelRequired: 35,
      drops: [{ item: 'fruit_cristallise', qty: 1, chance: 0.60, label: 'Commun'    },
              { item: 'graine_cristallisee',qty:1, chance: 0.25, label: 'Rare'      },
              { item: 'essence_de_fruit',  qty: 1, chance: 0.15, label: 'Légendaire'}],
    },
    {
      id: 'fruit_celeste',    name: 'Fruit céleste',     icon: '🌟', xpPerAction: 100, timeSeconds: 18, levelRequired: 45,
      drops: [{ item: 'fruit_celeste',     qty: 1, chance: 0.55, label: 'Commun'    },
              { item: 'graine_celeste',    qty: 1, chance: 0.25, label: 'Rare'      },
              { item: 'ambroisie',         qty: 1, chance: 0.20, label: 'Légendaire'}],
    },
    {
      id: 'fruit_divin',      name: 'Fruit divin',       icon: '✨', xpPerAction: 150, timeSeconds: 22, levelRequired: 55,
      drops: [{ item: 'fruit_divin',       qty: 1, chance: 0.50, label: 'Commun'    },
              { item: 'graine_divine',     qty: 1, chance: 0.25, label: 'Rare'      },
              { item: 'nectar_divin',      qty: 1, chance: 0.25, label: 'Légendaire'}],
    },
    {
      id: 'fruit_eternel',    name: 'Fruit éternel',     icon: '🌀', xpPerAction: 200, timeSeconds: 28, levelRequired: 60,
      drops: [{ item: 'fruit_eternel',     qty: 1, chance: 0.45, label: 'Commun'    },
              { item: 'graine_eternelle',  qty: 1, chance: 0.30, label: 'Rare'      },
              { item: 'essence_eternite',  qty: 1, chance: 0.25, label: 'Légendaire'}],
    },
    {
      id: 'fruit_du_neant',   name: 'Fruit du néant',    icon: '🕳️', xpPerAction: 300, timeSeconds: 35, levelRequired: 75,
      drops: [{ item: 'fruit_du_neant',    qty: 1, chance: 0.40, label: 'Commun'    },
              { item: 'graine_du_neant',   qty: 1, chance: 0.35, label: 'Rare'      },
              { item: 'larme_du_neant',    qty: 1, chance: 0.25, label: 'Légendaire'}],
    },
    {
      id: 'fruit_primordial',  name: 'Fruit primordial',  icon: '👑', xpPerAction: 500, timeSeconds: 45, levelRequired: 90,
      drops: [{ item: 'fruit_primordial',  qty: 1, chance: 0.35, label: 'Commun'    },
              { item: 'graine_primordiale',qty: 1, chance: 0.35, label: 'Rare'      },
              { item: 'essence_primordiale',qty:1, chance: 0.30, label: 'Légendaire'}],
    },
  ],
};

// ─── ITEMS ──────────────────────────────────────────────────────────────────
export const ITEMS = {
  // Photosynthèse
  lumiere_diffuse:         { name: 'Lumière diffuse',         icon: '🌤️', img: '/items/photosynthese/lumiere_diffuse.png',         value: 2   },
  rayon_direct:            { name: 'Rayon direct',            icon: '🌅', img: '/items/photosynthese/rayon_direct.png',            value: 5   },
  lumiere_doree:           { name: 'Lumière dorée',           icon: '🌞', img: '/items/photosynthese/lumiere_doree.png',           value: 15  },
  communion_solaire:       { name: 'Communion solaire',       icon: '⭐', img: '/items/photosynthese/communion_solaire.png',       value: 40  },
  absorption_cosmique:     { name: 'Absorption cosmique',     icon: '🌌', img: '/items/photosynthese/absorption_cosmique.png',     value: 80  },
  fusion_solaire:          { name: 'Fusion solaire',          icon: '💫', img: '/items/photosynthese/fusion_solaire.png',          value: 150 },
  rayonnement_divin:       { name: 'Rayonnement divin',       icon: '✨', img: '/items/photosynthese/rayonnement_divin.png',       value: 200 },
  transcendance_lumineuse: { name: 'Transcendance lumineuse', icon: '🌠', img: '/items/photosynthese/transcendance_lumineuse.png', value: 500 },
  eveil_cosmique:          { name: 'Éveil cosmique',          icon: '👑', img: '/items/photosynthese/eveil_cosmique.png',          value: 800 },
  // Racines
  fibrille:                { name: 'Fibrille',                icon: '🌱', img: '/items/racines/fibrille.png',           value: 2   },
  sol_argileux:            { name: 'Sol argileux',            icon: '🐛', img: '/items/racines/sol_argileux.png',       value: 5   },
  nappe_souterraine:       { name: 'Nappe souterraine',       icon: '💧', img: '/items/racines/nappe_souterraine.png',  value: 15  },
  veine_minerale:          { name: 'Veine minérale',          icon: '⛏️', img: '/items/racines/veine_minerale.png',     value: 40  },
  noyau_terrestre:         { name: 'Noyau terrestre',         icon: '🌍', img: '/items/racines/noyau_terrestre.png',    value: 80  },
  cristal_profond:         { name: 'Cristal profond',         icon: '💎', img: '/items/racines/cristal_profond.png',    value: 150 },
  magma_racinaire:         { name: 'Magma racinaire',         icon: '🌋', img: '/items/racines/magma_racinaire.png',    value: 200 },
  essence_tellurique:      { name: 'Essence tellurique',      icon: '🏺', img: '/items/racines/essence_tellurique.png', value: 500 },
  racine_primordiale:      { name: 'Racine primordiale',      icon: '🌐', img: '/items/racines/racine_primordiale.png', value: 800 },
  // Branches
  brindille:               { name: 'Brindille',               icon: '🍃', value: 2   },
  branche_solide:          { name: 'Branche solide',          icon: '🌿', value: 5   },
  grande_branche:          { name: 'Grande branche',          icon: '🌲', value: 15  },
  branche_ancestrale:      { name: 'Branche ancestrale',      icon: '🌲', value: 40  },
  branche_celeste:         { name: 'Branche céleste',         icon: '🎋', value: 80  },
  branche_doree:           { name: 'Branche dorée',           icon: '✨', value: 150 },
  bois_divin:              { name: 'Bois divin',              icon: '🌟', value: 200 },
  branche_eternelle:       { name: 'Branche éternelle',       icon: '🌳', value: 500 },
  arbre_monde:             { name: 'Arbre monde',             icon: '🗺️', value: 800 },
  // Floraison
  bourgeon_simple:         { name: 'Bourgeon simple',         icon: '🌸', value: 2   },
  fleur_sauvage:           { name: 'Fleur sauvage',           icon: '🌼', value: 5   },
  fleur_cristallisee:      { name: 'Fleur cristallisée',      icon: '💠', value: 20  },
  fleur_spirituelle:       { name: 'Fleur spirituelle',       icon: '🔮', value: 50  },
  fleur_celeste:           { name: 'Fleur céleste',           icon: '🌺', value: 100 },
  fleur_divine:            { name: 'Fleur divine',            icon: '✨', value: 200 },
  fleur_eternelle:         { name: 'Fleur éternelle',         icon: '🌟', value: 400 },
  fleur_du_neant:          { name: 'Fleur du néant',          icon: '🕳️', value: 600 },
  fleur_primordiale:       { name: 'Fleur primordiale',       icon: '👑', value: 1000 },
  // Fruits
  baie:                { name: 'Baie',                 icon: '🍇', value: 3  },
  graine_de_baie:      { name: 'Graine de baie',       icon: '🌰', value: 8  },
  baie_rare:           { name: 'Baie rare',            icon: '🔴', value: 50 },
  pomme:               { name: 'Pomme',                icon: '🍎', value: 5  },
  graine_de_pomme:     { name: 'Graine de pomme',      icon: '🌱', value: 10 },
  pomme_doree:         { name: 'Pomme dorée',          icon: '🍏', value: 80 },
  fruit_acidule:       { name: 'Fruit acidulé',        icon: '🍋', value: 10 },
  graine_acidulee:     { name: 'Graine acidulée',      icon: '🌿', value: 20 },
  fruit_rare:          { name: 'Fruit rare',           icon: '🍊', value: 120 },
  fruit_cristallise:   { name: 'Fruit cristallisé',    icon: '💎', value: 20 },
  graine_cristallisee: { name: 'Graine cristallisée',  icon: '⭐', value: 40 },
  essence_de_fruit:    { name: "Essence de fruit",     icon: '✨', value: 200 },
  fruit_celeste:       { name: 'Fruit céleste',        icon: '🌟', value: 40 },
  graine_celeste:      { name: 'Graine céleste',       icon: '🌸', value: 80 },
  ambroisie:           { name: 'Ambroisie',            icon: '🌈', value: 400 },
  fruit_divin:         { name: 'Fruit divin',          icon: '✨', value: 80 },
  graine_divine:       { name: 'Graine divine',        icon: '💫', value: 150 },
  nectar_divin:        { name: 'Nectar divin',         icon: '🍯', value: 600 },
  fruit_eternel:       { name: 'Fruit éternel',        icon: '🌀', value: 150 },
  graine_eternelle:    { name: 'Graine éternelle',     icon: '🕊️', value: 300 },
  essence_eternite:    { name: "Essence d'éternité",   icon: '♾️', value: 1000 },
  fruit_du_neant:      { name: 'Fruit du néant',       icon: '🕳️', value: 300 },
  graine_du_neant:     { name: 'Graine du néant',      icon: '⚫', value: 600 },
  larme_du_neant:      { name: 'Larme du néant',       icon: '💀', value: 2000 },
  fruit_primordial:    { name: 'Fruit primordial',     icon: '👑', value: 600 },
  graine_primordiale:  { name: 'Graine primordiale',   icon: '🌌', value: 1200 },
  essence_primordiale: { name: 'Essence primordiale',  icon: '🔱', value: 5000 },
  // Sylviculture — matériaux
  planche_bois:        { name: 'Planche de bois',      icon: '🟫', value: 12 },
  corde_fibres:        { name: 'Corde de fibres',      icon: '🔗', value: 10 },
  planche_dure:        { name: 'Planche dure',         icon: '🌲', value: 35 },
  // Sylviculture — armes
  baton_simple:        { name: 'Bâton simple',         icon: '🥢', value: 15,  equipSlot: 'weapon', stats: { attack: 5 } },
  arc_bois:            { name: 'Arc en bois',          icon: '🏹', value: 80,  equipSlot: 'weapon', stats: { attack: 8 } },
  epee_bois:           { name: 'Épée en bois',         icon: '🗡️', value: 180, equipSlot: 'weapon', stats: { attack: 12 } },
  lance_bois:          { name: 'Lance de bois',        icon: '🔱', value: 350, equipSlot: 'weapon', stats: { attack: 18 } },
  hache_bois:          { name: 'Hache en bois',        icon: '⚒️', value: 700, equipSlot: 'weapon', stats: { attack: 28 } },
  // Botanique — matériaux
  feuille_renforcee:   { name: 'Feuille renforcée',    icon: '🍀', value: 8  },
  liane_tressee:       { name: 'Liane tressée',        icon: '🌿', value: 15 },
  fibre_ecorce:        { name: "Fibre d'écorce",       icon: '🌲', value: 30 },
  ecorce_divine:       { name: 'Écorce divine',        icon: '🌟', value: 80 },
  // Botanique — Tier 1 (niv. 1) Feuillage
  armure_feuilles:     { name: 'Armure de feuilles',   icon: '🌿', value: 40,   equipSlot: 'armor',  stats: { defense: 8,  maxHp: 20  } },
  targe_feuille:       { name: 'Targe de feuille',     icon: '🍃', value: 25,   equipSlot: 'shield', stats: { defense: 5  } },
  anneau_brindille:    { name: 'Anneau de brindille',  icon: '💍', value: 20,   equipSlot: 'ring',   stats: { maxHp: 15  }, passiveLabel: '+15 PV max' },
  // Botanique — Tier 2 (niv. 15) Lianes
  cape_lianes:         { name: 'Cape de lianes',       icon: '🧥', value: 200,  equipSlot: 'armor',  stats: { defense: 12, maxHp: 40  } },
  bouclier_vegetal:    { name: 'Bouclier végétal',     icon: '🛡️', value: 120,  equipSlot: 'shield', stats: { defense: 15 } },
  anneau_fleur:        { name: 'Anneau de fleur',      icon: '🌸', value: 150,  equipSlot: 'ring',   stats: { maxHp: 40, defense: 3  }, passiveLabel: '+40 PV max, +3 Déf' },
  // Botanique — Tier 3 (niv. 30) Écorce
  plastron_ecorce:     { name: "Plastron d'écorce",    icon: '⛰️', value: 450,  equipSlot: 'armor',  stats: { defense: 25, maxHp: 80  } },
  bouclier_ecorce:     { name: "Bouclier d'écorce",    icon: '🔰', value: 380,  equipSlot: 'shield', stats: { defense: 22 } },
  anneau_cristallin:   { name: 'Anneau cristallin',    icon: '💠', value: 320,  equipSlot: 'ring',   stats: { maxHp: 80, defense: 5  }, passiveLabel: '+80 PV max, +5 Déf' },
  // Botanique — Tier 4 (niv. 50) Ancestral
  armure_ancienne:     { name: 'Armure ancienne',      icon: '🛡️', value: 900,  equipSlot: 'armor',  stats: { defense: 40, maxHp: 150 } },
  bouclier_ancestral:  { name: 'Bouclier ancestral',   icon: '🔱', value: 750,  equipSlot: 'shield', stats: { defense: 35 } },
  anneau_ancestral:    { name: 'Anneau ancestral',     icon: '🔮', value: 650,  equipSlot: 'ring',   stats: { maxHp: 150, defense: 8 }, passiveLabel: '+150 PV max, +8 Déf' },
  // Botanique — Tier 5 (niv. 70) Divin
  armure_divine:       { name: 'Armure divine',        icon: '✨', value: 2500, equipSlot: 'armor',  stats: { defense: 60, maxHp: 300 } },
  bouclier_divin:      { name: 'Bouclier divin',       icon: '🌟', value: 2000, equipSlot: 'shield', stats: { defense: 50 } },
  anneau_divin:        { name: 'Anneau divin',         icon: '👑', value: 1800, equipSlot: 'ring',   stats: { maxHp: 300, defense: 12 }, passiveLabel: '+300 PV max, +12 Déf' },
  // Runologie — matériaux
  cristal_brut:        { name: 'Cristal brut',         icon: '🔷', value: 10 },
  essence_runique:     { name: 'Essence runique',      icon: '💠', value: 30 },
  rune_gravee:         { name: 'Rune gravée',          icon: '🔮', value: 70 },
  // Runologie — amulettes & talismans
  amulette_vitalite:   { name: 'Amulette de vitalité', icon: '❤️', value: 80,  equipSlot: 'amulet', stats: { maxHp: 50  }, passiveLabel: '+50 PV max'          },
  talisman_rapidite:   { name: 'Talisman de rapidité', icon: '⚡', value: 200, equipSlot: 'amulet', stats: { timeMult: -0.10 }, passiveLabel: '-10% temps actions'  },
  rune_fortune:        { name: 'Rune de fortune',      icon: '🍀', value: 400, equipSlot: 'amulet', stats: { dropBonus: 0.10 }, passiveLabel: '+10% drops'          },
  anneau_spirituel:    { name: 'Anneau spirituel',     icon: '💍', value: 800, equipSlot: 'ring',   stats: { xpBonus: 0.15 },  passiveLabel: '+15% XP toutes compétences' },
  pendentif_force:     { name: 'Pendentif de force',   icon: '🔴', value: 1500,equipSlot: 'amulet', stats: { attack: 10 },     passiveLabel: '+10 Attaque'         },
  // Foods (produced by cuisine)
  salade_feuilles:     { name: 'Salade de feuilles',   icon: '🥗', value: 10, hpRestore: 15,  isFood: true },
  soupe_racines:       { name: 'Soupe de racines',     icon: '🍲', value: 25, hpRestore: 40,  isFood: true },
  tarte_pomme:         { name: 'Tarte aux pommes',     icon: '🥧', value: 60, hpRestore: 80,  isFood: true },
  jus_energie:         { name: "Jus d'énergie",        icon: '🧃', value: 100, hpRestore: 150, isFood: true },
  elixir_cristallin:   { name: 'Élixir cristallin',    icon: '🔮', value: 250, hpRestore: 300, isFood: true },
  nectar_celeste:      { name: 'Nectar céleste',       icon: '🌺', value: 600, hpRestore: 600, isFood: true },
  ambroisie_sacree:    { name: 'Ambroisie sacrée',     icon: '🌈', value: 1500, hpRestore: 1500, isFood: true },
  // Foods — Cuisine du jardin (légumes & herbes)
  salade_croquante:    { name: 'Salade croquante',     icon: '🥙', value: 20,  hpRestore: 25,  isFood: true },
  poelee_legumes:      { name: 'Poêlée de légumes',    icon: '🍳', value: 55,  hpRestore: 70,  isFood: true },
  ratatouille:         { name: 'Ratatouille',          icon: '🥘', value: 110, hpRestore: 130, isFood: true },
  tisane_apaisante:    { name: 'Tisane apaisante',     icon: '🍵', value: 30,  hpRestore: 50,  isFood: true },
  infusion_menthe:     { name: 'Infusion de menthe',   icon: '🫖', value: 90,  hpRestore: 180, isFood: true },
  elixir_sauge:        { name: 'Élixir de sauge',      icon: '🧉', value: 200, hpRestore: 400, isFood: true },
  // Boutique — consommables
  engrais:             { name: 'Engrais',               icon: '🌱', value: 0 },
  // Boutique — matériaux exclusifs
  essence_vitale:      { name: 'Essence vitale',         icon: '💎', value: 0 },
  cristal_temporel:    { name: 'Cristal temporel',       icon: '⌛', value: 0 },
  larme_cosmique:      { name: 'Larme cosmique',         icon: '💧', value: 0 },
  // Agriculture — légumes (potagers)
  radis:               { name: 'Radis',                icon: '🔴', value: 4  },
  carotte:             { name: 'Carotte',              icon: '🥕', value: 6  },
  tomate:              { name: 'Tomate',               icon: '🍅', value: 8  },
  // Agriculture — herbes (parcelles d'herbes)
  herbe_fraiche:       { name: 'Herbe fraîche',        icon: '🌿', value: 5  },
  menthe_sauvage:      { name: 'Menthe sauvage',       icon: '🍃', value: 12 },
  sauge_doree:         { name: 'Sauge dorée',          icon: '🌾', value: 30 },
  // Agriculture — graines de potager & d'herbes (achetées en boutique)
  graine_radis:        { name: 'Graine de radis',      icon: '🔴', value: 2  },
  graine_carotte:      { name: 'Graine de carotte',    icon: '🟠', value: 3  },
  graine_tomate:       { name: 'Graine de tomate',     icon: '🍅', value: 5  },
  graine_herbe:        { name: "Graine d'herbe",       icon: '🌿', value: 2  },
  graine_menthe:       { name: 'Graine de menthe',     icon: '🌱', value: 6  },
  graine_sauge:        { name: 'Graine de sauge',      icon: '🌾', value: 15 },
  // Donjons — matériau + gear unique (placeholder, tier « post-divin »)
  fragment_epreuve:    { name: "Fragment d'Épreuve",   icon: '🔺', value: 30 },
  lame_epreuve:        { name: "Lame d'Épreuve",       icon: '⚔️', value: 1400, equipSlot: 'weapon', stats: { attack: 36 } },
  egide_epreuve:       { name: "Égide d'Épreuve",      icon: '🛡️', value: 1600, equipSlot: 'shield', stats: { defense: 62 } },
  couronne_epreuve:    { name: "Couronne d'Épreuve",   icon: '👑', value: 2200, equipSlot: 'amulet', stats: { attack: 14, maxHp: 130 }, passiveLabel: '+14 Atq, +130 PV max' },
};

// Liste des aliments (dérivée de ITEMS.isFood), triée par soin croissant.
// Source unique pour Cuisine & Combat.
export const FOOD_ITEMS = Object.keys(ITEMS)
  .filter(id => ITEMS[id].isFood)
  .sort((a, b) => (ITEMS[a].hpRestore || 0) - (ITEMS[b].hpRestore || 0));

// Type de combat de chaque arme (le joueur hérite du type de l'arme équipée).
const WEAPON_TYPES = {
  baton_simple: 'terre',
  arc_bois:     'foudre',
  epee_bois:    'eau',
  lance_bois:   'foudre',
  hache_bois:   'terre',
  lame_epreuve: 'eau',
};
Object.entries(WEAPON_TYPES).forEach(([id, t]) => { if (ITEMS[id]) ITEMS[id].combatType = t; });

// ─── CRAFT CATEGORIES ───────────────────────────────────────────────────────
export const CRAFT_CATEGORIES = {
  sylviculture: [
    { id: 'mat_bois',  name: 'Matériaux de base' },
    { id: 'armes',     name: 'Armes de bois' },
  ],
  botanique: [
    { id: 'mat_plante', name: 'Matériaux' },
    { id: 'armures',    name: 'Armures' },
    { id: 'boucliers',  name: 'Boucliers' },
    { id: 'anneaux',    name: 'Anneaux' },
  ],
  runologie: [
    { id: 'mat_rune',  name: 'Matériaux de base' },
    { id: 'amulettes', name: 'Amulettes & Talismans' },
  ],
  cuisine: [
    { id: 'repas_simples',  name: 'Repas simples' },
    { id: 'plats_elabores', name: 'Plats élaborés' },
    { id: 'elixirs',        name: 'Élixirs' },
    { id: 'cuisine_jardin', name: 'Cuisine du jardin' },
  ],
};

// ─── CRAFT RECIPES ──────────────────────────────────────────────────────────
export const CRAFT_RECIPES = {
  sylviculture: [
    { id: 'planche_bois',  name: 'Planche de bois',  icon: '🟫', category: 'mat_bois', levelRequired: 1,  timeSeconds: 3,  xpPerCraft: 10,  ingredients: [{ item: 'brindille', qty: 3 }],                                          output: { item: 'planche_bois',  qty: 1 } },
    { id: 'corde_fibres',  name: 'Corde de fibres',  icon: '🔗', category: 'mat_bois', levelRequired: 5,  timeSeconds: 3,  xpPerCraft: 12,  ingredients: [{ item: 'branche_solide', qty: 4 }],                                     output: { item: 'corde_fibres',  qty: 1 } },
    { id: 'planche_dure',  name: 'Planche dure',     icon: '🌲', category: 'mat_bois', levelRequired: 20, timeSeconds: 5,  xpPerCraft: 25,  ingredients: [{ item: 'branche_ancestrale', qty: 3 }],                                 output: { item: 'planche_dure',  qty: 1 } },
    { id: 'baton_simple',  name: 'Bâton simple',     icon: '🥢', category: 'armes',   levelRequired: 1,  timeSeconds: 2,  xpPerCraft: 5,   ingredients: [{ item: 'brindille', qty: 2 }],                                          output: { item: 'baton_simple',  qty: 1 } },
    { id: 'arc_bois',      name: 'Arc en bois',      icon: '🏹', category: 'armes',   levelRequired: 10, timeSeconds: 8,  xpPerCraft: 40,  ingredients: [{ item: 'planche_bois', qty: 2 }, { item: 'corde_fibres', qty: 1 }],     output: { item: 'arc_bois',      qty: 1 } },
    { id: 'epee_bois',     name: 'Épée en bois',     icon: '🗡️', category: 'armes',   levelRequired: 25, timeSeconds: 12, xpPerCraft: 80,  ingredients: [{ item: 'planche_dure', qty: 2 }, { item: 'grande_branche', qty: 2 }],  output: { item: 'epee_bois',     qty: 1 } },
    { id: 'lance_bois',    name: 'Lance de bois',    icon: '🔱', category: 'armes',   levelRequired: 35, timeSeconds: 15, xpPerCraft: 120, ingredients: [{ item: 'branche_ancestrale', qty: 3 }, { item: 'branche_celeste', qty: 1 }], output: { item: 'lance_bois', qty: 1 } },
    { id: 'hache_bois',    name: 'Hache en bois',    icon: '⚒️', category: 'armes',   levelRequired: 50, timeSeconds: 20, xpPerCraft: 200, ingredients: [{ item: 'branche_eternelle', qty: 2 }, { item: 'bois_divin', qty: 2 }],  output: { item: 'hache_bois',    qty: 1 } },
  ],
  botanique: [
    // ─ Matériaux ─
    { id: 'feuille_renforcee', name: 'Feuille renforcée', icon: '🍀', category: 'mat_plante', levelRequired: 1,  timeSeconds: 3,  xpPerCraft: 8,   ingredients: [{ item: 'bourgeon_simple', qty: 3 }],                                                       output: { item: 'feuille_renforcee', qty: 1 } },
    { id: 'liane_tressee',     name: 'Liane tressée',     icon: '🌿', category: 'mat_plante', levelRequired: 10, timeSeconds: 4,  xpPerCraft: 15,  ingredients: [{ item: 'branche_solide', qty: 4 }, { item: 'grande_branche', qty: 1 }],                      output: { item: 'liane_tressee',     qty: 1 } },
    { id: 'fibre_ecorce',      name: "Fibre d'écorce",    icon: '🌲', category: 'mat_plante', levelRequired: 25, timeSeconds: 6,  xpPerCraft: 30,  ingredients: [{ item: 'grande_branche', qty: 3 }, { item: 'branche_ancestrale', qty: 1 }],                   output: { item: 'fibre_ecorce',      qty: 1 } },
    { id: 'ecorce_divine',     name: 'Écorce divine',     icon: '🌟', category: 'mat_plante', levelRequired: 60, timeSeconds: 12, xpPerCraft: 60,  ingredients: [{ item: 'bois_divin', qty: 3 }, { item: 'branche_eternelle', qty: 1 }],                        output: { item: 'ecorce_divine',     qty: 1 } },
    // ─ Tier 1 — Feuillage (niv. 1) ─
    { id: 'armure_feuilles',   name: 'Armure de feuilles',icon: '🌿', category: 'armures',    levelRequired: 1,  timeSeconds: 6,  xpPerCraft: 20,  ingredients: [{ item: 'feuille_renforcee', qty: 4 }],                                                     output: { item: 'armure_feuilles',   qty: 1 } },
    { id: 'targe_feuille',     name: 'Targe de feuille',  icon: '🍃', category: 'boucliers',  levelRequired: 1,  timeSeconds: 4,  xpPerCraft: 12,  ingredients: [{ item: 'feuille_renforcee', qty: 2 }, { item: 'brindille', qty: 3 }],                         output: { item: 'targe_feuille',     qty: 1 } },
    { id: 'anneau_brindille',  name: 'Anneau de brindille',icon:'💍',  category: 'anneaux',    levelRequired: 1,  timeSeconds: 3,  xpPerCraft: 8,   ingredients: [{ item: 'brindille', qty: 5 }, { item: 'bourgeon_simple', qty: 2 }],                           output: { item: 'anneau_brindille',  qty: 1 } },
    // ─ Tier 2 — Lianes (niv. 15) ─
    { id: 'cape_lianes',       name: 'Cape de lianes',    icon: '🧥', category: 'armures',    levelRequired: 15, timeSeconds: 14, xpPerCraft: 70,  ingredients: [{ item: 'liane_tressee', qty: 4 }, { item: 'fleur_sauvage', qty: 2 }],                         output: { item: 'cape_lianes',       qty: 1 } },
    { id: 'bouclier_vegetal',  name: 'Bouclier végétal',  icon: '🛡️', category: 'boucliers',  levelRequired: 15, timeSeconds: 10, xpPerCraft: 45,  ingredients: [{ item: 'liane_tressee', qty: 3 }, { item: 'feuille_renforcee', qty: 2 }],                    output: { item: 'bouclier_vegetal',  qty: 1 } },
    { id: 'anneau_fleur',      name: 'Anneau de fleur',   icon: '🌸', category: 'anneaux',    levelRequired: 15, timeSeconds: 8,  xpPerCraft: 35,  ingredients: [{ item: 'fleur_sauvage', qty: 3 }, { item: 'liane_tressee', qty: 1 }],                         output: { item: 'anneau_fleur',      qty: 1 } },
    // ─ Tier 3 — Écorce (niv. 30) ─
    { id: 'plastron_ecorce',   name: "Plastron d'écorce", icon: '⛰️', category: 'armures',    levelRequired: 30, timeSeconds: 20, xpPerCraft: 130, ingredients: [{ item: 'fibre_ecorce', qty: 4 }, { item: 'branche_celeste', qty: 2 }],                       output: { item: 'plastron_ecorce',   qty: 1 } },
    { id: 'bouclier_ecorce',   name: "Bouclier d'écorce", icon: '🔰', category: 'boucliers',  levelRequired: 30, timeSeconds: 16, xpPerCraft: 100, ingredients: [{ item: 'fibre_ecorce', qty: 3 }, { item: 'grande_branche', qty: 3 }],                         output: { item: 'bouclier_ecorce',   qty: 1 } },
    { id: 'anneau_cristallin', name: 'Anneau cristallin', icon: '💠', category: 'anneaux',    levelRequired: 30, timeSeconds: 14, xpPerCraft: 80,  ingredients: [{ item: 'fleur_cristallisee', qty: 2 }, { item: 'fibre_ecorce', qty: 1 }],                    output: { item: 'anneau_cristallin', qty: 1 } },
    // ─ Tier 4 — Ancestral (niv. 50) ─
    { id: 'armure_ancienne',   name: 'Armure ancienne',   icon: '🛡️', category: 'armures',    levelRequired: 50, timeSeconds: 30, xpPerCraft: 220, ingredients: [{ item: 'fibre_ecorce', qty: 6 }, { item: 'branche_eternelle', qty: 2 }, { item: 'branche_celeste', qty: 3 }], output: { item: 'armure_ancienne', qty: 1 } },
    { id: 'bouclier_ancestral',name: 'Bouclier ancestral',icon: '🔱', category: 'boucliers',  levelRequired: 50, timeSeconds: 25, xpPerCraft: 180, ingredients: [{ item: 'branche_ancestrale', qty: 4 }, { item: 'fibre_ecorce', qty: 4 }],                     output: { item: 'bouclier_ancestral',qty: 1 } },
    { id: 'anneau_ancestral',  name: 'Anneau ancestral',  icon: '🔮', category: 'anneaux',    levelRequired: 50, timeSeconds: 22, xpPerCraft: 150, ingredients: [{ item: 'fleur_spirituelle', qty: 3 }, { item: 'branche_celeste', qty: 2 }],                  output: { item: 'anneau_ancestral',  qty: 1 } },
    // ─ Tier 5 — Divin (niv. 70) ─
    { id: 'armure_divine',     name: 'Armure divine',     icon: '✨', category: 'armures',    levelRequired: 70, timeSeconds: 45, xpPerCraft: 350, ingredients: [{ item: 'ecorce_divine', qty: 6 }, { item: 'bois_divin', qty: 3 }, { item: 'fleur_celeste', qty: 2 }],  output: { item: 'armure_divine',     qty: 1 } },
    { id: 'bouclier_divin',    name: 'Bouclier divin',    icon: '🌟', category: 'boucliers',  levelRequired: 70, timeSeconds: 40, xpPerCraft: 300, ingredients: [{ item: 'ecorce_divine', qty: 4 }, { item: 'branche_eternelle', qty: 2 }],                      output: { item: 'bouclier_divin',    qty: 1 } },
    { id: 'anneau_divin',      name: 'Anneau divin',      icon: '👑', category: 'anneaux',    levelRequired: 70, timeSeconds: 35, xpPerCraft: 250, ingredients: [{ item: 'fleur_divine', qty: 3 }, { item: 'ecorce_divine', qty: 2 }],                           output: { item: 'anneau_divin',      qty: 1 } },
  ],
  runologie: [
    { id: 'cristal_brut',      name: 'Cristal brut',         icon: '🔷', category: 'mat_rune', levelRequired: 1,  timeSeconds: 3,  xpPerCraft: 8,   ingredients: [{ item: 'nappe_souterraine', qty: 2 }],                                              output: { item: 'cristal_brut',      qty: 1 } },
    { id: 'essence_runique',   name: 'Essence runique',       icon: '💠', category: 'mat_rune', levelRequired: 10, timeSeconds: 5,  xpPerCraft: 20,  ingredients: [{ item: 'veine_minerale', qty: 2 }, { item: 'cristal_brut', qty: 1 }],                output: { item: 'essence_runique',   qty: 1 } },
    { id: 'rune_gravee',       name: 'Rune gravée',           icon: '🔮', category: 'mat_rune', levelRequired: 20, timeSeconds: 8,  xpPerCraft: 40,  ingredients: [{ item: 'essence_runique', qty: 2 }, { item: 'communion_solaire', qty: 1 }],          output: { item: 'rune_gravee',       qty: 1 } },
    { id: 'amulette_vitalite', name: 'Amulette de vitalité',  icon: '❤️', category: 'amulettes',levelRequired: 1,  timeSeconds: 8,  xpPerCraft: 20,  ingredients: [{ item: 'cristal_brut', qty: 3 }, { item: 'fibrille', qty: 5 }],                    output: { item: 'amulette_vitalite', qty: 1 } },
    { id: 'talisman_rapidite', name: 'Talisman de rapidité',  icon: '⚡', category: 'amulettes',levelRequired: 15, timeSeconds: 12, xpPerCraft: 50,  ingredients: [{ item: 'essence_runique', qty: 2 }, { item: 'absorption_cosmique', qty: 1 }],       output: { item: 'talisman_rapidite', qty: 1 } },
    { id: 'rune_fortune',      name: 'Rune de fortune',       icon: '🍀', category: 'amulettes',levelRequired: 25, timeSeconds: 16, xpPerCraft: 80,  ingredients: [{ item: 'rune_gravee', qty: 2 }, { item: 'baie_rare', qty: 1 }],                    output: { item: 'rune_fortune',      qty: 1 } },
    { id: 'anneau_spirituel',  name: 'Anneau spirituel',      icon: '💍', category: 'amulettes',levelRequired: 40, timeSeconds: 25, xpPerCraft: 150, ingredients: [{ item: 'rune_gravee', qty: 3 }, { item: 'noyau_terrestre', qty: 2 }],               output: { item: 'anneau_spirituel',  qty: 1 } },
    { id: 'pendentif_force',   name: 'Pendentif de force',    icon: '🔴', category: 'amulettes',levelRequired: 50, timeSeconds: 35, xpPerCraft: 250, ingredients: [{ item: 'rune_gravee', qty: 4 }, { item: 'rayonnement_divin', qty: 1 }],             output: { item: 'pendentif_force',   qty: 1 } },
  ],
  cuisine: [
    {
      id: 'salade_feuilles', name: 'Salade de feuilles', icon: '🥗', category: 'repas_simples',
      levelRequired: 1, timeSeconds: 3, xpPerCraft: 8,
      ingredients: [{ item: 'baie', qty: 3 }],
      output: { item: 'salade_feuilles', qty: 1 }, hpRestore: 15,
    },
    {
      id: 'soupe_racines', name: 'Soupe de racines', icon: '🍲', category: 'repas_simples',
      levelRequired: 10, timeSeconds: 5, xpPerCraft: 20,
      ingredients: [{ item: 'pomme', qty: 2 }, { item: 'fibrille', qty: 5 }],
      output: { item: 'soupe_racines', qty: 1 }, hpRestore: 40,
    },
    {
      id: 'tarte_pomme', name: 'Tarte aux pommes', icon: '🥧', category: 'repas_simples',
      levelRequired: 20, timeSeconds: 8, xpPerCraft: 40,
      ingredients: [{ item: 'pomme', qty: 3 }, { item: 'baie', qty: 2 }],
      output: { item: 'tarte_pomme', qty: 1 }, hpRestore: 80,
    },
    {
      id: 'jus_energie', name: "Jus d'énergie", icon: '🧃', category: 'plats_elabores',
      levelRequired: 30, timeSeconds: 12, xpPerCraft: 60,
      ingredients: [{ item: 'fruit_acidule', qty: 2 }, { item: 'fleur_sauvage', qty: 2 }],
      output: { item: 'jus_energie', qty: 1 }, hpRestore: 150,
    },
    {
      id: 'elixir_cristallin', name: 'Élixir cristallin', icon: '🔮', category: 'plats_elabores',
      levelRequired: 45, timeSeconds: 18, xpPerCraft: 100,
      ingredients: [{ item: 'fruit_cristallise', qty: 2 }, { item: 'fleur_cristallisee', qty: 1 }],
      output: { item: 'elixir_cristallin', qty: 1 }, hpRestore: 300,
    },
    {
      id: 'nectar_celeste', name: 'Nectar céleste', icon: '🌺', category: 'elixirs',
      levelRequired: 60, timeSeconds: 25, xpPerCraft: 150,
      ingredients: [{ item: 'fruit_celeste', qty: 2 }, { item: 'fleur_celeste', qty: 1 }],
      output: { item: 'nectar_celeste', qty: 1 }, hpRestore: 600,
    },
    {
      id: 'ambroisie_sacree', name: 'Ambroisie sacrée', icon: '🌈', category: 'elixirs',
      levelRequired: 80, timeSeconds: 40, xpPerCraft: 250,
      ingredients: [{ item: 'ambroisie', qty: 1 }, { item: 'fleur_spirituelle', qty: 2 }],
      output: { item: 'ambroisie_sacree', qty: 1 }, hpRestore: 1500,
    },
    // ─ Cuisine du jardin — légumes (potagers) & herbes (parcelles d'herbes) ─
    {
      id: 'salade_croquante', name: 'Salade croquante', icon: '🥙', category: 'cuisine_jardin',
      levelRequired: 3, timeSeconds: 4, xpPerCraft: 10,
      ingredients: [{ item: 'radis', qty: 4 }],
      output: { item: 'salade_croquante', qty: 1 }, hpRestore: 25,
    },
    {
      id: 'tisane_apaisante', name: 'Tisane apaisante', icon: '🍵', category: 'cuisine_jardin',
      levelRequired: 5, timeSeconds: 4, xpPerCraft: 14,
      ingredients: [{ item: 'herbe_fraiche', qty: 3 }],
      output: { item: 'tisane_apaisante', qty: 1 }, hpRestore: 50,
    },
    {
      id: 'poelee_legumes', name: 'Poêlée de légumes', icon: '🍳', category: 'cuisine_jardin',
      levelRequired: 12, timeSeconds: 7, xpPerCraft: 35,
      ingredients: [{ item: 'carotte', qty: 3 }, { item: 'tomate', qty: 2 }],
      output: { item: 'poelee_legumes', qty: 1 }, hpRestore: 70,
    },
    {
      id: 'infusion_menthe', name: 'Infusion de menthe', icon: '🫖', category: 'cuisine_jardin',
      levelRequired: 18, timeSeconds: 9, xpPerCraft: 45,
      ingredients: [{ item: 'menthe_sauvage', qty: 3 }, { item: 'herbe_fraiche', qty: 2 }],
      output: { item: 'infusion_menthe', qty: 1 }, hpRestore: 180,
    },
    {
      id: 'ratatouille', name: 'Ratatouille', icon: '🥘', category: 'cuisine_jardin',
      levelRequired: 22, timeSeconds: 11, xpPerCraft: 55,
      ingredients: [{ item: 'tomate', qty: 3 }, { item: 'carotte', qty: 2 }, { item: 'radis', qty: 2 }],
      output: { item: 'ratatouille', qty: 1 }, hpRestore: 130,
    },
    {
      id: 'elixir_sauge', name: 'Élixir de sauge', icon: '🧉', category: 'cuisine_jardin',
      levelRequired: 32, timeSeconds: 14, xpPerCraft: 90,
      ingredients: [{ item: 'sauge_doree', qty: 3 }, { item: 'menthe_sauvage', qty: 2 }],
      output: { item: 'elixir_sauge', qty: 1 }, hpRestore: 400,
    },
  ],
};

// ─── ASTROLOGY ──────────────────────────────────────────────────────────────
// Each bonus has: id, label, skillLevel (level of linked skill needed), effect
export const ASTROLOGY_CONSTELLATIONS = [
  {
    id: 'solaris', name: 'Solaris', icon: '☀️', levelRequired: 1, linkedSkill: 'photosynthese',
    description: 'Liée à Photosynthèse',
    bonuses: [
      { id: 'sol1', label: '+10% production Énergie',          skillLevel: 1,  effect: { type: 'prod_mult', skill: 'photosynthese', item: 'energie',          mult: 0.10 } },
      { id: 'sol2', label: '+25% production Énergie',          skillLevel: 20, effect: { type: 'prod_mult', skill: 'photosynthese', item: 'energie',          mult: 0.25 } },
      { id: 'sol3', label: '-15% temps de cycle Photosynthèse',skillLevel: 50, effect: { type: 'time_mult', skill: 'photosynthese', mult: -0.15 } },
      { id: 'sol4', label: 'Production active la nuit',        skillLevel: 80, effect: { type: 'passive',   skill: 'photosynthese' } },
      { id: 'sol5', label: 'Double production Essence solaire',skillLevel: 99, effect: { type: 'prod_double', skill: 'photosynthese', item: 'essence_solaire' } },
    ],
  },
  {
    id: 'terra', name: 'Terra', icon: '🌍', levelRequired: 10, linkedSkill: 'racines',
    description: 'Liée à Racines',
    bonuses: [
      { id: 'ter1', label: '+10% production Eau',              skillLevel: 1,  effect: { type: 'prod_mult', skill: 'racines', item: 'eau',       mult: 0.10 } },
      { id: 'ter2', label: '+25% production Minéraux',         skillLevel: 20, effect: { type: 'prod_mult', skill: 'racines', item: 'mineraux',  mult: 0.25 } },
      { id: 'ter3', label: '+15% chance ressource rare',       skillLevel: 50, effect: { type: 'rare_chance', skill: 'racines', mult: 0.15 } },
      { id: 'ter4', label: '-20% temps de cycle Racines',      skillLevel: 80, effect: { type: 'time_mult', skill: 'racines', mult: -0.20 } },
      { id: 'ter5', label: 'Cristaux anciens en bonus',        skillLevel: 99, effect: { type: 'passive',   skill: 'racines' } },
    ],
  },
  {
    id: 'sylva', name: 'Sylva', icon: '🌲', levelRequired: 20, linkedSkill: 'branches',
    description: 'Liée à Branches',
    bonuses: [
      { id: 'syl1', label: '+10% production Bois tendre',      skillLevel: 1,  effect: { type: 'prod_mult', skill: 'branches', item: 'bois_tendre', mult: 0.10 } },
      { id: 'syl2', label: '+25% production Fibres',           skillLevel: 20, effect: { type: 'prod_mult', skill: 'branches', item: 'fibres',      mult: 0.25 } },
      { id: 'syl3', label: '-15% temps de cycle Branches',     skillLevel: 50, effect: { type: 'time_mult', skill: 'branches', mult: -0.15 } },
      { id: 'syl4', label: '+20% production Sève',             skillLevel: 80, effect: { type: 'prod_mult', skill: 'branches', item: 'seve',        mult: 0.20 } },
      { id: 'syl5', label: 'Essence de vie en bonus',          skillLevel: 99, effect: { type: 'passive',   skill: 'branches' } },
    ],
  },
  {
    id: 'flora', name: 'Flora', icon: '🌸', levelRequired: 30, linkedSkill: 'floraison',
    description: 'Liée à Floraison',
    bonuses: [
      { id: 'flo1', label: '+10% production Pollen',           skillLevel: 1,  effect: { type: 'prod_mult', skill: 'floraison', item: 'pollen', mult: 0.10 } },
      { id: 'flo2', label: '+25% production Nectar',           skillLevel: 20, effect: { type: 'prod_mult', skill: 'floraison', item: 'nectar', mult: 0.25 } },
      { id: 'flo3', label: '+15% chance Pétale cristallisé',   skillLevel: 50, effect: { type: 'rare_chance', skill: 'floraison', mult: 0.15 } },
      { id: 'flo4', label: '-15% temps de cycle Floraison',    skillLevel: 80, effect: { type: 'time_mult', skill: 'floraison', mult: -0.15 } },
      { id: 'flo5', label: 'Double Larme de fleur',            skillLevel: 99, effect: { type: 'prod_double', skill: 'floraison', item: 'larme_de_fleur' } },
    ],
  },
  {
    id: 'fructus', name: 'Fructus', icon: '🍎', levelRequired: 40, linkedSkill: 'fruits',
    description: 'Liée à Fruits',
    bonuses: [
      { id: 'fru1', label: '+5% chance sur tous les drops',    skillLevel: 1,  effect: { type: 'drop_chance', skill: 'fruits', mult: 0.05 } },
      { id: 'fru2', label: '+10% chance sur tous les drops',   skillLevel: 20, effect: { type: 'drop_chance', skill: 'fruits', mult: 0.10 } },
      { id: 'fru3', label: '+15% chance rareté supérieure',    skillLevel: 50, effect: { type: 'rarity_up',   skill: 'fruits', mult: 0.15 } },
      { id: 'fru4', label: '-20% temps de cycle Fruits',       skillLevel: 80, effect: { type: 'time_mult',   skill: 'fruits', mult: -0.20 } },
      { id: 'fru5', label: 'Débloque drop secret',             skillLevel: 99, effect: { type: 'secret',      skill: 'fruits' } },
    ],
  },
];

// ─── ASTROLOGY SKILL TREES ──────────────────────────────────────────────────
// Layout: viewBox 600×430 — Tier1 y=85, Tier2 y=225, Tier3 y=365
// Each node can be upgraded 3 times. Cost = baseCost * (currentRank + 1).
// Tier3 nodes require BOTH parents at rank ≥ 1.
export const ASTRO_TREE_NODES = {
  solaris: [
    { id:'sol_t1a', tier:1, x:100, y:85,  parents:[],                          baseCost:5, levelRequired:1,  icon:'⚡', label:'Cycle rapide',       description:'-4% temps de cycle / rang',       effect:{ type:'time_mult',   skill:'photosynthese',               mult:-0.04 } },
    { id:'sol_t1b', tier:1, x:300, y:85,  parents:[],                          baseCost:5, levelRequired:1,  icon:'☀️', label:'Énergie abondante',   description:'+6% Lumière diffuse / rang',      effect:{ type:'prod_mult',   skill:'photosynthese', item:'lumiere_diffuse',   mult:0.06  } },
    { id:'sol_t1c', tier:1, x:500, y:85,  parents:[],                          baseCost:5, levelRequired:1,  icon:'📚', label:'Étude solaire',       description:'+5% XP Photosynthèse / rang',    effect:{ type:'xp_bonus',    skill:'photosynthese',               mult:0.05  } },
    { id:'sol_t2a1',tier:2, x:40,  y:225, parents:['sol_t1a'],                  baseCost:15, levelRequired:10, icon:'💨', label:'Vent solaire',        description:'-6% temps de cycle / rang',       effect:{ type:'time_mult',   skill:'photosynthese',               mult:-0.06 } },
    { id:'sol_t2a2',tier:2, x:160, y:225, parents:['sol_t1a'],                  baseCost:15, levelRequired:10, icon:'🔥', label:'Chaleur intense',     description:'+8% Rayon direct / rang',        effect:{ type:'prod_mult',   skill:'photosynthese', item:'rayon_direct',   mult:0.08  } },
    { id:'sol_t2b1',tier:2, x:240, y:225, parents:['sol_t1b'],                  baseCost:15, levelRequired:10, icon:'⚡', label:"Flux d'énergie",      description:'+10% Lumière diffuse / rang',     effect:{ type:'prod_mult',   skill:'photosynthese', item:'lumiere_diffuse', mult:0.10  } },
    { id:'sol_t2b2',tier:2, x:360, y:225, parents:['sol_t1b'],                  baseCost:15, levelRequired:10, icon:'🌟', label:'Lumière dorée+',      description:'+8% Lumière dorée / rang',       effect:{ type:'prod_mult',   skill:'photosynthese', item:'lumiere_doree', mult:0.08 } },
    { id:'sol_t2c1',tier:2, x:440, y:225, parents:['sol_t1c'],                  baseCost:15, levelRequired:10, icon:'🎓', label:'Maîtrise astrale',    description:'+8% XP Photosynthèse / rang',    effect:{ type:'xp_bonus',    skill:'photosynthese',               mult:0.08  } },
    { id:'sol_t2c2',tier:2, x:560, y:225, parents:['sol_t1c'],                  baseCost:15, levelRequired:10, icon:'✨', label:'Clarté du ciel',      description:'-5% temps de cycle / rang',       effect:{ type:'time_mult',   skill:'photosynthese',               mult:-0.05 } },
    { id:'sol_t3a', tier:3, x:100, y:365, parents:['sol_t2a1','sol_t2a2'],      baseCost:40, levelRequired:30, icon:'🌪️', label:'Tempête solaire',    description:'-12% temps de cycle / rang',      effect:{ type:'time_mult',   skill:'photosynthese',               mult:-0.12 } },
    { id:'sol_t3b', tier:3, x:300, y:365, parents:['sol_t2b1','sol_t2b2'],      baseCost:40, levelRequired:30, icon:'💥', label:'Surcharge solaire',   description:'+20% Lumière diffuse / rang',     effect:{ type:'prod_mult',   skill:'photosynthese', item:'lumiere_diffuse', mult:0.20  } },
    { id:'sol_t3c', tier:3, x:500, y:365, parents:['sol_t2c1','sol_t2c2'],      baseCost:40, levelRequired:30, icon:'👑', label:'Éveil de Solaris',    description:'+15% XP Photosynthèse / rang',   effect:{ type:'xp_bonus',    skill:'photosynthese',               mult:0.15  } },
  ],
  terra: [
    { id:'ter_t1a', tier:1, x:100, y:85,  parents:[],                          baseCost:5, levelRequired:1,  icon:'⚡', label:'Enracinement',        description:'-4% temps de cycle / rang',       effect:{ type:'time_mult',   skill:'racines',                      mult:-0.04 } },
    { id:'ter_t1b', tier:1, x:300, y:85,  parents:[],                          baseCost:5, levelRequired:1,  icon:'💧', label:'Source abondante',    description:'+6% Fibrille / rang',            effect:{ type:'prod_mult',   skill:'racines', item:'fibrille',        mult:0.06  } },
    { id:'ter_t1c', tier:1, x:500, y:85,  parents:[],                          baseCost:5, levelRequired:1,  icon:'📚', label:'Sagesse terrestre',   description:'+5% XP Racines / rang',          effect:{ type:'xp_bonus',    skill:'racines',                      mult:0.05  } },
    { id:'ter_t2a1',tier:2, x:40,  y:225, parents:['ter_t1a'],                  baseCost:15, levelRequired:10, icon:'🌀', label:'Flux tellurique',     description:'-6% temps de cycle / rang',       effect:{ type:'time_mult',   skill:'racines',                      mult:-0.06 } },
    { id:'ter_t2a2',tier:2, x:160, y:225, parents:['ter_t1a'],                  baseCost:15, levelRequired:10, icon:'⛏️', label:'Minéraux enrichis',   description:'+8% Sol argileux / rang',        effect:{ type:'prod_mult',   skill:'racines', item:'sol_argileux',    mult:0.08  } },
    { id:'ter_t2b1',tier:2, x:240, y:225, parents:['ter_t1b'],                  baseCost:15, levelRequired:10, icon:'💦', label:'Nappe profonde',      description:'+10% Fibrille / rang',           effect:{ type:'prod_mult',   skill:'racines', item:'fibrille',        mult:0.10  } },
    { id:'ter_t2b2',tier:2, x:360, y:225, parents:['ter_t1b'],                  baseCost:15, levelRequired:10, icon:'💎', label:'Cristaux purs',       description:'+8% Nappe souterraine / rang',   effect:{ type:'prod_mult',   skill:'racines', item:'nappe_souterraine', mult:0.08  } },
    { id:'ter_t2c1',tier:2, x:440, y:225, parents:['ter_t1c'],                  baseCost:15, levelRequired:10, icon:'🎓', label:'Mémoire des strates', description:'+8% XP Racines / rang',          effect:{ type:'xp_bonus',    skill:'racines',                      mult:0.08  } },
    { id:'ter_t2c2',tier:2, x:560, y:225, parents:['ter_t1c'],                  baseCost:15, levelRequired:10, icon:'⚡', label:'Flux souterrain',     description:'-5% temps de cycle / rang',       effect:{ type:'time_mult',   skill:'racines',                      mult:-0.05 } },
    { id:'ter_t3a', tier:3, x:100, y:365, parents:['ter_t2a1','ter_t2a2'],      baseCost:40, levelRequired:30, icon:'🌍', label:'Cœur de Terra',       description:'-12% temps de cycle / rang',      effect:{ type:'time_mult',   skill:'racines',                      mult:-0.12 } },
    { id:'ter_t3b', tier:3, x:300, y:365, parents:['ter_t2b1','ter_t2b2'],      baseCost:40, levelRequired:30, icon:'💥', label:'Torrent tellurique',  description:'+20% Fibrille / rang',           effect:{ type:'prod_mult',   skill:'racines', item:'fibrille',        mult:0.20  } },
    { id:'ter_t3c', tier:3, x:500, y:365, parents:['ter_t2c1','ter_t2c2'],      baseCost:40, levelRequired:30, icon:'👑', label:'Éveil de Terra',      description:'+15% XP Racines / rang',         effect:{ type:'xp_bonus',    skill:'racines',                      mult:0.15  } },
  ],
  sylva: [
    { id:'syl_t1a', tier:1, x:100, y:85,  parents:[],                          baseCost:5, levelRequired:1,  icon:'⚡', label:'Sève vive',           description:'-4% temps de cycle / rang',       effect:{ type:'time_mult',   skill:'branches',                    mult:-0.04 } },
    { id:'syl_t1b', tier:1, x:300, y:85,  parents:[],                          baseCost:5, levelRequired:1,  icon:'🌲', label:'Bois abondant',       description:'+6% Brindille / rang',           effect:{ type:'prod_mult',   skill:'branches', item:'brindille',    mult:0.06  } },
    { id:'syl_t1c', tier:1, x:500, y:85,  parents:[],                          baseCost:5, levelRequired:1,  icon:'📚', label:'Sagesse sylvestre',   description:'+5% XP Branches / rang',         effect:{ type:'xp_bonus',    skill:'branches',                    mult:0.05  } },
    { id:'syl_t2a1',tier:2, x:40,  y:225, parents:['syl_t1a'],                  baseCost:15, levelRequired:10, icon:'🌀', label:'Flux sylvestre',      description:'-6% temps de cycle / rang',       effect:{ type:'time_mult',   skill:'branches',                    mult:-0.06 } },
    { id:'syl_t2a2',tier:2, x:160, y:225, parents:['syl_t1a'],                  baseCost:15, levelRequired:10, icon:'🌿', label:'Fibres denses',       description:'+8% Branche solide / rang',      effect:{ type:'prod_mult',   skill:'branches', item:'branche_solide', mult:0.08  } },
    { id:'syl_t2b1',tier:2, x:240, y:225, parents:['syl_t1b'],                  baseCost:15, levelRequired:10, icon:'🌳', label:'Cœur de chêne',       description:'+10% Brindille / rang',          effect:{ type:'prod_mult',   skill:'branches', item:'brindille',    mult:0.10  } },
    { id:'syl_t2b2',tier:2, x:360, y:225, parents:['syl_t1b'],                  baseCost:15, levelRequired:10, icon:'💧', label:'Sève pure',           description:'+8% Grande branche / rang',      effect:{ type:'prod_mult',   skill:'branches', item:'grande_branche', mult:0.08  } },
    { id:'syl_t2c1',tier:2, x:440, y:225, parents:['syl_t1c'],                  baseCost:15, levelRequired:10, icon:'🎓', label:"Mémoire de l'arbre",  description:'+8% XP Branches / rang',         effect:{ type:'xp_bonus',    skill:'branches',                    mult:0.08  } },
    { id:'syl_t2c2',tier:2, x:560, y:225, parents:['syl_t1c'],                  baseCost:15, levelRequired:10, icon:'⚡', label:'Croissance accélérée',description:'-5% temps de cycle / rang',       effect:{ type:'time_mult',   skill:'branches',                    mult:-0.05 } },
    { id:'syl_t3a', tier:3, x:100, y:365, parents:['syl_t2a1','syl_t2a2'],      baseCost:40, levelRequired:30, icon:'🌲', label:'Cœur de Sylva',       description:'-12% temps de cycle / rang',      effect:{ type:'time_mult',   skill:'branches',                    mult:-0.12 } },
    { id:'syl_t3b', tier:3, x:300, y:365, parents:['syl_t2b1','syl_t2b2'],      baseCost:40, levelRequired:30, icon:'💥', label:'Tempête de bois',     description:'+20% Brindille / rang',          effect:{ type:'prod_mult',   skill:'branches', item:'brindille',    mult:0.20  } },
    { id:'syl_t3c', tier:3, x:500, y:365, parents:['syl_t2c1','syl_t2c2'],      baseCost:40, levelRequired:30, icon:'👑', label:'Éveil de Sylva',      description:'+15% XP Branches / rang',        effect:{ type:'xp_bonus',    skill:'branches',                    mult:0.15  } },
  ],
  flora: [
    { id:'flo_t1a', tier:1, x:100, y:85,  parents:[],                          baseCost:5, levelRequired:1,  icon:'⚡', label:'Bourgeon rapide',     description:'-4% temps de cycle / rang',       effect:{ type:'time_mult',   skill:'floraison',                   mult:-0.04 } },
    { id:'flo_t1b', tier:1, x:300, y:85,  parents:[],                          baseCost:5, levelRequired:1,  icon:'🌸', label:'Pollen abondant',     description:'+6% Bourgeon simple / rang',     effect:{ type:'prod_mult',   skill:'floraison', item:'bourgeon_simple', mult:0.06  } },
    { id:'flo_t1c', tier:1, x:500, y:85,  parents:[],                          baseCost:5, levelRequired:1,  icon:'📚', label:'Étude florale',       description:'+5% XP Floraison / rang',        effect:{ type:'xp_bonus',    skill:'floraison',                   mult:0.05  } },
    { id:'flo_t2a1',tier:2, x:40,  y:225, parents:['flo_t1a'],                  baseCost:15, levelRequired:10, icon:'🌀', label:'Éclosion rapide',     description:'-6% temps de cycle / rang',       effect:{ type:'time_mult',   skill:'floraison',                   mult:-0.06 } },
    { id:'flo_t2a2',tier:2, x:160, y:225, parents:['flo_t1a'],                  baseCost:15, levelRequired:10, icon:'🍯', label:'Nectar sucré',        description:'+8% Fleur sauvage / rang',       effect:{ type:'prod_mult',   skill:'floraison', item:'fleur_sauvage',     mult:0.08  } },
    { id:'flo_t2b1',tier:2, x:240, y:225, parents:['flo_t1b'],                  baseCost:15, levelRequired:10, icon:'🌼', label:'Nuage de pollen',     description:'+10% Bourgeon simple / rang',    effect:{ type:'prod_mult',   skill:'floraison', item:'bourgeon_simple',   mult:0.10  } },
    { id:'flo_t2b2',tier:2, x:360, y:225, parents:['flo_t1b'],                  baseCost:15, levelRequired:10, icon:'💠', label:'Cristaux floraux',    description:'+8% Fleur cristallisée / rang',  effect:{ type:'prod_mult',   skill:'floraison', item:'fleur_cristallisee', mult:0.08 } },
    { id:'flo_t2c1',tier:2, x:440, y:225, parents:['flo_t1c'],                  baseCost:15, levelRequired:10, icon:'🎓', label:'Mémoire florale',     description:'+8% XP Floraison / rang',        effect:{ type:'xp_bonus',    skill:'floraison',                   mult:0.08  } },
    { id:'flo_t2c2',tier:2, x:560, y:225, parents:['flo_t1c'],                  baseCost:15, levelRequired:10, icon:'⚡', label:'Floraison express',   description:'-5% temps de cycle / rang',       effect:{ type:'time_mult',   skill:'floraison',                   mult:-0.05 } },
    { id:'flo_t3a', tier:3, x:100, y:365, parents:['flo_t2a1','flo_t2a2'],      baseCost:40, levelRequired:30, icon:'🌺', label:'Cœur de Flora',       description:'-12% temps de cycle / rang',      effect:{ type:'time_mult',   skill:'floraison',                   mult:-0.12 } },
    { id:'flo_t3b', tier:3, x:300, y:365, parents:['flo_t2b1','flo_t2b2'],      baseCost:40, levelRequired:30, icon:'💥', label:'Tempête florale',     description:'+20% Bourgeon simple / rang',    effect:{ type:'prod_mult',   skill:'floraison', item:'bourgeon_simple', mult:0.20  } },
    { id:'flo_t3c', tier:3, x:500, y:365, parents:['flo_t2c1','flo_t2c2'],      baseCost:40, levelRequired:30, icon:'👑', label:'Éveil de Flora',      description:'+15% XP Floraison / rang',       effect:{ type:'xp_bonus',    skill:'floraison',                   mult:0.15  } },
  ],
  fructus: [
    { id:'fru_t1a', tier:1, x:100, y:85,  parents:[],                          baseCost:5, levelRequired:1,  icon:'⚡', label:'Cueillette rapide',   description:'-4% temps de cycle / rang',       effect:{ type:'time_mult',   skill:'fruits',                      mult:-0.04 } },
    { id:'fru_t1b', tier:1, x:300, y:85,  parents:[],                          baseCost:5, levelRequired:1,  icon:'🍎', label:'Fruits fertiles',     description:'+5% chance de drop / rang',      effect:{ type:'drop_chance', skill:'fruits',                      mult:0.05  } },
    { id:'fru_t1c', tier:1, x:500, y:85,  parents:[],                          baseCost:5, levelRequired:1,  icon:'📚', label:'Connaissance fruitière',description:'+5% XP Fruits / rang',         effect:{ type:'xp_bonus',    skill:'fruits',                      mult:0.05  } },
    { id:'fru_t2a1',tier:2, x:40,  y:225, parents:['fru_t1a'],                  baseCost:15, levelRequired:10, icon:'🌀', label:'Cycle fruité',        description:'-6% temps de cycle / rang',       effect:{ type:'time_mult',   skill:'fruits',                      mult:-0.06 } },
    { id:'fru_t2a2',tier:2, x:160, y:225, parents:['fru_t1a'],                  baseCost:15, levelRequired:10, icon:'🍇', label:'Baies dorées',        description:'+5% chance de drop / rang',      effect:{ type:'drop_chance', skill:'fruits',                      mult:0.05  } },
    { id:'fru_t2b1',tier:2, x:240, y:225, parents:['fru_t1b'],                  baseCost:15, levelRequired:10, icon:'🍊', label:'Récolte dense',       description:'+8% chance de drop / rang',      effect:{ type:'drop_chance', skill:'fruits',                      mult:0.08  } },
    { id:'fru_t2b2',tier:2, x:360, y:225, parents:['fru_t1b'],                  baseCost:15, levelRequired:10, icon:'✨', label:"Éclat de rareté",     description:'+6% chance drops Rares / rang',  effect:{ type:'drop_chance', skill:'fruits',                      mult:0.06  } },
    { id:'fru_t2c1',tier:2, x:440, y:225, parents:['fru_t1c'],                  baseCost:15, levelRequired:10, icon:'🎓', label:'Mémoire des saisons', description:'+8% XP Fruits / rang',           effect:{ type:'xp_bonus',    skill:'fruits',                      mult:0.08  } },
    { id:'fru_t2c2',tier:2, x:560, y:225, parents:['fru_t1c'],                  baseCost:15, levelRequired:10, icon:'⚡', label:'Maturation express',  description:'-5% temps de cycle / rang',       effect:{ type:'time_mult',   skill:'fruits',                      mult:-0.05 } },
    { id:'fru_t3a', tier:3, x:100, y:365, parents:['fru_t2a1','fru_t2a2'],      baseCost:40, levelRequired:30, icon:'🍍', label:'Cœur de Fructus',     description:'-12% temps de cycle / rang',      effect:{ type:'time_mult',   skill:'fruits',                      mult:-0.12 } },
    { id:'fru_t3b', tier:3, x:300, y:365, parents:['fru_t2b1','fru_t2b2'],      baseCost:40, levelRequired:30, icon:'💥', label:'Déluge de fruits',    description:'+15% chance de drop / rang',     effect:{ type:'drop_chance', skill:'fruits',                      mult:0.15  } },
    { id:'fru_t3c', tier:3, x:500, y:365, parents:['fru_t2c1','fru_t2c2'],      baseCost:40, levelRequired:30, icon:'👑', label:'Éveil de Fructus',    description:'+15% XP Fruits / rang',          effect:{ type:'xp_bonus',    skill:'fruits',                      mult:0.15  } },
  ],
};

// ─── FARMING ────────────────────────────────────────────────────────────────
export const FARMING_PATCHES = {
  potagers: [
    { id: 'p1', type: 'potager', name: 'Potager 1', levelRequired: 1,  unlocked: true,  plant: null, readyAt: null, fertilized: false },
    { id: 'p2', type: 'potager', name: 'Potager 2', levelRequired: 1,  unlocked: true,  plant: null, readyAt: null, fertilized: false },
    { id: 'p3', type: 'potager', name: 'Potager 3', levelRequired: 10, unlocked: false, plant: null, readyAt: null, fertilized: false },
    { id: 'p4', type: 'potager', name: 'Potager 4', levelRequired: 25, unlocked: false, plant: null, readyAt: null, fertilized: false },
  ],
  herbes: [
    { id: 'h1', type: 'herbe', name: 'Parcelle herbes 1', levelRequired: 1, unlocked: true,  plant: null, readyAt: null },
    { id: 'h2', type: 'herbe', name: 'Parcelle herbes 2', levelRequired: 5, unlocked: false, plant: null, readyAt: null },
  ],
  arbres: [
    { id: 'a1', type: 'arbre', name: 'Terrain arbre 1', levelRequired: 15, unlocked: false, plant: null, readyAt: null },
    { id: 'a2', type: 'arbre', name: 'Terrain arbre 2', levelRequired: 30, unlocked: false, plant: null, readyAt: null },
  ],
};

export const FARMING_SEEDS = [
  // Légumes → potagers
  { id: 'graine_radis',        name: 'Graine de radis',        icon: '🔴', patch: 'potagers', levelRequired: 1,  growTime: 30,   output: { item: 'radis',          qty: 3 } },
  { id: 'graine_carotte',      name: 'Graine de carotte',      icon: '🟠', patch: 'potagers', levelRequired: 5,  growTime: 60,   output: { item: 'carotte',        qty: 3 } },
  { id: 'graine_tomate',       name: 'Graine de tomate',       icon: '🍅', patch: 'potagers', levelRequired: 10, growTime: 120,  output: { item: 'tomate',         qty: 4 } },
  // Herbes → parcelles d'herbes
  { id: 'graine_herbe',        name: "Graine d'herbe",         icon: '🌿', patch: 'herbes',   levelRequired: 1,  growTime: 45,   output: { item: 'herbe_fraiche',  qty: 2 } },
  { id: 'graine_menthe',       name: 'Graine de menthe',       icon: '🌱', patch: 'herbes',   levelRequired: 15, growTime: 90,   output: { item: 'menthe_sauvage', qty: 2 } },
  { id: 'graine_sauge',        name: 'Graine de sauge',        icon: '🌾', patch: 'herbes',   levelRequired: 30, growTime: 180,  output: { item: 'sauge_doree',    qty: 2 } },
  // Fruits → terrains d'arbres
  { id: 'graine_de_baie',      name: 'Graine de baie',         icon: '🌰', patch: 'arbres',   levelRequired: 1,  growTime: 60,   output: { item: 'baie',           qty: 2 } },
  { id: 'graine_de_pomme',     name: 'Graine de pomme',        icon: '🌱', patch: 'arbres',   levelRequired: 10, growTime: 90,   output: { item: 'pomme',          qty: 2 } },
  { id: 'graine_acidulee',     name: 'Graine acidulée',        icon: '🌿', patch: 'arbres',   levelRequired: 25, growTime: 150,  output: { item: 'fruit_acidule',  qty: 2 } },
  { id: 'graine_cristallisee', name: 'Graine cristallisée',    icon: '⭐', patch: 'arbres',   levelRequired: 35, growTime: 240,  output: { item: 'fruit_cristallise', qty: 2 } },
  { id: 'graine_celeste',      name: 'Graine céleste',         icon: '🌸', patch: 'arbres',   levelRequired: 45, growTime: 360,  output: { item: 'fruit_celeste',  qty: 2 } },
  { id: 'graine_divine',       name: 'Graine divine',          icon: '💫', patch: 'arbres',   levelRequired: 55, growTime: 480,  output: { item: 'fruit_divin',    qty: 2 } },
  { id: 'graine_eternelle',    name: 'Graine éternelle',       icon: '🕊️', patch: 'arbres',   levelRequired: 60, growTime: 600,  output: { item: 'fruit_eternel',  qty: 2 } },
  { id: 'graine_du_neant',     name: 'Graine du néant',        icon: '⚫', patch: 'arbres',   levelRequired: 75, growTime: 900,  output: { item: 'fruit_du_neant', qty: 2 } },
  { id: 'graine_primordiale',  name: 'Graine primordiale',     icon: '🌌', patch: 'arbres',   levelRequired: 90, growTime: 1200, output: { item: 'fruit_primordial', qty: 2 } },
];

// ─── TYPES DE COMBAT (triangle Foudre > Eau > Terre > Foudre) ────────────────
// Avantage = +dégâts infligés & −dégâts subis. Le type du joueur vient de l'arme.
export const COMBAT_TYPES = {
  foudre: { id: 'foudre', name: 'Foudre', icon: '⚡', strongVs: 'eau',    color: '#f7d154' },
  eau:    { id: 'eau',    name: 'Eau',    icon: '💧', strongVs: 'terre',  color: '#4fc3f7' },
  terre:  { id: 'terre',  name: 'Terre',  icon: '⛰️', strongVs: 'foudre', color: '#c9a27a' },
};

// Multiplicateurs d'avantage (réglables).
export const TYPE_ADV = { dmgUp: 1.30, dmgDown: 0.75, takenDown: 0.75, takenUp: 1.30 };

// +1 = le joueur (atk) a l'avantage · -1 = désavantage · 0 = neutre
export function typeAdvantage(atkType, defType) {
  if (!atkType || !defType) return 0;
  if (COMBAT_TYPES[atkType]?.strongVs === defType) return 1;
  if (COMBAT_TYPES[defType]?.strongVs === atkType) return -1;
  return 0;
}

// ─── COMBAT ─────────────────────────────────────────────────────────────────
export const COMBAT_ZONES = [
  { id: 'clairiere',   name: 'Clairière',   icon: '🌿', difficulty: 'Facile',    levelRequired: 1,  monsters: ['ver_feuille', 'bourgeon_hostile', 'champignon_agressif'] },
  { id: 'foret_dense', name: 'Forêt dense', icon: '🌲', difficulty: 'Normal',    levelRequired: 10, monsters: ['loup_mousse', 'ours_ecorce', 'sanglier_racines'] },
  { id: 'marais',      name: 'Marais',      icon: '🏚️', difficulty: 'Normal',    levelRequired: 20, monsters: ['grenouille_venin', 'vipere_herbe', 'araignee_toile'] },
  { id: 'caverne',     name: 'Caverne',     icon: '⛰️', difficulty: 'Difficile', levelRequired: 35, monsters: ['golem_pierre', 'chauve_souris_cristal', 'troll_rocher'] },
  { id: 'sommet',      name: 'Sommet',      icon: '🏔️', difficulty: 'Difficile', levelRequired: 50, monsters: ['dragon_vent', 'aigle_tonnerre', 'phenix_glace'] },
];

export const MONSTERS = {
  ver_feuille:            { name: 'Ver de feuille',       icon: '🐛', hp: 15,  maxHp: 15,  attack: 3,  defense: 1,  xp: 10,  gold: 2,  drops: [{ item: 'brindille',          qty: 1, chance: 0.3 }] },
  bourgeon_hostile:       { name: 'Bourgeon hostile',     icon: '🌵', hp: 20,  maxHp: 20,  attack: 4,  defense: 2,  xp: 15,  gold: 3,  drops: [{ item: 'bourgeon_simple',    qty: 1, chance: 0.4 }] },
  champignon_agressif:    { name: 'Champignon agressif',  icon: '🍄', hp: 25,  maxHp: 25,  attack: 5,  defense: 3,  xp: 20,  gold: 5,  drops: [{ item: 'fleur_sauvage',      qty: 1, chance: 0.3 }] },
  loup_mousse:            { name: 'Loup mousse',          icon: '🐺', hp: 50,  maxHp: 50,  attack: 10, defense: 5,  xp: 45,  gold: 10, drops: [{ item: 'branche_solide',     qty: 2, chance: 0.4 }] },
  ours_ecorce:            { name: 'Ours écorce',          icon: '🐻', hp: 80,  maxHp: 80,  attack: 15, defense: 8,  xp: 70,  gold: 15, drops: [{ item: 'grande_branche',     qty: 1, chance: 0.3 }] },
  sanglier_racines:       { name: 'Sanglier racines',     icon: '🐗', hp: 60,  maxHp: 60,  attack: 12, defense: 6,  xp: 55,  gold: 12, drops: [{ item: 'fibrille',           qty: 3, chance: 0.4 }] },
  grenouille_venin:       { name: 'Grenouille venin',     icon: '🐸', hp: 40,  maxHp: 40,  attack: 8,  defense: 4,  xp: 35,  gold: 8,  drops: [{ item: 'fleur_sauvage',      qty: 1, chance: 0.3 }] },
  vipere_herbe:           { name: 'Vipère herbe',         icon: '🐍', hp: 55,  maxHp: 55,  attack: 14, defense: 3,  xp: 50,  gold: 11, drops: [{ item: 'fleur_spirituelle',  qty: 1, chance: 0.15 }] },
  araignee_toile:         { name: 'Araignée toile',       icon: '🕷️', hp: 45,  maxHp: 45,  attack: 11, defense: 5,  xp: 40,  gold: 9,  drops: [{ item: 'branche_solide',     qty: 3, chance: 0.5 }] },
  golem_pierre:           { name: 'Golem de pierre',      icon: '🗿', hp: 150, maxHp: 150, attack: 25, defense: 20, xp: 120, gold: 30, drops: [{ item: 'nappe_souterraine',  qty: 1, chance: 0.3 }] },
  chauve_souris_cristal:  { name: 'Chauve-souris cristal',icon: '🦇', hp: 90,  maxHp: 90,  attack: 20, defense: 12, xp: 80,  gold: 20, drops: [{ item: 'absorption_cosmique',qty: 1, chance: 0.2 }] },
  troll_rocher:           { name: 'Troll rocher',         icon: '👹', hp: 200, maxHp: 200, attack: 30, defense: 18, xp: 150, gold: 40, drops: [{ item: 'branche_ancestrale', qty: 2, chance: 0.35 }] },
  dragon_vent:            { name: 'Dragon des vents',     icon: '🐲', hp: 300, maxHp: 300, attack: 50, defense: 30, xp: 250, gold: 80, drops: [{ item: 'essence_primordiale', qty: 1, chance: 0.1 }] },
  aigle_tonnerre:         { name: 'Aigle tonnerre',       icon: '🦅', hp: 250, maxHp: 250, attack: 45, defense: 25, xp: 200, gold: 65, drops: [{ item: 'transcendance_lumineuse', qty: 1, chance: 0.15 }] },
  phenix_glace:           { name: 'Phénix de glace',      icon: '🦜', hp: 350, maxHp: 350, attack: 60, defense: 35, xp: 300, gold: 100, drops: [{ item: 'essence_eternite', qty: 1, chance: 0.1 }] },
  // ─ Boss de donjon ─
  ronce_ancienne:         { name: 'Ronce Ancienne',       icon: '🌿', hp: 140,  maxHp: 140,  attack: 15, defense: 8,  xp: 130, gold: 70,  isBoss: true, drops: [] },
  golem_seve:             { name: 'Golem de Sève',        icon: '🪨', hp: 340,  maxHp: 340,  attack: 28, defense: 17, xp: 320, gold: 170, isBoss: true, drops: [] },
  gardien_petrifie:       { name: 'Gardien Pétrifié',     icon: '🗿', hp: 720,  maxHp: 720,  attack: 45, defense: 30, xp: 700, gold: 340, isBoss: true, drops: [] },
};

// Type de combat de chaque monstre (triangle Foudre/Eau/Terre).
const MONSTER_TYPES = {
  ver_feuille: 'terre', bourgeon_hostile: 'eau', champignon_agressif: 'terre',
  loup_mousse: 'terre', ours_ecorce: 'terre', sanglier_racines: 'terre',
  grenouille_venin: 'eau', vipere_herbe: 'eau', araignee_toile: 'foudre',
  golem_pierre: 'terre', chauve_souris_cristal: 'foudre', troll_rocher: 'terre',
  dragon_vent: 'foudre', aigle_tonnerre: 'foudre', phenix_glace: 'eau',
  // Boss
  ronce_ancienne: 'terre', golem_seve: 'eau', gardien_petrifie: 'foudre',
};
Object.entries(MONSTER_TYPES).forEach(([id, t]) => { if (MONSTERS[id]) MONSTERS[id].combatType = t; });

// ─── DONJONS (Porte 1 — Les Épreuves) ────────────────────────────────────────
// Un donjon = une séquence de vagues (1 monstre chacune) + un boss final.
// Pas de soin gratuit entre les vagues. Rejouable (farm des fragments).
// `firstClear` (gear unique garanti) ne tombe qu'à la première victoire.
export const DUNGEONS = [
  {
    id: 'bosquet_corrompu', name: 'Bosquet Corrompu', icon: '🌿', levelRequired: 10,
    waves: ['ver_feuille', 'champignon_agressif', 'loup_mousse', 'ours_ecorce'],
    boss: 'ronce_ancienne',
    reward:     { gold: 80,  drops: [{ item: 'fragment_epreuve', qty: 2 }] },
    firstClear: { gold: 200, items: [{ item: 'lame_epreuve', qty: 1 }, { item: 'fragment_epreuve', qty: 3 }] },
  },
  {
    id: 'grotte_murmures', name: 'Grotte des Murmures', icon: '🕳️', levelRequired: 25,
    waves: ['grenouille_venin', 'vipere_herbe', 'araignee_toile', 'golem_pierre', 'chauve_souris_cristal', 'troll_rocher'],
    boss: 'golem_seve',
    reward:     { gold: 220, drops: [{ item: 'fragment_epreuve', qty: 4 }] },
    firstClear: { gold: 500, items: [{ item: 'egide_epreuve', qty: 1 }, { item: 'fragment_epreuve', qty: 5 }] },
  },
  {
    id: 'coeur_calcifie', name: 'Cœur Calcifié', icon: '⛰️', levelRequired: 45,
    waves: ['golem_pierre', 'troll_rocher', 'dragon_vent', 'aigle_tonnerre', 'phenix_glace', 'ours_ecorce', 'sanglier_racines', 'vipere_herbe'],
    boss: 'gardien_petrifie',
    reward:     { gold: 500,  drops: [{ item: 'fragment_epreuve', qty: 6 }] },
    firstClear: { gold: 1200, items: [{ item: 'couronne_epreuve', qty: 1 }, { item: 'fragment_epreuve', qty: 8 }] },
  },
];

// Type d'arme conseillé face au boss de chaque donjon (celui qui a l'avantage).
const DUNGEON_TYPES = { bosquet_corrompu: 'eau', grotte_murmures: 'foudre', coeur_calcifie: 'terre' };
DUNGEONS.forEach(d => { d.recommendedType = DUNGEON_TYPES[d.id]; });

// ─── SHOP ────────────────────────────────────────────────────────────────────
export const SHOP_ITEMS = [
  // ─ Consommables ─
  { id: 'engrais',          name: 'Engrais',                          icon: '🌱', cost: 50,    type: 'Consommable',       description: 'Réduit le temps de pousse d\'une parcelle de 50%. Une fois par cycle.' },
  // ─ Graines (potager & herbes) ─
  { id: 'graine_radis',     name: 'Graines de radis (×5)',            icon: '🔴', cost: 15,    type: 'Graine', isSeed: true, qty: 5, description: 'À planter dans un potager. Récolte : radis (légume de cuisine).' },
  { id: 'graine_carotte',   name: 'Graines de carotte (×5)',          icon: '🟠', cost: 30,    type: 'Graine', isSeed: true, qty: 5, description: 'À planter dans un potager (niv. 5). Récolte : carottes.' },
  { id: 'graine_tomate',    name: 'Graines de tomate (×5)',           icon: '🍅', cost: 60,    type: 'Graine', isSeed: true, qty: 5, description: 'À planter dans un potager (niv. 10). Récolte : tomates.' },
  { id: 'graine_herbe',     name: 'Graines d\'herbe (×5)',            icon: '🌿', cost: 15,    type: 'Graine', isSeed: true, qty: 5, description: 'À planter dans une parcelle d\'herbes. Récolte : herbe fraîche.' },
  { id: 'graine_menthe',    name: 'Graines de menthe (×5)',           icon: '🌱', cost: 45,    type: 'Graine', isSeed: true, qty: 5, description: 'À planter dans une parcelle d\'herbes (niv. 15). Récolte : menthe sauvage.' },
  { id: 'graine_sauge',     name: 'Graines de sauge (×5)',            icon: '🌾', cost: 90,    type: 'Graine', isSeed: true, qty: 5, description: 'À planter dans une parcelle d\'herbes (niv. 30). Récolte : sauge dorée.' },
  // ─ Matériaux exclusifs ─
  { id: 'essence_vitale',   name: 'Essence vitale',                   icon: '💎', cost: 80,    type: 'Matériau exclusif', description: 'Ressource rare introuvable en farm. Utilisable dans les recettes avancées.', isShopMaterial: true },
  { id: 'cristal_temporel', name: 'Cristal temporel',                 icon: '⌛', cost: 250,   type: 'Matériau exclusif', description: 'Cristal aux propriétés temporelles. Ingrédient de fabrication de haut rang.', isShopMaterial: true },
  { id: 'larme_cosmique',   name: 'Larme cosmique',                   icon: '💧', cost: 800,   type: 'Matériau exclusif', description: 'Substance rarissime d\'origine cosmique. Seuls les plus riches peuvent se l\'offrir.', isShopMaterial: true },
  // ─ Améliorations ─
  { id: 'photo_double',     name: '2 emplacements Photosynthèse',     icon: '☀️', cost: 500,   type: 'Amélioration',      description: 'Farm 2 actions de Photosynthèse simultanément dans des emplacements indépendants.', isUpgrade: true },
  { id: 'auto_cuisine',     name: 'Cuisine automatique',              icon: '🍳', cost: 300,   type: 'Amélioration',      description: 'La cuisine repart automatiquement tant que tu as des ingrédients. Sans cette amélioration, elle s\'arrête après chaque craft.', isUpgrade: true },
  { id: 'gestion_agricole', name: 'Gestion agricole',                 icon: '🌾', cost: 400,   type: 'Amélioration',      description: 'Débloque les boutons "Tout planter" et "Tout récolter" dans l\'Agriculture.', isUpgrade: true },
  { id: 'auto_eat_1',       name: 'Auto-manger I',                    icon: '🍖', cost: 200,   type: 'Amélioration',      description: 'Mange automatiquement ton aliment configuré si tu descends sous 20% de PV. (PV restaurés ×0.67)', isUpgrade: true },
  { id: 'auto_eat_2',       name: 'Auto-manger II',                   icon: '🍗', cost: 500,   type: 'Amélioration',      description: 'Déclenche l\'auto-manger à 35% PV au lieu de 20%. Requiert Auto-manger I.', isUpgrade: true, requires: 'auto_eat_1' },
  { id: 'auto_eat_3',       name: 'Auto-manger III',                  icon: '🥩', cost: 1000,  type: 'Amélioration',      description: 'Déclenche l\'auto-manger à 45% PV au lieu de 35%. Requiert Auto-manger II.', isUpgrade: true, requires: 'auto_eat_2' },
];

// ─── TRÉSORERIE — améliorations dorées (puits d'or durable) ─────────────────
// Achetables à répétition, coût exponentiel. Chaque niveau ajoute `per` à un
// canal de bonus déjà appliqué partout (voir getAscBonus). Réinitialisées à
// l'évolution (l'or reset), ce qui en fait un puits d'or à chaque run.
export const GOLD_UPGRADES = [
  { id: 'inv_slot',      name: "Capacité d'inventaire", icon: '🎒', effect: 'bankSlots', per: 5, absolute: true, baseCost: 100, growth: 1.15, maxLevel: 40, desc: 'Emplacements de banque (+5 / niveau).', fmt: l => `${20 + 5 * l} emplacements` },
  { id: 'prosperite',    name: 'Prospérité',    icon: '💰', channel: 'goldMult',      per: 0.05,  baseCost: 400,  growth: 1.55, maxLevel: 30, desc: "Butin d'or des monstres.",       fmt: l => `+${l * 5}% or de combat` },
  { id: 'recolte_riche', name: 'Récolte riche', icon: '🌾', channel: 'prodMult',      per: 0.04,  baseCost: 500,  growth: 1.50, maxLevel: 30, desc: 'Quantité produite en récolte.',   fmt: l => `+${l * 4}% production récolte` },
  { id: 'erudition',     name: 'Érudition',     icon: '📚', channel: 'xpMult',        per: 0.03,  baseCost: 600,  growth: 1.55, maxLevel: 30, desc: 'XP gagnée en récolte.',           fmt: l => `+${l * 3}% XP récolte` },
  { id: 'fureur',        name: 'Fureur',        icon: '⚔️', channel: 'combatDmgMult', per: 0.04,  baseCost: 800,  growth: 1.60, maxLevel: 30, desc: 'Dégâts infligés en combat.',      fmt: l => `+${l * 4}% dégâts combat` },
  { id: 'cadence',       name: 'Cadence',       icon: '⚡', channel: 'speedMult',     per: 0.015, baseCost: 1200, growth: 1.70, maxLevel: 20, desc: "Vitesse des actions de récolte/craft.", fmt: l => `-${(l * 1.5).toFixed(1)}% temps d'action` },
];

// Coût du PROCHAIN niveau (level = niveau actuel déjà possédé).
export function goldUpgradeCost(u, level) {
  return Math.floor(u.baseCost * Math.pow(u.growth, level));
}

// ─── COMPANIONS & GACHA ─────────────────────────────────────────────────────

export const RANK_ORDER  = ['D','C','B','A','S','SS','SSR'];

export const RANK_COLORS = {
  D:   '#778899',
  C:   '#4caf50',
  B:   '#2196f3',
  A:   '#9c27b0',
  S:   '#ff9800',
  SS:  '#f44336',
  SSR: '#ffd700',
};

// Stats fixées par rang — garantit que SSR > SS > S > A > B > C > D quoi qu'il arrive
export const RANK_BASE_STATS = {
  D:   { atkMin: 3,   atkMax: 8,   defMin: 2,   defMax: 6,   hpMin: 30,   hpMax: 65   },
  C:   { atkMin: 12,  atkMax: 22,  defMin: 9,   defMax: 17,  hpMin: 100,  hpMax: 190  },
  B:   { atkMin: 26,  atkMax: 46,  defMin: 20,  defMax: 36,  hpMin: 230,  hpMax: 400  },
  A:   { atkMin: 55,  atkMax: 95,  defMin: 40,  defMax: 70,  hpMin: 500,  hpMax: 850  },
  S:   { atkMin: 110, atkMax: 180, defMin: 80,  defMax: 130, hpMin: 1100, hpMax: 1800 },
  SS:  { atkMin: 220, atkMax: 340, defMin: 160, defMax: 255, hpMin: 2500, hpMax: 4000 },
  SSR: { atkMin: 450, atkMax: 650, defMin: 330, defMax: 480, hpMin: 5500, hpMax: 9000 },
};

// Chaque animal a un rang fixe — impossible d'obtenir le même en deux rangs différents
export const COMPANIONS = [
  // ─ Rang D ─
  { id: 'ecureuil',        rank: 'D',   name: 'Écureuil des bois',     icon: '🐿️', description: 'Agile et curieux, il fouille partout'         },
  { id: 'lapin',           rank: 'D',   name: 'Lapin des terriers',    icon: '🐰', description: 'Rapide et furtif, difficile à attraper'       },
  { id: 'grenouille',      rank: 'D',   name: 'Grenouille des mares',  icon: '🐸', description: 'Discrète, elle observe sans se faire voir'    },
  { id: 'souris',          rank: 'D',   name: 'Souris des champs',     icon: '🐭', description: 'Petite mais incroyablement débrouillarde'     },
  { id: 'scarabee',        rank: 'D',   name: 'Scarabée brillant',     icon: '🪲', description: 'Son éclat attire l\'œil dans la forêt'       },
  // ─ Rang C ─
  { id: 'renard',          rank: 'C',   name: 'Renard roux',           icon: '🦊', description: 'Rusé et vif, il ne se laisse jamais piéger'   },
  { id: 'herisson',        rank: 'C',   name: 'Hérisson épineux',      icon: '🦔', description: 'Sa carapace d\'épines décourage tout ennemi'  },
  { id: 'chouette',        rank: 'C',   name: 'Chouette de nuit',      icon: '🦉', description: 'Sage et attentive, rien ne lui échappe'       },
  { id: 'papillon',        rank: 'C',   name: 'Papillon cristal',      icon: '🦋', description: 'Ses ailes scintillent d\'une lumière étrange' },
  // ─ Rang B ─
  { id: 'cerf',            rank: 'B',   name: 'Cerf des forêts',       icon: '🦌', description: 'Noble et majestueux, roi des sous-bois'       },
  { id: 'loup',            rank: 'B',   name: 'Loup des brumes',       icon: '🐺', description: 'Solitaire et féroce, chasseur redoutable'     },
  { id: 'aigle',           rank: 'B',   name: 'Aigle solaire',         icon: '🦅', description: 'Maître du ciel, il voit tout d\'en haut'      },
  { id: 'lynx',            rank: 'B',   name: 'Lynx argenté',          icon: '🐈', description: 'Prédateur furtif aux réflexes foudroyants'    },
  // ─ Rang A ─
  { id: 'dragon_mousse',   rank: 'A',   name: 'Dragon mousse',         icon: '🐲', description: 'Jeune dragon couvert de végétation luxuriante'},
  { id: 'phenix_vert',     rank: 'A',   name: 'Phénix verdoyant',      icon: '🦚', description: 'Renaît des cendres, plus fort à chaque fois'  },
  { id: 'tigre',           rank: 'A',   name: 'Tigre céleste',         icon: '🐯', description: 'Sa puissance brise les rochers d\'un coup'    },
  // ─ Rang S ─
  { id: 'licorne',         rank: 'S',   name: 'Licorne sylvestre',     icon: '🦄', description: 'Créature de légende aux pouvoirs mystiques'   },
  { id: 'dragon_vegetal',  rank: 'S',   name: 'Dragon végétal',        icon: '🐉', description: 'Gardien ancestral, sa force est colossale'    },
  { id: 'serpent_astral',  rank: 'S',   name: 'Serpent astral',        icon: '🐍', description: 'Glisse entre les dimensions, insaisissable'   },
  // ─ Rang SS ─
  { id: 'leviathan',       rank: 'SS',  name: 'Léviathan des forêts',  icon: '🦕', description: 'Titan primordial qui fait trembler la terre'  },
  { id: 'dragon_celeste',  rank: 'SS',  name: 'Dragon céleste',        icon: '🌟', description: 'Son souffle illumine des forêts entières'     },
  // ─ Rang SSR ─
  { id: 'dragon_solaire',  rank: 'SSR', name: 'Dragon solaire',        icon: '☀️', description: 'Né du cœur du soleil, puissance absolue'      },
  { id: 'gardien',         rank: 'SSR', name: 'Gardien primordial',    icon: '🦁', description: 'La créature ultime, mythe vivant des âges'    },
];

export const BOOSTER_PACKS = [
  {
    id: 'pack_lumiere',
    name: 'Pack Lumière',
    icon: '🌤️',
    rarity: 'Commun',
    description: 'Un pack baigné de lumière diffuse. Idéal pour débuter.',
    cost: [{ item: 'lumiere_diffuse', qty: 5 }],
    color: '#2a3a2a',
    borderColor: '#4caf50',
    rates: { D: 0.55, C: 0.28, B: 0.12, A: 0.04, S: 0.01, SS: 0, SSR: 0 },
  },
  {
    id: 'pack_dore',
    name: 'Pack Doré',
    icon: '🌞',
    rarity: 'Rare',
    description: 'Forgé par la lumière dorée. De meilleures chances t\'attendent.',
    cost: [{ item: 'lumiere_doree', qty: 3 }],
    color: '#2a2a1a',
    borderColor: '#ffc107',
    rates: { D: 0.30, C: 0.30, B: 0.22, A: 0.12, S: 0.05, SS: 0.01, SSR: 0 },
  },
  {
    id: 'pack_communion',
    name: 'Pack Communion',
    icon: '⭐',
    rarity: 'Épique',
    description: 'Imprégné de communion solaire. Les créatures rares s\'éveillent.',
    cost: [{ item: 'communion_solaire', qty: 2 }],
    color: '#1a1a2a',
    borderColor: '#9c27b0',
    rates: { D: 0.10, C: 0.22, B: 0.30, A: 0.22, S: 0.10, SS: 0.04, SSR: 0.02 },
  },
  {
    id: 'pack_cosmique',
    name: 'Pack Cosmique',
    icon: '🌌',
    rarity: 'Légendaire',
    description: 'Né de l\'absorption cosmique. Les légendes prennent vie.',
    cost: [{ item: 'absorption_cosmique', qty: 1 }],
    color: '#1a1a1a',
    borderColor: '#ffd700',
    rates: { D: 0.03, C: 0.08, B: 0.20, A: 0.30, S: 0.22, SS: 0.11, SSR: 0.06 },
  },
];

// ─── TREE STAGES & ASCENSION ─────────────────────────────────────────────────
export const TREE_STAGES = [
  { min: 0,    name: 'Jeune Pousse',    sub: 'Les premières feuilles s\'éveillent…',        glow: '#4caf50', img: '/trees/tree_1.png' },
  { min: 65,   name: 'Arbrisseau',      sub: 'Les racines s\'ancrent dans la terre.',        glow: '#8bc34a', img: '/trees/tree_2.png' },
  { min: 200,  name: 'Jeune Arbre',     sub: 'Les branches s\'élèvent vers la lumière.',    glow: '#cddc39', img: '/trees/tree_3.png' },
  { min: 400,  name: 'Arbre Mature',    sub: 'La sagesse coule dans chaque rameau.',        glow: '#ffc107', img: '/trees/tree_4.png' },
  { min: 650,  name: 'Arbre Ancestral', sub: 'Une présence ancienne irradie de l\'écorce.', glow: '#ff9800', img: '/trees/tree_5.png' },
  { min: 1000, name: 'Arbre Cosmique',  sub: 'Il transcende le monde, éternel et infini.',  glow: '#ffd700', img: '/trees/tree_6.png' },
];

export const ASCENSION_BONUSES = [
  { id: 'recolte_acceleree', name: 'Récolte accélérée', icon: '🚀', cost: 1, description: 'Vitesse de récolte +25%' },
  { id: 'apprenti_beni',     name: 'Apprenti béni',     icon: '✨', cost: 1, description: 'XP gagnée +50%' },
  { id: 'marchand_prospere', name: 'Marchand prospère', icon: '💰', cost: 1, description: 'Or gagné en combat +50%' },
  { id: 'jardinier_expert',  name: 'Jardinier expert',  icon: '🌱', cost: 1, description: 'Temps de pousse -30%' },
  { id: 'guerrier_ne',       name: 'Guerrier né',       icon: '⚔️', cost: 2, description: 'Dégâts en combat +50%' },
  { id: 'lien_ancestral',    name: 'Lien ancestral',    icon: '🐾', cost: 2, description: 'Conserve ton meilleur compagnon à l\'évolution' },
];

// ─── EXPEDITION ZONES ────────────────────────────────────────────────────────
export const EXPEDITION_ZONES = [
  {
    id: 'clairiere_mystique',
    name: 'Clairière mystique',
    icon: '🌿',
    difficulty: 'Facile',
    diffColor: '#4caf50',
    levelRequired: 1,
    duration: 120,       // secondes
    restDuration: 60,
    xpReward: 25, recommendedPower: 20, companionXp: 15,
    goldReward: { min: 5, max: 20 },
    drops: [
      { item: 'brindille',       qty: 3, chance: 0.8 },
      { item: 'bourgeon_simple', qty: 2, chance: 0.6 },
      { item: 'baie',            qty: 2, chance: 0.4 },
    ],
  },
  {
    id: 'foret_profonde',
    name: 'Forêt profonde',
    icon: '🌲',
    difficulty: 'Normal',
    diffColor: '#ff9800',
    levelRequired: 5,
    duration: 300,
    restDuration: 120,
    xpReward: 70, recommendedPower: 60, companionXp: 40,
    goldReward: { min: 20, max: 60 },
    drops: [
      { item: 'branche_solide', qty: 3, chance: 0.7 },
      { item: 'sol_argileux',   qty: 2, chance: 0.5 },
      { item: 'fleur_sauvage',  qty: 2, chance: 0.4 },
      { item: 'pomme',          qty: 3, chance: 0.35 },
    ],
  },
  {
    id: 'ruines_oubliees',
    name: 'Ruines oubliées',
    icon: '🏚️',
    difficulty: 'Difficile',
    diffColor: '#f44336',
    levelRequired: 15,
    duration: 600,
    restDuration: 240,
    xpReward: 180, recommendedPower: 130, companionXp: 100,
    goldReward: { min: 60, max: 130 },
    drops: [
      { item: 'grande_branche',     qty: 2, chance: 0.6 },
      { item: 'nappe_souterraine',  qty: 2, chance: 0.5 },
      { item: 'fleur_cristallisee', qty: 1, chance: 0.3 },
      { item: 'absorption_cosmique',qty: 1, chance: 0.2 },
    ],
  },
  {
    id: 'temple_ancestral',
    name: 'Temple ancestral',
    icon: '⛩️',
    difficulty: 'Expert',
    diffColor: '#9c27b0',
    levelRequired: 25,
    duration: 1200,
    restDuration: 480,
    xpReward: 400, recommendedPower: 270, companionXp: 220,
    goldReward: { min: 150, max: 320 },
    drops: [
      { item: 'branche_ancestrale', qty: 2, chance: 0.6 },
      { item: 'veine_minerale',     qty: 2, chance: 0.5 },
      { item: 'fleur_spirituelle',  qty: 1, chance: 0.3 },
      { item: 'communion_solaire',  qty: 1, chance: 0.25 },
    ],
  },
  {
    id: 'neant_cosmique',
    name: 'Néant cosmique',
    icon: '🌌',
    difficulty: 'Légendaire',
    diffColor: '#ffd700',
    levelRequired: 40,
    duration: 1800,
    restDuration: 600,
    xpReward: 900, recommendedPower: 540, companionXp: 500,
    goldReward: { min: 400, max: 850 },
    drops: [
      { item: 'absorption_cosmique', qty: 2, chance: 0.5 },
      { item: 'noyau_terrestre',     qty: 2, chance: 0.4 },
      { item: 'fleur_celeste',       qty: 1, chance: 0.25 },
      { item: 'rayonnement_divin',   qty: 1, chance: 0.15 },
      { item: 'fusion_solaire',      qty: 1, chance: 0.1 },
    ],
  },
];

// ─── EQUIPMENT BASE STATS ────────────────────────────────────────────────────
export const BASE_PLAYER_STATS = {
  attack: 5,
  defense: 2,
  maxHp: 100,
};

export function calcPlayerStats(equipment) {
  const stats = { ...BASE_PLAYER_STATS };
  Object.values(equipment).forEach(itemId => {
    if (!itemId) return;
    const item = ITEMS[itemId];
    if (!item?.stats) return;
    if (item.stats.attack)      stats.attack  += item.stats.attack;
    if (item.stats.attackMelee) stats.attack  += item.stats.attackMelee;
    if (item.stats.attackRange) stats.attack  += item.stats.attackRange;
    if (item.stats.defense)     stats.defense += item.stats.defense;
    if (item.stats.maxHp)       stats.maxHp   += item.stats.maxHp;
  });
  return stats;
}

// ─── COMPANIONS — progression & expéditions ──────────────────────────────────
export const COMPANION_MAX_LEVEL = 20;
const COMPANION_GROWTH = 0.08; // +8 % des stats de base par niveau

// XP nécessaire pour passer de `level` à `level+1` (modèle « dépense », c.xp = progrès courant).
export function companionXpToNext(level) {
  return Math.floor(level * level * 60);
}

// Stats EFFECTIVES = base (rolled à l'ouverture, stockée dans atk/def/hp) × facteur de niveau.
// Au niveau 1, effectif = base → les compagnons existants restent inchangés (aucune migration).
export function companionStats(c) {
  const g = 1 + COMPANION_GROWTH * ((c.level || 1) - 1);
  return {
    atk: Math.round((c.atk || 0) * g),
    def: Math.round((c.def || 0) * g),
    hp:  Math.round((c.hp  || 0) * g),
  };
}

export function companionPower(c) {
  const s = companionStats(c);
  return s.atk + s.def + Math.floor(s.hp / 5);
}

// Modificateurs d'expédition selon la puissance du compagnon vs la zone.
export function expeditionModifiers(companion, zone) {
  const ratio = companionPower(companion) / (zone.recommendedPower || 1);
  const rewardMult   = Math.max(0.5, Math.min(2.0, 0.5 + 0.5 * ratio));
  const durationMult = Math.max(0.5, Math.min(1.0, 1 - 0.15 * (ratio - 1)));
  return { ratio, rewardMult, durationMult };
}

// ─── PRESTIGE / ASCENSION ────────────────────────────────────────────────────
export const PERMA_MULT_PER_POINT = 0.10; // +10 % prod/XP/or permanent par point d'ascension

// Points gagnés à l'évolution = fonction des niveaux totaux atteints (récompense l'effort).
export function ascensionPointsForLevels(totalLevels) {
  return Math.max(1, Math.floor(totalLevels / 100));
}

// Multiplicateur permanent cumulatif (survit aux resets), dérivé du total de points.
export function permaMultiplier(totalAscensionPoints) {
  return 1 + PERMA_MULT_PER_POINT * (totalAscensionPoints || 0);
}

// Applique un multiplicateur fractionnaire à une quantité entière :
// partie entière garantie + reste probabiliste. À mult = 1, renvoie qty inchangé.
export function scaledQty(qty, mult) {
  const raw  = qty * (mult || 1);
  const base = Math.floor(raw);
  return base + (Math.random() < raw - base ? 1 : 0);
}
