import { useGame } from '../state/GameContext';
import { ITEMS, SKILLS } from '../data/gameData';

function fmtDuration(ms) {
  const totalMin = Math.floor(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h > 0) return `${h}h${m > 0 ? ` ${m}min` : ''}`;
  if (m > 0) return `${m}min`;
  return `${Math.floor(ms / 1000)}s`;
}

export default function OfflineModal() {
  const { state, dispatch } = useGame();
  const r = state.offlineReport;
  if (!r) return null;

  const close = () => dispatch({ type: 'CLEAR_OFFLINE_REPORT' });

  const items   = Object.entries(r.itemsGained || {}).filter(([, q]) => q > 0);
  const xpLines = Object.entries(r.xpBySkill || {}).filter(([, xp]) => xp > 0);
  const capped  = r.awayMs >= 12 * 60 * 60 * 1000;

  return (
    <div className="modal-overlay" onClick={close}>
      <div className="modal" style={{ maxWidth: '440px' }} onClick={e => e.stopPropagation()}>
        <div className="modal-title">
          <span>🌙 Pendant ton absence</span>
          <span className="modal-close" onClick={close}>✕</span>
        </div>

        <div style={{ fontSize: '13px', color: '#8899aa', marginBottom: '14px' }}>
          Absent pendant <b style={{ color: '#4caf50' }}>{fmtDuration(r.awayMs)}</b>
          {capped && <span style={{ color: '#ff9800' }}> (plafonné à 12h)</span>}
        </div>

        {/* Ressources gagnées */}
        {items.length > 0 && (
          <div style={{ marginBottom: '14px' }}>
            <div style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '1px', color: '#445566', textTransform: 'uppercase', marginBottom: '8px' }}>
              Ressources récoltées
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {items.map(([id, qty]) => (
                <span key={id} style={{
                  display: 'inline-flex', alignItems: 'center', gap: '4px',
                  background: '#111d2c', border: '1px solid #2e3a4e',
                  borderRadius: '6px', padding: '4px 8px', fontSize: '12px', color: '#c0ccd8',
                }}>
                  <span>{ITEMS[id]?.icon || '📦'}</span>
                  <span>{ITEMS[id]?.name || id}</span>
                  <span style={{ color: '#4caf50', fontWeight: 700 }}>×{qty}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* XP gagnée */}
        {xpLines.length > 0 && (
          <div style={{ marginBottom: '14px' }}>
            <div style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '1px', color: '#445566', textTransform: 'uppercase', marginBottom: '8px' }}>
              Expérience
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {xpLines.map(([skillId, xp]) => (
                <span key={skillId} style={{ fontSize: '12px', color: '#8899aa' }}>
                  {SKILLS[skillId]?.icon} {SKILLS[skillId]?.name || skillId}
                  <b style={{ color: '#4fc3f7' }}> +{xp} XP</b>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Étoiles + rappels */}
        {(r.stars > 0 || r.expeditionsReady > 0 || r.patchesReady > 0) && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '14px', fontSize: '12px', color: '#c0ccd8' }}>
            {r.stars > 0 && <div>⭐ <b style={{ color: '#ffd700' }}>+{r.stars}</b> étoile{r.stars > 1 ? 's' : ''} d'astrologie</div>}
            {r.expeditionsReady > 0 && <div>🗺️ <b style={{ color: '#4caf50' }}>{r.expeditionsReady}</b> expédition{r.expeditionsReady > 1 ? 's' : ''} prête{r.expeditionsReady > 1 ? 's' : ''} à récolter</div>}
            {r.patchesReady > 0 && <div>🌾 <b style={{ color: '#4caf50' }}>{r.patchesReady}</b> parcelle{r.patchesReady > 1 ? 's' : ''} prête{r.patchesReady > 1 ? 's' : ''} à récolter</div>}
          </div>
        )}

        {items.length === 0 && xpLines.length === 0 && r.stars === 0 && (
          <div style={{ fontSize: '12px', color: '#556677', fontStyle: 'italic', marginBottom: '14px' }}>
            Aucune action de récolte n'était active — pense à en lancer une avant de partir !
          </div>
        )}

        <button className="btn btn-green" style={{ width: '100%', fontWeight: 700 }} onClick={close}>
          Génial !
        </button>
      </div>
    </div>
  );
}
