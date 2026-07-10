import { useState } from 'react';
import { useGame } from '../state/GameContext';
import { DUNGEONS, MONSTERS, ITEMS } from '../data/gameData';
import TypeBadge from './TypeBadge';

// Les 3 portes du hub des donjons.
const DOORS = [
  {
    id: 'epreuves',
    icon: '🗡️',
    name: 'Les Épreuves',
    mode: 'Vagues + Boss',
    reward: 'Gear unique',
    tagline: 'Enchaîne les vagues sans faiblir, terrasse le boss.',
    accent: '#f44336',
    grad: 'linear-gradient(180deg, #2a1414 0%, #160c0c 100%)',
    glow: 'rgba(244,67,54,0.35)',
  },
  {
    id: 'siege',
    icon: '🛡️',
    name: 'Le Siège',
    mode: 'Défense avec compagnons',
    reward: 'À venir',
    tagline: "Tes compagnons défendent l'Arbre-Monde contre l'assaut.",
    accent: '#4caf50',
    grad: 'linear-gradient(180deg, #14240e 0%, #0c160a 100%)',
    glow: 'rgba(76,175,80,0.35)',
  },
  {
    id: 'abime',
    icon: '🌀',
    name: "L'Abîme",
    mode: 'Vagues infinies',
    reward: 'Monnaie spéciale',
    tagline: 'Descends aussi loin que possible. Il n\'y a pas de fond.',
    accent: '#9c27b0',
    grad: 'linear-gradient(180deg, #1a1428 0%, #0e0a1a 100%)',
    glow: 'rgba(156,39,176,0.35)',
  },
];

