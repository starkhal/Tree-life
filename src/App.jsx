import { useState } from 'react';
import TopBar from './components/TopBar';
import Sidebar from './components/Sidebar';
import HarvestView from './components/HarvestView';
import FruitsView from './components/FruitsView';
import SylvicultureView from './components/SylvicultureView';
import CuisineView from './components/CuisineView';
import AstrologyView from './components/AstrologyView';
import FarmingView from './components/FarmingView';
import CombatView from './components/CombatView';
import InventaireView from './components/InventaireView';
import BotaniqueView from './components/BotaniqueView';
import RunologieView from './components/RunologieView';
import ShopView from './components/ShopView';
import TresorerieView from './components/TresorerieView';
import LockedSkillView from './components/LockedSkillView';
import BoosterView from './components/BoosterView';
import CompanionsView from './components/CompanionsView';
import ExpeditionsView from './components/ExpeditionsView';
import TreeView from './components/TreeView';
import DevPanel from './components/DevPanel';
import OfflineModal from './components/OfflineModal';
import { useGame } from './state/GameContext';

const HARVEST_SKILLS = ['photosynthese', 'racines', 'branches', 'floraison'];

function MainView({ view }) {
  const { state } = useGame();

  if (view === 'arbre') return <TreeView />;
  if (view === 'inventaire') return <InventaireView />;
  if (view === 'magasin') return <ShopView />;
  if (view === 'tresorerie') return <TresorerieView />;
  if (view === 'booster') return <BoosterView />;
  if (view === 'compagnons') return <CompanionsView />;
  if (view === 'expeditions') return <ExpeditionsView />;
  if (view === 'combat') return <CombatView />;
  if (view === 'astrologie') return <AstrologyView />;
  if (view === 'agriculture') return <FarmingView />;
  if (view === 'cuisine') return <CuisineView />;
  if (view === 'sylviculture') return <SylvicultureView />;

  if (view === 'fruits') {
    const skill = state.skills['fruits'];
    if (!skill?.unlocked) return <LockedSkillView skillId="fruits" />;
    return <FruitsView />;
  }

  if (HARVEST_SKILLS.includes(view)) {
    const skill = state.skills[view];
    if (!skill?.unlocked) return <LockedSkillView skillId={view} />;
    return <HarvestView skillId={view} />;
  }

  if (view === 'botanique') {
    const skill = state.skills['botanique'];
    if (!skill?.unlocked) return <LockedSkillView skillId="botanique" />;
    return <BotaniqueView />;
  }

  if (view === 'runologie') {
    const skill = state.skills['runologie'];
    if (!skill?.unlocked) return <LockedSkillView skillId="runologie" />;
    return <RunologieView />;
  }

  return (
    <div style={{ textAlign: 'center', padding: '60px', color: '#556677' }}>
      <div style={{ fontSize: '48px', marginBottom: '12px' }}>🌳</div>
      <p>Sélectionnez une compétence dans la barre latérale.</p>
    </div>
  );
}

export default function App() {
  const [activeView, setActiveView] = useState('arbre');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <TopBar activeView={activeView} setActiveView={setActiveView} />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar activeView={activeView} setActiveView={setActiveView} />
        <main style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px',
          background: 'transparent',
        }}>
          <MainView view={activeView} />
        </main>
      </div>

      <DevPanel />
      <OfflineModal />

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}
