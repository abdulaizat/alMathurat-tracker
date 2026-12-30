import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import './styles/global.css';
import { getLanguageMode } from './storage/repository';
import { syncDocumentLang } from './i18n/i18n';

// Hydrate <html lang> before first paint from the localStorage hot-cache.
syncDocumentLang(getLanguageMode());

const container = document.getElementById('root');
if (container) {
  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

registerSW({ immediate: true });
