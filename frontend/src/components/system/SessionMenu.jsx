import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, LogOut, Settings2, UserRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSessionActions } from '../../hooks/useSessionActions';
import { IS_DEMO } from '../../app/runtime';
import { initials } from '../../features/adminSearch';
import { Toggle } from '../admin/Controls';

export default function SessionMenu({ collapsed, onCollapsedChange, density, onDensityChange }) {
  const { user } = useAuth();
  const { signingOut, signOut } = useSessionActions();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState('menu');
  const root = useRef(null), trigger = useRef(null), back = useRef(null);
  useEffect(() => {
    if (!open) return;
    function outside(event) { if (!root.current?.contains(event.target)) setOpen(false); }
    function keyboard(event) { if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); } }
    document.addEventListener('pointerdown', outside); document.addEventListener('keydown', keyboard);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', keyboard); };
  }, [open]);
  useEffect(() => { if (open && view !== 'menu') back.current?.focus(); }, [open, view]);
  return <div className="session-menu" ref={root}>
    <button type="button" ref={trigger} className="session-trigger" aria-label="Abrir perfil de usuario" aria-expanded={open} aria-controls={open ? 'session-panel' : undefined} title={user?.username} onClick={() => { setView('menu'); setOpen(!open); }}>
      <span className="avatar small" aria-hidden="true">{initials(user?.username)}</span><ChevronDown size={13} aria-hidden="true" />
    </button>
    {open && <div className="session-panel" id="session-panel" role="region" aria-label="Información de la sesión">
      <div className="session-identity"><strong>{user?.username}</strong><p>{user?.email || 'Sin correo asociado'}</p>{IS_DEMO && <small>Entorno de demostración</small>}</div>
      {view === 'menu' ? <div className="session-actions">
        <button type="button" onClick={() => setView('profile')}><UserRound size={16} />Mi perfil</button>
        <button type="button" onClick={() => setView('display')}><Settings2 size={16} />Ajustes de pantalla</button>
        <button type="button" className="session-sign-out" onClick={signOut} disabled={signingOut}><LogOut size={16} />{signingOut ? 'Cerrando sesión…' : 'Cerrar sesión'}</button>
      </div> : <div className="session-detail">
        <button type="button" className="session-back" ref={back} onClick={() => { setView('menu'); requestAnimationFrame(() => root.current?.querySelector('.session-actions button')?.focus()); }}><ArrowLeft size={14} />{view === 'profile' ? 'Mi perfil' : 'Ajustes de pantalla'}</button>
        {view === 'profile' ? <dl className="profile-details"><div><dt>Usuario</dt><dd>{user?.username}</dd></div><div><dt>Correo electrónico</dt><dd>{user?.email || 'Sin correo asociado'}</dd></div><div><dt>Rol</dt><dd>{user?.role}</dd></div></dl> : <>
          <div className="display-preference"><span>Menú lateral reducido<small>Más espacio para trabajar</small></span><Toggle label="Menú lateral reducido" checked={collapsed} onChange={event => onCollapsedChange(event.target.checked)} /></div>
          <div className="display-preference"><span>Filas compactas<small>Ver más registros en las tablas</small></span><Toggle label="Filas compactas" checked={density === 'compact'} onChange={event => onDensityChange(event.target.checked ? 'compact' : 'comfortable')} /></div>
          <p className="display-preference-note">Los ajustes se guardan en este navegador.</p>
        </>}
      </div>}
    </div>}
  </div>;
}
