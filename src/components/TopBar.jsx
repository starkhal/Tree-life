import { useGame } from '../state/GameContext';
import { xpForNextLevel } from '../data/gameData';

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

export default function TopBar({ activeView, setActiveView }) {
  const { state, dispatch } = useGame();

  const handleSave = () => localStorage.setItem('melvor_clone_save', JSON.stringify(state));

  const skill = state.skills[activeView];
  const isSkillView = !!skill;
  const skillXp = skill?.xp || 0;
  const skillLevel = skill?.level || 1;
  const nextXp = xpForNextLevel(skillLevel);
  const xpProgress = nextXp === Infinity ? 100 : Math.min(100, (skillXp / nextXp) * 100);

  return (
    <div style={{ background: '#1a2332', borderBottom: '1px solid #2e3a4e', flexShrink: 0 }}>

      {/* ── Main topbar ─────────────────────────────────────────────────── */}
      <div style={{
        background: 'linear-gradient(to bottom, #2d6a2d, #1e4a1e)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 12px',
        height: '46px',
        gap: '10px',
      }}>
        {/* Logo */}
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '7px', cursor: 'pointer', flexShrink: 0 }}
          onClick={() => setActiveView('photosynthese')}
        >
          <span style={{ fontSize: '22px' }}>🌳</span>
          <div>
            <div style={{ fontWeight: 800, fontSize: '12px', color: '#fff', lineHeight: '1.1' }}>ARBRE ÉVOLUTION</div>
            <div style={{ fontSize: '9px', color: '#90c090', letterSpacing: '1px' }}>IDLE RPG</div>
          </div>
        </div>

        {/* Center: active skill name */}
        <div style={{ flex: 1, textAlign: 'center' }}>
          {isSkillView && (
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#fff' }}>
              {skill.icon} {skill.name}
              <span style={{ fontSize: '11px', fontWeight: 400, color: '#a0d0a0', marginLeft: '8px' }}>
                Niv. {skillLevel}
              </span>
            </span>
          )}
          {!isSkillView && (
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#ccc' }}>
              {activeView === 'banque' ? '🏦 Banque' : activeView === 'magasin' ? '🛒 Magasin' : ''}
            </span>
          )}
        </div>

        {/* Right: playtime + gold + save */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
          <span style={{ fontSize: '11px', color: '#90c090', fontFamily: 'monospace' }}>
            ⏱ {formatTime(state.playTime)}
          </span>
          <span style={{ fontSize: '12px', color: '#ffd700', fontWeight: 700 }}>
            💰 {state.gold}
          </span>
          <button
            onClick={handleSave}
            style={{
              background: '#2e7d32', color: '#fff', border: '1px solid #4caf50',
              padding: '4px 11px', borderRadius: '4px', cursor: 'pointer',
              fontSize: '11px', fontWeight: 700,
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#388e3c'}
            onMouseLeave={e => e.currentTarget.style.background = '#2e7d32'}
          >
            💾 Sauvegarder
          </button>
        </div>
      </div>

      {/* ── Skill sub-bar (shown when a skill is active) ─────────────────── */}
      {isSkillView && (
        <div style={{
          background: '#1e2533',
          borderBottom: '1px solid #2e3a4e',
          padding: '5px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap',
        }}>
          <span className="badge badge-green" style={{ fontSize: '11px' }}>
            Niveau de compétence : {skillLevel}/99
          </span>
          <span className="badge badge-blue" style={{ fontSize: '11px' }}>
            XP : {skillXp} / {nextXp === Infinity ? 'MAX' : nextXp}
          </span>
          <div style={{ flex: 1, minWidth: '100px' }}>
            <div className="progress-bar progress-blue" style={{ height: '5px' }}>
              <div className="progress-bar-fill" style={{
                width: `${xpProgress}%`,
                background: 'linear-gradient(to right, #2196f3, #4caf50, #ffd700)',
              }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
