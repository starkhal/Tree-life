import { useState } from 'react';
import { useGame } from '../state/GameContext';
import { useTicker } from '../hooks/useTicker';
import { EXPEDITION_ZONES, COMPANIONS, ITEMS, RANK_COLORS, companionStats, companionPower, expeditionModifiers } from '../data/gameData';

// Lookup animal definition by animalId
function getAnimal(animalId) {
  return COMPANIONS.find(c => c.id === animalId) || { name: '?', icon: '❓', rank: 'D' };
}

// Format seconds → "1m 30s" or "45s"
function fmtTime(seconds) {
  if (seconds <= 0) return '0s';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  if (m > 0) return `${m}m ${s > 0 ? `${s}s` : ''}`.trim();
  return `${s}s`;
}

// Item display helper
function ItemChip({ itemId, qty }) {
  const item = ITEMS[itemId];
  if (!item) return null;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '3px',
      background: '#1a2332', borderRadius: '4px', padding: '2px 6px',
      fontSize: '11px', color: '#c0ccd8',
    }}>
      <span>{item.icon}</span>
      <span>{item.name}</span>
      {qty > 1 && <span style={{ color: '#4caf50', fontWeight: 700 }}>×{qty}</span>}
    </span>
  );
}

// ── Zone card ─────────────────────────────────────────────────────────────────
function ZoneCard({ zone, expLevel, companions, activeExpeditions, companionRest, onSend }) {
  const locked = expLevel < zone.levelRequired;
  const now = Date.now();

  // Count available companions (not on expedition, not resting)
  const busyUids = new Set(activeExpeditions.filter(e => !e.collected).map(e => e.companionUid));
  const availableCount = companions.filter(c => {
    if (busyUids.has(c.uid)) return false;
    const rest = companionRest[c.uid] || 0;
    return now >= rest;
  }).length;

  return (
    <div style={{
      background: locked ? '#131a24' : '#1a2535',
      border: `1px solid ${locked ? '#1e2a3a' : '#2e3d52'}`,
      borderRadius: '10px',
      padding: '14px',
      opacity: locked ? 0.55 : 1,
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '32px' }}>{zone.icon}</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: '13px', color: '#c0ccd8' }}>{zone.name}</div>
          <span style={{
            fontSize: '10px', fontWeight: 700, letterSpacing: '0.5px',
            color: zone.diffColor, textTransform: 'uppercase',
          }}>
            {zone.difficulty}
          </span>
          {locked && (
            <span style={{ fontSize: '10px', color: '#556677', marginLeft: '6px' }}>
              🔒 Niv. {zone.levelRequired} requis
            </span>
          )}
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        <span style={{ background: '#111d2c', borderRadius: '4px', padding: '3px 8px', fontSize: '11px', color: '#8899aa' }}>
          ⏱ {fmtTime(zone.duration)}
        </span>
        <span style={{ background: '#111d2c', borderRadius: '4px', padding: '3px 8px', fontSize: '11px', color: '#ffd700' }}>
          💰 {zone.goldReward.min}–{zone.goldReward.max}
        </span>
        <span style={{ background: '#111d2c', borderRadius: '4px', padding: '3px 8px', fontSize: '11px', color: '#4fc3f7' }}>
          ✨ {zone.xpReward} XP
        </span>
        <span style={{ background: '#111d2c', borderRadius: '4px', padding: '3px 8px', fontSize: '11px', color: '#8899aa' }}>
          😴 repos {fmtTime(zone.restDuration)}
        </span>
      </div>

      {/* Drops */}
      <div>
        <div style={{ fontSize: '10px', color: '#556677', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Butins possibles
        </div>
        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
          {zone.drops.map(d => (
            <span key={d.item} style={{
              fontSize: '10px', color: '#8899aa',
              background: '#111d2c', borderRadius: '4px', padding: '2px 6px',
              display: 'flex', alignItems: 'center', gap: '3px',
            }}>
              <span>{ITEMS[d.item]?.icon}</span>
              <span style={{ opacity: 0.7 }}>{Math.round(d.chance * 100)}%</span>
            </span>
          ))}
        </div>
      </div>

      {/* Button */}
      <button
        className={`btn ${!locked && availableCount > 0 ? 'btn-green' : 'btn-gray'}`}
        style={{ width: '100%', opacity: locked || availableCount === 0 ? 0.45 : 1 }}
        disabled={locked || availableCount === 0}
        onClick={() => onSend(zone)}
      >
        {locked
          ? `🔒 Niveau ${zone.levelRequired} requis`
          : availableCount === 0
          ? '🐾 Aucun compagnon disponible'
          : `🗺️ Envoyer un compagnon (${availableCount} dispo)`}
      </button>
    </div>
  );
}

