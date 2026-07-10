import { useState } from 'react';
import { useGame } from '../state/GameContext';
import { ASTRO_TREE_NODES } from '../data/gameData';
import AstroTreeOverlay from './AstroTreeOverlay';

export default function AstrologyView() {
  const { state, dispatch } = useGame();
  const skill        = state.skills['astrologie'];
  const skillId      = 'astrologie';
  const constellations = state.astrology || [];
  const activeAction = state.activeActions[skillId];
  const progress     = state.actionProgress[skillId] || 0;
  const stars        = state.astrologyStars || 0;
  const astrologyTree = state.astrologyTree || {};

  const [openTreeId, setOpenTreeId] = useState(null);

  if (!skill) return null;

  const handleStudy = (c) => {
    if (activeAction?.id === c.id) {
      dispatch({ type: 'STOP_ACTION', skillId });
    } else {
      dispatch({ type: 'START_ACTION', skillId, actionData: { id: c.id, xpPerAction: 15, duration: 5 } });
    }
  };

  const openConst = constellations.find(c => c.id === openTreeId);

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom:'14px', display:'flex', alignItems:'center', gap:'10px', flexWrap:'wrap' }}>
        <h2 style={{ fontSize:'16px', fontWeight:700 }}>{skill.icon} Astrologie</h2>
        <div style={{ display:'flex', alignItems:'center', gap:'6px', background:'#2a2a1a', border:'1px solid #5a5a2a', borderRadius:'10px', padding:'5px 12px' }}>
          <span style={{ fontSize:'18px' }}>⭐</span>
          <span style={{ fontWeight:700, color:'#ffd700', fontSize:'16px' }}>{stars}</span>
          <span style={{ fontSize:'13px', color:'#8899aa' }}>étoiles</span>
        </div>
        {activeAction && (
          <button className="btn btn-red" onClick={() => dispatch({ type:'STOP_ACTION', skillId })}>
            ⏹ Arrêter
          </button>
        )}
      </div>

      {/* Constellation cards — full width */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:'14px' }}>
        {constellations.map(c => {
          const linkedLevel = state.skills[c.linkedSkill]?.level || 0;
          const locked      = linkedLevel < c.levelRequired;
          const isStudying  = activeAction?.id === c.id;
          const constTree   = astrologyTree[c.id] || {};
          const treeNodes   = ASTRO_TREE_NODES[c.id] || [];
          const unlockedCount = Object.values(constTree).filter(r => r > 0).length;
          const maxedCount  = Object.values(constTree).filter(r => r >= 3).length;
          const totalNodes  = treeNodes.length;

          return (
            <div key={c.id} className={`astro-card ${locked ? 'locked' : ''}`}
              style={{ cursor: locked ? 'not-allowed' : 'default' }}>
              {/* Card header */}
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'10px' }}>
                <span style={{ fontSize:'40px' }}>{c.icon}</span>
                <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:'3px' }}>
                  {locked && <span style={{ fontSize:'12px', color:'#f44336', fontWeight:700 }}>🔒 Niv. {c.levelRequired}</span>}
                  {isStudying && (
                    <span style={{ width:'10px', height:'10px', borderRadius:'50%', background:'#4caf50', display:'inline-block', boxShadow:'0 0 5px #4caf50' }} />
                  )}
                </div>
              </div>

              <div style={{ fontWeight:700, fontSize:'16px', marginBottom:'4px' }}>{c.name}</div>
              <div style={{ fontSize:'13px', color:'#8899aa', marginBottom:'8px' }}>{c.description}</div>

              {/* Tree progress */}
              {!locked && (
                <div style={{ fontSize:'13px', color:'#667788', marginBottom:'10px' }}>
                  🌳 {unlockedCount}/{totalNodes} nœuds
                  {maxedCount > 0 && <span style={{ color:'#ffd700', marginLeft:'4px' }}>({maxedCount} ✨ max)</span>}
                </div>
              )}

              {/* Buttons */}
              {!locked && (
                <div style={{ display:'flex', gap:'5px', flexDirection:'column' }}>
                  {isStudying ? (
                    <div>
                      <div style={{ marginBottom:'6px' }}>
                        <div className="progress-bar progress-blue" style={{ height:'6px' }}>
                          <div className="progress-bar-fill" style={{ width:`${progress*100}%` }} />
                        </div>
                      </div>
                      <div style={{ display:'flex', gap:'6px' }}>
                        <button className="btn btn-red" style={{ flex:1 }}
                          onClick={e => { e.stopPropagation(); handleStudy(c); }}>
                          ⏹ Arrêter
                        </button>
                        <button className="btn btn-blue" style={{ flex:1 }}
                          onClick={() => setOpenTreeId(c.id)}>
                          🌳 Arbre
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display:'flex', gap:'6px' }}>
                      <button className="btn btn-green" style={{ flex:1 }}
                        onClick={e => { e.stopPropagation(); handleStudy(c); }}>
                        📚 Étudier (+1⭐)
                      </button>
                      <button className="btn btn-blue" style={{ flex:1 }}
                        onClick={() => setOpenTreeId(c.id)}>
                        🌳 Arbre
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Tree overlay */}
      {openTreeId && openConst && (
        <AstroTreeOverlay
          constellation={openConst}
          treeState={astrologyTree[openTreeId] || {}}
          stars={stars}
          linkedLevel={state.skills[openConst.linkedSkill]?.level || 0}
          onClose={() => setOpenTreeId(null)}
          onUpgrade={(nodeId) => dispatch({ type:'UPGRADE_ASTRO_NODE', constellationId: openTreeId, nodeId })}
        />
      )}
    </div>
  );
}
