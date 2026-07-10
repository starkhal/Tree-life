import { useState } from 'react';
import { useGame } from '../state/GameContext';
import { useTicker } from '../hooks/useTicker';
import { FARMING_SEEDS } from '../data/gameData';

const PATCH_GROUPS = [
  { type: 'potagers', label: '🥕 Potagers',            hint: 'Légumes pour la cuisine du jardin' },
  { type: 'herbes',   label: "🌿 Parcelles d'herbes",  hint: 'Herbes pour tisanes & élixirs'      },
  { type: 'arbres',   label: "🌳 Terrains d'arbres",   hint: 'Arbres fruitiers'                    },
];

export default function FarmingView() {
  const { state, dispatch } = useGame();
  useTicker(); // anime les barres de pousse / compte-à-rebours (temps réel)
  const skill = state.skills['agriculture'];
  // seedModal : { patchType, patchId } (une parcelle) | { patchType, plantAll: true } (tout un groupe)
  const [seedModal, setSeedModal] = useState(null);
  const hasGestion = !!state.upgrades?.gestion_agricole;

  if (!skill) return null;

  // Une parcelle est débloquée si son flag statique l'indique OU si le niveau atteint le prérequis.
  const isUnlocked = (patch) => patch.unlocked || skill.level >= patch.levelRequired;

  const emptyUnlockedOf = (patchType) =>
    (state.farming[patchType] || []).filter(p => isUnlocked(p) && !p.plant);

  // Tout planter : plante la graine choisie dans toutes les parcelles vides de son groupe.
  const handlePlantAll = (seed) => {
    let remaining = state.inventory[seed.id] || 0;
    emptyUnlockedOf(seed.patch).forEach(p => {
      if (remaining > 0) {
        dispatch({ type: 'PLANT_SEED', patchType: seed.patch, patchId: p.id, seed });
        remaining--;
      }
    });
    setSeedModal(null);
  };

  // Graines pertinentes pour le groupe ciblé par la modale.
  const modalSeeds = seedModal ? FARMING_SEEDS.filter(s => s.patch === seedModal.patchType) : [];

  return (
    <div>
      <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ fontSize: '16px', fontWeight: 700 }}>{skill.icon} {skill.name}</h2>
        {hasGestion && (
          <button className="btn btn-green" onClick={() => dispatch({ type: 'HARVEST_ALL' })}>🌾 Tout récolter</button>
        )}
      </div>

      {PATCH_GROUPS.map(group => {
        const patches = state.farming[group.type] || [];
        if (patches.length === 0) return null;
        const canPlantAll = emptyUnlockedOf(group.type).length > 0;

        return (
          <div key={group.type} style={{ marginBottom: '22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#c0ccd8' }}>{group.label}</div>
                <div style={{ fontSize: '11px', color: '#445566', fontStyle: 'italic' }}>{group.hint}</div>
              </div>
              {hasGestion && (
                <button
                  className="btn btn-blue"
                  onClick={() => setSeedModal({ patchType: group.type, plantAll: true })}
                  disabled={!canPlantAll}
                  style={{ opacity: canPlantAll ? 1 : 0.5 }}
                >
                  🌱 Tout planter
                </button>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '14px' }}>
              {patches.map(patch => {
                const unlocked = isUnlocked(patch);
                const now = Date.now();
                const isReady = patch.plant && patch.readyAt && now >= patch.readyAt;
                const isGrowing = patch.plant && !isReady;
                const growProgress = isGrowing
                  ? Math.min(1, 1 - (patch.readyAt - now) / (patch.plant.growTime * 1000))
                  : 0;

                return (
                  <div
                    key={patch.id}
                    className={`patch-card ${isReady ? 'ready' : isGrowing ? 'growing' : ''} ${!unlocked ? 'locked' : ''}`}
                  >
                    <div style={{ fontWeight: 600, fontSize: '15px', marginBottom: '8px', color: '#c0ccd8' }}>
                      {patch.name}
                    </div>

                    {!unlocked ? (
                      <div style={{ textAlign: 'center', padding: '16px 0', color: '#556677', fontSize: '14px' }}>
                        <div style={{ fontSize: '32px' }}>🔒</div>
                        <div>Niveau {patch.levelRequired} requis</div>
                      </div>
                    ) : isReady ? (
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '44px', margin: '6px 0' }}>{patch.plant.icon}</div>
                        <div style={{ fontSize: '13px', color: '#4caf50', marginBottom: '10px' }}>✅ Prêt à récolter!</div>
                        <button
                          className="btn btn-green"
                          style={{ width: '100%' }}
                          onClick={() => dispatch({ type: 'HARVEST_PATCH', patchType: group.type, patchId: patch.id })}
                        >
                          🌾 Récolter
                        </button>
                      </div>
                    ) : isGrowing ? (
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '44px', margin: '6px 0' }}>{patch.plant.icon}</div>
                        <div style={{ fontSize: '13px', color: '#ff9800', marginBottom: '6px' }}>⏳ En pousse...</div>
                        <div className="progress-bar progress-orange" style={{ marginBottom: '6px' }}>
                          <div className="progress-bar-fill" style={{ width: `${growProgress * 100}%` }} />
                        </div>
                        <div style={{ fontSize: '12px', color: '#8899aa', marginBottom: '8px' }}>
                          {Math.ceil((patch.readyAt - now) / 1000)}s restant
                        </div>
                        {patch.fertilized ? (
                          <div style={{ fontSize: '12px', color: '#4caf50' }}>🌱 Engrais appliqué</div>
                        ) : (
                          <button
                            className="btn btn-green"
                            style={{ width: '100%', opacity: (state.inventory['engrais'] || 0) > 0 ? 1 : 0.4 }}
                            onClick={() => dispatch({ type: 'APPLY_FERTILIZER', patchType: group.type, patchId: patch.id })}
                            disabled={!(state.inventory['engrais'] || 0)}
                          >
                            🌱 Engrais ({state.inventory['engrais'] || 0})
                          </button>
                        )}
                      </div>
                    ) : (
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '44px', margin: '6px 0', color: '#556677' }}>🟫</div>
                        <div style={{ fontSize: '13px', color: '#8899aa', marginBottom: '10px' }}>Parcelle vide</div>
                        <button
                          className="btn btn-green"
                          style={{ width: '100%' }}
                          onClick={() => setSeedModal({ patchType: group.type, patchId: patch.id })}
                        >
                          🌱 Planter
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Seed selection modal — single patch OR tout planter (filtré par groupe) */}
      {seedModal && (
        <div className="modal-overlay" onClick={() => setSeedModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">
              <span>
                {seedModal.plantAll
                  ? `🌱 Tout planter (${emptyUnlockedOf(seedModal.patchType).length} parcelles vides)`
                  : 'Choisir une graine'}
              </span>
              <span className="modal-close" onClick={() => setSeedModal(null)}>✕</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {modalSeeds.map(seed => {
                const locked = skill.level < seed.levelRequired;
                const have = state.inventory[seed.id] || 0;
                return (
                  <div
                    key={seed.id}
                    className={`recipe-card ${locked || have === 0 ? 'locked' : ''}`}
                    onClick={() => {
                      if (locked || have === 0) return;
                      if (seedModal.plantAll) {
                        handlePlantAll(seed);
                      } else {
                        dispatch({ type: 'PLANT_SEED', patchType: seedModal.patchType, patchId: seedModal.patchId, seed });
                        setSeedModal(null);
                      }
                    }}
                  >
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <span style={{ fontSize: '24px' }}>{seed.icon}</span>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '12px' }}>{seed.name}</div>
                        <div style={{ fontSize: '10px', color: '#8899aa' }}>
                          ⏱ {seed.growTime}s | Stock: {have}
                        </div>
                        {locked && <div style={{ fontSize: '10px', color: '#f44336' }}>🔒 Niveau {seed.levelRequired}</div>}
                        {!locked && have === 0 && <div style={{ fontSize: '10px', color: '#f44336' }}>Aucune graine</div>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
