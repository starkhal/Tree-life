import { useGame } from '../state/GameContext';
import { SECTIONS } from '../data/gameData';

const NAV_ITEMS = {
  arbre:      { name: 'Mon Arbre',  icon: '🌳' },
  magasin:    { name: 'Boutique',   icon: '💰' },
  tresorerie: { name: 'Trésorerie', icon: '🏦' },
  inventaire: { name: 'Inventaire', icon: '🎒' },
  booster:    { name: 'Boosters',   icon: '🎴' },
  compagnons: { name: 'Compagnons', icon: '🐾' },
};

export default function Sidebar({ activeView, setActiveView }) {
  const { state } = useGame();

  return (
    <div className="sidebar" style={{
      width: '260px',
      minWidth: '260px',
      background: '#1e2533',
      borderRight: '1px solid #2e3a4e',
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {SECTIONS.map(section => (
        <div key={section.id}>
          <div style={{
            padding: '11px 14px 5px',
            fontSize: '11px',
            fontWeight: 800,
            letterSpacing: '1.5px',
            color: '#556677',
            textTransform: 'uppercase',
          }}>
            {section.label}
          </div>

          {section.items.map(itemId => {
            if (section.id === 'navigation') {
              const nav = NAV_ITEMS[itemId];
              return (
                <SidebarItem
                  key={itemId}
                  id={itemId}
                  icon={nav.icon}
                  name={nav.name}
                  active={activeView === itemId}
                  locked={false}
                  onClick={() => setActiveView(itemId)}
                />
              );
            }

            const skill = state.skills[itemId];
            if (!skill) return null;
            return (
              <SidebarItem
                key={itemId}
                id={itemId}
                icon={skill.icon}
                img={skill.img}
                name={skill.name}
                level={skill.level}
                active={activeView === itemId}
                locked={!skill.unlocked}
                unlockLevel={skill.unlockLevel}
                hasActiveAction={!!state.activeActions[itemId]}
                onClick={() => { if (skill.unlocked) setActiveView(itemId); }}
              />
            );
          })}
        </div>
      ))}

      {/* Reset save */}
      <div style={{ marginTop: 'auto', padding: '10px', borderTop: '1px solid #2e3a4e' }}>
        <button
          className="btn btn-red"
          style={{ width: '100%', fontSize: '13px' }}
          onClick={() => {
            if (confirm('Effacer toute la sauvegarde ?')) {
              localStorage.removeItem('melvor_clone_save');
              location.reload();
            }
          }}
        >
          🗑️ Réinitialiser
        </button>
      </div>
    </div>
  );
}

function SidebarItem({ id, icon, img, name, level, active, locked, unlockLevel, hasActiveAction, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '10px 14px',
        cursor: locked ? 'not-allowed' : 'pointer',
        background: active ? '#1a3a1a' : 'transparent',
        borderLeft: active ? '3px solid #4caf50' : '3px solid transparent',
        borderRight: 'none',
        borderTop: 'none',
        borderBottom: 'none',
        opacity: locked ? 0.45 : 1,
        gap: '11px',
        transition: 'background 0.1s',
        userSelect: 'none',
      }}
      onMouseEnter={e => { if (!active && !locked) e.currentTarget.style.background = '#252d3d'; }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
    >
      <span style={{ width: '36px', minWidth: '36px', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {locked ? (
          <span style={{ fontSize: '18px' }}>🔒</span>
        ) : img ? (
          <img src={img} alt={name} style={{ width: '36px', height: '36px', objectFit: 'contain' }} />
        ) : (
          <span style={{ fontSize: '21px' }}>{icon}</span>
        )}
      </span>
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <div style={{
          fontSize: '15px',
          fontWeight: 700,
          color: active ? '#a0e0a0' : '#c0ccd8',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}>
          {name}
        </div>
        {level !== undefined && (
          <div style={{ fontSize: '12px', color: locked ? '#445566' : '#667788' }}>
            {locked ? `Niv. ${unlockLevel} requis` : `Niv. ${level}/99`}
          </div>
        )}
      </div>
      {hasActiveAction && (
        <span style={{
          width: '7px', height: '7px', borderRadius: '50%',
          background: '#4caf50', flexShrink: 0,
          boxShadow: '0 0 4px #4caf50',
          animation: 'pulse 1.5s infinite',
        }} />
      )}
    </div>
  );
}
