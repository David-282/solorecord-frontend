import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ROLE_LABELS } from '../constants';
import { useAuth } from '../hooks/useAuth';
import { NAV_BY_ROLE } from '../nav';
import { common } from '../strings';

function Brand({ onNavigate }) {
  return (
    <Link to="/" className="side__brand" onClick={onNavigate}>
      <svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true">
        <circle cx="14" cy="14" r="12" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M14 8v12M8 14h12" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      SoloRecord
    </Link>
  );
}

// Signed-in layout: a role-based side menu (a drawer on phones) beside the page.
export default function AppShell() {
  const { session, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const items = NAV_BY_ROLE[session.role] ?? [];

  const close = () => setOpen(false);

  // Escape closes the drawer.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="app">
      <a className="skip-link" href="#main">{common.skipToContent}</a>

      <header className="mobilebar">
        <button
          type="button"
          className="mobilebar__toggle"
          aria-expanded={open}
          aria-controls="side"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? common.closeMenu : common.openMenu}</span>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
        <Brand onNavigate={close} />
      </header>

      <aside id="side" className={open ? 'side side--open' : 'side'}>
        <Brand onNavigate={close} />
        <nav className="side__nav" aria-label={common.menu}>
          {items.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className="side__link" onClick={close}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="side__user">
          <p className="side__name">{session.fullName || session.email}</p>
          <p className="side__meta">{ROLE_LABELS[session.role] ?? session.role}</p>
          {session.facilityName && <p className="side__meta">{session.facilityName}</p>}
          <button type="button" className="side__signout" onClick={logout}>{common.signOut}</button>
        </div>
      </aside>
      {open && <div className="scrim" onClick={close} aria-hidden="true" />}

      <main className="app__main" id="main" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}
