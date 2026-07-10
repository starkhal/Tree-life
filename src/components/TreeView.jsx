import { useState, useMemo } from 'react';
import { useGame } from '../state/GameContext';
import { TREE_STAGES, ASCENSION_BONUSES, ascensionPointsForLevels, permaMultiplier } from '../data/gameData';

// ── Bonus tab ─────────────────────────────────────────────────────────────────
function BonusTab({ totalPoints, allocatedBonuses, dispatch }) {
  const spent = Object.entries(allocatedBonuses).reduce((sum, [id, active]) => {
    if (!active) return sum;
    return sum + (ASCENSION_BONUSES.find(b => b.id === id)?.cost || 0);
  }, 0);
  const available = totalPoints - spent;

  return (
    <div style={{ width: '100%', maxWidth: '560px' }}>
      {/* Points display */}
      <div style={{
        background: '#0d1a0d', border: '1px solid #1a3a1a', borderRadius: '10px',
        padding: '14px 20px', marginBottom: '20px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div>
          <div style={{ fontSize: '11px', color: '#445566', textTransform: 'uppercase', letterSpacing: '1px' }}>Points d'ascension</div>
          <div style={{ fontSize: '24px', fontWeight: 900, color: '#4caf50' }}>
            {available} <span style={{ fontSize: '14px', color: '#334455' }}>/ {totalPoints} total</span>
          </div>
        </div>
        <div style={{ fontSize: '11px', color: '#334455', textAlign: 'right', fontStyle: 'italic' }}>
          Bonus permanent : <span style={{ color: '#4caf50', fontWeight: 700 }}>×{permaMultiplier(totalPoints).toFixed(2)}</span> prod/XP/or<br />
          Points remboursés à chaque évolution.
        </div>
      </div>

      {totalPoints === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: '#334455' }}>
          <div style={{ fontSize: '36px', marginBottom: '10px' }}>🌱</div>
          <div style={{ fontSize: '13px' }}>Fais ta première évolution pour gagner un point.</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          {ASCENSION_BONUSES.map(bonus => {
            const isActive = !!allocatedBonuses[bonus.id];
            const canAfford = available >= bonus.cost;

            return (
              <div key={bonus.id} style={{
                background: isActive ? '#1a2e1a' : '#111d2c',
                border: `1px solid ${isActive ? '#4caf50' : canAfford ? '#2e3d52' : '#1a2332'}`,
                borderRadius: '10px', padding: '14px',
                opacity: !isActive && !canAfford ? 0.45 : 1,
                transition: 'all 0.2s',
              }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <span style={{ fontSize: '28px' }}>{bonus.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '13px', color: isActive ? '#a5d6a7' : '#c0ccd8' }}>
                      {bonus.name}
                    </div>
                    <div style={{ fontSize: '10px', color: '#445566', marginTop: '1px' }}>
                      Coût : <span style={{ color: '#4caf50', fontWeight: 700 }}>{bonus.cost} pt{bonus.cost > 1 ? 's' : ''}</span>
                    </div>
                  </div>
                  {isActive && (
                    <span style={{
                      fontSize: '10px', fontWeight: 700, background: '#4caf5033',
                      color: '#4caf50', borderRadius: '4px', padding: '2px 6px',
                    }}>ACTIF</span>
                  )}
                </div>

                {/* Description */}
                <div style={{ fontSize: '11px', color: '#667788', marginBottom: '10px', lineHeight: 1.5 }}>
                  {bonus.description}
                </div>

                {/* Button */}
                {isActive ? (
                  <button
                    className="btn btn-gray"
                    style={{ width: '100%', fontSize: '11px' }}
                    onClick={() => dispatch({ type: 'DEALLOCATE_BONUS', bonusId: bonus.id })}
                  >
                    ✕ Retirer
                  </button>
                ) : (
                  <button
                    className={`btn ${canAfford ? 'btn-green' : 'btn-gray'}`}
                    style={{ width: '100%', fontSize: '11px', opacity: canAfford ? 1 : 0.5 }}
                    disabled={!canAfford}
                    onClick={() => dispatch({ type: 'ALLOCATE_BONUS', bonusId: bonus.id })}
                  >
                    {canAfford ? `✓ Activer (${bonus.cost} pt${bonus.cost > 1 ? 's' : ''})` : `Pas assez de points`}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Main view ─────────────────────────────────────────────────────────────────
export default function TreeView() {
  const { state, dispatch } = useGame();
  const [tab, setTab] = useState('arbre');
  const [showConfirm, setShowConfirm] = useState(false);

  const treeStage  = state.treeStage ?? 0;
  const stage      = TREE_STAGES[treeStage];
  const nextStage  = TREE_STAGES[treeStage + 1];
  const isMaxStage = !nextStage;

  const totalLevels = useMemo(
    () => Object.values(state.skills).reduce((sum, s) => sum + (s.level || 1), 0),
    [state.skills]
  );

  // Au stade max, le prestige est répétable (seuil = dernier stade).
  const prestigeThreshold = isMaxStage ? stage.min : nextStage.min;
  const canEvolve     = totalLevels >= prestigeThreshold;
  const missingLevels = Math.max(0, prestigeThreshold - totalLevels);
  const stageProgress = isMaxStage
    ? Math.min(1, totalLevels / stage.min)
    : Math.min(1, (totalLevels - stage.min) / (nextStage.min - stage.min));
  const pointsToGain  = ascensionPointsForLevels(totalLevels);
  const currentPerma  = permaMultiplier(state.totalAscensionPoints || 0);
  const nextPerma     = permaMultiplier((state.totalAscensionPoints || 0) + pointsToGain);

  const particles = useMemo(() => (
    Array.from({ length: 18 }, (_, i) => ({
      left:    12 + (i * 19 + i * i * 5) % 76,
      delay:   (i * 1.1) % 7,
      dur:     3 + (i * 0.6) % 4,
      size:    2 + (i % 3),
      opacity: 0.25 + (i % 5) * 0.1,
    }))
  ), []);

  return (
    <div style={{
      minHeight: '100%',
      background: 'radial-gradient(ellipse at 50% 55%, #0d1f0d 0%, #0a1018 100%)',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      padding: '20px 16px 32px', position: 'relative', overflow: 'hidden',
    }}>
      <style>{`
        @keyframes floatUp {
          0%   { transform: translateY(0) scale(1);      opacity: var(--op); }
          60%  { transform: translateY(-160px) scale(1.2); opacity: calc(var(--op)*0.5); }
          100% { transform: translateY(-300px) scale(0.4); opacity: 0; }
        }
        @keyframes treePulse {
          0%,100% { filter: drop-shadow(0 0 20px var(--glow)) drop-shadow(0 0 50px var(--glow2)); }
          50%     { filter: drop-shadow(0 0 35px var(--glow)) drop-shadow(0 0 80px var(--glow2)); }
        }
        @keyframes fadeInScale {
          from { opacity:0; transform:scale(0.92); }
          to   { opacity:1; transform:scale(1); }
        }
        @keyframes shimmerGreen {
          0%   { background-position: -200% center; }
          100% { background-position:  200% center; }
        }
        @keyframes glowPulse {
          0%,100% { box-shadow: 0 0 12px #4caf5088, 0 0 24px #4caf5044; }
          50%     { box-shadow: 0 0 22px #4caf50bb, 0 0 44px #4caf5066; }
        }
      `}</style>

      {/* Particles */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        {particles.map((p, i) => (
          <div key={i} style={{
            position: 'absolute', bottom: '-8px', left: `${p.left}%`,
            width: `${p.size}px`, height: `${p.size}px`, borderRadius: '50%',
            background: stage.glow, '--op': p.opacity, opacity: p.opacity,
            animation: `floatUp ${p.dur}s ${p.delay}s infinite ease-in`,
          }} />
        ))}
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex', gap: '4px', zIndex: 1, marginBottom: '16px',
        background: '#0d1a0d', borderRadius: '8px', padding: '4px',
        border: '1px solid #1a3a1a',
      }}>
        {[
          { id: 'arbre',  label: '🌳 Mon Arbre' },
          { id: 'bonus',  label: '⚡ Bonus d\'Ascension' + (state.totalAscensionPoints > 0 ? ` (${state.totalAscensionPoints})` : '') },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            background: tab === t.id ? '#1a3a1a' : 'transparent',
            border: 'none', borderRadius: '6px', padding: '6px 16px',
            fontSize: '12px', fontWeight: tab === t.id ? 700 : 500,
            color: tab === t.id ? '#4caf50' : '#445566',
            cursor: 'pointer', transition: 'all 0.15s',
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'bonus' ? (
        <BonusTab
          totalPoints={state.totalAscensionPoints || 0}
          allocatedBonuses={state.allocatedBonuses || {}}
          dispatch={dispatch}
        />
      ) : (
        <>
          {/* Stage indicator */}
          <div style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '3px', textTransform: 'uppercase', color: '#4caf50', marginBottom: '6px', zIndex: 1 }}>
            Stade {treeStage + 1} / {TREE_STAGES.length}
          </div>

          {/* Stage name */}
          <div style={{
            fontSize: '30px', fontWeight: 900, zIndex: 1,
            background: 'linear-gradient(90deg, #4caf50, #a5d6a7, #4caf50)',
            backgroundSize: '200% auto',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            animation: 'shimmerGreen 4s linear infinite', marginBottom: '4px',
          }}>
            {stage.name}
          </div>

          <div style={{ fontSize: '12px', color: '#445566', fontStyle: 'italic', marginBottom: '8px', zIndex: 1 }}>
            {stage.sub}
          </div>

          {/* Tree */}
          <div style={{ position: 'relative', zIndex: 1, animation: 'fadeInScale 0.8s ease' }}>
            <div style={{
              position: 'absolute', top: '50%', left: '50%',
              transform: 'translate(-50%,-50%)',
              width: '450px', height: '450px', borderRadius: '50%',
              background: `radial-gradient(circle, ${stage.glow}22 0%, transparent 70%)`,
              filter: 'blur(40px)', pointerEvents: 'none',
            }} />
            <img
              key={treeStage}
              src={stage.img}
              alt={stage.name}
              style={{
                height: '480px', maxWidth: '100%', objectFit: 'contain', position: 'relative',
                '--glow': stage.glow + 'aa', '--glow2': stage.glow + '33',
                animation: 'treePulse 4s ease-in-out infinite, fadeInScale 0.8s ease',
              }}
            />
          </div>

          {/* Progress bar */}
          <div style={{ width: '100%', maxWidth: '420px', zIndex: 1, marginTop: '8px', marginBottom: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '11px' }}>
              <span style={{ color: '#4caf50', fontWeight: 700 }}>{totalLevels} niveaux</span>
              <span style={{ color: '#334455' }}>
                {canEvolve
                  ? <span style={{ color: '#4caf50' }}>✅ Prêt à {isMaxStage ? 'prestiger' : 'évoluer'} !</span>
                  : <span>→ <span style={{ color: '#4caf50' }}>{prestigeThreshold}</span> pour {isMaxStage ? 'prestiger' : nextStage.name}</span>
                }
              </span>
            </div>
            <div style={{ height: '10px', background: '#0d1a0d', borderRadius: '10px', overflow: 'hidden', border: '1px solid #1a3a1a' }}>
              <div style={{
                height: '100%', width: `${stageProgress * 100}%`,
                background: canEvolve ? 'linear-gradient(90deg,#4caf50,#a5d6a7)' : 'linear-gradient(90deg,#2e7d32,#4caf50)',
                borderRadius: '10px', boxShadow: '0 0 8px #4caf5066', transition: 'width 0.6s ease',
              }} />
            </div>
          </div>

          {/* Evoluer button */}
          <div style={{ zIndex: 1, marginTop: '10px', textAlign: 'center' }}>
            {isMaxStage && (
              <div style={{ fontSize: '12px', color: '#4caf50', fontWeight: 700, marginBottom: '8px' }}>
                ✨ Arbre Cosmique atteint — prestige répétable
              </div>
            )}
            {canEvolve ? (
              <>
                <button
                  className="btn btn-green"
                  style={{ fontSize: '15px', fontWeight: 800, padding: '12px 40px', borderRadius: '30px', animation: 'glowPulse 2s ease-in-out infinite' }}
                  onClick={() => setShowConfirm(true)}
                >
                  {isMaxStage ? '🔄 Prestiger' : `🌱 Évoluer → ${nextStage.name}`} (+{pointsToGain} pt{pointsToGain > 1 ? 's' : ''})
                </button>
                <div style={{ fontSize: '11px', color: '#556677', marginTop: '8px' }}>
                  Bonus permanent : ×{currentPerma.toFixed(2)} → <span style={{ color: '#4caf50', fontWeight: 700 }}>×{nextPerma.toFixed(2)}</span> (prod/XP/or)
                </div>
              </>
            ) : (
              <div style={{ fontSize: '12px', color: '#334455', fontStyle: 'italic' }}>
                encore <span style={{ color: '#4caf50', fontWeight: 700 }}>{missingLevels}</span> niveaux pour {isMaxStage ? 'prestiger' : 'évoluer'}
              </div>
            )}
          </div>
        </>
      )}

      {/* Confirmation modal */}
      {showConfirm && (
        <div className="modal-overlay" onClick={() => setShowConfirm(false)}>
          <div className="modal" style={{ maxWidth: '380px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-title">
              <span>⚠️ Confirmer l'évolution</span>
              <span className="modal-close" onClick={() => setShowConfirm(false)}>✕</span>
            </div>
            <div style={{ fontSize: '13px', color: '#8899aa', lineHeight: 1.7, marginBottom: '16px' }}>
              {isMaxStage
                ? <>Ton arbre va <strong style={{ color: '#4caf50' }}>prestiger</strong> (stade Arbre Cosmique conservé).<br /></>
                : <>Ton arbre va évoluer vers <strong style={{ color: '#4caf50' }}>{nextStage?.name}</strong>.<br /></>}
              <span style={{ color: '#f44336' }}>Toute ta progression sera réinitialisée</span> : niveaux, inventaire, or, compagnons…<br /><br />
              Tu gagneras <strong style={{ color: '#4caf50' }}>{pointsToGain} point{pointsToGain > 1 ? 's' : ''} d'ascension</strong>.<br />
              Bonus permanent : ×{currentPerma.toFixed(2)} → <strong style={{ color: '#4caf50' }}>×{nextPerma.toFixed(2)}</strong> (prod/XP/or, définitif).<br />
              Tes bonus attribués sont remboursés.
              {(state.allocatedBonuses?.lien_ancestral && (state.companions || []).length > 0) && (
                <div style={{ marginTop: '8px', color: '#ff9800' }}>
                  🐾 <strong>Lien ancestral actif</strong> — ton meilleur compagnon sera conservé (niveau remis à 1).
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn btn-gray" style={{ flex: 1 }} onClick={() => setShowConfirm(false)}>
                Annuler
              </button>
              <button
                className="btn btn-green"
                style={{ flex: 1, fontWeight: 700 }}
                onClick={() => {
                  dispatch({ type: 'EVOLVE_TREE' });
                  setShowConfirm(false);
                }}
              >
                🌱 Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
