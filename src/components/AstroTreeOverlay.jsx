import { useState } from 'react';
import { ASTRO_TREE_NODES } from '../data/gameData';

const TIER_BORDER = { 1: '#4488aa', 2: '#7744cc', 3: '#cc8844' };
const TIER_FILL   = { 1: '#0e1e2e', 2: '#1a0e2e', 3: '#2e1e0e' };
const TIER_LABEL_REQ = { 1: 1, 2: 10, 3: 30 };

function effectLabel(effect, rank) {
  const pct = (Math.abs(effect.mult) * rank * 100).toFixed(0);
  if (effect.type === 'time_mult')   return `−${pct}% vitesse`;
  if (effect.type === 'xp_bonus')    return `+${pct}% XP`;
  if (effect.type === 'prod_mult')   return `+${pct}% drops`;
  if (effect.type === 'drop_chance') return `+${pct}% chance`;
  return `+${pct}%`;
}

function effectTypeLabel(type) {
  if (type === 'time_mult')   return '⚡ Vitesse';
  if (type === 'xp_bonus')    return '📚 XP';
  if (type === 'prod_mult')   return '📦 Production';
  if (type === 'drop_chance') return '🎲 Chance drop';
  return '✨ Bonus';
}

// Build summary of total bonuses from treeState
function computeSummary(nodes, treeState) {
  const byType = {};
  nodes.forEach(node => {
    const rank = treeState[node.id] || 0;
    if (rank <= 0) return;
    const eff = node.effect;
    const key = eff.type + (eff.item ? `_${eff.item}` : '');
    if (!byType[key]) byType[key] = { type: eff.type, item: eff.item, skill: eff.skill, total: 0, nodes: [] };
    byType[key].total += eff.mult * rank;
    byType[key].nodes.push({ icon: node.icon, label: node.label, rank, contribution: eff.mult * rank });
  });
  return Object.values(byType);
}

