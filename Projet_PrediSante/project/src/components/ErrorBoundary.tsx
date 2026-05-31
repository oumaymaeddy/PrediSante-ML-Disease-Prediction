import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';

// Interface des propriétés attendues par le composant ErrorBoundary
interface Props {
  children: ReactNode; // Contenu enfant à afficher (généralement l'application)
}

// Interface représentant l'état interne du composant
interface State {
  hasError: boolean;    // Indique si une erreur a été détectée
  error: Error | null;  // L'erreur elle-même (si présente)
}

// Composant ErrorBoundary pour capturer les erreurs inattendues dans l'arbre React
export class ErrorBoundary extends Component<Props, State> {
  // État initial : aucune erreur détectée
  public state: State = {
    hasError: false,
    error: null
  };

  // Méthode statique déclenchée en cas d'erreur dans un composant enfant
  public static getDerivedStateFromError(error: Error): State {
    // Met à jour l'état pour afficher l'interface d'erreur
    return { hasError: true, error };
  }

  // Méthode de cycle de vie pour enregistrer l'erreur avec plus de détails
  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  // Méthode d'affichage : affiche un message d'erreur personnalisé si une erreur a été détectée
  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
            <div className="flex items-center justify-center mb-6">
              <AlertTriangle className="h-12 w-12 text-red-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 text-center mb-4">
              Une erreur est survenue
            </h2>
            <p className="text-gray-600 text-center mb-6">
              Nous nous excusons pour ce désagrément. Veuillez rafraîchir la page ou réessayer plus tard.
            </p>
            <div className="flex justify-center">
              <button
                onClick={() => window.location.reload()}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
              >
                Rafraîchir la page
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Si aucune erreur, affiche les composants enfants normalement
    return this.props.children;
  }
}
