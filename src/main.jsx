import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { DRAFT_STORAGE_KEY, getRamoFromSearchAndHash } from './utils/cotizador';

const pagina = /^\/seguro-de-motos-cordoba\/?$/i.test(window.location.pathname)
  ? 'moto'
  : 'home';
const rootEl = document.getElementById('root');
const appTree = (
  <StrictMode>
    <App pagina={pagina} />
  </StrictMode>
);

function detectSavedDraft() {
  try {
    return Boolean(window.sessionStorage.getItem(DRAFT_STORAGE_KEY));
  } catch {
    return false;
  }
}

const urlRamo = getRamoFromSearchAndHash(window.location.search, window.location.hash);
const matchesServerRamo = pagina === 'moto' ? urlRamo !== 'auto' : urlRamo !== 'moto';

if (rootEl.hasChildNodes() && matchesServerRamo && !detectSavedDraft()) {
  hydrateRoot(rootEl, appTree);
} else {
  createRoot(rootEl).render(appTree);
}
