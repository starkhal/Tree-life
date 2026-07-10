import { useState } from 'react';
import { useGame } from '../state/GameContext';
import { BOOSTER_PACKS, COMPANIONS, RANK_COLORS, RANK_ORDER, ITEMS } from '../data/gameData';

export default function BoosterView() {
  const { state, dispatch } = useGame();
  const [activeTab, setActiveTab]       = useState('boutique');
  const [slotPack, setSlotPack] = useState(null);

  const ownedBoosters = state.ownedBoosters || {};

  const handleBuy = (pack) => {
    dispatch({ type: 'BUY_BOOSTER', packId: pack.id });
  };

  return (
    <div>
      <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <h2 style={{ fontSize: '16px', fontWeight: 700 }}>🎴 Boosters</h2>
      </div>

      <div className="tabs">
        {[{ id: 'boutique', label: '🛒 Boutique' }, { id: 'ouverture', label: '✨ Ouverture' }].map(t => (
          <button key={t.id} className={`tab ${activeTab === t.id ? 'active' : ''}`} onClick={() => setActiveTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── BOUTIQUE ── */}
      {activeTab === 'boutique' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '14px' }}>
          {BOOSTER_PACKS.map(pack => {
            const canAfford = pack.cost.every(({ item, qty }) => (state.inventory[item] || 0) >= qty);
            return (
              <div key={pack.id} style={{
                background: pack.color,
                border: `2px solid ${pack.borderColor}`,
                borderRadius: '12px',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                boxShadow: `0 0 16px ${pack.borderColor}33`,
              }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '36px' }}>{pack.icon}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '14px', color: pack.borderColor }}>{pack.name}</div>
                    <div style={{ fontSize: '10px', color: '#667788', fontStyle: 'italic' }}>{pack.rarity}</div>
                  </div>
                  {(ownedBoosters[pack.id] || 0) > 0 && (
                    <div style={{ marginLeft: 'auto', background: pack.borderColor + '33', border: `1px solid ${pack.borderColor}`, borderRadius: '12px', padding: '2px 10px', fontSize: '11px', fontWeight: 700, color: pack.borderColor }}>
                      ×{ownedBoosters[pack.id]}
                    </div>
                  )}
                </div>

                <div style={{ fontSize: '11px', color: '#8899aa' }}>{pack.description}</div>

                {/* Rates */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                  {RANK_ORDER.filter(r => pack.rates[r] > 0).map(r => (
                    <span key={r} style={{
                      fontSize: '10px', fontWeight: 700, padding: '2px 7px', borderRadius: '8px',
                      background: RANK_COLORS[r] + '22', border: `1px solid ${RANK_COLORS[r]}`,
                      color: RANK_COLORS[r],
                    }}>
                      {r} {(pack.rates[r] * 100).toFixed(r === 'SSR' ? 1 : 0)}%
                    </span>
                  ))}
                </div>

                {/* Cost */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ fontSize: '10px', color: '#556677', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Coût</div>
                  {pack.cost.map(({ item, qty }) => {
                    const itm  = ITEMS[item];
                    const have = state.inventory[item] || 0;
                    return (
                      <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px' }}>
                        <span style={{ fontSize: '16px' }}>{itm?.icon}</span>
                        <span style={{ color: '#c0ccd8' }}>{itm?.name}</span>
                        <span style={{ marginLeft: 'auto', color: have >= qty ? '#4caf50' : '#f44336', fontWeight: 700 }}>
                          {have}/{qty}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <button
                  className={`btn ${canAfford ? 'btn-green' : ''}`}
                  style={{ width: '100%', opacity: canAfford ? 1 : 0.45, cursor: canAfford ? 'pointer' : 'not-allowed' }}
                  onClick={() => canAfford && handleBuy(pack)}
                >
                  🎴 Acheter un pack
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* ── OUVERTURE ── */}
      {activeTab === 'ouverture' && (
        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>

          {/* Center slot */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', paddingTop: '20px' }}>
            <PackSlot packId={slotPack} onRemove={() => setSlotPack(null)} />
            <button
              className="btn btn-blue"
              style={{
                fontSize: '14px', padding: '10px 40px', fontWeight: 700,
                opacity: slotPack ? 1 : 0.35,
                cursor: slotPack ? 'pointer' : 'not-allowed',
                filter: slotPack ? 'none' : 'grayscale(1)',
              }}
              onClick={() => {
                if (!slotPack) return;
                dispatch({ type: 'OPEN_BOOSTER', packId: slotPack });
                setSlotPack(null);
                // Le résultat s'affiche via <ResultOverlay> qui lit state.lastOpenedCompanion.
              }}
            >
              ✨ Ouvrir
            </button>
          </div>

          {/* Side panel — owned boosters */}
          <div style={{ width: '200px', flexShrink: 0 }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#667788', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '8px' }}>
              Mes Boosters
            </div>
            {BOOSTER_PACKS.every(p => !(ownedBoosters[p.id] > 0)) ? (
              <div style={{ fontSize: '11px', color: '#445566', fontStyle: 'italic', textAlign: 'center', padding: '20px 0' }}>
                Aucun booster.<br/>Achète-en dans la boutique !
              </div>
            ) : (
              BOOSTER_PACKS.filter(p => (ownedBoosters[p.id] || 0) > 0).map(pack => (
                <div
                  key={pack.id}
                  onClick={() => setSlotPack(pack.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '8px 10px', marginBottom: '6px', borderRadius: '8px',
                    background: slotPack === pack.id ? pack.color : '#1a2332',
                    border: `1px solid ${slotPack === pack.id ? pack.borderColor : '#2e3a4e'}`,
                    cursor: 'pointer', transition: 'all 0.15s',
                    boxShadow: slotPack === pack.id ? `0 0 8px ${pack.borderColor}55` : 'none',
                  }}
                  onMouseEnter={e => { if (slotPack !== pack.id) e.currentTarget.style.background = '#252d3d'; }}
                  onMouseLeave={e => { if (slotPack !== pack.id) e.currentTarget.style.background = '#1a2332'; }}
                >
                  <span style={{ fontSize: '22px' }}>{pack.icon}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '11px', fontWeight: 600, color: pack.borderColor, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{pack.name}</div>
                    <div style={{ fontSize: '10px', color: '#667788' }}>×{ownedBoosters[pack.id]}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ── RESULT OVERLAY ── */}
      <ResultOverlay state={state} onClose={() => dispatch({ type: 'CLEAR_LAST_COMPANION' })} />
    </div>
  );
}

// ── Center slot ───────────────────────────────────────────────────────────────
function PackSlot({ packId, onRemove }) {
  const pack = BOOSTER_PACKS.find(p => p.id === packId);
  return (
    <div style={{
      width: '220px', height: '300px',
      border: `2px dashed ${pack ? pack.borderColor : '#2e3a4e'}`,
      borderRadius: '16px',
      background: pack ? pack.color : '#111822',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      gap: '10px', position: 'relative',
      boxShadow: pack ? `0 0 24px ${pack.borderColor}44` : 'none',
      transition: 'all 0.2s',
    }}>
      {pack ? (
        <>
          <span style={{ fontSize: '64px' }}>{pack.icon}</span>
          <div style={{ fontWeight: 700, fontSize: '14px', color: pack.borderColor }}>{pack.name}</div>
          <div style={{ fontSize: '10px', color: '#667788' }}>{pack.rarity}</div>
          <button
            onClick={onRemove}
            style={{ position: 'absolute', top: '8px', right: '10px', background: 'none', border: 'none', color: '#f44336', fontSize: '16px', cursor: 'pointer', lineHeight: 1 }}
          >✕</button>
        </>
      ) : (
        <>
          <span style={{ fontSize: '40px', opacity: 0.2 }}>🎴</span>
          <div style={{ fontSize: '12px', color: '#3a4a5e', textAlign: 'center' }}>
            Sélectionne un booster<br/>dans le panneau de droite
          </div>
        </>
      )}
    </div>
  );
}

// ── Result overlay ────────────────────────────────────────────────────────────
function ResultOverlay({ state, onClose }) {
  const companion = state.lastOpenedCompanion;

  if (!companion) return null;

  const animal    = COMPANIONS.find(c => c.id === companion.animalId);
  const rankColor = RANK_COLORS[companion.rank] || '#fff';

  const handleClose = () => onClose();

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.85)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
      onClick={handleClose}
    >
      <div
        style={{
          background: '#0d1520',
          border: `2px solid ${rankColor}`,
          borderRadius: '20px',
          padding: '36px 48px',
          textAlign: 'center',
          boxShadow: `0 0 60px ${rankColor}66, 0 0 120px ${rankColor}22`,
          minWidth: '300px',
          animation: 'cardReveal 0.4s ease-out',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Rank badge */}
        <div style={{
          display: 'inline-block',
          background: rankColor + '22',
          border: `2px solid ${rankColor}`,
          borderRadius: '10px',
          padding: '4px 18px',
          fontSize: '18px', fontWeight: 900,
          color: rankColor,
          letterSpacing: '2px',
          marginBottom: '16px',
          textShadow: `0 0 10px ${rankColor}`,
        }}>
          {companion.rank}
        </div>

        {/* Animal icon */}
        <div style={{ fontSize: '80px', lineHeight: 1, marginBottom: '12px', filter: `drop-shadow(0 0 12px ${rankColor})` }}>
          {animal?.icon}
        </div>

        <div style={{ fontSize: '20px', fontWeight: 700, color: '#e0eeff', marginBottom: '4px' }}>
          {animal?.name}
        </div>
        <div style={{ fontSize: '11px', color: '#667788', marginBottom: '20px', fontStyle: 'italic' }}>
          {animal?.description}
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginBottom: '24px' }}>
          {[['⚔️', 'ATQ', companion.atk], ['🛡️', 'DÉF', companion.def], ['❤️', 'PV', companion.hp]].map(([icon, label, val]) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px' }}>{icon}</div>
              <div style={{ fontSize: '16px', fontWeight: 700, color: rankColor }}>{val}</div>
              <div style={{ fontSize: '9px', color: '#556677', textTransform: 'uppercase' }}>{label}</div>
            </div>
          ))}
        </div>

        <button className="btn btn-blue" style={{ width: '100%', fontWeight: 700 }} onClick={handleClose}>
          Confirmer
        </button>
      </div>

      <style>{`
        @keyframes cardReveal {
          from { transform: scale(0.6) rotateY(90deg); opacity: 0; }
          to   { transform: scale(1)   rotateY(0deg);  opacity: 1; }
        }
      `}</style>
    </div>
  );
}