// ── Active expedition card ─────────────────────────────────────────────────────
function ExpeditionCard({ exp, companionRest, dispatch }) {
  const now = Date.now();
  const zone = EXPEDITION_ZONES.find(z => z.id === exp.zoneId);
  const animal = getAnimal(
    /* uid → animalId is stored on owned companion */
    exp._animalId || exp.companionUid
  );
  const rankColor = RANK_COLORS[exp._rank] || '#778899';

  if (!zone) return null;

  const isFinished = now >= exp.endAt;
  const elapsed = Math.min(exp.endAt - exp.startAt, now - exp.startAt);
  const total = exp.endAt - exp.startAt;
  const progress = Math.min(1, elapsed / total);
  const remaining = Math.max(0, Math.ceil((exp.endAt - now) / 1000));

  const restUntil = companionRest[exp.companionUid] || 0;
  const restRemaining = Math.max(0, Math.ceil((restUntil - now) / 1000));

  if (exp.collected) {
    // Show rewards + dismiss
    return (
      <div style={{
        background: '#1a2d1a', border: '1px solid #2e5e2e', borderRadius: '8px', padding: '12px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <span style={{ fontSize: '22px' }}>{exp._icon}</span>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 600, color: '#c0ccd8' }}>{exp._name}</div>
            <div style={{ fontSize: '10px', color: zone.diffColor }}>{zone.icon} {zone.name}</div>
          </div>
          <span style={{
            marginLeft: 'auto', fontSize: '10px', fontWeight: 700,
            background: rankColor + '33', color: rankColor,
            borderRadius: '4px', padding: '2px 6px',
          }}>{exp._rank}</span>
        </div>
        <div style={{ fontSize: '11px', fontWeight: 700, color: '#4caf50', marginBottom: '6px' }}>✅ Expédition terminée !</div>
        {exp.rewards && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', color: '#ffd700' }}>💰 +{exp.rewards.gold}</span>
            {exp.rewards.drops.map((d, i) => (
              <span key={i} style={{ fontSize: '11px', color: '#c0ccd8' }}>
                {ITEMS[d.item]?.icon} ×{d.qty}
              </span>
            ))}
          </div>
        )}
        {restRemaining > 0 && (
          <div style={{ fontSize: '10px', color: '#ff9800', marginBottom: '6px' }}>
            😴 En repos encore {fmtTime(restRemaining)}
          </div>
        )}
        <button
          className="btn btn-gray"
          style={{ width: '100%', fontSize: '11px' }}
          onClick={() => dispatch({ type: 'DISMISS_EXPEDITION', expUid: exp.uid })}
        >
          Fermer
        </button>
      </div>
    );
  }

  return (
    <div style={{
      background: '#1a2535', border: `1px solid ${isFinished ? '#4caf50' : '#2e3d52'}`,
      borderRadius: '8px', padding: '12px',
      boxShadow: isFinished ? '0 0 8px #4caf5044' : 'none',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <span style={{ fontSize: '22px' }}>{exp._icon}</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '11px', fontWeight: 600, color: '#c0ccd8' }}>{exp._name}</div>
          <div style={{ fontSize: '10px', color: zone.diffColor }}>{zone.icon} {zone.name}</div>
        </div>
        <span style={{
          fontSize: '10px', fontWeight: 700,
          background: rankColor + '33', color: rankColor,
          borderRadius: '4px', padding: '2px 6px',
        }}>{exp._rank}</span>
      </div>

      {isFinished ? (
        <button
          className="btn btn-green"
          style={{ width: '100%', fontSize: '11px' }}
          onClick={() => dispatch({ type: 'COLLECT_EXPEDITION', expUid: exp.uid })}
        >
          🎁 Récolter les récompenses
        </button>
      ) : (
        <>
          <div className="progress-bar progress-orange" style={{ marginBottom: '4px' }}>
            <div className="progress-bar-fill" style={{ width: `${progress * 100}%` }} />
          </div>
          <div style={{ fontSize: '10px', color: '#8899aa', textAlign: 'right' }}>
            ⏳ {fmtTime(remaining)} restant
          </div>
        </>
      )}
    </div>
  );
}

// ── Companion picker modal ─────────────────────────────────────────────────────
function CompanionPickerModal({ zone, companions, activeExpeditions, companionRest, onPick, onClose }) {
  const now = Date.now();
  const busyUids = new Set(activeExpeditions.filter(e => !e.collected).map(e => e.companionUid));

  // Sort by power desc (le plus adapté en premier)
  const sorted = [...companions].sort((a, b) => companionPower(b) - companionPower(a));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: '480px' }} onClick={e => e.stopPropagation()}>
        <div className="modal-title">
          <span>Choisir un compagnon — {zone.icon} {zone.name}</span>
          <span className="modal-close" onClick={onClose}>✕</span>
        </div>

        {sorted.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px', color: '#556677', fontSize: '13px' }}>
            <div style={{ fontSize: '40px', marginBottom: '10px' }}>🐾</div>
            Tu n'as pas encore de compagnons.<br />
            Ouvre des boosters pour en obtenir !
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '420px', overflowY: 'auto' }}>
            {sorted.map(c => {
              const animal = getAnimal(c.animalId);
              const isBusy = busyUids.has(c.uid);
              const restUntil = companionRest[c.uid] || 0;
              const isResting = !isBusy && now < restUntil;
              const unavailable = isBusy || isResting;
              const rankColor = RANK_COLORS[c.rank] || '#778899';
              const restLeft = Math.max(0, Math.ceil((restUntil - now) / 1000));
              const s = companionStats(c);
              const power = companionPower(c);
              const { rewardMult, durationMult } = expeditionModifiers(c, zone);

              return (
                <div
                  key={c.uid}
                  onClick={() => !unavailable && onPick(c)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    background: unavailable ? '#111820' : '#1e2d3d',
                    border: `1px solid ${unavailable ? '#1e2a3a' : rankColor + '55'}`,
                    borderRadius: '8px', padding: '10px 12px',
                    cursor: unavailable ? 'not-allowed' : 'pointer',
                    opacity: unavailable ? 0.45 : 1,
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={e => { if (!unavailable) e.currentTarget.style.background = '#253545'; }}
                  onMouseLeave={e => { if (!unavailable) e.currentTarget.style.background = '#1e2d3d'; }}
                >
                  <span style={{ fontSize: '26px', filter: `drop-shadow(0 0 6px ${rankColor}66)` }}>{animal.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: '#c0ccd8' }}>{animal.name}</span>
                      <span style={{
                        fontSize: '10px', fontWeight: 700, color: rankColor,
                        background: rankColor + '22', borderRadius: '3px', padding: '1px 5px',
                      }}>{c.rank}</span>
                    </div>
                    <div style={{ fontSize: '10px', color: '#667788', marginTop: '2px' }}>
                      Niv.{c.level || 1} &nbsp;·&nbsp; ⚔️ {s.atk} &nbsp;🛡️ {s.def} &nbsp;❤️ {s.hp}
                    </div>
                    {!unavailable && (
                      <div style={{ fontSize: '10px', marginTop: '3px' }}>
                        <span style={{ color: '#8899aa' }}>💪 {power}</span>
                        <span style={{ color: '#556677' }}> / {zone.recommendedPower} conseillé &nbsp;·&nbsp; </span>
                        <span style={{ color: rewardMult >= 1 ? '#4caf50' : '#ff9800' }}>récomp. ×{rewardMult.toFixed(2)}</span>
                        {durationMult < 1 && <span style={{ color: '#4fc3f7' }}> &nbsp;·&nbsp; durée ×{durationMult.toFixed(2)}</span>}
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: 'right', fontSize: '10px', color: '#556677' }}>
                    {isBusy   ? '🗺️ En expédition' : ''}
                    {isResting ? `😴 Repos ${fmtTime(restLeft)}` : ''}
                    {!unavailable ? <span style={{ color: '#4caf50', fontSize: '11px' }}>✓ Disponible</span> : ''}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main view ─────────────────────────────────────────────────────────────────
export default function ExpeditionsView() {
  const { state, dispatch } = useGame();
  useTicker(); // anime la progression des expéditions / repos (temps réel)
  const skill = state.skills['expeditions'];
  const [pickingZone, setPickingZone] = useState(null); // zone object for modal

  if (!skill) return null;

  const companions  = state.companions || [];
  const activeExps  = state.activeExpeditions || [];
  const compRest    = state.companionRest || {};

  // Enrich expedition records with companion display data (animalId → icon, name, rank)
  const enrichedExps = activeExps.map(exp => {
    const owned = companions.find(c => c.uid === exp.companionUid);
    if (!owned) return { ...exp, _icon: '❓', _name: '?', _rank: 'D' };
    const animal = getAnimal(owned.animalId);
    return { ...exp, _icon: animal.icon, _name: animal.name, _rank: owned.rank, _animalId: owned.animalId };
  });

  const onSend = (zone) => setPickingZone(zone);
  const onPick = (companion) => {
    dispatch({ type: 'START_EXPEDITION', zoneId: pickingZone.id, companionUid: companion.uid });
    setPickingZone(null);
  };

  const inProgress = enrichedExps.filter(e => !e.collected);
  const done       = enrichedExps.filter(e => e.collected);

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 700 }}>🗺️ Expéditions</h2>
        <span style={{ fontSize: '11px', color: '#667788' }}>
          Niveau {skill.level}/99 &nbsp;·&nbsp; Envoie tes compagnons en mission !
        </span>
        {companions.length === 0 && (
          <span style={{ marginLeft: 'auto', fontSize: '11px', color: '#f44336' }}>
            ⚠️ Aucun compagnon — ouvre des boosters d'abord
          </span>
        )}
      </div>

      <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
        {/* ── Left: Zones ──────────────────────────────────────────── */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '1.5px', color: '#445566', textTransform: 'uppercase', marginBottom: '2px' }}>
            Zones d'expédition
          </div>
          {EXPEDITION_ZONES.map(zone => (
            <ZoneCard
              key={zone.id}
              zone={zone}
              expLevel={skill.level}
              companions={companions}
              activeExpeditions={activeExps}
              companionRest={compRest}
              onSend={onSend}
            />
          ))}
        </div>

        {/* ── Right: Active expeditions ─────────────────────────────── */}
        <div style={{ width: '280px', flexShrink: 0 }}>
          <div style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '1.5px', color: '#445566', textTransform: 'uppercase', marginBottom: '10px' }}>
            Expéditions actives
          </div>

          {enrichedExps.length === 0 ? (
            <div style={{
              background: '#131a24', border: '1px dashed #1e2a3a', borderRadius: '10px',
              padding: '30px 16px', textAlign: 'center', color: '#334455',
            }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>🗺️</div>
              <div style={{ fontSize: '12px' }}>Aucune expédition en cours</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {inProgress.map(exp => (
                <ExpeditionCard key={exp.uid} exp={exp} companionRest={compRest} dispatch={dispatch} />
              ))}
              {done.map(exp => (
                <ExpeditionCard key={exp.uid} exp={exp} companionRest={compRest} dispatch={dispatch} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Companion picker modal */}
      {pickingZone && (
        <CompanionPickerModal
          zone={pickingZone}
          companions={companions}
          activeExpeditions={activeExps}
          companionRest={compRest}
          onPick={onPick}
          onClose={() => setPickingZone(null)}
        />
      )}
    </div>
  );
}
