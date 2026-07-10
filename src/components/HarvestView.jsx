import { useGame } from '../state/GameContext';
import { HARVEST_ACTIONS, ITEMS, masteryLevelFromXp, masteryDoubleChance, masteryXpForLevel, MASTERY_MAX_LEVEL } from '../data/gameData';

export default function HarvestView({ skillId }) {
  const { state, dispatch } = useGame();
  const skill = state.skills[skillId];
  const actions = HARVEST_ACTIONS[skillId] || [];
  const skillMastery = (state.mastery || {})[skillId] || {};

  const isPhoto    = skillId === 'photosynthese';
  const hasDualSlot = isPhoto && !!state.upgrades?.photo_double;

  const activeAction  = state.activeActions[skillId];
  const progress      = state.actionProgress[skillId] || 0;
  const activeAction2 = hasDualSlot ? state.activeActions['photosynthese_2'] : null;
  const progress2     = hasDualSlot ? (state.actionProgress['photosynthese_2'] || 0) : 0;

  if (!skill) return null;

  const allDropItemIds = [...new Set(
    actions.flatMap(a =>
      a.drops ? a.drops.map(d => d.item) : (a.drop ? [a.drop.item] : [])
    )
  )];
  const inventory = state.inventory || {};

  const makeActionData = (action) => ({
    id: action.id,
    xpPerAction: action.xpPerAction,
    duration: action.timeSeconds,
    drop: action.drop,
    drops: action.drops,
  });

  // Clic sur une carte — logique unifiée
  const handleClick = (action) => {
    if (skill.level < action.levelRequired) return;

    const inSlot1 = activeAction?.id === action.id;
    const inSlot2 = hasDualSlot && activeAction2?.id === action.id;

    if (inSlot1) {
      // Déjà en slot 1 → on l'arrête
      dispatch({ type: 'STOP_ACTION', skillId });
    } else if (inSlot2) {
      // Déjà en slot 2 → on l'arrête
      dispatch({ type: 'STOP_ACTION', skillId: 'photosynthese_2' });
    } else if (!hasDualSlot) {
      // Compétence normale : remplace directement l'action en cours
      dispatch({ type: 'START_ACTION', skillId, actionData: makeActionData(action) });
    } else {
      // Photosynthèse double slot
      if (!activeAction) {
        // Slot 1 libre → slot 1
        dispatch({ type: 'START_ACTION', skillId, actionData: makeActionData(action) });
      } else if (!activeAction2) {
        // Slot 2 libre → slot 2
        dispatch({ type: 'START_ACTION', skillId: 'photosynthese_2', actionData: makeActionData(action) });
      } else {
        // Les deux pleins → remplace le slot 1 (le plus ancien), slot 2 conservé
        dispatch({ type: 'START_ACTION', skillId, actionData: makeActionData(action) });
      }
    }
  };

  const anyActive = activeAction || activeAction2;

  return (
    <div>
      <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <h2 style={{ fontSize: '16px', fontWeight: 700 }}>{skill.icon} {skill.name}</h2>
        {hasDualSlot && (
          <span style={{ fontSize: '10px', background: '#1a3a2a', border: '1px solid #4caf50', borderRadius: '4px', padding: '2px 8px', color: '#4caf50', fontWeight: 700 }}>
            ×2 SLOTS
          </span>
        )}
        {anyActive && (
          <button className="btn btn-red" style={{ fontSize: '11px' }} onClick={() => {
            dispatch({ type: 'STOP_ACTION', skillId });
            if (hasDualSlot) dispatch({ type: 'STOP_ACTION', skillId: 'photosynthese_2' });
          }}>
            ⏹ Arrêter tout
          </button>
        )}
      </div>

      {/* Barres actives */}
      {activeAction && (
        <ActiveBar
          action={actions.find(a => a.id === activeAction.id)}
          progress={progress}
          label={hasDualSlot ? 'Slot 1' : null}
          onStop={() => dispatch({ type: 'STOP_ACTION', skillId })}
        />
      )}
      {hasDualSlot && activeAction2 && (
        <ActiveBar
          action={actions.find(a => a.id === activeAction2.id)}
          progress={progress2}
          label="Slot 2"
          onStop={() => dispatch({ type: 'STOP_ACTION', skillId: 'photosynthese_2' })}
        />
      )}


      <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="skill-grid">
            {actions.map(action => {
              const locked  = skill.level < action.levelRequired;
              const inSlot1 = activeAction?.id === action.id;
              const inSlot2 = hasDualSlot && activeAction2?.id === action.id;
              return (
                <ActionCard
                  key={action.id}
                  action={action}
                  locked={locked}
                  inSlot1={inSlot1}
                  inSlot2={inSlot2}
                  showSlotLabel={hasDualSlot}
                  progress={inSlot1 ? progress : inSlot2 ? progress2 : 0}
                  masteryXp={skillMastery[action.id] || 0}
                  onClick={() => handleClick(action)}
                />
              );
            })}
          </div>
        </div>

        {/* Inventaire */}
        <div style={{ width: '260px', flexShrink: 0 }}>
          <div className="panel" style={{ padding: '16px' }}>
            <div className="panel-title" style={{ marginBottom: '12px', fontSize: '15px' }}>
              🎒 Ressources récoltées
            </div>
            {allDropItemIds.length === 0 ? (
              <p style={{ fontSize: '13px', color: '#445566', textAlign: 'center' }}>Aucune ressource</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                {allDropItemIds.map(itemId => {
                  const item = ITEMS[itemId];
                  const qty  = inventory[itemId] || 0;
                  return (
                    <div key={itemId} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '7px 9px', borderRadius: '5px',
                      background: qty > 0 ? '#0e1a0e' : '#0e1218',
                      border: `1px solid ${qty > 0 ? '#2d5a2d' : '#1e2a3a'}`,
                      opacity: qty > 0 ? 1 : 0.5,
                    }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {item?.img
                          ? <img src={item.img} alt={item.name} style={{ height: '30px', width: 'auto', maxWidth: '44px', objectFit: 'contain' }} />
                          : <span style={{ fontSize: '16px' }}>{item?.icon || '❓'}</span>
                        }
                        <span style={{ fontSize: '13px', color: '#8899aa' }}>{item?.name || itemId}</span>
                      </span>
                      <span style={{ fontSize: '15px', fontWeight: 700, color: qty > 0 ? '#a0d060' : '#445566' }}>
                        {qty}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ActiveBar({ action, progress, label, onStop }) {
  return (
    <div style={{
      background: '#1e3a1e', border: '1px solid #2d6a2d', borderRadius: '6px',
      padding: '10px 14px', marginBottom: '10px',
      display: 'flex', alignItems: 'center', gap: '12px',
    }}>
      {label && (
        <span style={{ fontSize: '9px', fontWeight: 800, color: '#4caf50', letterSpacing: '1px', background: '#0e2a0e', borderRadius: '4px', padding: '2px 6px', whiteSpace: 'nowrap' }}>
          {label}
        </span>
      )}
      {action?.img
        ? <img src={action.img} alt={action.name} style={{ height: '32px', width: 'auto', maxWidth: '48px', objectFit: 'contain' }} />
        : <span style={{ fontSize: '18px' }}>{action?.icon || '⚙️'}</span>
      }
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>{action?.name}</div>
        <div className="progress-bar progress-green" style={{ height: '8px' }}>
          <div className="progress-bar-fill" style={{ width: `${progress * 100}%` }} />
        </div>
      </div>
      <span style={{ fontSize: '11px', color: '#8899aa', fontFamily: 'monospace' }}>{Math.round(progress * 100)}%</span>
      <button className="btn btn-red" style={{ fontSize: '10px', padding: '2px 8px' }} onClick={onStop}>⏹</button>
    </div>
  );
}

function ActionCard({ action, locked, inSlot1, inSlot2, showSlotLabel, progress, masteryXp = 0, onClick }) {
  const isActive  = inSlot1 || inSlot2;
  const slotLabel = showSlotLabel ? (inSlot1 ? 'Slot 1' : inSlot2 ? 'Slot 2' : null) : null;
  const mLevel    = masteryLevelFromXp(masteryXp);
  const mIsMax    = mLevel >= MASTERY_MAX_LEVEL;
  const mFloor    = masteryXpForLevel(mLevel);
  const mNext     = mIsMax ? mFloor : masteryXpForLevel(mLevel + 1);
  const mPct      = mIsMax ? 1 : Math.min(1, (masteryXp - mFloor) / (mNext - mFloor));
  const dblPct    = Math.round(masteryDoubleChance(mLevel) * 100);

  return (
    <div
      className={`skill-card ${isActive ? 'active' : ''} ${locked ? 'locked' : ''}`}
      onClick={!locked ? onClick : undefined}
      style={{ cursor: locked ? 'not-allowed' : 'pointer' }}
    >
      <div className="skill-card-header">
        <div style={{ display: 'flex', gap: '6px', fontSize: '10px', color: '#8899aa' }}>
          <span>🏆</span>
          <span>🎖️</span>
        </div>
        {/* Indicateur de slot */}
        {slotLabel ? (
          <span style={{
            fontSize: '9px', fontWeight: 800, color: '#4caf50',
            background: '#0e2a0e', borderRadius: '4px', padding: '1px 5px',
            letterSpacing: '0.5px',
          }}>
            {slotLabel}
          </span>
        ) : (
          isActive && (
            <span style={{
              width: '8px', height: '8px', borderRadius: '50%',
              background: '#4caf50', display: 'inline-block',
              boxShadow: '0 0 5px #4caf50',
            }} />
          )
        )}
      </div>

      <div className="skill-card-icon" style={{ fontSize: '48px', opacity: locked ? 0.35 : 1 }}>
        {action.img
          ? <img src={action.img} alt={action.name} style={{ height: '96px', width: 'auto', maxWidth: '100%', objectFit: 'contain' }} />
          : action.icon}
      </div>

      <div className="skill-card-name" style={{ textAlign: 'center', opacity: locked ? 0.4 : 1 }}>
        {action.name}
      </div>

      <div className="skill-card-xp" style={{ textAlign: 'center', marginTop: '4px', opacity: locked ? 0.35 : 1 }}>
        {action.xpPerAction} XP / ⏱ {action.timeSeconds}s
      </div>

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

      {isActive && (
        <div style={{ marginTop: '6px' }}>
          <div className="progress-bar progress-green">
            <div className="progress-bar-fill" style={{ width: `${progress * 100}%` }} />
          </div>
        </div>
      )}

      {locked && (
        <div className="skill-card-locked-banner">
          Niveau {action.levelRequired}
        </div>
      )}
    </div>
  );
}
