// src/components/ResetPassword.tsx
//importation des dépendances nécessaires
import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { auth } from '../lib/firebase';
import { Loader2, AlertTriangle, ArrowLeft } from 'lucide-react';
import { sendPasswordResetEmail, confirmPasswordReset } from 'firebase/auth';

export function ResetPassword() {
  // États pour gérer les données et les messages d'erreur / succès
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const oobCode = searchParams.get('oobCode'); // Code temporaire de récupération Firebase

  // Si le code est présent dans l'URL, on est en mode de récupération
  const isRecoveryMode = !!oobCode;

  /**
   * Gestion de l'envoi du lien de réinitialisation (étape 1)
   */
  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return setError('Veuillez entrer votre email');

    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setSuccess('Email de réinitialisation envoyé. Vérifiez votre boîte de réception.');
    } catch (err: any) {
      setError('Une erreur est survenue lors de l’envoi de l’email.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Gestion de la réinitialisation du mot de passe avec le code temporaire (étape 2)
   */
  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      return setError('Le mot de passe doit contenir au moins 6 caractères.');
    }

    if (!oobCode) {
      return setError('Code de réinitialisation manquant ou invalide.');
    }

    setLoading(true);
    try {
      await confirmPasswordReset(auth, oobCode, newPassword);
      setSuccess('Mot de passe mis à jour. Redirection vers la connexion...');
      setTimeout(() => navigate('/login'), 3000); // Redirection automatique après 3s
    } catch (err: any) {
      setError("Échec de la réinitialisation. Le lien est peut-être expiré.");
    } finally {
      setLoading(false);
    }
  };
  
/// Effet pour gérer la redirection après le succès
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50">
      <div className="w-full max-w-md">
        <form
          onSubmit={isRecoveryMode ? handleConfirmReset : handleRequestReset}
          className="bg-white rounded-lg shadow-md p-8"
        >
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-6">
            {isRecoveryMode ? 'Nouveau mot de passe' : 'Réinitialiser le mot de passe'}
          </h2>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <div className="flex items-center text-red-700">
                <AlertTriangle className="h-5 w-5 mr-2" />
                <span className="text-sm">{error}</span>
              </div>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md">
              <div className="flex items-center text-green-700">
                <AlertTriangle className="h-5 w-5 mr-2" />
                <span className="text-sm">{success}</span>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {!isRecoveryMode ? (
              <>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input
                  type="email"
                  placeholder="Votre email"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </>
            ) : (
              <>
                <label className="block text-sm font-medium text-gray-700">Nouveau mot de passe</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : isRecoveryMode ? 'Réinitialiser' : 'Envoyer le lien'}
            </button>

            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full flex justify-center items-center px-4 py-2 text-sm text-indigo-600 hover:text-indigo-500"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour à la connexion
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
