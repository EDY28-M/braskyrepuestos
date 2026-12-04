import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { trackPublicPageView } from '../lib/publicAnalytics';

/**
 * Hook para actualizar dinámicamente los meta tags del documento.
 * Cambia el <title>, meta description, canonical URL y Open Graph tags
 * cada vez que se navega a una nueva página.
 * 
 * @param {Object} options
 * @param {string} options.title - Título de la página (aparece en la pestaña del navegador)
 * @param {string} options.description - Meta description para SEO
 * @param {string} [options.canonicalPath] - Path canónico (ej: '/repuestos')
 * @param {string} [options.ogTitle] - Título para Open Graph (si difiere del title)
 * @param {string} [options.ogDescription] - Descripción para Open Graph
 * @param {string} [options.ogImage] - Imagen para Open Graph
 */
export function useDocumentMeta({
    title,
    description,
    canonicalPath,
    ogTitle,
    ogDescription,
    ogImage,
    ogType = 'website',
    robots,
    jsonLd,
    analyticsReady = true,
}) {
    const { pathname, search } = useLocation();

    useEffect(() => {
        if (analyticsReady) trackPublicPageView(title);
    }, [analyticsReady, title, pathname, search]);

    useEffect(() => {
        const BASE_URL = import.meta.env.VITE_SITE_URL || window.location.origin;

        const setMeta = (attribute, name, content) => {
            let element = document.querySelector(`meta[${attribute}="${name}"]`);
            if (!element) { element = document.createElement('meta'); element.setAttribute(attribute, name); document.head.appendChild(element); }
            element.setAttribute('content', content || '');
        };
        if (title) document.title = title;
        if (description) setMeta('name', 'description', description);
        let canonical = document.querySelector('link[rel="canonical"]');
        if (canonicalPath) {
            if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
            canonical.href = new URL(canonicalPath, BASE_URL).href;
        } else canonical?.remove();
        setMeta('property', 'og:title', ogTitle || title);
        setMeta('property', 'og:description', ogDescription || description);
        setMeta('property', 'og:type', ogType);
        setMeta('property', 'og:url', canonicalPath ? new URL(canonicalPath, BASE_URL).href : window.location.href);
        setMeta('name', 'twitter:title', ogTitle || title);
        setMeta('name', 'twitter:description', ogDescription || description);
        setMeta('name', 'twitter:card', 'summary_large_image');
        if (ogImage) {
            const absoluteImage = new URL(ogImage, BASE_URL).href;
            setMeta('property', 'og:image', absoluteImage);
            setMeta('name', 'twitter:image', absoluteImage);
        }
        setMeta('name', 'robots', robots || 'index, follow, max-image-preview:large');
        const robotsMeta = document.querySelector('meta[name="robots"]');
        const JSON_LD_ID = 'page-jsonld';
        let jsonLdEl = document.getElementById(JSON_LD_ID);
        if (jsonLd) {
            if (!jsonLdEl) { jsonLdEl = document.createElement('script'); jsonLdEl.type = 'application/ld+json'; jsonLdEl.id = JSON_LD_ID; document.head.appendChild(jsonLdEl); }
            jsonLdEl.textContent = JSON.stringify(jsonLd);
        } else jsonLdEl?.remove();

        // Cleanup: restaurar valores por defecto al desmontar
        return () => {
            document.title = 'BRAKSY Repuestos | Venta de Repuestos Automotrices en Lima';
            const leftover = document.getElementById(JSON_LD_ID);
            if (leftover) leftover.remove();
            if (robotsMeta && robots) robotsMeta.remove();
        };
    }, [title, description, canonicalPath, ogTitle, ogDescription, ogImage, ogType, robots, jsonLd, pathname]);
}
