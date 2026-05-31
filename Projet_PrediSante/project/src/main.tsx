import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';


// Récupération de l'élément HTML racine dans index.html (le <div id="root">)
const rootElement = document.getElementById('root');

// Vérifie que l'élément a bien été trouvé, sinon lance une erreur
if (!rootElement) {
  //Si l'élément n'est pas trouvé, on lance une erreur
  throw new Error('Root element not found');
}
// Création de la racine React via l’API 
const root = createRoot(rootElement);
// Lancement du rendu de l’application dans l’élément root
root.render(
  // StrictMode permet de détecter les problèmes potentiels dans l'application
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>
);