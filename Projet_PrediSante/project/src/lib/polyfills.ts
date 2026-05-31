

// Fonction utilitaire pour obtenir l'objet global selon l'environnement d'exécution (navigateur, Node.js, etc.)
const getGlobalObject = () => {
  if (typeof globalThis !== 'undefined') return globalThis; // Standard moderne
  if (typeof self !== 'undefined') return self;             // Web Worker
  if (typeof window !== 'undefined') return window;         // Navigateur
  if (typeof global !== 'undefined') return global;         // Node.js
  throw new Error('Unable to locate global object');        // Avertir si aucun contexte global n’est trouvé
};

// Vérifie si on est dans un environnement navigateur
if (typeof window !== 'undefined') {
  const globalObj = getGlobalObject(); // Récupère l'objet global

  // Ajoute une référence globale si elle n’existe pas déjà (utile dans certains environnements hybrides)
  if (!globalObj.global) {
    (globalObj as any).global = globalObj;
  }

  // Polyfill pour AbortController s’il n’existe pas dans l’environnement
  if (!globalObj.AbortController) {
    globalObj.AbortController = class AbortController {
      // Crée un signal par défaut avec la propriété aborted
      signal = { aborted: false };

      // Déclenche l'annulation du signal
      abort() { this.signal.aborted = true; }
    };
  }

  // Polyfill simplifié pour URLSearchParams s’il est absent
  if (!globalObj.URLSearchParams) {
    globalObj.URLSearchParams = class URLSearchParams {
      constructor(init?: string | Record<string, string> | string[][] | URLSearchParams) {
        // Implémentation minimale ou à compléter selon les besoins
      }
    };
  }

  // Polyfill minimal pour WebSocket si l’API n’est pas disponible
  if (!globalObj.WebSocket) {
    globalObj.WebSocket = class WebSocket {
      constructor(url: string, protocols?: string | string[]) {
        // Émet une erreur : WebSocket n’est pas supporté dans cet environnement
        throw new Error('WebSocket is not supported in this environment');
      }
    };
  }
}
