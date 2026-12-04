import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './styles/font.css';
import './index.css';
import './styles/brasky.css';
import App from './App.jsx';
import { register } from './utils/serviceWorker.js';
import { initializeWhatsAppTracking } from './lib/publicAnalytics.js';

const stopWhatsAppTracking = initializeWhatsAppTracking();
if (import.meta.hot) import.meta.hot.dispose(stopWhatsAppTracking);

// Registrar Service Worker para PWA
// Esto habilita caché offline y mejora el rendimiento
if (import.meta.env.PROD) register({
  onSuccess: (registration) => {
    console.log('✅ Service Worker registrado:', registration);
  },
  onUpdate: (registration) => {
    console.log('🔄 Nueva versión disponible:', registration);
  },
});

// Medir Core Web Vitals (LCP, FID, CLS) y métricas de paint
if (import.meta.env.PROD && 'performance' in window) {
  window.addEventListener('load', () => {
    try {
      // Observer para Largest Contentful Paint (LCP) y First Input Delay (FID)
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          console.log(`[Web Vitals] ${entry.entryType} - ${entry.name}: ${entry.startTime}ms`);
        }
      });
      observer.observe({ entryTypes: ['largest-contentful-paint', 'first-input', 'layout-shift', 'paint'] });
    } catch {
      // Fallback para navegadores sin soporte completo
      const paintEntries = performance.getEntriesByType('paint');
      paintEntries.forEach((entry) => {
        console.log(`[Performance] ${entry.name}: ${entry.startTime}ms`);
      });
    }
  });
}

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element not found');
}

const application = (
  <StrictMode>
    <App />
  </StrictMode>
);
if (rootElement.dataset.ssr === 'public' && rootElement.dataset.ssrStatus === '200' && rootElement.hasChildNodes()) hydrateRoot(rootElement, application);
else createRoot(rootElement).render(application);
