import { useState } from 'react';
import { useGame } from '../state/GameContext';
import { ITEMS } from '../data/gameData';

export default function InventaireView() {
  const { state, dispatch } = useGame();
  const [selectedItem, setSelectedItem] = useState(null);
  const [sellQty, setSellQty] = useState(1);

  const inventoryEntries = Object.entries(state.inventory).filter(([, qty]) => qty > 0);
  const usedSlots = inventoryEntries.length;
  const totalSlots = state.bankSlots || 20;
  const isFull = usedSlots >= totalSlots;

  const selected = selectedItem ? ITEMS[selectedItem] : null;
  const haveQty = selectedItem ? (state.inventory[selectedItem] || 0) : 0;

  const handleSell = () => {
    if (!selectedItem || sellQty <= 0) return;
    dispatch({ type: 'SELL_ITEM', itemId: selectedItem, qty: sellQty });
    if ((state.inventory[selectedItem] || 0) - sellQty <= 0) setSelectedItem(null);
  };

  const tabValue = inventoryEntries.reduce((sum, [id, qty]) => sum + (ITEMS[id]?.value || 0) * qty, 0);

  return (
    <div>
      <div style={{ marginBottom: '14px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '8px' }}>🎒 Inventaire</h2>
        <div style={{ display: 'flex', gap: '18px', alignItems: 'center', fontSize: '15px', color: '#8899aa' }}>
          <span
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '5px 14px', borderRadius: '999px', fontWeight: 700,
              background: isFull ? '#3a1414' : '#1e2533',
              border: `1px solid ${isFull ? '#7a2a2a' : '#2e3a4e'}`,
              color: isFull ? '#ff6b6b' : '#c0ccd8',
              cursor: isFull ? 'help' : 'default',
              transition: 'background 0.2s, color 0.2s',
            }}
            title={isFull
              ? 'Banque pleine — les nouvelles ressources farmées sont jetées. Vends des items ou agrandis ta capacité en Trésorerie. (Les ressources déjà présentes continuent de s\'empiler.)'
              : undefined}
          >
            {usedSlots}/{totalSlots}{isFull ? ' · PLEIN' : ' espaces'}
          </span>
          <span>Or : <strong style={{ color: '#ffd700' }}>💰 {state.gold}</strong></span>
          <span>Valeur totale : <strong style={{ color: '#4caf50' }}>{tabValue} or</strong></span>
        </div>
        {/* Slot usage bar */}
        <div style={{ marginTop: '6px' }}>
          <div className="progress-bar progress-blue" style={{ height: '4px' }}>
            <div className="progress-bar-fill" style={{
              width: `${Math.min(1, usedSlots / totalSlots) * 100}%`,
              background: isFull ? '#f44336' : undefined,
              transition: 'background 0.2s',
            }} />
          </div>
        </div>
      </div>

      <div className="panel-row">
        {/* Inventory grid */}
        <div style={{ gridColumn: '1 / -1' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '14px' }}>
            <div className="panel">
              <div className="panel-title">🎒 Inventaire ({usedSlots}/{totalSlots} espaces)</div>
              {inventoryEntries.length === 0 ? (
                <p style={{ color: '#556677', fontSize: '12px', textAlign: 'center', padding: '20px' }}>
                  L'inventaire est vide.
                </p>
              ) : (
                <div className="inventory-grid">
                  {inventoryEntries.map(([itemId, qty]) => {
                    const item = ITEMS[itemId];
                    return (
                      <div
                        key={itemId}
                        className={`inv-item ${selectedItem === itemId ? 'selected' : ''}`}
                        onClick={() => { setSelectedItem(itemId); setSellQty(1); }}
                        title={item?.name}
                      >
                        <span className="inv-item-icon">
                          {item?.img
                            ? <img src={item.img} alt={item.name} style={{ height: '56px', width: 'auto', maxWidth: '100%', objectFit: 'contain' }} />
                            : (item?.icon || '❓')}
                        </span>
                        <div className="inv-item-name">{item?.name || itemId}</div>
                        <span className="inv-item-qty">×{qty}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Detail panel */}
            <div className="panel">
              <div className="panel-title">Détail item</div>
              {selected ? (
                <div>
                  <div style={{ textAlign: 'center', marginBottom: '12px' }}>
                    <div style={{ marginBottom: '4px' }}>
                    {selected.img
                      ? <img src={selected.img} alt={selected.name} style={{ height: '80px', width: 'auto', maxWidth: '100%', objectFit: 'contain' }} />
                      : <span style={{ fontSize: '40px' }}>{selected.icon}</span>}
                  </div>
                    <div style={{ fontWeight: 700, fontSize: '14px' }}>{selected.name}</div>
                    <div style={{ fontSize: '11px', color: '#8899aa', marginTop: '2px' }}>
                      Valeur : {selected.value} or / unité
                    </div>
                  </div>

                  <div className="stat-row">
                    <span className="stat-label">En stock</span>
                    <span className="stat-value">{haveQty}</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-label">Valeur totale</span>
                    <span className="stat-value">{selected.value * haveQty} or</span>
                  </div>

                  <div style={{ margin: '12px 0 6px', fontSize: '12px', fontWeight: 600, color: '#8899aa' }}>
                    QUANTITÉ À VENDRE
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={haveQty}
                    value={sellQty}
                    onChange={e => setSellQty(Number(e.target.value))}
                    style={{ width: '100%', marginBottom: '4px' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#8899aa', marginBottom: '10px' }}>
                    <span>1</span>
                    <span style={{ color: '#c0ccd8', fontWeight: 700 }}>{sellQty}</span>
                    <span>{haveQty}</span>
                  </div>

                  <div style={{ background: '#1a3a1a', borderRadius: '4px', padding: '8px', marginBottom: '10px', fontSize: '12px' }}>
                    Vente : {sellQty} × {selected.value} = <strong style={{ color: '#ffd700' }}>{sellQty * selected.value} or</strong>
                  </div>

                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button className="btn btn-red" style={{ flex: 1 }} onClick={handleSell}>
                      💰 Vendre
                    </button>
                    <button
                      className="btn btn-orange"
                      style={{ flex: 1 }}
                      onClick={() => { setSellQty(haveQty); handleSell(); }}
                    >
                      Tout vendre
                    </button>
                  </div>
                </div>
              ) : (
                <p style={{ color: '#556677', fontSize: '12px' }}>Cliquez sur un item pour voir ses détails.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
