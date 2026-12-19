import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { DRAFT_STORAGE_KEY, getRamoFromSearchAndHash } from './utils/cotizador';

const rootEl = document.getElementById('root');
const appTree = (
  <StrictMode>
    <App />
  </StrictMode>
);

function detectSavedDraft() {
  try {
    return Boolean(window.sessionStorage.getItem(DRAFT_STORAGE_KEY));
  } catch {
    return false;
  }
}

const isDefaultAutoRoute =
  getRamoFromSearchAndHash(window.location.search, window.location.hash) !== 'moto';

if (rootEl.hasChildNodes() && isDefaultAutoRoute && !detectSavedDraft()) {
  hydrateRoot(rootEl, appTree);
} else {
  createRoot(rootEl).render(appTree);
}