export default function AstroTreeOverlay({ constellation, treeState, stars, linkedLevel, onClose, onUpgrade }) {
  const [hovered, setHovered] = useState(null);
  const nodes   = ASTRO_TREE_NODES[constellation.id] || [];
  const R       = 24;
  const summary = computeSummary(nodes, treeState);
  const hasAnyBonus = summary.length > 0;

  const getNodeMeta = (node) => {
    const rank      = treeState[node.id] || 0;
    const parentsOk = node.parents.every(pId => (treeState[pId] || 0) >= 1);
    const levelOk   = linkedLevel >= node.levelRequired;
    const canUp     = parentsOk && levelOk && rank < 3;
    const cost      = node.baseCost * (rank + 1);
    return { rank, parentsOk, levelOk, canUp, cost, canAfford: stars >= cost };
  };

  const hovNode = hovered ? nodes.find(n => n.id === hovered) : null;
  const hovMeta = hovNode ? getNodeMeta(hovNode) : null;

  return (
    <div
      style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.82)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000 }}
      onClick={onClose}
    >
      <div
        style={{ background:'#131b26', border:'1px solid #3a4a5e', borderRadius:'12px', padding:'20px', width:'1060px', maxWidth:'96vw', maxHeight:'94vh', overflowY:'auto' }}
        onClick={e => e.stopPropagation()}
      >
        {/* ── Header ── */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'14px' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
            <span style={{ fontSize:'30px' }}>{constellation.icon}</span>
            <div>
              <div style={{ fontWeight:700, fontSize:'16px' }}>{constellation.name} — Arbre de compétences</div>
              <div style={{ fontSize:'11px', color:'#8899aa' }}>
                Liée à {constellation.linkedSkill} · Niveau actuel {linkedLevel}
              </div>
            </div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
            <div style={{ background:'#2a2a0e', border:'1px solid #5a5a1e', borderRadius:'20px', padding:'4px 14px', fontWeight:700, color:'#ffd700', fontSize:'13px' }}>
              ⭐ {stars}
            </div>
            <button className="btn btn-gray" onClick={onClose}>✕</button>
          </div>
        </div>

        {/* ── Tier legend ── */}
        <div style={{ display:'flex', gap:'18px', marginBottom:'10px', fontSize:'11px', color:'#8899aa', flexWrap:'wrap' }}>
          {[1,2,3].map(t => (
            <span key={t} style={{ display:'flex', alignItems:'center', gap:'5px' }}>
              <span style={{ display:'inline-block', width:10, height:10, borderRadius:'50%', background:TIER_FILL[t], border:`1px solid ${TIER_BORDER[t]}` }} />
              Palier {t} — Niv. {TIER_LABEL_REQ[t]}
            </span>
          ))}
          <span style={{ display:'flex', alignItems:'center', gap:'5px' }}>
            <span style={{ display:'inline-block', width:10, height:10, borderRadius:'50%', background:'#1a3a1a', border:'1px solid #ffd700' }} />
            Rang max (3)
          </span>
        </div>

        {/* ── Main area: SVG + Right panel ── */}
        <div style={{ display:'flex', gap:'14px', alignItems:'flex-start' }}>

          {/* SVG tree */}
          <div style={{ flex:'1 1 0', minWidth:0 }}>
            <svg viewBox="0 0 600 430" width="100%" style={{ display:'block', userSelect:'none' }}>
              <line x1="0" y1="155" x2="600" y2="155" stroke="#1e2a3a" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="0" y1="295" x2="600" y2="295" stroke="#1e2a3a" strokeWidth="1" strokeDasharray="4 4" />
              {[1,2,3].map(t => (
                <text key={t} x="4" y={t===1?80 : t===2?220 : 360} fontSize="9" fill="#445566" fontFamily="sans-serif">P{t}</text>
              ))}

              {/* Connection lines */}
              {nodes.map(node =>
                node.parents.map(pId => {
                  const parent = nodes.find(n => n.id === pId);
                  if (!parent) return null;
                  return (
                    <line key={`${pId}→${node.id}`}
                      x1={parent.x} y1={parent.y}
                      x2={node.x}   y2={node.y}
                      stroke={(treeState[pId] || 0) >= 1 ? '#2d5a2d' : '#1e2a3a'}
                      strokeWidth="2"
                    />
                  );
                })
              )}

              {/* Nodes */}
              {nodes.map(node => {
                const { rank, parentsOk, levelOk, canUp, canAfford } = getNodeMeta(node);
                const isHov = hovered === node.id;
                let fill, stroke;
                if (rank >= 3)       { fill='#1a3a1a'; stroke='#ffd700'; }
                else if (rank > 0)   { fill='#0e2a0e'; stroke='#4caf50'; }
                else if (!parentsOk) { fill='#0e131a'; stroke='#2e3a4e'; }
                else if (!levelOk)   { fill='#1a0e0e'; stroke='#5a2a2a'; }
                else                 { fill=TIER_FILL[node.tier]; stroke=TIER_BORDER[node.tier]; }

                return (
                  <g key={node.id}
                    style={{ cursor: canUp ? 'pointer' : 'default' }}
                    onMouseEnter={() => setHovered(node.id)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => canUp && canAfford && onUpgrade(node.id)}
                  >
                    {isHov && canUp && canAfford && (
                      <circle cx={node.x} cy={node.y} r={R+7} fill="none" stroke={TIER_BORDER[node.tier]} strokeWidth="1.5" opacity="0.35" />
                    )}
                    <circle cx={node.x} cy={node.y} r={R} fill={fill} stroke={stroke} strokeWidth={rank>0?2:1.5} />
                    <text x={node.x} y={node.y} textAnchor="middle" dominantBaseline="central" fontSize="13" style={{ pointerEvents:'none' }}>
                      {node.icon}
                    </text>
                    {parentsOk && !levelOk && (
                      <text x={node.x+14} y={node.y-14} fontSize="10" textAnchor="middle">🔒</text>
                    )}
                    {[-7,0,7].map((dx, i) => (
                      <circle key={i} cx={node.x+dx} cy={node.y+R-6} r={3}
                        fill={i < rank ? '#ffd700' : '#1e2a3a'}
                        stroke={i < rank ? '#ffa000' : '#2e3a4e'}
                        strokeWidth="1"
                      />
                    ))}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* ── Right: Active bonuses panel ── */}
          <div style={{ width:'290px', flexShrink:0, display:'flex', flexDirection:'column', gap:'8px' }}>
            <div className="panel" style={{ padding:'12px' }}>
              <div className="panel-title" style={{ marginBottom:'10px' }}>✨ Bonus actifs</div>

              {!hasAnyBonus ? (
                <p style={{ fontSize:'11px', color:'#445566', textAlign:'center', padding:'20px 0' }}>
                  Aucun nœud débloqué.<br/>Dépensez des ⭐ pour activer des bonus.
                </p>
              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
                  {summary.map((group, gi) => {
                    const totalPct = (Math.abs(group.total) * 100).toFixed(1);
                    const isReduction = group.type === 'time_mult';
                    const sign = isReduction ? '−' : '+';
                    const color = isReduction ? '#4dd0e1' : '#66bb6a';
                    return (
                      <div key={gi} style={{ background:'#0e1520', border:'1px solid #2e3a4e', borderRadius:'5px', padding:'8px' }}>
                        {/* Group header */}
                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'6px' }}>
                          <span style={{ fontSize:'11px', fontWeight:700, color:'#8899aa' }}>
                            {effectTypeLabel(group.type)}
                            {group.item && <span style={{ color:'#667788', fontWeight:400 }}> · {group.item.replace(/_/g,' ')}</span>}
                          </span>
                          <span style={{ fontWeight:700, fontSize:'13px', color }}>
                            {sign}{totalPct}%
                          </span>
                        </div>
                        {/* Individual node contributions */}
                        {group.nodes.map((n, ni) => (
                          <div key={ni} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', fontSize:'10px', color:'#667788', paddingLeft:'4px', marginBottom:'2px' }}>
                            <span>{n.icon} {n.label}</span>
                            <span style={{ color }}>
                              {sign}{(Math.abs(n.contribution) * 100).toFixed(0)}% <span style={{ color:'#445566' }}>rg{n.rank}</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Cost reference */}
            <div className="panel" style={{ padding:'10px' }}>
              <div className="panel-title" style={{ marginBottom:'6px', fontSize:'10px' }}>📊 Coûts par palier</div>
              <div style={{ fontSize:'10px', color:'#667788', lineHeight:'1.8' }}>
                <div>Palier 1 : <span style={{ color:'#ffd700' }}>5 / 10 / 15 ⭐</span></div>
                <div>Palier 2 : <span style={{ color:'#ffd700' }}>15 / 30 / 45 ⭐</span></div>
                <div>Palier 3 : <span style={{ color:'#ffd700' }}>40 / 80 / 120 ⭐</span></div>
                <div style={{ marginTop:'4px', color:'#445566' }}>Chance d'étoile : 5% / cycle</div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Bottom: Node hover info ── */}
        <div style={{ marginTop:'12px', minHeight:'78px', background:'#0e1520', border:'1px solid #2e3a4e', borderRadius:'6px', padding:'12px' }}>
          {hovNode && hovMeta ? (
            <div style={{ display:'flex', gap:'14px', alignItems:'flex-start' }}>
              <span style={{ fontSize:'26px', flexShrink:0 }}>{hovNode.icon}</span>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:700, fontSize:'13px', marginBottom:'2px' }}>{hovNode.label}</div>
                <div style={{ fontSize:'11px', color:'#8899aa' }}>
                  {hovNode.description} · Palier {hovNode.tier} · Niv. {hovNode.levelRequired} requis
                </div>
                {hovMeta.rank > 0 && (
                  <div style={{ marginTop:'4px', fontSize:'11px', color:'#4caf50' }}>
                    Bonus actif : {effectLabel(hovNode.effect, hovMeta.rank)}
                    {hovMeta.rank < 3 && <span style={{ color:'#8899aa' }}> → {effectLabel(hovNode.effect, 3)} au rang max</span>}
                  </div>
                )}
              </div>
              <div style={{ textAlign:'right', flexShrink:0, minWidth:'120px' }}>
                {hovMeta.rank >= 3 ? (
                  <div style={{ color:'#ffd700', fontWeight:700, fontSize:'12px' }}>✨ Rang maximum</div>
                ) : !hovMeta.parentsOk ? (
                  <div style={{ color:'#667788', fontSize:'11px' }}>Débloquez les nœuds parents d'abord</div>
                ) : !hovMeta.levelOk ? (
                  <div style={{ color:'#f44336', fontSize:'11px' }}>🔒 Niveau {hovNode.levelRequired} requis</div>
                ) : (
                  <div>
                    <div style={{ fontSize:'11px', color:'#8899aa', marginBottom:'3px' }}>
                      Rang {hovMeta.rank} → {hovMeta.rank+1}
                    </div>
                    <div style={{ fontWeight:700, fontSize:'15px', color: hovMeta.canAfford ? '#ffd700' : '#f44336' }}>
                      ⭐ {hovMeta.cost}
                    </div>
                    {!hovMeta.canAfford
                      ? <div style={{ fontSize:'10px', color:'#f44336' }}>Pas assez d'étoiles</div>
                      : <button className="btn btn-green" style={{ marginTop:'5px', fontSize:'10px', padding:'3px 10px' }}
                          onClick={() => onUpgrade(hovNode.id)}>
                          Améliorer
                        </button>
                    }
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div style={{ textAlign:'center', color:'#445566', fontSize:'12px', paddingTop:'22px' }}>
              Survolez un nœud pour voir ses détails — cliquez pour l'améliorer
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
