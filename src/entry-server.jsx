import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';

export function render(pagina = 'home') {
  return renderToString(
    <StrictMode>
      <App pagina={pagina} />
    </StrictMode>
  );
}
