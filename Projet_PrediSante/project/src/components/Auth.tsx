import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { auth } from '../lib/firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from 'firebase/auth';

interface AuthProps {
  onSuccess: () => void;
}
  // États pour les champs de formulaire et la logique d'authentification
export function Auth({ onSuccess }: AuthProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSignUp, setIsSignUp] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);

 // États pour les champs de formulaire et la logique d'authentification
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (isSignUp) {
         // Inscription avec email/mot de passe
        await createUserWithEmailAndPassword(auth, email, password);
        setSuccess('Inscription réussie. Vous pouvez maintenant vous connecter.');
        setIsSignUp(false);
      } else {
        // Connexion avec email/mot de passe
        await signInWithEmailAndPassword(auth, email, password);
        onSuccess();
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      setError(err?.message || "Erreur d'authentification");
    } finally {
      setLoading(false);
    }
  };
// Fonction pour gérer la réinitialisation du mot de passe
  const handleResetPassword = async () => {
    if (!email) {// Vérifie si l'email est fourni
      setError('Veuillez entrer votre email pour réinitialiser le mot de passe.');
      return;// Si pas d'email, affiche une erreur
    }

    setLoading(true);
    setError(null);
    setSuccess(null);
// Envoie un email de réinitialisation de mot de passe
    try {
      await sendPasswordResetEmail(auth, email);
      setSuccess('Un email de réinitialisation a été envoyé.');
      setShowResetPassword(false);
    } catch (err: any) {// Gère les erreurs lors de l'envoi de l'email
      console.error('Reset password error:', err);
      setError(err?.message || "Erreur lors de l'envoi de l'email.");
    } finally {// Fin du chargement
      setLoading(false);
    }
  };
// Affiche le formulaire d'authentification ou de réinitialisation
  if (showResetPassword) {
    return (
      <div className="max-w-md mx-auto mt-10 p-6 bg-white shadow rounded">
        <h2 className="text-center text-2xl font-bold mb-4">Réinitialiser le mot de passe</h2>
        {error && <div className="text-red-600 text-sm mb-3">{error}</div>}
        {success && <div className="text-green-600 text-sm mb-3">{success}</div>}
        <div className="space-y-4">
          <input
            type="email"
            placeholder="Adresse email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 border rounded"
          />
          <button
            onClick={handleResetPassword}
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : 'Envoyer le lien de réinitialisation'}
          </button>
          <button
            onClick={() => setShowResetPassword(false)}
            className="w-full text-sm text-indigo-600 hover:underline"
          >
            Retour à la connexion
          </button>
        </div>
      </div>
    );
  }
// Affiche le formulaire d'inscription ou de connexion
  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white shadow rounded">
      <h2 className="text-center text-2xl font-bold mb-4">
        {isSignUp ? 'Créer un compte' : 'Se connecter'}
      </h2>

      {error && <div className="text-red-600 text-sm mb-3">{error}</div>}
      {success && <div className="text-green-600 text-sm mb-3">{success}</div>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          placeholder="Adresse email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3 py-2 border rounded"
        />
        <input
          type="password"
          placeholder="Mot de passe"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-3 py-2 border rounded"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : isSignUp ? 'Créer un compte' : 'Se connecter'}
        </button>

        {!isSignUp && (
          <button
            type="button"
            onClick={() => setShowResetPassword(true)}
            className="text-sm text-indigo-600 hover:underline mt-2"
          >
            Mot de passe oublié ?
          </button>
        )}
      </form>

      <div className="text-center mt-4 text-sm">
        <button
          onClick={() => setIsSignUp(!isSignUp)}
          className="text-indigo-600 hover:underline"
        >
          {isSignUp ? 'Déjà un compte ? Se connecter' : "Pas encore de compte ? S'inscrire"}
        </button>
      </div>
    </div>
  );
}
