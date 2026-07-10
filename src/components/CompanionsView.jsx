import { useState } from 'react';
import { useGame } from '../state/GameContext';
import { COMPANIONS, RANK_COLORS, RANK_ORDER, companionStats, companionXpToNext, COMPANION_MAX_LEVEL } from '../data/gameData';

const RANK_FILTERS = ['Tous', ...[ ...RANK_ORDER].reverse()];

export default function CompanionsView() {
  const { state } = useGame();
  const companions = state.companions || [];
  const [filter, setFilter] = useState('Tous');

  // Sort: highest rank first, then by animal name
  const sorted = [...companions].sort((a, b) => {
    const ri = r => RANK_ORDER.indexOf(r);
    if (ri(b.rank) !== ri(a.rank)) return ri(b.rank) - ri(a.rank);
    const nameA = COMPANIONS.find(c => c.id === a.animalId)?.name || '';
    const nameB = COMPANIONS.find(c => c.id === b.animalId)?.name || '';
    return nameA.localeCompare(nameB);
  });

  const filtered = filter === 'Tous' ? sorted : sorted.filter(c => c.rank === filter);

  // Count by rank for summary badges
  const countByRank = RANK_ORDER.reduce((acc, r) => {
    acc[r] = companions.filter(c => c.rank === r).length;
    return acc;
  }, {});

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        <h2 style={{ fontSize: '16px', fontWeight: 700 }}>🐾 Compagnons</h2>
        <span style={{ background: '#1e2d3e', border: '1px solid #2e3a4e', borderRadius: '10px', padding: '2px 10px', fontSize: '11px', color: '#8899aa' }}>
          {companions.length} compagnon{companions.length !== 1 ? 's' : ''}
        </span>
      </div>

      {companions.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          {/* Rank summary */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '14px' }}>
            {[...RANK_ORDER].reverse().filter(r => countByRank[r] > 0).map(r => (
              <div key={r} style={{
                display: 'flex', alignItems: 'center', gap: '4px',
                background: RANK_COLORS[r] + '18',
                border: `1px solid ${RANK_COLORS[r]}55`,
                borderRadius: '8px', padding: '3px 10px',
              }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: RANK_COLORS[r] }}>{r}</span>
                <span style={{ fontSize: '11px', color: '#8899aa' }}>×{countByRank[r]}</span>
              </div>
            ))}
          </div>

          {/* Rank filter */}
          <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginBottom: '16px' }}>
            {RANK_FILTERS.map(f => {
              const isActive = filter === f;
              const color = f === 'Tous' ? '#4caf50' : RANK_COLORS[f];
              return (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  style={{
                    padding: '4px 12px', borderRadius: '8px', fontSize: '11px', fontWeight: 700,
                    cursor: 'pointer', border: `1px solid ${isActive ? color : '#2e3a4e'}`,
                    background: isActive ? color + '22' : 'transparent',
                    color: isActive ? color : '#556677',
                    transition: 'all 0.15s',
                  }}
                >
                  {f}
                  {f !== 'Tous' && countByRank[f] > 0 && (
                    <span style={{ marginLeft: '4px', opacity: 0.7 }}>({countByRank[f]})</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Cards grid */}
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#445566', fontSize: '12px' }}>
              Aucun compagnon de rang {filter}.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '10px' }}>
              {filtered.map(companion => (
                <CompanionCard key={companion.uid} companion={companion} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ── Single card ───────────────────────────────────────────────────────────────
function CompanionCard({ companion }) {
  const animal    = COMPANIONS.find(c => c.id === companion.animalId);
  const rankColor = RANK_COLORS[companion.rank] || '#778899';
  const stats     = companionStats(companion);
  const level     = companion.level || 1;
  const isMax     = level >= COMPANION_MAX_LEVEL;
  const xpNeeded  = companionXpToNext(level);
  const xpPct     = isMax ? 1 : Math.min(1, (companion.xp || 0) / xpNeeded);

  return (
    <div style={{
      background: '#0d1520',
      border: `1px solid ${rankColor}55`,
      borderRadius: '12px',
      padding: '14px 10px',
      textAlign: 'center',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '6px',
      boxShadow: `0 0 12px ${rankColor}18`,
      transition: 'transform 0.1s, box-shadow 0.1s',
      cursor: 'default',
      position: 'relative',
      overflow: 'hidden',
    }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = `0 4px 20px ${rankColor}44`;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = `0 0 12px ${rankColor}18`;
      }}
    >
      {/* Subtle rank glow bg */}
      <div style={{
        position: 'absolute', inset: 0, borderRadius: '12px',
        background: `radial-gradient(ellipse at 50% 0%, ${rankColor}12 0%, transparent 70%)`,
        pointerEvents: 'none',
      }} />

      {/* Rank badge */}
      <div style={{
        position: 'absolute', top: '8px', right: '8px',
        background: rankColor + '22',
        border: `1px solid ${rankColor}`,
        borderRadius: '6px',
        padding: '1px 7px',
        fontSize: '10px', fontWeight: 900,
        color: rankColor,
        letterSpacing: '1px',
      }}>
        {companion.rank}
      </div>

      {/* Icon */}
      <div style={{
        fontSize: '48px', lineHeight: 1,
        filter: `drop-shadow(0 0 6px ${rankColor}88)`,
        marginTop: '4px',
      }}>
        {animal?.icon}
      </div>

      {/* Name */}
      <div style={{
        fontSize: '11px', fontWeight: 700, color: '#c0ccd8',
        lineHeight: 1.3, textAlign: 'center',
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%',
      }}>
        {animal?.name}
      </div>

      {/* Level */}
      <div style={{ fontSize: '10px', color: '#556677' }}>
        Niv. {level}{isMax ? ' (max)' : ''}
      </div>

      {/* XP bar */}
      <div style={{ width: '100%', padding: '0 4px' }}>
        <div style={{ height: '4px', background: '#0a1018', borderRadius: '3px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${xpPct * 100}%`, background: isMax ? '#ffd700' : rankColor, transition: 'width 0.3s' }} />
        </div>
        {!isMax && (
          <div style={{ fontSize: '8px', color: '#445566', marginTop: '2px' }}>
            {companion.xp || 0}/{xpNeeded} XP
          </div>
        )}
      </div>

      {/* Stats effectives */}
      <div style={{
        display: 'flex', justifyContent: 'space-around', width: '100%',
        marginTop: '4px', paddingTop: '8px',
        borderTop: `1px solid ${rankColor}22`,
      }}>
        {[['⚔️', stats.atk], ['🛡️', stats.def], ['❤️', stats.hp]].map(([icon, val]) => (
          <div key={icon} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '12px' }}>{icon}</div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: rankColor }}>{val}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <div style={{ textAlign: 'center', padding: '60px 20px' }}>
      <div style={{ fontSize: '64px', marginBottom: '16px', opacity: 0.3 }}>🐾</div>
      <div style={{ fontSize: '15px', fontWeight: 700, color: '#445566', marginBottom: '8px' }}>
        Aucun compagnon pour l'instant
      </div>
      <p style={{ fontSize: '12px', color: '#334455' }}>
        Ouvre des boosters pour débloquer tes premiers compagnons.<br />
        Chaque carte est unique et possède son propre rang de rareté.
      </p>
    </div>
  );
}
