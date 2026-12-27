/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { logErrorEvent } from './lib/logger';

window.onerror = (message, source, lineno, colno, error) => {
  logErrorEvent({
    severity: 'high',
    source: 'frontend',
    module: 'global',
    message: typeof message === 'string' ? message : 'Global window error',
    stack: error?.stack || `Source: ${source}:${lineno}:${colno}`,
    context: window.location.href,
  });
};

window.onunhandledrejection = (event) => {
  logErrorEvent({
    severity: 'high',
    source: 'frontend',
    module: 'global',
    message: event.reason?.message || String(event.reason),
    stack: event.reason?.stack,
    context: window.location.href,
  });
};

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

createRoot(document.getElementById('root')!).render(<App />);
