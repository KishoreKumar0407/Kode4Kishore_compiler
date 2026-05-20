import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

console.log('App starting in main.tsx');

try {
  const rootElement = document.getElementById('root');
  console.log('Root element:', rootElement);
  
  createRoot(rootElement!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  console.log('Render called');
} catch (e) {
  console.error('Error during render:', e);
}

