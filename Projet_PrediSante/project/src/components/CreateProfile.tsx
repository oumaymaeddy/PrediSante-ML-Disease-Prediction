import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../lib/firebase';
import { Loader2, CheckCircle } from 'lucide-react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

// Composant de création de profil utilisateur
export function CreateProfile() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);// État de chargement initial (utilisé pour afficher un loader pendant la vérification de l'authentification)

  const [authChecking, setAuthChecking] = useState(true);  // État pour suivre si l'utilisateur est en cours de vérification d'authentification
  const [error, setError] = useState<string | null>(null);// État pour stocker les erreurs potentielles
  const [progress, setProgress] = useState<string>('Initialisation...');// État pour suivre la progression de la création du profil
  const [creating, setCreating] = useState(false);// État pour indiquer si le profil est en cours de création

// État pour indiquer si le profil est en cours de création
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (!user) {
        // Si aucun utilisateur n'est connecté, redirige vers la page de connexion
        navigate('/login', { replace: true });
      }
      setAuthChecking(false);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [navigate]);
// Vérifie si l'utilisateur est connecté et redirige vers la page de connexion si ce n'est pas le cas
  const createProfile = async () => {
    try {
      setCreating(true);
      setError(null);

      const user = auth.currentUser;
      
      if (!user) {
        throw new Error('Session expirée. Veuillez vous reconnecter.');
      }

      setProgress('Création du profil...');
      // Crée un document de profil dans Firestore avec les données de l'utilisateur
      const timestamp = serverTimestamp();
      const profileData = {
        id: user.uid,
        email: user.email,
        createdAt: timestamp,
        updatedAt: timestamp,
        predictionCount: 0,
        lastPrediction: null,
        fullName: '',
        phoneNumber: '',
        birthDate: null,
        gender: '',
        language: 'fr',
        notifications: false
      };
// Référence au document de profil dans Firestore
      const profileRef = doc(db, 'profiles', user.uid);
      await setDoc(profileRef, profileData);//

      setProgress('Profil créé avec succès !');
      
     // Simule une attente de 500ms avant de rediriger
      await new Promise(resolve => setTimeout(resolve, 500));
      // Redirige vers le tableau de bord après la création du profil
      navigate('/dashboard', { replace: true });
    } catch (err) {
      console.error('Error creating profile:', err);
      setError(err instanceof Error ? err.message : 'Une erreur est survenue lors de la création du profil');
      setCreating(false);
    }
  };
// Fonction pour gérer la redirection vers la page de connexion
  if (authChecking) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50 flex items-center justify-center">
        <Loader2 className="animate-spin h-8 w-8 text-purple-600" />
      </div>
    );
  }
// Affiche un écran de chargement pendant que l'application vérifie l'utilisateur
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50 flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
        <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 text-center mb-8">
          Créer votre profil
        </h2>
        
        {error && (
          <div className="mb-6 p-4 text-sm text-red-700 bg-red-50 rounded-lg">
            {error}
          </div>
        )}

        <div className="text-center space-y-6">
          <p className="text-gray-600">
            Nous allons créer votre profil pour suivre vos prédictions de santé. 
            Cela nous permettra de vous fournir un meilleur suivi de vos résultats.
          </p>

          {!creating ? (
            <button
              onClick={createProfile}
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors duration-200"
            >
              Créer mon profil
            </button>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-center">
                <div className="relative">
                  <Loader2 className="animate-spin h-12 w-12 text-purple-600" />
                  {progress === 'Profil créé avec succès !' && (
                    <CheckCircle className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-green-500" />
                  )}
                </div>
              </div>
              <p className="text-sm font-medium text-gray-900">{progress}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CreateProfile;