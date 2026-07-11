import { useState } from 'react';
import { useGame } from '../state/GameContext';
import { getActiveSave, deleteSave } from '../state/saves';

export default function DevPanel() {
  const { state, dispatch } = useGame();
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState('');

  const notify = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 2000);
  };

  return (
    <>
      {/* Fixed button */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          position: 'fixed', bottom: '14px', right: '14px',
          background: '#1a1a2e', border: '1px solid #3a3a5e',
          color: '#8899cc', borderRadius: '6px',
          padding: '6px 10px', cursor: 'pointer', fontSize: '12px',
          fontWeight: 700, zIndex: 900,
          boxShadow: '0 2px 8px rgba(0,0,0,0.5)',
          transition: 'background 0.15s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = '#252545'}
        onMouseLeave={e => e.currentTarget.style.background = '#1a1a2e'}
      >
        🛠️ DEV
      </button>

      {/* Panel */}
      {open && (
        <div style={{
          position: 'fixed', bottom: '52px', right: '14px',
          background: '#1a1a2e', border: '1px solid #3a3a5e',
          borderRadius: '8px', padding: '14px', width: '240px',
          zIndex: 901, boxShadow: '0 4px 20px rgba(0,0,0,0.6)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontWeight: 800, fontSize: '12px', color: '#aabbdd', letterSpacing: '1px' }}>
              🛠️ PANNEAU DEV
            </span>
            <span
              style={{ cursor: 'pointer', color: '#556677', fontSize: '16px' }}
              onClick={() => setOpen(false)}
            >✕</span>
          </div>

          {feedback && (
            <div style={{
              background: '#1a3a1a', border: '1px solid #2d6a2d',
              borderRadius: '4px', padding: '6px 10px',
              fontSize: '11px', color: '#90c090', marginBottom: '10px',
              textAlign: 'center',
            }}>
              ✓ {feedback}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
            <DevButton
              label="+20 niveaux (toutes compétences)"
              onClick={() => {
                dispatch({ type: 'DEV_ADD_LEVELS', amount: 20 });
                notify('+20 niveaux appliqués !');
              }}
            />
            <DevButton
              label="Max niveau 50 (toutes compétences)"
              onClick={() => {
                dispatch({ type: 'DEV_MAX_SKILLS', level: 50 });
                notify('Toutes compétences → niveau 50 !');
              }}
            />
            <DevButton
              label="500× de chaque ressource"
              onClick={() => {
                dispatch({ type: 'DEV_GIVE_RESOURCES' });
                notify('500 ressources données !');
              }}
            />
            <DevButton
              label="⏪ Simuler 1h d'absence"
              onClick={() => {
                dispatch({ type: 'DEV_SIMULATE_OFFLINE', ms: 3600000 });
                notify('1h d\'absence simulée !');
              }}
            />

            <div style={{ borderTop: '1px solid #2e3a4e', paddingTop: '7px' }}>
              <DevButton
                label="Reset sauvegarde"
                danger
                onClick={() => {
                  if (confirm('Effacer cette partie et revenir au menu ?')) {
                    window.__EVOTREE_NOSAVE__ = true; // empêche beforeunload de re-sauver
                    const active = getActiveSave();
                    if (active) deleteSave(active);
                    location.reload(); // → écran-titre (partie supprimée)
                  }
                }}
              />
            </div>
          </div>

          <div style={{ marginTop: '10px', borderTop: '1px solid #2e3a4e', paddingTop: '8px', fontSize: '10px', color: '#3a4a5e' }}>
            Or : {state.gold} | Items : {Object.keys(state.inventory).length} types
          </div>
        </div>
      )}
    </>
  );
}

function DevButton({ label, onClick, danger }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: danger ? '#2a1a1a' : '#1e2a3e',
        border: `1px solid ${danger ? '#5a2a2a' : '#2e4a6e'}`,
        color: danger ? '#f44336' : '#8ab4d4',
        borderRadius: '4px', padding: '6px 10px',
        cursor: 'pointer', fontSize: '11px', fontWeight: 600,
        textAlign: 'left', width: '100%',
        transition: 'background 0.1s',
      }}
      onMouseEnter={e => e.currentTarget.style.background = danger ? '#3a2020' : '#253a50'}
      onMouseLeave={e => e.currentTarget.style.background = danger ? '#2a1a1a' : '#1e2a3e'}
    >
      {label}
    </button>
  );
}
