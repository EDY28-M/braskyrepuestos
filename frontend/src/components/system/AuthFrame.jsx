import { useEffect } from 'react';
import '../../styles/auth.css';

export default function AuthFrame({ children }) {
  useEffect(() => {
    const root = document.documentElement;
    const previousScheme = root.style.colorScheme;
    const theme = document.querySelector('meta[name="theme-color"]');
    const previousTheme = theme?.content;
    root.style.colorScheme = 'light';
    if (theme) theme.content = '#f3f6f7';
    return () => {
      root.style.colorScheme = previousScheme;
      if (theme) theme.content = previousTheme;
    };
  }, []);

  return (
    <main className="auth-page">
      <div className="auth-brand">
        <img src="/brand/braksy-original.png" alt="BRAKSY Repuestos" width="1448" height="1086" />
      </div>
      <div className="auth-card">
        <aside className="auth-story" aria-label="Repuestos para transporte liviano y pesado">
          <img className="auth-photo" src="/auth/taller-mecanico.jpg" alt="" width="1100" height="1650" fetchPriority="high" decoding="async" />
          <div className="auth-photo-shade" />
          <p className="auth-story-brand">BRAKSY <span>Repuestos</span></p>
          <div className="auth-story-main">
            <h2>Repuestos para<br />seguir en marcha.</h2>
            <p>Tu catálogo de transporte<br />liviano y pesado, en un solo lugar.</p>
          </div>
          <p className="auth-story-footer">Coreanos · Japoneses · Chinos</p>
        </aside>
        <section className="auth-form-side" aria-label="Acceso al sistema BRAKSY">
          <div className="auth-form-container">{children}</div>
          <footer className="auth-form-footer">
            <span>© {new Date().getFullYear()} BRAKSY Repuestos</span>
          </footer>
        </section>
      </div>
    </main>
  );
}
