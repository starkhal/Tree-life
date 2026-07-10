import { useGame } from '../state/GameContext';
import { SHOP_ITEMS } from '../data/gameData';

const CATEGORIES = [
  {
    id: 'consommables',
    label: '🌿 Consommables',
    desc: 'Utilisables pour booster ta progression.',
    ids: ['engrais'],
  },
  {
    id: 'graines',
    label: '🌱 Graines',
    desc: 'À planter en Agriculture (potagers & parcelles d\'herbes).',
    ids: ['graine_radis', 'graine_carotte', 'graine_tomate', 'graine_herbe', 'graine_menthe', 'graine_sauge'],
  },
  {
    id: 'materiaux',
    label: '💎 Matériaux exclusifs',
    desc: 'Ressources introuvables en farming normal.',
    ids: ['essence_vitale', 'cristal_temporel', 'larme_cosmique'],
  },
  {
    id: 'ameliorations',
    label: '⚙️ Améliorations permanentes',
    desc: 'Déverrouillées pour toute la partie. Réinitialisées lors d\'une évolution.',
    ids: ['inv_slot', 'photo_double', 'auto_cuisine', 'gestion_agricole', 'auto_eat_1', 'auto_eat_2', 'auto_eat_3'],
  },
];

export default function ShopView() {
  const { state, dispatch } = useGame();
  const upgrades = state.upgrades || {};

  return (
    <div>
      <div style={{ marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <h2 style={{ fontSize: '16px', fontWeight: 700 }}>💰 Boutique</h2>
        <span style={{ fontSize: '12px', color: '#ffd700' }}>💰 {state.gold} or</span>
      </div>

      {CATEGORIES.map(cat => {
        const items = cat.ids.map(id => SHOP_ITEMS.find(s => s.id === id)).filter(Boolean);
        return (
          <div key={cat.id} style={{ marginBottom: '24px' }}>
            {/* Category header */}
            <div style={{ marginBottom: '10px' }}>
              <div style={{ fontSize: '14px', fontWeight: 800, color: '#c0ccd8', marginBottom: '2px' }}>{cat.label}</div>
              <div style={{ fontSize: '11px', color: '#445566', fontStyle: 'italic' }}>{cat.desc}</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '10px' }}>
              {items.map(item => {
                const isPurchased = !!item.isUpgrade && !!upgrades[item.id];
                const missingReq  = item.requires && !upgrades[item.requires];
                const canBuy      = state.gold >= item.cost && !isPurchased && !missingReq;
                const reqItem     = item.requires ? SHOP_ITEMS.find(s => s.id === item.requires) : null;

                // Stock / info label
                const stockLabel =
                  item.id === 'engrais'   ? `Stock actuel : ${state.inventory['engrais'] || 0}` :
                  item.id === 'inv_slot'  ? `Actuel : ${state.bankSlots || 20} emplacements` :
                  item.isSeed             ? `Stock : ${state.inventory[item.id] || 0} graines` :
                  item.isShopMaterial     ? `Stock : ${state.inventory[item.id] || 0}` :
                  null;

                return (
                  <div key={item.id} className="card" style={{
                    padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px',
                    opacity: (missingReq && !isPurchased) ? 0.6 : 1,
                    transition: 'opacity 0.2s',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '36px' }}>{item.icon}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '13px', color: isPurchased ? '#4caf50' : '#c0ccd8' }}>
                          {item.name}
                          {isPurchased && <span style={{ fontSize: '10px', marginLeft: '6px', color: '#4caf50' }}>✓</span>}
                        </div>
                        <div style={{ fontSize: '10px', color: '#556677', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: '1px' }}>
                          {item.type}
                        </div>
                      </div>
                    </div>

                    <div style={{ fontSize: '11px', color: '#8899aa', lineHeight: 1.5 }}>{item.description}</div>

                    {stockLabel && (
                      <div style={{ fontSize: '11px', color: '#667788', fontStyle: 'italic' }}>{stockLabel}</div>
                    )}

                    {missingReq && !isPurchased && reqItem && (
                      <div style={{ fontSize: '11px', color: '#ff9800', background: '#1a1200', border: '1px solid #3a2800', borderRadius: '6px', padding: '5px 10px' }}>
                        🔒 Requiert : {reqItem.name}
                      </div>
                    )}

                    <div style={{ background: '#1a2332', borderRadius: '6px', padding: '6px 10px', textAlign: 'center' }}>
                      <span style={{ fontSize: '14px', fontWeight: 700, color: '#ffd700' }}>💰 {item.cost} or</span>
                    </div>

                    {isPurchased ? (
                      <div style={{
                        width: '100%', textAlign: 'center', fontSize: '12px', fontWeight: 700,
                        color: '#4caf50', background: '#0e2a0e', border: '1px solid #2d6a2d',
                        borderRadius: '6px', padding: '7px',
                      }}>
                        ✅ Déjà acheté
                      </div>
                    ) : (
                      <button
                        className={`btn ${canBuy ? 'btn-green' : 'btn-gray'}`}
                        style={{ width: '100%', opacity: canBuy ? 1 : 0.5 }}
                        onClick={() => canBuy && dispatch({ type: 'BUY_SHOP', item })}
                        disabled={!canBuy}
                      >
                        {missingReq ? '🔒 Prérequis manquant' :
                         state.gold < item.cost ? '💸 Fonds insuffisants' :
                         '💰 Acheter'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
