import { useGame } from '../state/GameContext';

export default function LockedSkillView({ skillId }) {
  const { state } = useGame();
  const skill = state.skills[skillId];
  if (!skill) return null;

  return (
    <div style={{ textAlign: 'center', padding: '60px 20px' }}>
      <div style={{ fontSize: '64px', marginBottom: '16px' }}>🔒</div>
      <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px', color: '#f44336' }}>
        {skill.icon} {skill.name}
      </h2>
      <p style={{ color: '#8899aa', fontSize: '14px', marginBottom: '6px' }}>
        Cette compétence est verrouillée.
      </p>
      <p style={{ color: '#556677', fontSize: '13px' }}>
        Niveau {skill.unlockLevel} requis pour débloquer.
      </p>
    </div>
  );
}
