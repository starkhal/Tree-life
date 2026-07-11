import { useState } from 'react';
import { listSaves, createSave, deleteSave } from '../state/saves';

const STAGE_ICONS = ['🌱', '🌿', '🪴', '🌳', '🌲', '🌌'];

function fmtDate(ts) {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch { return ''; }
}

export default function TitleScreen({ onPlay }) {
  const [mode, setMode] = useState('menu');       // menu | new | load | options
  const [saves, setSaves] = useState(() => listSaves());
  const [name, setName] = useState('');
  const [quitFailed, setQuitFailed] = useState(false);
  const [confirmDel, setConfirmDel] = useState(null);

  const refresh = () => setSaves(listSaves());

  const startNew = () => {
    const n = name.trim();
    if (!n) return;
    const id = createSave(n);
    onPlay(id);
  };

  const remove = (id) => {
    deleteSave(id);
    setConfirmDel(null);
    refresh();
  };

  const quit = () => {
    window.open('', '_self');
    window.close();
    setTimeout(() => setQuitFailed(true), 250);
  };

  const sortedSaves = [...saves].sort((a, b) => (b.lastPlayed || 0) - (a.lastPlayed || 0));

  return (
    <div style={styles.root}>
      <div style={styles.card}>
        {/* En-tête */}
        <div style={{ textAlign: 'center', marginBottom: '26px' }}>
          <div className="title-tree" style={styles.treeIcon}>🌳</div>
          <h1 style={styles.title}>Evolution Tree</h1>
          <div style={styles.subtitle}>Deviens le Grand Arbre du monde</div>
        </div>

        {mode === 'menu' && (
          <div style={styles.menu}>
            <button className="btn btn-green" style={styles.menuBtn} onClick={() => { setName(''); setMode('new'); }}>
              🌱 Nouvelle partie
            </button>
            <button className="btn btn-blue" style={styles.menuBtn} onClick={() => { refresh(); setMode('load'); }}>
              📂 Charger une sauvegarde
            </button>
            <button className="btn btn-gray" style={styles.menuBtn} onClick={() => setMode('options')}>
              ⚙️ Options
            </button>
            <button className="btn btn-red" style={styles.menuBtn} onClick={quit}>
              🚪 Quitter
            </button>
            {quitFailed && (
              <div style={styles.note}>
                Ton navigateur empêche la fermeture automatique de l'onglet.<br/>
                Tu peux le fermer manuellement (<b>Ctrl</b>+<b>W</b>).
              </div>
            )}
          </div>
        )}

        {mode === 'new' && (
          <div style={styles.menu}>
            <div style={styles.sectionTitle}>Nouvelle partie</div>
            <label style={styles.label}>Nom de la partie</label>
            <input
              autoFocus
              value={name}
              maxLength={24}
              placeholder="Ex. Sylphe, Yggdrasil…"
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') startNew(); }}
              style={styles.input}
            />
            <div style={styles.hint}>Ce nom te permettra de retrouver ta partie dans « Charger ».</div>
            <button className="btn btn-green" style={styles.menuBtn} disabled={!name.trim()} onClick={startNew}>
              ✅ Commencer l'aventure
            </button>
            <button className="btn btn-gray" style={styles.menuBtn} onClick={() => setMode('menu')}>← Retour</button>
          </div>
        )}

        {mode === 'load' && (
          <div style={styles.menu}>
            <div style={styles.sectionTitle}>Charger une sauvegarde</div>
            {sortedSaves.length === 0 ? (
              <div style={styles.empty}>
                Aucune partie enregistrée.<br/>
                <button className="btn btn-green" style={{ ...styles.menuBtn, marginTop: '12px' }} onClick={() => { setName(''); setMode('new'); }}>
                  🌱 Créer une nouvelle partie
                </button>
              </div>
            ) : (
              <div style={styles.saveList}>
                {sortedSaves.map((s) => (
                  <div key={s.id} style={styles.saveRow}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={styles.saveName}>
                        {STAGE_ICONS[s.summary?.treeStage || 0]} {s.name}
                      </div>
                      <div style={styles.saveMeta}>
                        Niv. total {s.summary?.totalLevels ?? 0} · Stade {(s.summary?.treeStage || 0) + 1} · {fmtDate(s.lastPlayed)}
                      </div>
                    </div>
                    {confirmDel === s.id ? (
                      <>
                        <button className="btn btn-red" style={styles.smallBtn} onClick={() => remove(s.id)}>Supprimer</button>
                        <button className="btn btn-gray" style={styles.smallBtn} onClick={() => setConfirmDel(null)}>Annuler</button>
                      </>
                    ) : (
                      <>
                        <button className="btn btn-green" style={styles.smallBtn} onClick={() => onPlay(s.id)}>▶ Jouer</button>
                        <button className="btn btn-gray" style={styles.smallBtn} onClick={() => setConfirmDel(s.id)} title="Supprimer">🗑️</button>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
            <button className="btn btn-gray" style={styles.menuBtn} onClick={() => setMode('menu')}>← Retour</button>
          </div>
        )}

        {mode === 'options' && (
          <div style={styles.menu}>
            <div style={styles.sectionTitle}>Options</div>
            <div style={styles.empty}>
              🔧 Réglages à venir (son, affichage, export/import de sauvegarde…).
            </div>
            <button className="btn btn-gray" style={styles.menuBtn} onClick={() => setMode('menu')}>← Retour</button>
          </div>
        )}
      </div>

      <div style={styles.footer}>Idle · skilling · thème « Evolution Begins With A Big Tree »</div>

      <style>{`
        @keyframes titleFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        .title-tree { animation: titleFloat 4s var(--ease, ease-in-out) infinite; }
      `}</style>
    </div>
  );
}

const styles = {
  root: {
    height: '100vh', width: '100%',
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    gap: '14px', padding: '20px', overflowY: 'auto',
  },
  card: {
    width: '100%', maxWidth: '440px',
    background: 'linear-gradient(180deg, rgba(35,45,62,.96), rgba(26,35,49,.96))',
    border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
    boxShadow: 'var(--shadow-2)', padding: '30px 26px',
  },
  treeIcon: { fontSize: '66px', lineHeight: 1, filter: 'drop-shadow(0 8px 20px rgba(76,175,80,.35))' },
  title: {
    fontFamily: "'Cinzel', Georgia, serif", fontSize: '34px', fontWeight: 700,
    letterSpacing: '.05em', textTransform: 'uppercase', marginTop: '8px',
    background: 'linear-gradient(180deg, #eaf6ea, #9fd0a2)', WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent', backgroundClip: 'text',
  },
  subtitle: { fontFamily: "'Quicksand', sans-serif", fontSize: '13px', color: 'var(--text-secondary)', marginTop: '6px' },
  menu: { display: 'flex', flexDirection: 'column', gap: '11px' },
  menuBtn: { width: '100%', fontSize: '15px', padding: '12px', justifyContent: 'center' },
  sectionTitle: {
    fontFamily: "'Cinzel', Georgia, serif", fontSize: '16px', textTransform: 'uppercase',
    letterSpacing: '.04em', color: 'var(--text-primary)', textAlign: 'center', marginBottom: '4px',
  },
  label: { fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 },
  input: {
    width: '100%', padding: '11px 13px', fontSize: '15px',
    background: 'rgba(0,0,0,.28)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
    color: 'var(--text-primary)', outline: 'none',
  },
  hint: { fontSize: '11px', color: 'var(--text-muted)', marginTop: '-2px' },
  note: { fontSize: '12px', color: 'var(--text-secondary)', textAlign: 'center', marginTop: '6px', lineHeight: 1.5 },
  empty: { fontSize: '13px', color: 'var(--text-secondary)', textAlign: 'center', padding: '14px 4px', lineHeight: 1.5 },
  saveList: { display: 'flex', flexDirection: 'column', gap: '9px', maxHeight: '46vh', overflowY: 'auto' },
  saveRow: {
    display: 'flex', alignItems: 'center', gap: '8px',
    background: 'rgba(0,0,0,.22)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '10px 12px',
  },
  saveName: { fontWeight: 700, fontSize: '14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  saveMeta: { fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' },
  smallBtn: { fontSize: '12px', padding: '7px 10px' },
  footer: { fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center' },
};
