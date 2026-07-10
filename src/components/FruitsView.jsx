import { useGame } from '../state/GameContext';
import { HARVEST_ACTIONS, ITEMS, masteryLevelFromXp, masteryDoubleChance, masteryXpForLevel, MASTERY_MAX_LEVEL } from '../data/gameData';

const LABEL_COLORS = {
  Commun:     { bg: '#1a2a1a', border: '#2d5a2d', color: '#66bb6a' },
  Rare:       { bg: '#1a1a2a', border: '#2d2d6a', color: '#6688ff' },
  Légendaire: { bg: '#2a1a0a', border: '#6a4a0a', color: '#ffd700' },
};

const FRUIT_ITEMS = [
  'baie', 'graine_de_baie', 'baie_rare',
  'pomme', 'graine_de_pomme', 'pomme_doree',
  'fruit_acidule', 'graine_acidulee', 'fruit_rare',
  'fruit_cristallise', 'graine_cristallisee', 'essence_de_fruit',
  'fruit_celeste', 'graine_celeste', 'ambroisie',
  'fruit_divin', 'graine_divine', 'nectar_divin',
  'fruit_eternel', 'graine_eternelle', 'essence_eternite',
];

export default function FruitsView() {
  const { state, dispatch } = useGame();
  const skillId = 'fruits';
  const skill = state.skills[skillId];
  const actions = HARVEST_ACTIONS[skillId] || [];
  const activeAction = state.activeActions[skillId];
  const progress = state.actionProgress[skillId] || 0;
  const skillMastery = (state.mastery || {})[skillId] || {};

  if (!skill) return null;

  const handleClick = (action) => {
    if (skill.level < action.levelRequired) return;
    if (activeAction?.id === action.id) {
      dispatch({ type: 'STOP_ACTION', skillId });
    } else {
      dispatch({
        type: 'START_ACTION', skillId,
        actionData: { id: action.id, xpPerAction: action.xpPerAction, duration: action.timeSeconds, drops: action.drops },
      });
    }
  };

  const activeActionData = actions.find(a => a.id === activeAction?.id);

  return (
    <div>
      <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 700 }}>{skill.icon} {skill.name}</h2>
        {activeAction && (
          <button className="btn btn-red" onClick={() => dispatch({ type: 'STOP_ACTION', skillId })}>⏹ Arrêter</button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '14px' }}>

        {/* Fruit cards grid */}
        <div className="skill-grid">
          {actions.map(action => {
            const locked = skill.level < action.levelRequired;
            const isActive = activeAction?.id === action.id;
            const mXp = skillMastery[action.id] || 0;
            const mLevel = masteryLevelFromXp(mXp);
            const mIsMax = mLevel >= MASTERY_MAX_LEVEL;
            const mFloor = masteryXpForLevel(mLevel);
            const mNext = mIsMax ? mFloor : masteryXpForLevel(mLevel + 1);
            const mPct = mIsMax ? 1 : Math.min(1, (mXp - mFloor) / (mNext - mFloor));
            const dblPct = Math.round(masteryDoubleChance(mLevel) * 100);
            return (
              <div
                key={action.id}
                className={`skill-card ${isActive ? 'active' : ''} ${locked ? 'locked' : ''}`}
                onClick={!locked ? () => handleClick(action) : undefined}
              >
                {/* Drop chances — Melvor style */}
                {!locked && action.drops && (
                  <div style={{ marginBottom: '8px' }}>
                    {action.drops.map(d => {
                      const style = LABEL_COLORS[d.label] || LABEL_COLORS.Commun;
                      return (
                        <div key={d.item} style={{
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                          background: style.bg, border: `1px solid ${style.border}`,
                          borderRadius: '3px', padding: '3px 7px', marginBottom: '3px', fontSize: '12px',
                        }}>
                          <span style={{ color: style.color, fontWeight: 700 }}>{d.label}</span>
                          <span style={{ color: style.color }}>{Math.round(d.chance * 100)}%</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="skill-card-icon" style={{ fontSize: '44px', textAlign: 'center', opacity: locked ? 0.3 : 1 }}>
                  {action.icon}
                </div>
                <div className="skill-card-name" style={{ textAlign: 'center', marginTop: '4px', opacity: locked ? 0.35 : 1 }}>
                  {action.name}
                </div>
                <div className="skill-card-xp" style={{ textAlign: 'center', marginTop: '4px', opacity: locked ? 0.3 : 1 }}>
                  {action.xpPerAction} XP / ⏱ {action.timeSeconds}s
                </div>
                {isActive && (
                  <div style={{ marginTop: '5px' }}>
                    <div className="progress-bar progress-green">
                      <div className="progress-bar-fill" style={{ width: `${progress * 100}%` }} />
                    </div>
                  </div>
                )}
                {!locked && (
                  <div style={{ marginTop: '6px' }} title={`Maîtrise ${mLevel}/99 — +${dblPct}% de chance de double production`}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: '#c9a227', marginBottom: '2px' }}>
                      <span>🏅 Maît. {mLevel}</span>
                      <span style={{ color: '#8899aa' }}>+{dblPct}% ×2</span>
                    </div>
                    <div style={{ height: '3px', background: '#0a1018', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${mPct * 100}%`, background: mIsMax ? '#ffd700' : '#c9a227' }} />
                    </div>
                  </div>
                )}
                {locked && <div className="skill-card-locked-banner">Niveau {action.levelRequired}</div>}
              </div>
            );
          })}
        </div>

        {/* Right sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* Active zone detail */}
          <div className="panel">
            <div className="panel-title">Drops de la zone active</div>
            {activeActionData ? (
              <div>
                <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '10px' }}>
                  {activeActionData.icon} {activeActionData.name}
                </div>
                {activeActionData.drops?.map(d => {
                  const style = LABEL_COLORS[d.label] || LABEL_COLORS.Commun;
                  return (
                    <div key={d.item} style={{
                      display: 'flex', alignItems: 'center', gap: '10px',
                      padding: '8px', marginBottom: '6px',
                      background: style.bg, border: `1px solid ${style.border}`,
                      borderRadius: '4px', fontSize: '14px',
                    }}>
                      <span style={{ fontSize: '28px' }}>{ITEMS[d.item]?.icon}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600 }}>{ITEMS[d.item]?.name}</div>
                        <div style={{ fontSize: '12px', color: style.color, fontWeight: 700 }}>{d.label}</div>
                      </div>
                      <span style={{ fontWeight: 700, color: style.color }}>{Math.round(d.chance * 100)}%</span>
                    </div>
                  );
                })}
                <div style={{ marginTop: '8px' }}>
                  <div className="progress-bar progress-green" style={{ height: '6px' }}>
                    <div className="progress-bar-fill" style={{ width: `${progress * 100}%` }} />
                  </div>
                </div>
              </div>
            ) : (
              <p style={{ color: '#556677', fontSize: '12px' }}>Sélectionnez une zone de récolte.</p>
            )}
          </div>

          {/* Inventory */}
          <div className="panel">
            <div className="panel-title">Fruits récoltés</div>
            {FRUIT_ITEMS.map(itemId => {
              const qty = state.inventory[itemId] || 0;
              if (qty === 0) return null;
              const item = ITEMS[itemId];
              return (
                <div key={itemId} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 0', fontSize: '14px', borderBottom: '1px solid #2e3a4e' }}>
                  <span style={{ fontSize: '24px' }}>{item?.icon}</span>
                  <span style={{ flex: 1 }}>{item?.name}</span>
                  <span style={{ color: '#ffd700', fontWeight: 700 }}>×{qty}</span>
                </div>
              );
            })}
            {FRUIT_ITEMS.every(id => !state.inventory[id]) && (
              <p style={{ color: '#556677', fontSize: '12px' }}>Aucun fruit en stock.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
