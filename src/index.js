import { hydrateRoot, createRoot } from 'react-dom/client';
import App from './App';

// Remembers which ad brought someone here, so it can be sent with their lead.
const ad = new URLSearchParams(window.location.search);
if (ad.get('utm_source')) try { sessionStorage.setItem('fo-campaign', ['utm_source', 'utm_medium', 'utm_campaign'].map((k) => ad.get(k)).filter(Boolean).join(' / ').slice(0, 200)); } catch { /* storage blocked */ }

const root = document.getElementById('root');
const app = <App path={window.location.pathname.replace(/\/+$/, '') || '/'} />;
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
