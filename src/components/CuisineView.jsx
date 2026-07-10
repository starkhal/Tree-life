import { useState } from 'react';
import { useGame } from '../state/GameContext';
import { CRAFT_RECIPES, CRAFT_CATEGORIES, ITEMS, FOOD_ITEMS } from '../data/gameData';
import MasteryBar from './MasteryBar';

export default function CuisineView() {
  const { state, dispatch } = useGame();
  const skillId = 'cuisine';
  const skill = state.skills[skillId];
  const recipes = CRAFT_RECIPES[skillId] || [];
  const categories = CRAFT_CATEGORIES[skillId] || [];
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(categories[0]?.id || '');
  const activeAction = state.activeActions[skillId];
  const progress = state.actionProgress[skillId] || 0;

  if (!skill) return null;

  const selected = selectedRecipe ? recipes.find(r => r.id === selectedRecipe) : null;

  const canCook = (recipe) => {
    if (!recipe) return false;
    if (skill.level < recipe.levelRequired) return false;
    return recipe.ingredients.every(ing => (state.inventory[ing.item] || 0) >= ing.qty);
  };

  const handleCook = () => {
    if (!selected || !canCook(selected)) return;
    if (activeAction?.id === selected.id) {
      dispatch({ type: 'STOP_ACTION', skillId });
    } else {
      dispatch({
        type: 'START_ACTION', skillId,
        actionData: {
          id: selected.id,
          xpPerAction: selected.xpPerCraft,
          duration: selected.timeSeconds,
          cookRecipe: selected,
        },
      });
    }
  };

  const filteredRecipes = activeTab ? recipes.filter(r => r.category === activeTab) : recipes;
  const totalFoodInStock = FOOD_ITEMS.reduce((sum, id) => sum + (state.inventory[id] || 0), 0);

  return (
    <div>
      <div style={{ marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 700 }}>{skill.icon} Cuisine</h2>
        <span className="badge badge-gray" style={{ fontSize: '11px' }}>{totalFoodInStock} aliments en stock</span>
      </div>

      {/* Category tabs */}
      <div className="tabs">
        {categories.map(cat => (
          <button key={cat.id} className={`tab ${activeTab === cat.id ? 'active' : ''}`} onClick={() => setActiveTab(cat.id)}>
            {cat.name}
          </button>
        ))}
      </div>

      <div className="panel-row">
        {/* Left: active recipe */}
        <div className="panel">
          <div className="panel-title">Recette active</div>

          {selected ? (
            <div>
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                <span style={{ fontSize: '40px' }}>{selected.icon}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '14px' }}>{selected.name}</div>
                  <div style={{ fontSize: '11px', color: '#8899aa', marginTop: '2px' }}>
                    Niveau {selected.levelRequired} · {selected.xpPerCraft} XP · ⏱ {selected.timeSeconds}s
                  </div>
                  <div style={{
                    display: 'inline-block', marginTop: '4px',
                    background: '#1a3a1a', border: '1px solid #2d6a2d',
                    borderRadius: '4px', padding: '2px 8px',
                    fontSize: '12px', fontWeight: 700, color: '#66bb6a',
                  }}>
                    ❤️ +{selected.hpRestore} PV en combat
                  </div>
                </div>
              </div>

              {/* Ingredients */}
              <div style={{ marginBottom: '10px' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#8899aa', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>
                  Ingrédients
                </div>
                {selected.ingredients.map(ing => {
                  const have = state.inventory[ing.item] || 0;
                  const ok = have >= ing.qty;
                  return (
                    <div key={ing.item} style={{
                      display: 'flex', alignItems: 'center', gap: '8px',
                      padding: '5px 8px', marginBottom: '3px',
                      background: ok ? '#1a2a1a' : '#2a1a1a',
                      border: `1px solid ${ok ? '#2d4a2d' : '#4a2d2d'}`,
                      borderRadius: '4px', fontSize: '12px',
                    }}>
                      <span style={{ fontSize: '18px' }}>{ITEMS[ing.item]?.icon}</span>
                      <span style={{ flex: 1 }}>{ITEMS[ing.item]?.name}</span>
                      <span style={{ fontWeight: 700, color: ok ? '#4caf50' : '#f44336' }}>
                        {have}/{ing.qty}
                      </span>
                      <span style={{ color: ok ? '#4caf50' : '#f44336', fontSize: '14px' }}>
                        {ok ? '✓' : '✗'}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Output */}
              <div style={{ marginBottom: '12px' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#8899aa', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>
                  Produit
                </div>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '8px', background: '#1a2332', borderRadius: '4px', border: '1px solid #2e3a4e',
                }}>
                  <span style={{ fontSize: '22px' }}>{ITEMS[selected.output.item]?.icon}</span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '12px' }}>{ITEMS[selected.output.item]?.name}</div>
                    <div style={{ fontSize: '11px', color: '#66bb6a', fontWeight: 700 }}>
                      ❤️ Restaure {selected.hpRestore} PV
                    </div>
                  </div>
                  <span style={{ marginLeft: 'auto', color: '#ffd700', fontSize: '11px' }}>
                    En stock : {state.inventory[selected.output.item] || 0}
                  </span>
                </div>
              </div>

              {/* Progress */}
              {activeAction?.id === selected.id && (
                <div style={{ marginBottom: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#8899aa', marginBottom: '3px' }}>
                    <span>Cuisson en cours...</span>
                    <span>{Math.round(progress * 100)}%</span>
                  </div>
                  <div className="progress-bar progress-orange">
                    <div className="progress-bar-fill" style={{ width: `${progress * 100}%` }} />
                  </div>
                </div>
              )}

              <MasteryBar xp={(state.mastery?.[skillId]?.[selected.id]) || 0} />

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  className={`btn ${canCook(selected) ? (activeAction?.id === selected.id ? 'btn-red' : 'btn-green') : 'btn-gray'}`}
                  style={{ flex: 1 }}
                  onClick={handleCook}
                  disabled={!canCook(selected) && activeAction?.id !== selected.id}
                >
                  {activeAction?.id === selected.id ? '⏹ Arrêter' : canCook(selected) ? '🍳 Cuisiner' : '❌ Ingrédients manquants'}
                </button>
                <button className="btn btn-blue" onClick={() => setModalOpen(true)}>↔️ Changer</button>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <div style={{ fontSize: '36px', marginBottom: '8px' }}>🍳</div>
              <p style={{ color: '#556677', fontSize: '12px', marginBottom: '14px' }}>Aucune recette sélectionnée</p>
              <button className="btn btn-green" onClick={() => setModalOpen(true)}>
                Choisir une recette
              </button>
            </div>
          )}
        </div>

        {/* Right panel: stats + food stock */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div className="panel">
            <div className="panel-title">Niveau cuisine : {skill.level}/99</div>
            <div className="stat-row">
              <span className="stat-label">XP total</span>
              <span className="stat-value">{skill.xp}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Recettes débloquées</span>
              <span className="stat-value">{recipes.filter(r => skill.level >= r.levelRequired).length}/{recipes.length}</span>
            </div>
          </div>

          <div className="panel">
            <div className="panel-title">🍽️ Repas en stock</div>
            {FOOD_ITEMS.map(itemId => {
              const qty = state.inventory[itemId] || 0;
              const item = ITEMS[itemId];
              if (!item) return null;
              return (
                <div key={itemId} style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '6px 0', borderBottom: '1px solid #2e3a4e', fontSize: '12px',
                  opacity: qty === 0 ? 0.4 : 1,
                }}>
                  <span style={{ fontSize: '18px' }}>{item.icon}</span>
                  <span style={{ flex: 1 }}>{item.name}</span>
                  <span style={{ color: '#66bb6a', fontSize: '11px' }}>❤️ +{item.hpRestore}</span>
                  <span style={{ color: qty > 0 ? '#ffd700' : '#556677', fontWeight: 700, minWidth: '28px', textAlign: 'right' }}>
                    ×{qty}
                  </span>
                </div>
              );
            })}
            <div style={{ marginTop: '6px', fontSize: '11px', color: '#556677' }}>
              Mangez vos aliments depuis la page Combat.
            </div>
          </div>
        </div>
      </div>

      {/* Recipe modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal" style={{ minWidth: '520px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-title">
              <span>🍳 Choisir une recette</span>
              <span className="modal-close" onClick={() => setModalOpen(false)}>✕</span>
            </div>

            <div className="tabs" style={{ marginBottom: '12px' }}>
              {categories.map(cat => (
                <button key={cat.id} className={`tab ${activeTab === cat.id ? 'active' : ''}`} onClick={() => setActiveTab(cat.id)}>
                  {cat.name}
                </button>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {filteredRecipes.map(recipe => {
                const locked = skill.level < recipe.levelRequired;
                const canMake = canCook(recipe);
                return (
                  <div
                    key={recipe.id}
                    className={`recipe-card ${selectedRecipe === recipe.id ? 'active' : ''} ${locked ? 'locked' : ''}`}
                    onClick={() => { if (!locked) { setSelectedRecipe(recipe.id); setModalOpen(false); } }}
                  >
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                      <span style={{ fontSize: '28px', flexShrink: 0 }}>{recipe.icon}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '12px', marginBottom: '2px' }}>{recipe.name}</div>
                        <div style={{ fontSize: '10px', color: '#8899aa' }}>
                          Niv. {recipe.levelRequired} · {recipe.xpPerCraft} XP · ⏱{recipe.timeSeconds}s
                        </div>
                        <div style={{ fontSize: '11px', color: '#66bb6a', fontWeight: 700, marginTop: '2px' }}>
                          ❤️ +{recipe.hpRestore} PV
                        </div>
                        {locked && <div style={{ fontSize: '10px', color: '#f44336', marginTop: '2px' }}>🔒 Niveau {recipe.levelRequired} requis</div>}
                        {!locked && !canMake && <div style={{ fontSize: '10px', color: '#ff9800', marginTop: '2px' }}>⚠️ Ingrédients insuffisants</div>}
                        {!locked && canMake && <div style={{ fontSize: '10px', color: '#4caf50', marginTop: '2px' }}>✓ Prêt à cuisiner</div>}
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
