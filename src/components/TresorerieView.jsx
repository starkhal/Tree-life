import { useGame } from '../state/GameContext';
import { GOLD_UPGRADES, goldUpgradeCost } from '../data/gameData';

export default function TresorerieView() {
  const { state, dispatch } = useGame();
  const owned = state.goldUpgrades || {};

  return (
    <div>
      <div style={{ marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <h2 style={{ fontSize: '16px', fontWeight: 700 }}>🏦 Trésorerie</h2>
        <span style={{ fontSize: '12px', color: '#ffd700' }}>💰 {state.gold} or</span>
      </div>
      <div style={{ fontSize: '11px', color: '#556677', fontStyle: 'italic', marginBottom: '16px' }}>
        Améliorations achetables en continu — le coût grimpe à chaque niveau. Réinitialisées à l'Évolution.
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
        {GOLD_UPGRADES.map(u => {
          const lvl = owned[u.id] || 0;
          const maxed = lvl >= u.maxLevel;
          const cost = goldUpgradeCost(u, lvl);
          const canBuy = !maxed && state.gold >= cost;
          const progress = lvl / u.maxLevel;

          return (
            <div key={u.id} className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '34px' }}>{u.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '14px', color: '#c0ccd8' }}>{u.name}</div>
                  <div style={{ fontSize: '11px', color: '#8899aa' }}>{u.desc}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11px', color: '#556677' }}>Niveau</div>
                  <div style={{ fontSize: '16px', fontWeight: 800, color: maxed ? '#ffd700' : '#4caf50' }}>
                    {lvl}<span style={{ fontSize: '11px', color: '#556677' }}>/{u.maxLevel}</span>
                  </div>
                </div>
              </div>

              {/* Effet actuel → suivant */}
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                background: '#1a2332', border: '1px solid #2e3a4e', borderRadius: '6px', padding: '6px 10px',
                fontSize: '12px',
              }}>
                <span style={{ color: '#66bb6a', fontWeight: 700 }}>{(lvl > 0 || u.absolute) ? u.fmt(lvl) : '—'}</span>
                {!maxed && (
                  <>
                    <span style={{ color: '#556677' }}>→</span>
                    <span style={{ color: '#8bc34a' }}>{u.fmt(lvl + 1)}</span>
                  </>
                )}
              </div>

              {/* Barre de progression du niveau */}
              <div className="progress-bar" style={{ height: '5px' }}>
                <div className="progress-bar-fill" style={{ width: `${progress * 100}%`, background: maxed ? '#ffd700' : '#4caf50' }} />
              </div>

              {maxed ? (
                <div style={{
                  textAlign: 'center', fontSize: '12px', fontWeight: 700, color: '#ffd700',
                  background: '#2a2600', border: '1px solid #6a5a00', borderRadius: '6px', padding: '7px',
                }}>
                  ⭐ Niveau maximum
                </div>
              ) : (
                <button
                  className={`btn ${canBuy ? 'btn-green' : 'btn-gray'}`}
                  style={{ width: '100%', opacity: canBuy ? 1 : 0.5 }}
                  onClick={() => canBuy && dispatch({ type: 'BUY_GOLD_UPGRADE', id: u.id })}
                  disabled={!canBuy}
                >
                  {state.gold < cost ? `💸 ${cost} or` : `💰 Améliorer — ${cost} or`}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
