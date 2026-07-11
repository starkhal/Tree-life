import { useState } from 'react';
import { GameProvider } from './state/GameContext';
import App from './App';
import TitleScreen from './components/TitleScreen';

// Aiguille entre l'écran-titre (menu) et le jeu (une partie chargée).
export default function AppRoot() {
  const [saveId, setSaveId] = useState(null);

  if (!saveId) return <TitleScreen onPlay={setSaveId} />;

  // key={saveId} : remonte le GameProvider si on change de partie → recharge le bon slot.
  return (
    <GameProvider key={saveId} saveId={saveId}>
      <App />
    </GameProvider>
  );
}
