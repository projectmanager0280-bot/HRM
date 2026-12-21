import { useEffect } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App, { getRoute, getPageClass } from './App.jsx';

const pathname = window.location.pathname;
const mount = document.getElementById('root');
document.body.className = getPageClass(pathname);
document.title = getRoute(pathname).title;
document.querySelector('meta[name="description"]').content = getRoute(pathname).description;

function BrowserApp() {
  useEffect(() => {
    // These modules wire the existing carousel, accordions, navigation and search
    // after React commits the page. Full-document navigation resets that state.
    async function init(){
      await import('./behaviors/site.js');
      await import('./behaviors/reference.js');
      await import('./behaviors/editorial.js');
      await import('./behaviors/motion.js');
      await import('./behaviors/site-pages.js');
      document.documentElement.dataset.zuluReady = 'true';
      if (location.hash) {
        try { document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({block:'start'}); } catch {}
      }
    }
    init().catch(error => console.error('Interactive controls could not initialize.', error));
  }, []);
  return <App pathname={pathname} />;
}
if (mount.hasChildNodes()) hydrateRoot(mount, <BrowserApp />);
else createRoot(mount).render(<BrowserApp />);
