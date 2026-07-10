import { masteryLevelFromXp, masteryDoubleChance, masteryXpForLevel, MASTERY_MAX_LEVEL } from '../data/gameData';

// Petite barre de maîtrise réutilisable (recettes de craft/cuisine).
export default function MasteryBar({ xp = 0 }) {
  const level = masteryLevelFromXp(xp);
  const isMax = level >= MASTERY_MAX_LEVEL;
  const floor = masteryXpForLevel(level);
  const next  = isMax ? floor : masteryXpForLevel(level + 1);
  const pct   = isMax ? 1 : Math.min(1, (xp - floor) / (next - floor));
  const dbl   = Math.round(masteryDoubleChance(level) * 100);
  return (
    <div style={{ marginBottom: '10px' }} title={`Maîtrise ${level}/99 — +${dbl}% de chance de double production`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#c9a227', marginBottom: '3px' }}>
        <span>🏅 Maîtrise {level}{isMax ? ' (max)' : ''}</span>
        <span style={{ color: '#8899aa' }}>+{dbl}% chance ×2</span>
      </div>
      <div style={{ height: '5px', background: '#0a1018', borderRadius: '3px', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct * 100}%`, background: isMax ? '#ffd700' : '#c9a227' }} />
      </div>
    </div>
  );
}
