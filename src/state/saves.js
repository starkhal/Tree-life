// Registre des sauvegardes nommées (multi-slots) sur localStorage.
//   - REGISTRY_KEY : index [{ id, name, createdAt, lastPlayed, summary }]
//   - SAVE_PREFIX + id : le blob d'état complet d'une partie
//   - ACTIVE_KEY : id de la partie en cours (pour le DevPanel / reprise)
const REGISTRY_KEY = 'evotree_saves';
const SAVE_PREFIX  = 'evotree_save_';
const ACTIVE_KEY   = 'evotree_active';
const LEGACY_KEY   = 'melvor_clone_save';

export const saveKey = (id) => SAVE_PREFIX + id;

export function listSaves() {
  try { return JSON.parse(localStorage.getItem(REGISTRY_KEY)) || []; }
  catch { return []; }
}

function writeRegistry(list) {
  try { localStorage.setItem(REGISTRY_KEY, JSON.stringify(list)); } catch { /* quota */ }
}

export function getSave(id) {
  return listSaves().find(s => s.id === id) || null;
}

export function createSave(name) {
  const id = 'sv_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const list = listSaves();
  list.push({ id, name: (name || '').trim() || 'Sans nom', createdAt: Date.now(), lastPlayed: Date.now(), summary: null });
  writeRegistry(list);
  return id;
}

export function deleteSave(id) {
  writeRegistry(listSaves().filter(s => s.id !== id));
  try { localStorage.removeItem(saveKey(id)); } catch { /* ignore */ }
  if (localStorage.getItem(ACTIVE_KEY) === id) localStorage.removeItem(ACTIVE_KEY);
}

// Met à jour les métadonnées d'affichage d'un slot (résumé + lastPlayed).
export function touchSave(id, patch) {
  const list = listSaves();
  const s = list.find(x => x.id === id);
  if (!s) return;
  Object.assign(s, patch, { lastPlayed: Date.now() });
  writeRegistry(list);
}

export function setActiveSave(id) {
  try { localStorage.setItem(ACTIVE_KEY, id); } catch { /* ignore */ }
}
export function getActiveSave() {
  return localStorage.getItem(ACTIVE_KEY);
}

// Migration : importe l'ancienne sauvegarde unique en slot nommé « Ma partie ».
// À appeler une fois au démarrage, avant d'afficher l'écran-titre.
export function migrateLegacySave() {
  const legacy = localStorage.getItem(LEGACY_KEY);
  if (!legacy) return;
  if (listSaves().length) { localStorage.removeItem(LEGACY_KEY); return; }
  const id = createSave('Ma partie');
  try { localStorage.setItem(saveKey(id), legacy); } catch { /* ignore */ }
  localStorage.removeItem(LEGACY_KEY);
}
