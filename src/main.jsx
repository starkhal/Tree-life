import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import AppRoot from './AppRoot.jsx'
import { migrateLegacySave } from './state/saves.js'

// Importe l'ancienne sauvegarde unique en slot nommé avant d'afficher le menu.
migrateLegacySave();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppRoot />
  </StrictMode>,
)
