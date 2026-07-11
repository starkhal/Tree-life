import { COMBAT_TYPES } from '../data/gameData';

// Pastille de type de combat (⚡ Foudre / 💧 Eau / ⛰️ Terre).
export default function TypeBadge({ type, size = 'sm' }) {
  const t = COMBAT_TYPES[type];
  if (!t) return null;
  const lg = size === 'lg';
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '4px',
      padding: lg ? '3px 10px' : '1px 7px',
      borderRadius: '99px',
      fontSize: lg ? '12px' : '10px',
      fontWeight: 700,
      color: t.color,
      background: `${t.color}22`,
      border: `1px solid ${t.color}66`,
      whiteSpace: 'nowrap',
    }}>
      {t.icon} {t.name}
    </span>
  );
}