export default function DonjonsView({ onEnter }) {
  const [openDoor, setOpenDoor] = useState(null);
  const [hovered, setHovered] = useState(null);

  if (openDoor) {
    const door = DOORS.find(d => d.id === openDoor);
    return <DoorRoom door={door} onBack={() => setOpenDoor(null)} onEnter={onEnter} />;
  }

  return (
    <div style={{ minHeight: '460px', height: 'calc(100vh - 220px)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ textAlign: 'center', marginBottom: '12px', fontSize: '13px', color: '#8899aa' }}>
        Trois portes s'offrent à toi. Choisis ta voie.
      </div>

      <div style={{ flex: 1, display: 'flex', gap: '16px', minHeight: 0 }}>
        {DOORS.map(door => {
          const isHover = hovered === door.id;
          return (
            <div
              key={door.id}
              onClick={() => setOpenDoor(door.id)}
              onMouseEnter={() => setHovered(door.id)}
              onMouseLeave={() => setHovered(null)}
              style={{
                flex: 1,
                position: 'relative',
                cursor: 'pointer',
                borderRadius: '14px',
                overflow: 'hidden',
                background: door.grad,
                border: `1px solid ${isHover ? door.accent : '#2e3a4e'}`,
                boxShadow: isHover ? `0 0 34px ${door.glow}, inset 0 0 60px ${door.glow}` : 'inset 0 0 40px rgba(0,0,0,0.4)',
                transform: isHover ? 'translateY(-6px)' : 'none',
                transition: 'all 0.25s ease',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '24px',
                textAlign: 'center',
              }}
            >
              {/* Fente lumineuse qui s'ouvre au survol */}
              <div style={{
                position: 'absolute', top: 0, bottom: 0, left: '50%', transform: 'translateX(-50%)',
                width: isHover ? '4px' : '0px',
                background: `linear-gradient(180deg, transparent, ${door.accent}, transparent)`,
                boxShadow: `0 0 20px ${door.accent}`,
                transition: 'width 0.3s ease',
                opacity: 0.8,
                zIndex: 0,
              }} />

              {/* Contenu (icône + texte) au-dessus de la fente lumineuse */}
              <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
              <div style={{
                fontSize: '80px', marginBottom: '18px',
                filter: isHover ? `drop-shadow(0 0 16px ${door.glow})` : 'none',
                transition: 'transform 0.25s ease',
                transform: isHover ? 'scale(1.08)' : 'scale(1)',
              }}>
                {door.icon}
              </div>

              {/* Plaque opaque : masque le trait lumineux derrière le texte */}
              <div style={{
                background: 'rgba(8,11,16,0.82)',
                backdropFilter: 'blur(4px)',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: '12px',
                padding: '16px 18px',
                display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%',
              }}>
              <h2 style={{ fontSize: '26px', fontWeight: 800, color: '#e8eef6', marginBottom: '8px' }}>
                {door.name}
              </h2>

              <div style={{
                fontSize: '12px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase',
                color: door.accent, marginBottom: '16px',
              }}>
                {door.mode}
              </div>

              <div style={{ fontSize: '13px', color: '#b0bccd', maxWidth: '240px', lineHeight: 1.5, marginBottom: '18px' }}>
                {door.tagline}
              </div>

              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: '6px',
                padding: '5px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: 700,
                background: 'rgba(0,0,0,0.35)', border: `1px solid ${door.accent}`, color: door.accent,
              }}>
                🎁 {door.reward}
              </div>

              <div style={{
                marginTop: '22px', fontSize: '12px', fontWeight: 700, letterSpacing: '0.5px',
                color: isHover ? door.accent : '#66788c', transition: 'color 0.2s',
              }}>
                {isHover ? '▶ Franchir la porte' : 'Cliquer pour entrer'}
              </div>
              </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Pièce derrière une porte ────────────────────────────────────────────────
function DoorRoom({ door, onBack, onEnter }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '18px' }}>
        <button className="btn btn-gray" onClick={onBack}>← Retour aux portes</button>
        <h2 style={{ fontSize: '22px', fontWeight: 700 }}>{door.icon} {door.name}</h2>
        <span style={{
          fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase',
          color: door.accent, border: `1px solid ${door.accent}`, borderRadius: '999px', padding: '3px 10px',
        }}>
          {door.mode}
        </span>
      </div>

      {door.id === 'epreuves' ? <EpreuvesRoom door={door} onEnter={onEnter} /> : <ComingSoon door={door} />}
    </div>
  );
}

// Porte 1 — Les Épreuves : liste de donjons jouables
function EpreuvesRoom({ door, onEnter }) {
  const { state } = useGame();
  const combatLevel = state.skills['combat']?.level || 1;
  const clears = state.dungeonClears || {};
  const inCombat = state.combat?.active;

  return (
    <div>
      <p style={{ fontSize: '13px', color: '#8899aa', marginBottom: '16px', maxWidth: '660px' }}>
        Chaque épreuve enchaîne des <strong>vagues</strong> de monstres puis un <strong>boss</strong>, sans
        soin gratuit entre les vagues — ton équipement et ta nourriture font la différence. Chaque victoire donne
        des <strong>Fragments d'Épreuve</strong> ; la <strong>première</strong> lâche en plus un <strong>équipement unique</strong>.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '12px' }}>
        {DUNGEONS.map(d => {
          const locked = combatLevel < d.levelRequired;
          const clearCount = clears[d.id] || 0;
          const done = clearCount > 0;
          const bossName = MONSTERS[d.boss]?.name;
          const uniqueGear = (d.firstClear?.items || []).find(it => ITEMS[it.item]?.equipSlot);
          const fragQty = (d.reward?.drops || []).reduce((s, x) => s + x.qty, 0);
          return (
            <div key={d.id} className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px', cursor: 'default', borderTop: `2px solid ${door.accent}`, opacity: locked ? 0.6 : 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '22px' }}>{d.icon}</span>
                <span style={{ fontWeight: 700, fontSize: '15px', color: '#e8eef6', flex: 1 }}>{d.name}</span>
                {done && <span style={{ fontSize: '10px', color: '#66bb6a', border: '1px solid #2d6a2d', borderRadius: '5px', padding: '1px 6px' }}>✓ ×{clearCount}</span>}
              </div>
              <div style={{ fontSize: '12px', color: '#8899aa' }}>🌊 {d.waves.length} vagues · 👑 {bossName}</div>
              {d.recommendedType && (
                <div style={{ fontSize: '12px', color: '#8899aa', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  Arme conseillée : <TypeBadge type={d.recommendedType} />
                </div>
              )}
              <div style={{ fontSize: '12px', color: '#c0ccd8' }}>🔺 {fragQty} Fragment{fragQty > 1 ? 's' : ''} / victoire</div>
              {uniqueGear && (
                <div style={{ fontSize: '12px', color: done ? '#66788c' : '#ffab40' }}>
                  {done ? '✓' : '★'} {ITEMS[uniqueGear.item]?.name} {done ? '(obtenu)' : '(1re victoire)'}
                </div>
              )}
              {locked ? (
                <div style={{ marginTop: '4px', fontSize: '12px', color: '#f2564a', fontWeight: 700 }}>🔒 Combat niveau {d.levelRequired}</div>
              ) : (
                <button
                  className="btn btn-green"
                  style={{ marginTop: '4px' }}
                  disabled={inCombat}
                  onClick={() => onEnter && onEnter(d.id)}
                >
                  {inCombat ? '⚔️ Combat en cours…' : '⚔️ Entrer'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Portes 2 & 3 — pages "en préparation"
function ComingSoon({ door }) {
  const pitch = door.id === 'siege'
    ? "Repousse des vagues d'assaillants qui menacent l'Arbre-Monde. Tu déploies tes compagnons comme défenseurs à tes côtés — enfin une raison d'utiliser ta collection au combat. Un boss commandant clôt chaque assaut."
    : "Un donjon sans fin : les étages s'enchaînent, de plus en plus redoutables. Descends le plus profond possible pour engranger une monnaie spéciale, échangeable contre des récompenses exclusives.";
  return (
    <div style={{
      textAlign: 'center', padding: '48px 24px', maxWidth: '620px', margin: '0 auto',
      border: `1px dashed ${door.accent}`, borderRadius: '14px', background: 'rgba(0,0,0,0.2)',
    }}>
      <div style={{ fontSize: '64px', marginBottom: '12px' }}>{door.icon}</div>
      <div style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: door.accent, marginBottom: '14px' }}>
        🚧 En préparation
      </div>
      <p style={{ fontSize: '14px', color: '#b0bccd', lineHeight: 1.6 }}>{pitch}</p>
      <div style={{ marginTop: '18px', fontSize: '12px', color: '#66788c' }}>
        Récompense prévue : <strong style={{ color: door.accent }}>{door.reward}</strong>
      </div>
    </div>
  );
}
