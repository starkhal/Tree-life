import { useState } from 'react';
import { useGame } from '../state/GameContext';
import { CRAFT_RECIPES, CRAFT_CATEGORIES, ITEMS } from '../data/gameData';
import MasteryBar from './MasteryBar';
import TypeBadge from './TypeBadge';

export default function BotaniqueView() {
  const { state, dispatch } = useGame();
  const skillId = 'botanique';
  const skill = state.skills[skillId];
  const recipes = CRAFT_RECIPES[skillId] || [];
  const categories = CRAFT_CATEGORIES[skillId] || [];
  const [activeTab, setActiveTab] = useState(categories[0]?.id || '');
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const activeAction = state.activeActions[skillId];
  const progress = state.actionProgress[skillId] || 0;

  if (!skill) return null;

  const filteredRecipes = activeTab ? recipes.filter(r => r.category === activeTab) : recipes;
  const selected = selectedRecipe ? recipes.find(r => r.id === selectedRecipe) : null;

  const canCraft = (recipe) => {
    if (skill.level < recipe.levelRequired) return false;
    return recipe.ingredients.every(ing => (state.inventory[ing.item] || 0) >= ing.qty);
  };

  const handleCraft = () => {
    if (!selected || !canCraft(selected)) return;
    dispatch({
      type: 'START_ACTION', skillId,
      actionData: {
        id: selected.id,
        xpPerAction: selected.xpPerCraft,
        duration: selected.timeSeconds,
        craftRecipe: selected,
      },
    });
  };

  return (
    <div>
      <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 700 }}>{skill.icon} {skill.name}</h2>
        {activeAction && (
          <button className="btn btn-red" onClick={() => dispatch({ type: 'STOP_ACTION', skillId })}>⏹ Arrêter</button>
        )}
      </div>

      <div className="tabs">
        {categories.map(cat => (
          <button
            key={cat.id}
            className={`tab ${activeTab === cat.id ? 'active' : ''}`}
            onClick={() => setActiveTab(cat.id)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="panel-row">
        <div className="panel">
          <div className="panel-title">Recette sélectionnée</div>
          {selected ? (
            <div>
              <div style={{ textAlign: 'center', marginBottom: '12px' }}>
                <div style={{ fontSize: '46px' }}>{selected.icon}</div>
                <div style={{ fontWeight: 700, fontSize: '16px', marginTop: '4px' }}>{selected.name}</div>
                {ITEMS[selected.output.item]?.combatType && (
                  <div style={{ marginTop: '6px' }}>
                    <TypeBadge type={ITEMS[selected.output.item].combatType} size="lg" />
                  </div>
                )}
                <div style={{ fontSize: '12px', color: '#8899aa', marginTop: '2px' }}>
                  Niveau requis : {selected.levelRequired} | {selected.xpPerCraft} XP | ⏱ {selected.timeSeconds}s
                </div>
              </div>

              <div style={{ marginBottom: '10px' }}>
                <div style={{ fontWeight: 600, fontSize: '12px', marginBottom: '5px', color: '#8899aa' }}>NÉCESSITE</div>
                {selected.ingredients.map(ing => {
                  const have = state.inventory[ing.item] || 0;
                  const ok = have >= ing.qty;
                  return (
                    <div key={ing.item} style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', fontSize: '12px' }}>
                      <span>{ITEMS[ing.item]?.icon} {ITEMS[ing.item]?.name}</span>
                      <span style={{ color: ok ? '#4caf50' : '#f44336', fontWeight: 700 }}>{have}/{ing.qty}</span>
                    </div>
                  );
                })}
              </div>

              <div style={{ marginBottom: '12px' }}>
                <div style={{ fontWeight: 600, fontSize: '12px', marginBottom: '5px', color: '#8899aa' }}>PRODUIT</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span>{ITEMS[selected.output.item]?.icon} {ITEMS[selected.output.item]?.name}</span>
                  <span style={{ color: '#4caf50' }}>×{selected.output.qty}</span>
                </div>
                {ITEMS[selected.output.item]?.stats && (
                  <div style={{ marginTop: '6px', background: '#1a2a3a', borderRadius: '4px', padding: '6px', fontSize: '11px' }}>
                    {Object.entries(ITEMS[selected.output.item].stats).map(([k, v]) => (
                      <div key={k} style={{ color: '#66bb6a' }}>+{v} {k}</div>
                    ))}
                  </div>
                )}
                <div style={{ fontSize: '11px', color: '#8899aa', marginTop: '3px' }}>
                  Valeur : {ITEMS[selected.output.item]?.value || 0} or
                </div>
              </div>

              {activeAction?.id === selected.id && (
                <div style={{ marginBottom: '10px' }}>
                  <div className="progress-bar progress-green">
                    <div className="progress-bar-fill" style={{ width: `${progress * 100}%` }} />
                  </div>
                </div>
              )}

              <MasteryBar xp={(state.mastery?.[skillId]?.[selected.id]) || 0} />

              <button
                className={`btn ${canCraft(selected) ? 'btn-green' : 'btn-gray'}`}
                style={{ width: '100%' }}
                onClick={handleCraft}
                disabled={!canCraft(selected)}
              >
                {activeAction?.id === selected.id ? '⚙️ En cours...' : '🔨 Créer'}
              </button>
            </div>
          ) : (
            <p style={{ color: '#556677', fontSize: '12px' }}>Sélectionnez une recette à droite.</p>
          )}
        </div>

        <div className="panel">
          <div className="panel-title">Recettes disponibles</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '11px' }}>
            {filteredRecipes.map(recipe => {
              const locked = skill.level < recipe.levelRequired;
              return (
                <div
                  key={recipe.id}
                  className={`recipe-card ${selectedRecipe === recipe.id ? 'active' : ''} ${locked ? 'locked' : ''}`}
                  onClick={() => !locked && setSelectedRecipe(recipe.id)}
                >
                  <div style={{ textAlign: 'center', fontSize: '34px', margin: '4px 0' }}>{recipe.icon}</div>
                  <div style={{ fontSize: '13px', fontWeight: 600, textAlign: 'center' }}>{recipe.name}</div>
                  {ITEMS[recipe.output.item]?.combatType && (
                    <div style={{ textAlign: 'center', marginTop: '4px' }}>
                      <TypeBadge type={ITEMS[recipe.output.item].combatType} />
                    </div>
                  )}
                  {locked ? (
                    <div style={{ fontSize: '12px', color: '#f44336', textAlign: 'center', marginTop: '4px' }}>
                      Débloqué au niveau {recipe.levelRequired}
                    </div>
                  ) : (
                    <div style={{ fontSize: '12px', color: '#8899aa', textAlign: 'center', marginTop: '4px' }}>
                      {recipe.xpPerCraft} XP · ⏱{recipe.timeSeconds}s
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
