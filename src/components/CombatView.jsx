import { useState, useEffect, useRef } from 'react';
import { useGame } from '../state/GameContext';
import { COMBAT_ZONES, MONSTERS, DUNGEONS, ITEMS, SHOP_ITEMS, FOOD_ITEMS, COMBAT_TYPES, typeAdvantage, defenseAdvantage } from '../data/gameData';
import DonjonsView from './DonjonsView';
import TypeBadge from './TypeBadge';

const DIFF_STYLE = {
  Facile:    { background: '#1a3a1a', color: '#4caf50', border: '1px solid #2d6a2d' },
  Normal:    { background: '#2a3a1a', color: '#8bc34a', border: '1px solid #4a5a2a' },
  Difficile: { background: '#3a1a1a', color: '#f44336', border: '1px solid #6a2a2a' },
};

// Slot positions around the tree
const SLOT_CONFIG = [
  { slot:'armor',  label:'Armure',   icon:'🧥', style:{ top:'8px',   left:'50%', transform:'translateX(-50%)' } },
  { slot:'shield', label:'Bouclier', icon:'🛡️', style:{ top:'278px', left:'50%', transform:'translateX(-50%)' } },
  { slot:'ring',   label:'Anneau',   icon:'💍', style:{ top:'408px', left:'50%', transform:'translateX(-50%)' } },
  { slot:'weapon', label:'Arme',     icon:'⚔️', style:{ top:'185px', left:'12px' } },
  { slot:'amulet', label:'Amulette', icon:'📿', style:{ top:'185px', right:'12px' } },
];

export default function CombatView() {
  const { state, dispatch } = useGame();
  const skill   = state.skills['combat'];
  const combat  = state.combat;
  const [activeTab, setActiveTab] = useState('equipement');
  const [openSlot, setOpenSlot]   = useState(null);
  const [expandedZone, setExpandedZone] = useState(null);

  // Après une victoire de donjon, revenir à l'onglet Donjons (le combat actif se ferme).
  useEffect(() => { if (state.lastDungeonResult) setActiveTab('donjons'); }, [state.lastDungeonResult]);

  // Toute fin de combat SANS victoire (fuite ou défaite) → retour à l'Équipement.
  const prevActive = useRef(combat.active);
  useEffect(() => {
    if (prevActive.current && !combat.active && !state.lastDungeonResult) setActiveTab('equipement');
    prevActive.current = combat.active;
  }, [combat.active, state.lastDungeonResult]);

  if (!skill) return null;

  const handleStartZone = (zone) => {
    dispatch({ type: 'START_COMBAT', zoneId: zone.id });
    setActiveTab('active');
  };

  const startDungeon = (id) => {
    dispatch({ type: 'START_DUNGEON', dungeonId: id });
    setActiveTab('active');
  };

  // Contexte d'affichage quand un donjon est en cours.
  const dg    = combat.dungeon ? DUNGEONS.find(d => d.id === combat.dungeon.id) : null;
  const dgSeq = dg ? [...dg.waves, dg.boss] : null;

  // Types de combat du joueur : arme (offense), armure + bouclier (défense).
  const playerWeaponType = ITEMS[combat.equipment?.weapon]?.combatType || null;
  const playerArmorType  = ITEMS[combat.equipment?.armor]?.combatType || null;
  const playerShieldType = ITEMS[combat.equipment?.shield]?.combatType || null;

  const equippedFor = (slot) => {
    const id = combat.equipment?.[slot];
    return id ? { id, ...ITEMS[id] } : null;
  };

  const equipableFor = (slot) =>
    Object.entries(state.inventory)
      .filter(([id, qty]) => qty > 0 && ITEMS[id]?.equipSlot === slot)
      .map(([id]) => ({ id, ...ITEMS[id] }));

  const tabs = [
    { id:'equipement', label:'🛡️ Équipement' },
    { id:'zones',      label:'Zones de combat' },
    { id:'donjons',    label:'Donjons' },
    ...(combat.active ? [{ id:'active', label:'🟢 Combat actif' }] : []),
  ];

  return (
    <div onClick={() => setOpenSlot(null)}>
      {/* Header */}
      <div style={{ marginBottom:'12px', display:'flex', alignItems:'center', gap:'10px' }}>
        <h2 style={{ fontSize:'22px', fontWeight:700 }}>⚔️ Combat</h2>
        <span className="badge badge-gray">Niveau de combat : {skill.level}</span>
        {combat.active && (
          <button className="btn btn-red" onClick={() => dispatch({ type:'STOP_COMBAT' })}>🚪 Fuir</button>
        )}
      </div>

      <div className="tabs">
        {tabs.map(t => (
          <button key={t.id} className={`tab ${activeTab === t.id ? 'active' : ''}`} onClick={() => setActiveTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── ZONES ── */}
      {activeTab === 'zones' && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'10px', alignItems:'start' }}>
          {COMBAT_ZONES.map(zone => {
            const locked    = skill.level < zone.levelRequired;
            const diffStyle = DIFF_STYLE[zone.difficulty] || {};
            const expanded  = expandedZone === zone.id;
            return (
              <div
                key={zone.id}
                className={`card ${locked ? 'locked' : ''}`}
                style={{ padding:'12px', gridColumn: expanded ? '1 / -1' : 'auto' }}
                onClick={() => setExpandedZone(expanded ? null : zone.id)}
              >
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'8px' }}>
                  <span style={{ fontSize:'28px' }}>{zone.icon}</span>
                  <span style={{ ...diffStyle, borderRadius:'8px', padding:'2px 8px', fontSize:'10px', fontWeight:700 }}>
                    {zone.difficulty}
                  </span>
                </div>
                <div style={{ fontWeight:700, fontSize:'13px', marginBottom:'4px' }}>{zone.name}</div>
                <div style={{ fontSize:'10px', color:'#8899aa', marginBottom:'8px' }}>
                  {zone.monsters.map(m => MONSTERS[m]?.name).join(' · ')}
                </div>
                {locked
                  ? <div style={{ fontSize:'11px', color:'#f44336' }}>🔒 Niveau {zone.levelRequired} requis</div>
                  : <div style={{ fontSize:'11px', color:'#66bb6a', fontWeight:700 }}>{expanded ? '▾ Masquer' : 'Cliquer pour voir monstres & butin ▸'}</div>
                }

                {expanded && (
                  <div onClick={e => e.stopPropagation()} style={{ marginTop:'12px', paddingTop:'12px', borderTop:'1px solid var(--border)' }}>
                    {!locked && (
                      <button className="btn btn-green" style={{ marginBottom:'14px' }} onClick={() => { handleStartZone(zone); setExpandedZone(null); }}>
                        ⚔️ Entrer dans la zone
                      </button>
                    )}
                    <div style={{ fontSize:'11px', fontWeight:700, color:'#8899aa', letterSpacing:'1px', marginBottom:'10px' }}>MONSTRES &amp; BUTIN</div>
                    <ZoneMonsters zone={zone} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── ÉQUIPEMENT ── */}
      {activeTab === 'equipement' && (
        <div style={{ display:'flex', gap:'16px', alignItems:'flex-start' }}>
          {/* Tree + slots */}
          <div
            style={{ position:'relative', height:'490px', width:'520px', flexShrink:0, overflow:'visible' }}
            onClick={e => { e.stopPropagation(); setOpenSlot(null); }}
          >
            <TreeSVG />
            {SLOT_CONFIG.map(({ slot, label, icon, style }) => (
              <SlotCard
                key={slot}
                slot={slot} label={label} icon={icon} cardStyle={style}
                equipped={equippedFor(slot)}
                equipable={equipableFor(slot)}
                dispatch={dispatch}
                isOpen={openSlot === slot}
                onOpen={e => { e.stopPropagation(); setOpenSlot(openSlot === slot ? null : slot); }}
                onClose={() => setOpenSlot(null)}
              />
            ))}
          </div>

          {/* Right column: bonus panel + auto-eat */}
          <div style={{ flex:1, display:'flex', flexDirection:'column', gap:'10px', paddingTop:'4px' }}>
            <EquipmentBonusPanel equippedFor={equippedFor} />
            <AutoEatPanel
              combat={combat}
              inventory={state.inventory}
              upgrades={state.upgrades || {}}
              dispatch={dispatch}
            />
            <TypeTriangleLegend />
          </div>
        </div>
      )}

      {/* ── DONJONS ── */}
      {activeTab === 'donjons' && <DonjonsView onEnter={startDungeon} />}

      {/* ── COMBAT ACTIF ── */}
      {activeTab === 'active' && (
        !combat.active ? (
          <div style={{ textAlign:'center', padding:'40px', color:'#556677' }}>
            <div style={{ fontSize:'48px', marginBottom:'12px' }}>⚔️</div>
            <p>Aucun combat actif.</p>
            <button className="btn btn-green" style={{ marginTop:'12px' }} onClick={() => setActiveTab('zones')}>
              Choisir une zone
            </button>
          </div>
        ) : (
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px', height:'calc(100vh - 210px)', minHeight:'460px' }}>

            {/* ── VOUS (l'arbre) ── */}
            <div className="panel" style={{ display:'flex', flexDirection:'column', boxShadow:'var(--shadow-1), inset 0 0 70px rgba(76,175,80,0.10)' }}>
              <div className="panel-title">👤 Vous — Niveau {skill.level}</div>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'150px', flexShrink:0 }}>
                <div style={{ transform:'scale(2.3)' }}><PlayerTree hp={combat.playerHp} maxHp={combat.playerMaxHp} /></div>
              </div>
              <div style={{ display:'flex', gap:'8px', justifyContent:'center', marginBottom:'12px', flexWrap:'wrap' }}>
                <div style={{ textAlign:'center' }}>
                  <div style={{ fontSize:'10px', color:'#8899aa', marginBottom:'3px' }}>⚔️ Attaque</div>
                  {playerWeaponType
                    ? <TypeBadge type={playerWeaponType} />
                    : <span style={{ fontSize:'10px', color:'#556677' }}>—</span>}
                </div>
                <div style={{ textAlign:'center' }}>
                  <div style={{ fontSize:'10px', color:'#8899aa', marginBottom:'3px' }}>🛡️ Défense</div>
                  <div style={{ display:'flex', gap:'4px', justifyContent:'center' }}>
                    {playerArmorType  && <TypeBadge type={playerArmorType} />}
                    {playerShieldType && <TypeBadge type={playerShieldType} />}
                    {!playerArmorType && !playerShieldType && <span style={{ fontSize:'10px', color:'#556677' }}>—</span>}
                  </div>
                </div>
              </div>
              <div style={{ marginBottom:'12px' }}>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:'13px', marginBottom:'5px' }}>
                  <span>❤️ PV</span>
                  <span style={{ color:'#f2564a', fontWeight:700 }}>{combat.playerHp}/{combat.playerMaxHp}</span>
                </div>
                <div className="progress-bar progress-green" style={{ height:'14px' }}>
                  <div className="progress-bar-fill" style={{ width:`${(combat.playerHp/combat.playerMaxHp)*100}%` }}/>
                </div>
              </div>
              <div style={{ display:'flex', gap:'8px', marginBottom:'14px' }}>
                <div style={{ flex:1, textAlign:'center', background:'rgba(0,0,0,0.22)', borderRadius:'8px', padding:'8px' }}>
                  <div style={{ fontSize:'11px', color:'#8899aa' }}>⚔️ Attaque</div>
                  <div style={{ fontSize:'19px', fontWeight:700, color:'#ff8a65' }}>{combat.playerAttack}</div>
                </div>
                <div style={{ flex:1, textAlign:'center', background:'rgba(0,0,0,0.22)', borderRadius:'8px', padding:'8px' }}>
                  <div style={{ fontSize:'11px', color:'#8899aa' }}>🛡️ Défense</div>
                  <div style={{ fontSize:'19px', fontWeight:700, color:'#64b5f6' }}>{combat.playerDefense}</div>
                </div>
              </div>
              <div style={{ fontSize:'11px', fontWeight:700, color:'#8899aa', letterSpacing:'1px', marginBottom:'6px' }}>🍽️ MANGER</div>
              <div style={{ flex:1, overflowY:'auto', minHeight:0 }}>
                {FOOD_ITEMS.map(id => {
                  const qty  = state.inventory[id] || 0;
                  const item = ITEMS[id];
                  if (!item || qty === 0) return null;
                  return (
                    <div key={id} style={{ display:'flex', alignItems:'center', gap:'6px', padding:'5px 0', fontSize:'12px' }}>
                      <span style={{ fontSize:'18px' }}>{item.icon}</span>
                      <span style={{ flex:1 }}>{item.name}</span>
                      <span style={{ color:'#66bb6a', fontSize:'11px' }}>❤️+{item.hpRestore}</span>
                      <span style={{ color:'#ffd700', fontSize:'11px', minWidth:'24px' }}>×{qty}</span>
                      <button className="btn btn-green" style={{ fontSize:'10px', padding:'3px 9px' }}
                        onClick={() => dispatch({ type:'EAT_FOOD', itemId: id })}>
                        Manger
                      </button>
                    </div>
                  );
                })}
                {FOOD_ITEMS.every(id => !state.inventory[id]) && (
                  <p style={{ fontSize:'11px', color:'#445566' }}>Aucun aliment. Cuisine des plats pour survivre.</p>
                )}
              </div>
            </div>

            {/* ── ENNEMI ── */}
            <div className="panel" style={{ display:'flex', flexDirection:'column', boxShadow:'var(--shadow-1), inset 0 0 70px rgba(244,67,54,0.11)' }}>
              <div className="panel-title" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <span>{dg ? `${dg.icon} ${dg.name}` : `${combat.zone?.icon||'👾'} ${combat.zone?.name||'Ennemi'}`}</span>
                <span style={{ fontSize:'11px', fontWeight:700, color:'#8899aa' }}>
                  {dg
                    ? <>Vague {(combat.dungeon.waveIndex||0)+1}/{combat.dungeon.total}{combat.dungeon.waveIndex === combat.dungeon.total-1 ? ' · 👑' : ''}</>
                    : <>{(combat.monsterIndex||0)+1}/{combat.zone?.monsters?.length||0}</>}
                </span>
              </div>
              {combat.currentMonster ? (
                <>
                  <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:'150px', flexShrink:0 }}>
                    <div style={{ fontSize:'82px', lineHeight:1, filter:'drop-shadow(0 5px 12px rgba(0,0,0,0.45))' }}>{combat.currentMonster.icon}</div>
                    <div style={{ fontWeight:700, fontSize:'16px', marginTop:'8px' }}>
                      {combat.currentMonster.isBoss && '👑 '}{combat.currentMonster.name}
                    </div>
                    <div style={{ display:'flex', flexDirection:'column', gap:'6px', alignItems:'center', marginTop:'8px' }}>
                      <TypeBadge type={combat.currentMonster.combatType} />
                      <div style={{ display:'flex', gap:'6px', alignItems:'center', justifyContent:'center', flexWrap:'wrap' }}>
                        <AdvantageChip playerType={playerWeaponType} monsterType={combat.currentMonster.combatType} />
                        <DefenseChip armorType={playerArmorType} shieldType={playerShieldType} monsterType={combat.currentMonster.combatType} />
                      </div>
                    </div>
                  </div>
                  <div style={{ marginBottom:'12px' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', fontSize:'13px', marginBottom:'5px' }}>
                      <span>❤️ PV</span>
                      <span style={{ color:'#f2564a', fontWeight:700 }}>{combat.currentMonster.hp}/{combat.currentMonster.maxHp}</span>
                    </div>
                    <div className="progress-bar progress-red" style={{ height:'14px' }}>
                      <div className="progress-bar-fill" style={{ width:`${(combat.currentMonster.hp/combat.currentMonster.maxHp)*100}%` }}/>
                    </div>
                  </div>
                  <div style={{ display:'flex', gap:'8px', marginBottom:'14px' }}>
                    <div style={{ flex:1, textAlign:'center', background:'rgba(0,0,0,0.22)', borderRadius:'8px', padding:'7px' }}>
                      <div style={{ fontSize:'10px', color:'#8899aa' }}>⚔️</div>
                      <div style={{ fontSize:'16px', fontWeight:700 }}>{combat.currentMonster.attack}</div>
                    </div>
                    <div style={{ flex:1, textAlign:'center', background:'rgba(0,0,0,0.22)', borderRadius:'8px', padding:'7px' }}>
                      <div style={{ fontSize:'10px', color:'#8899aa' }}>🛡️</div>
                      <div style={{ fontSize:'16px', fontWeight:700 }}>{combat.currentMonster.defense}</div>
                    </div>
                    <div style={{ flex:1, textAlign:'center', background:'rgba(0,0,0,0.22)', borderRadius:'8px', padding:'7px' }}>
                      <div style={{ fontSize:'10px', color:'#8899aa' }}>✨</div>
                      <div style={{ fontSize:'16px', fontWeight:700 }}>{combat.currentMonster.xp}</div>
                    </div>
                    <div style={{ flex:1, textAlign:'center', background:'rgba(0,0,0,0.22)', borderRadius:'8px', padding:'7px' }}>
                      <div style={{ fontSize:'10px', color:'#8899aa' }}>💰</div>
                      <div style={{ fontSize:'16px', fontWeight:700, color:'#ffd700' }}>{combat.currentMonster.gold}</div>
                    </div>
                  </div>
                  <div style={{ fontSize:'11px', fontWeight:700, color:'#8899aa', letterSpacing:'1px', marginBottom:'6px' }}>{dg ? 'VAGUES' : 'MONSTRES DE LA ZONE'}</div>
                  <div style={{ flex:1, overflowY:'auto', minHeight:0 }}>
                    {(dg ? dgSeq : combat.zone?.monsters)?.map((mKey,i) => {
                      const m = MONSTERS[mKey];
                      const isCurrent = dg ? i === combat.dungeon.waveIndex : i === combat.monsterIndex;
                      const isBoss = dg && i === dgSeq.length - 1;
                      return (
                        <div key={`${mKey}-${i}`} style={{ display:'flex', gap:'6px', padding:'5px 8px', marginBottom:'3px', borderRadius:'6px', background: isCurrent ? 'rgba(76,175,80,0.14)' : 'transparent', border: isCurrent ? '1px solid #2d6a2d' : '1px solid transparent', fontSize:'12px', alignItems:'center' }}>
                          <span>{isBoss ? '👑' : m?.icon}</span>
                          <span style={{ flex:1, color: isCurrent ? '#a0e0a0' : '#667788' }}>{m?.name}</span>
                          {isCurrent && <span style={{ fontSize:'10px', color:'#4caf50' }}>◄ en cours</span>}
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <p style={{ color:'#556677', fontSize:'12px' }}>En attente...</p>
              )}
            </div>
          </div>
        )
      )}

      {/* Résultat de donjon */}
      {state.lastDungeonResult && (
        <div className="modal-overlay" onClick={() => dispatch({ type:'CLEAR_DUNGEON_RESULT' })}>
          <div className="modal" style={{ minWidth:'380px', textAlign:'center' }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize:'52px', marginBottom:'4px' }}>{state.lastDungeonResult.icon}</div>
            <div style={{ fontFamily:"'Cinzel', serif", fontSize:'20px', fontWeight:700, letterSpacing:'.04em' }}>
              {state.lastDungeonResult.name} vaincu !
            </div>
            {state.lastDungeonResult.firstTime && (
              <div style={{ display:'inline-block', margin:'8px 0', padding:'3px 12px', borderRadius:'99px', fontSize:'11px', fontWeight:700, color:'#ffd700', background:'#2a2600', border:'1px solid #6a5a00' }}>
                ★ Première victoire
              </div>
            )}
            <div style={{ margin:'12px 0 6px', fontSize:'11px', fontWeight:700, color:'#8899aa', letterSpacing:'1px' }}>BUTIN</div>
            <div style={{ display:'flex', flexDirection:'column', gap:'6px', marginBottom:'14px' }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', fontSize:'14px', color:'#ffd700' }}>
                💰 +{state.lastDungeonResult.gold} or
              </div>
              {state.lastDungeonResult.items.map((it, i) => (
                <div key={i} style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', fontSize:'14px', color: it.unique ? '#ffab40' : '#c0ccd8' }}>
                  <span style={{ fontSize:'18px' }}>{ITEMS[it.item]?.icon}</span>
                  <span>{ITEMS[it.item]?.name} ×{it.qty}</span>
                  {it.unique && <span style={{ fontSize:'10px', color:'#ffab40', border:'1px solid #6a4a00', borderRadius:'5px', padding:'0 5px' }}>UNIQUE</span>}
                </div>
              ))}
            </div>
            <button className="btn btn-green" style={{ width:'100%' }} onClick={() => dispatch({ type:'CLEAR_DUNGEON_RESULT' })}>Continuer</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Equipment bonus panel ──────────────────────────────────────────────────
const STAT_META = {
  attack:    { label:'Attaque',     icon:'⚔️', fmt: v => `+${v}`,                     color:'#ff8a65' },
  defense:   { label:'Défense',     icon:'🛡️', fmt: v => `+${v}`,                     color:'#64b5f6' },
  maxHp:     { label:'PV max',      icon:'❤️', fmt: v => `+${v}`,                     color:'#ef5350' },
  timeMult:  { label:'Vitesse',     icon:'⚡', fmt: v => `${v>0?'+':''}${Math.round(v*100)}%`, color:'#ffd54f' },
  dropBonus: { label:'Bonus drops', icon:'🎁', fmt: v => `+${Math.round(v*100)}%`,    color:'#aed581' },
  xpBonus:   { label:'Bonus XP',    icon:'✨', fmt: v => `+${Math.round(v*100)}%`,    color:'#ce93d8' },
};

const SLOT_BRIEF = [
  { slot:'armor',  label:'Armure',   icon:'🧥' },
  { slot:'shield', label:'Bouclier', icon:'🛡️' },
  { slot:'ring',   label:'Anneau',   icon:'💍' },
  { slot:'weapon', label:'Arme',     icon:'⚔️' },
  { slot:'amulet', label:'Amulette', icon:'📿' },
];

function EquipmentBonusPanel({ equippedFor }) {
  const allEquipped = SLOT_BRIEF
    .map(s => ({ ...s, item: equippedFor(s.slot) }))
    .filter(e => e.item);

  const totalStats = allEquipped.reduce((acc, { item }) => {
    Object.entries(item.stats || {}).forEach(([k, v]) => { acc[k] = (acc[k] || 0) + v; });
    return acc;
  }, {});

  const passives = allEquipped.filter(e => e.item.passiveLabel);

  return (
    <>
      {/* Equipped list */}
      <div className="panel">
        <div className="panel-title">🎽 Équipement actif</div>
        {allEquipped.length === 0
          ? <p style={{ fontSize:'11px', color:'#445566', margin:0 }}>Aucun équipement porté</p>
          : allEquipped.map(({ slot, label, icon: sIcon, item }) => (
            <div key={slot} style={{ display:'flex', gap:'8px', alignItems:'center', padding:'5px 0', borderBottom:'1px solid #1e2a34' }}>
              <span style={{ fontSize:'18px' }}>{item.icon}</span>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:'11px', fontWeight:600, color:'#c0ccd8', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{item.name}</div>
                <div style={{ fontSize:'9px', color:'#556677' }}>{sIcon} {label}</div>
              </div>
            </div>
          ))
        }
      </div>

      {/* Total stats */}
      <div className="panel">
        <div className="panel-title">📊 Statistiques totales</div>
        {Object.keys(totalStats).length === 0
          ? <p style={{ fontSize:'11px', color:'#445566', margin:0 }}>Aucun bonus actif</p>
          : Object.entries(totalStats).map(([k, v]) => {
              const m = STAT_META[k];
              if (!m) return null;
              return (
                <div key={k} className="stat-row">
                  <span className="stat-label">{m.icon} {m.label}</span>
                  <span className="stat-value" style={{ color: m.color, fontWeight:700 }}>{m.fmt(v)}</span>
                </div>
              );
            })
        }
      </div>

      {/* Passive effects */}
      {passives.length > 0 && (
        <div className="panel">
          <div className="panel-title">✨ Effets passifs</div>
          {passives.map(({ slot, item }) => (
            <div key={slot} style={{ display:'flex', alignItems:'flex-start', gap:'6px', padding:'4px 0', borderBottom:'1px solid #1e2a34', fontSize:'11px', color:'#b0ccb0' }}>
              <span style={{ fontSize:'14px', flexShrink:0 }}>{item.icon}</span>
              <span>{item.passiveLabel}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

// ── Auto-eat panel ─────────────────────────────────────────────────────────
function AutoEatPanel({ combat, inventory, upgrades, dispatch }) {
  const [showPicker, setShowPicker] = useState(false);

  const hasAutoEat = upgrades.auto_eat_1 || upgrades.auto_eat_2 || upgrades.auto_eat_3;
  if (!hasAutoEat) return null;

  const threshold = upgrades.auto_eat_3 ? 45 : upgrades.auto_eat_2 ? 35 : 20;
  const configuredId = combat?.autoEatFood || null;
  const configuredItem = configuredId ? ITEMS[configuredId] : null;
  const autoHeal = configuredItem ? Math.floor(configuredItem.hpRestore * 0.67) : null;

  const availableFood = FOOD_ITEMS
    .filter(id => (inventory[id] || 0) > 0 && ITEMS[id]?.isFood)
    .map(id => ({ id, ...ITEMS[id], qty: inventory[id] }));

  return (
    <div className="panel">
      <div className="panel-title">🤖 Auto-manger
        <span style={{ fontSize:'10px', fontWeight:400, color:'#556677', marginLeft:'6px' }}>
          (déclenche sous {threshold}% PV)
        </span>
      </div>

      {/* Configured slot */}
      <div
        style={{
          background: configuredItem ? '#0e1e0e' : '#111820',
          border: `1px solid ${configuredItem ? '#4caf50' : '#2e3a4e'}`,
          borderRadius: '8px', padding: '10px', cursor: 'pointer',
          marginBottom: configuredItem ? '8px' : 0,
          transition: 'border-color 0.15s',
        }}
        onClick={() => setShowPicker(!showPicker)}
      >
        {configuredItem ? (
          <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
            <span style={{ fontSize:'22px' }}>{configuredItem.icon}</span>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:'12px', fontWeight:600, color:'#c0ffc0' }}>{configuredItem.name}</div>
              <div style={{ fontSize:'10px', color:'#8899aa' }}>
                Manuel : ❤️+{configuredItem.hpRestore} &nbsp;·&nbsp; Auto : ❤️+{autoHeal}
              </div>
            </div>
            <span style={{ fontSize:'10px', color:'#ffd700' }}>×{inventory[configuredId] || 0}</span>
            <span
              style={{ color:'#f44336', fontSize:'13px', cursor:'pointer' }}
              onClick={e => { e.stopPropagation(); dispatch({ type:'SET_AUTO_EAT_FOOD', itemId: null }); }}
            >✕</span>
          </div>
        ) : (
          <div style={{ fontSize:'11px', color:'#445566', textAlign:'center', fontStyle:'italic' }}>
            Cliquer pour configurer la nourriture
          </div>
        )}
      </div>

      {configuredItem && (
        <div style={{ fontSize:'10px', color:'#667788', fontStyle:'italic' }}>
          L'auto-manger soigne {autoHeal} PV (67% du manuel).
        </div>
      )}

      {/* Food picker dropdown */}
      {showPicker && (
        <div style={{
          background:'#131b26', border:'1px solid #3a4a5e', borderRadius:'8px',
          padding:'6px', marginTop:'8px', maxHeight:'180px', overflowY:'auto',
        }}>
          {availableFood.length === 0 ? (
            <div style={{ fontSize:'10px', color:'#445566', padding:'8px', textAlign:'center' }}>
              Aucun aliment dans l'inventaire
            </div>
          ) : availableFood.map(item => (
            <div key={item.id}
              style={{
                display:'flex', alignItems:'center', gap:'8px', padding:'6px 8px',
                borderRadius:'5px', cursor:'pointer', marginBottom:'3px',
                background: configuredId === item.id ? '#1a3a1a' : '#1a2332',
                border: `1px solid ${configuredId === item.id ? '#4caf50' : '#2e3a4e'}`,
                fontSize:'11px',
              }}
              onMouseEnter={e => { if (configuredId !== item.id) e.currentTarget.style.background='#243040'; }}
              onMouseLeave={e => { if (configuredId !== item.id) e.currentTarget.style.background='#1a2332'; }}
              onClick={() => {
                dispatch({ type:'SET_AUTO_EAT_FOOD', itemId: item.id });
                setShowPicker(false);
              }}
            >
              <span style={{ fontSize:'18px' }}>{item.icon}</span>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:600 }}>{item.name}</div>
                <div style={{ fontSize:'10px', color:'#66bb6a' }}>❤️+{item.hpRestore} → auto +{Math.floor(item.hpRestore * 0.67)}</div>
              </div>
              <span style={{ color:'#ffd700', fontSize:'10px' }}>×{item.qty}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Beautiful tree SVG ──────────────────────────────────────────────────────
function TreeSVG() {
  const sparkles = [
    {x:148,y:82,d:'0s'},{x:214,y:50,d:'0.6s'},{x:302,y:56,d:'1.1s'},
    {x:358,y:98,d:'1.7s'},{x:122,y:128,d:'2.2s'},{x:388,y:140,d:'0.9s'},
    {x:174,y:162,d:'1.4s'},{x:336,y:158,d:'0.3s'},{x:242,y:38,d:'1.9s'},
    {x:276,y:72,d:'0.4s'},{x:196,y:108,d:'2.6s'},{x:316,y:94,d:'0.7s'},
  ];
  return (
    <svg viewBox="0 0 520 462"
      style={{ position:'absolute', left:'50%', transform:'translateX(-50%)', height:'100%', top:0, pointerEvents:'none' }}>
      <defs>
        <linearGradient id="tgL" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%"   stopColor="#4a2008"/>
          <stop offset="28%"  stopColor="#8b4513"/>
          <stop offset="60%"  stopColor="#c8874a"/>
          <stop offset="85%"  stopColor="#a05020"/>
          <stop offset="100%" stopColor="#5c2a08"/>
        </linearGradient>
        <radialGradient id="sgR" cx="50%" cy="50%">
          <stop offset="0%" stopColor="#000" stopOpacity="0.28"/>
          <stop offset="100%" stopColor="#000" stopOpacity="0"/>
        </radialGradient>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="260" cy="440" rx="150" ry="18" fill="url(#sgR)"/>

      {/* Roots — wide spreading */}
      <path d="M 218 392 C 178 400 124 412 80 408" stroke="#6b3a12" strokeWidth="10" fill="none" strokeLinecap="round"/>
      <path d="M 223 396 C 194 406 163 420 142 433" stroke="#7a4018" strokeWidth="8"  fill="none" strokeLinecap="round"/>
      <path d="M 244 402 C 239 416 233 432 228 448" stroke="#6b3a12" strokeWidth="6"  fill="none" strokeLinecap="round"/>
      <path d="M 276 402 C 281 416 287 432 292 448" stroke="#6b3a12" strokeWidth="6"  fill="none" strokeLinecap="round"/>
      <path d="M 297 396 C 326 406 357 420 378 433" stroke="#7a4018" strokeWidth="8"  fill="none" strokeLinecap="round"/>
      <path d="M 302 392 C 342 400 396 412 440 408" stroke="#6b3a12" strokeWidth="10" fill="none" strokeLinecap="round"/>
      {/* Root highlights */}
      <path d="M 220 390 C 188 396 148 406 112 404" stroke="#d09050" strokeWidth="3"  fill="none" opacity="0.38" strokeLinecap="round"/>
      <path d="M 300 390 C 332 396 372 406 408 404" stroke="#d09050" strokeWidth="3"  fill="none" opacity="0.38" strokeLinecap="round"/>
      {/* Root cross-bark lines */}
      <path d="M 200 394 C 185 400 172 406 162 410" stroke="#4a1a06" strokeWidth="2" fill="none" opacity="0.5" strokeLinecap="round"/>
      <path d="M 320 394 C 335 400 348 406 358 410" stroke="#4a1a06" strokeWidth="2" fill="none" opacity="0.5" strokeLinecap="round"/>

      {/* Main trunk */}
      <path d="M 210 404 C 213 348 217 286 228 208 L 292 208 C 303 286 307 348 310 404 Z" fill="url(#tgL)"/>
      {/* Trunk grooves */}
      <path d="M 222 392 C 225 338 228 274 236 214" stroke="#4a1a06" strokeWidth="3"   fill="none" opacity="0.35" strokeLinecap="round"/>
      <path d="M 240 394 C 242 344 244 284 250 218" stroke="#4a1a06" strokeWidth="1.5" fill="none" opacity="0.2"  strokeLinecap="round"/>
      {/* Trunk highlight */}
      <path d="M 226 398 C 229 342 232 278 240 212" stroke="#e8b070" strokeWidth="6"   fill="none" opacity="0.38" strokeLinecap="round"/>

      {/* Canopy — back to front, multiple green layers */}
      <ellipse cx="260" cy="248" rx="174" ry="94"  fill="#134813"/>
      <ellipse cx="253" cy="200" rx="158" ry="84"  fill="#1a5e1a"/>
      <ellipse cx="262" cy="162" rx="140" ry="76"  fill="#227422"/>
      <ellipse cx="257" cy="124" rx="120" ry="67"  fill="#2b882b"/>
      <ellipse cx="260" cy="90"  rx="100" ry="59"  fill="#389838"/>
      <ellipse cx="258" cy="60"  rx="80"  ry="49"  fill="#44aa44"/>
      <ellipse cx="260" cy="36"  rx="59"  ry="37"  fill="#54ba54"/>
      <ellipse cx="260" cy="17"  rx="40"  ry="25"  fill="#66cc66"/>

      {/* 3D highlight bubbles on canopy */}
      <ellipse cx="190" cy="105" rx="32" ry="20" fill="#7ae07a" opacity="0.30"/>
      <ellipse cx="318" cy="120" rx="26" ry="16" fill="#7ae07a" opacity="0.26"/>
      <ellipse cx="162" cy="172" rx="23" ry="14" fill="#70d870" opacity="0.20"/>
      <ellipse cx="352" cy="180" rx="21" ry="13" fill="#70d870" opacity="0.22"/>
      <ellipse cx="220" cy="56"  rx="21" ry="13" fill="#90e890" opacity="0.36"/>
      <ellipse cx="298" cy="64"  rx="17" ry="10" fill="#90e890" opacity="0.31"/>
      <ellipse cx="260" cy="22"  rx="19" ry="12" fill="#a8f0a8" opacity="0.40"/>
      <ellipse cx="232" cy="95"  rx="14" ry="9"  fill="#80e080" opacity="0.20"/>
      <ellipse cx="286" cy="88"  rx="12" ry="7"  fill="#80e080" opacity="0.18"/>

      {/* Dark leaf depth dots */}
      <circle cx="170" cy="140" r="5" fill="#0e3a0e" opacity="0.18"/>
      <circle cx="348" cy="152" r="4" fill="#0e3a0e" opacity="0.16"/>
      <circle cx="138" cy="210" r="4" fill="#0e3a0e" opacity="0.14"/>
      <circle cx="382" cy="218" r="3" fill="#0e3a0e" opacity="0.14"/>

      {/* Firefly sparkles */}
      {sparkles.map((s,i) => (
        <g key={i}>
          <circle cx={s.x} cy={s.y} r="3.5" fill="#ffd700" opacity="0">
            <animate attributeName="opacity" values="0;0.9;0.15;0.85;0" dur="3.2s" begin={s.d} repeatCount="indefinite"/>
            <animate attributeName="cy" values={`${s.y};${s.y-11};${s.y}`} dur="3.2s" begin={s.d} repeatCount="indefinite"/>
          </circle>
          <circle cx={s.x} cy={s.y} r="1.5" fill="#fffde0" opacity="0">
            <animate attributeName="opacity" values="0;0.8;0;0.7;0" dur="3.2s" begin={s.d} repeatCount="indefinite"/>
          </circle>
        </g>
      ))}
    </svg>
  );
}

// ── Slot card component ────────────────────────────────────────────────────
function SlotCard({ slot, label, icon, equipped, equipable, dispatch, isOpen, onOpen, onClose, cardStyle }) {
  return (
    <div style={{ position:'absolute', width:'140px', zIndex: isOpen ? 30 : 10, ...cardStyle }}>
      {/* Main card */}
      <div
        style={{
          background: equipped ? 'rgba(12,36,12,0.93)' : 'rgba(13,19,30,0.90)',
          border:`1px solid ${equipped ? '#4caf50' : '#3a4a5e'}`,
          borderRadius:'8px',
          padding:'8px 10px',
          cursor:'pointer',
          backdropFilter:'blur(6px)',
          boxShadow: equipped ? '0 0 10px rgba(76,175,80,0.35)' : '0 2px 10px rgba(0,0,0,0.5)',
          transition:'border-color 0.15s',
        }}
        onClick={onOpen}
      >
        <div style={{ display:'flex', alignItems:'center', gap:'5px', marginBottom: equipped ? '5px' : 0 }}>
          <span style={{ fontSize:'13px' }}>{icon}</span>
          <span style={{ fontSize:'9px', color:'#8899aa', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.8px' }}>{label}</span>
        </div>
        {equipped ? (
          <div style={{ display:'flex', alignItems:'center', gap:'5px' }}>
            <span style={{ fontSize:'18px' }}>{equipped.icon}</span>
            <span style={{ fontSize:'10px', fontWeight:600, color:'#c0ffc0', flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              {equipped.name}
            </span>
            <span
              style={{ color:'#f44336', cursor:'pointer', fontSize:'13px', flexShrink:0, lineHeight:1 }}
              onClick={e => { e.stopPropagation(); dispatch({ type:'UNEQUIP_ITEM', slot }); }}
            >✕</span>
          </div>
        ) : (
          <div style={{ fontSize:'10px', color:'#445566', fontStyle:'italic' }}>Vide — cliquer</div>
        )}
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div
          style={{
            position:'absolute', top:'108%', left:0, zIndex:40,
            background:'#131b26', border:'1px solid #3a4a5e', borderRadius:'8px',
            padding:'6px', width:'200px', maxHeight:'230px', overflowY:'auto',
            boxShadow:'0 6px 20px rgba(0,0,0,0.7)',
          }}
          onClick={e => e.stopPropagation()}
        >
          {equipable.length === 0 ? (
            <div style={{ fontSize:'10px', color:'#445566', padding:'8px', textAlign:'center' }}>
              Aucun équipement disponible
            </div>
          ) : equipable.map(item => {
            const statsStr = Object.entries(item.stats||{}).map(([k,v]) => `${v>0?'+':''}${v} ${k}`).join('  ');
            return (
              <div key={item.id}
                style={{ display:'flex', alignItems:'center', gap:'7px', padding:'6px 8px', borderRadius:'5px', cursor:'pointer', marginBottom:'3px', background:'#1a2332', border:'1px solid #2e3a4e', fontSize:'11px' }}
                onMouseEnter={e => e.currentTarget.style.background='#243040'}
                onMouseLeave={e => e.currentTarget.style.background='#1a2332'}
                onClick={() => { dispatch({ type:'EQUIP_ITEM', itemId:item.id }); onClose(); }}
              >
                <span style={{ fontSize:'18px' }}>{item.icon}</span>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'6px' }}>
                    <span style={{ fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{item.name}</span>
                    {item.combatType && <TypeBadge type={item.combatType} />}
                  </div>
                  {statsStr && <div style={{ fontSize:'10px', color:'#66bb6a' }}>{statsStr}</div>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Small player tree (in combat view) ─────────────────────────────────────
// ── Grille des monstres d'une zone + leurs drops (% de chance) ──────────────
function ZoneMonsters({ zone }) {
  return (
    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(260px, 1fr))', gap:'10px' }}>
      {zone.monsters.map(mKey => {
        const m = MONSTERS[mKey];
        if (!m) return null;
        return (
          <div key={mKey} style={{ background:'rgba(0,0,0,0.22)', border:'1px solid var(--border)', borderRadius:'8px', padding:'12px' }}>
            <div style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:'10px' }}>
              <span style={{ fontSize:'32px' }}>{m.icon}</span>
              <div>
                <div style={{ fontWeight:700, fontSize:'14px', display:'flex', alignItems:'center', gap:'6px' }}>{m.name} <TypeBadge type={m.combatType} /></div>
                <div style={{ fontSize:'11px', color:'#8899aa' }}>❤️ {m.maxHp} · ⚔️ {m.attack} · 🛡️ {m.defense} · ✨ {m.xp} · 💰 {m.gold}</div>
              </div>
            </div>
            <div style={{ fontSize:'10px', fontWeight:700, color:'#66788c', letterSpacing:'0.5px', marginBottom:'6px' }}>DROPS</div>
            {(m.drops && m.drops.length) ? m.drops.map((d,i) => {
              const it = ITEMS[d.item];
              const pct = Math.round(d.chance * 100);
              return (
                <div key={i} style={{ display:'flex', alignItems:'center', gap:'8px', padding:'4px 0', fontSize:'12px' }}>
                  <span style={{ fontSize:'16px' }}>{it?.icon || '❓'}</span>
                  <span style={{ flex:1 }}>{it?.name || d.item}{d.qty > 1 ? ` ×${d.qty}` : ''}</span>
                  <span style={{ fontFamily:'monospace', fontWeight:700, color: pct >= 50 ? '#66bb6a' : pct >= 20 ? '#ffab40' : '#8899aa' }}>{pct}%</span>
                </div>
              );
            }) : <div style={{ fontSize:'11px', color:'#556677' }}>Aucun butin.</div>}
          </div>
        );
      })}
    </div>
  );
}

// Pastille générique offense/défense.
function MatchupChip({ icon, label, tone }) {
  const cfg = tone > 0 ? { c:'#66bb6a', bg:'#16281c', s:'▲' }
            : tone < 0 ? { c:'#f2564a', bg:'#2a1414', s:'▼' }
            :            { c:'#8899aa', bg:'rgba(0,0,0,0.25)', s:'=' };
  return (
    <span style={{ fontSize:'11px', fontWeight:700, color:cfg.c, background:cfg.bg, border:`1px solid ${cfg.c}55`, borderRadius:'99px', padding:'2px 9px' }}>
      {icon} {cfg.s} {label}
    </span>
  );
}

// Offense : arme du joueur vs monstre → dégâts infligés.
function AdvantageChip({ playerType, monsterType }) {
  if (!playerType) return <span style={{ fontSize:'11px', color:'#556677' }}>⚔️ arme sans type</span>;
  const adv = typeAdvantage(playerType, monsterType);
  return <MatchupChip icon="⚔️" tone={adv} label={adv > 0 ? 'Avantage' : adv < 0 ? 'Désavantage' : 'Neutre'} />;
}

// Défense : armure + bouclier du joueur vs monstre → dégâts subis.
function DefenseChip({ armorType, shieldType, monsterType }) {
  if (!armorType && !shieldType) return <span style={{ fontSize:'11px', color:'#556677' }}>🛡️ sans type</span>;
  const score = defenseAdvantage(armorType, shieldType, monsterType);
  return <MatchupChip icon="🛡️" tone={score} label={score > 0 ? 'Résiste' : score < 0 ? 'Vulnérable' : 'Neutre'} />;
}

// Légende du triangle des types.
function TypeTriangleLegend() {
  return (
    <div className="panel">
      <div className="panel-title">🔺 Triangle des types</div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'6px', flexWrap:'wrap' }}>
        <TypeBadge type="foudre" /> <span style={{ color:'#556677' }}>▶</span>
        <TypeBadge type="eau" /> <span style={{ color:'#556677' }}>▶</span>
        <TypeBadge type="terre" /> <span style={{ color:'#556677' }}>↺</span>
      </div>
      <div style={{ fontSize:'11px', color:'#66788c', marginTop:'10px', textAlign:'center', lineHeight:1.5 }}>
        Chaque type bat celui qu'il désigne.<br/>
        ⚔️ <b>Arme</b> vs monstre → <span style={{ color:'#66bb6a' }}>+30% dégâts infligés</span> (ou −25% si désavantage).<br/>
        🛡️ <b>Armure + bouclier</b> vs monstre → <span style={{ color:'#66bb6a' }}>−25% dégâts subis</span> (ou +30% si vulnérable).<br/>
        <span style={{ color:'#556677' }}>Les 2 pièces défensives comptent (moyenne).</span>
      </div>
    </div>
  );
}

function PlayerTree({ hp, maxHp }) {
  const pct = maxHp > 0 ? hp/maxHp : 1;
  const col = pct > 0.6 ? '#2d8a2d' : pct > 0.3 ? '#8a6a2d' : '#8a2d2d';
  const sparks = [{cx:44,cy:18,d:'0s'},{cx:56,cy:24,d:'0.4s'},{cx:38,cy:30,d:'0.8s'},{cx:62,cy:20,d:'1.2s'},{cx:50,cy:12,d:'1.6s'}];
  return (
    <svg width="100" height="90" viewBox="0 0 100 90" style={{ display:'block', margin:'0 auto' }}>
      <rect x="44" y="56" width="12" height="30" rx="4" fill="#6b3a1f"/>
      <rect x="46" y="58" width="4"  height="26" rx="2" fill="#8b5a2b" opacity="0.5"/>
      <path d="M44 84 Q36 90 28 88" stroke="#6b3a1f" strokeWidth="3" fill="none" strokeLinecap="round"/>
      <path d="M56 84 Q64 90 72 88" stroke="#6b3a1f" strokeWidth="3" fill="none" strokeLinecap="round"/>
      <ellipse cx="50" cy="52" rx="22" ry="14" fill={col} opacity="0.7"/>
      <ellipse cx="50" cy="42" rx="18" ry="13" fill={col} opacity="0.85"/>
      <ellipse cx="50" cy="30" rx="14" ry="12" fill={col}/>
      <ellipse cx="50" cy="20" rx="10" ry="9"  fill={col}/>
      {pct > 0.4 && sparks.map((s,i) => (
        <circle key={i} cx={s.cx} cy={s.cy} r="2.5" fill="#ffd700" opacity="0.9">
          <animate attributeName="opacity" values="0.9;0.1;0.9" dur="1.8s" begin={s.d} repeatCount="indefinite"/>
          <animate attributeName="r"       values="2.5;1.5;2.5" dur="1.8s" begin={s.d} repeatCount="indefinite"/>
        </circle>
      ))}
    </svg>
  );
}
