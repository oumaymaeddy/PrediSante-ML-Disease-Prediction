import React, { useState } from 'react';
import { auth, db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Loader2, Activity } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { User } from 'firebase/auth';

// Props attendues par le composant : un objet utilisateur (Firebase Auth) et une fonction de déconnexion
interface ProfileProps {
  user: User;
  onSignOut: () => void;
}

// Structure de l'objet profil récupéré depuis Firestore
interface UserProfile {
  id: string;
  email: string;
  created_at: string;
  last_prediction?: string;
  prediction_count?: number;
  fullName?: string;
}

// Composant qui affiche les informations de profil de l'utilisateur connecté
export function Profile({ user }: ProfileProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null); // Stocke les infos du profil
  const [loading, setLoading] = useState(true); // Indique si les données sont en cours de chargement
  const navigate = useNavigate(); // Pour naviguer entre les pages

  // Récupération des données du profil depuis Firestore à l'initialisation du composant
  React.useEffect(() => {
    const fetchProfile = async () => {
      try {
        const profileDoc = await getDoc(doc(db, 'profiles', user.uid));
        if (profileDoc.exists()) {
          // Fusionne l'ID du document avec ses données
          setProfile({ id: profileDoc.id, ...profileDoc.data() } as UserProfile);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setLoading(false); // Fin du chargement, succès ou erreur
      }
    };

    fetchProfile();
  }, [user.uid]);

  // Affiche un loader pendant la récupération des données
  if (loading) {
    return (
      <div className="bg-white shadow rounded-lg p-6 mb-6 flex justify-center items-center min-h-[200px]">
        <Loader2 className="h-6 w-6 text-purple-600 animate-spin" />
      </div>
    );
  }

  // Affichage des données du profil dans une carte stylisée
  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white shadow rounded-lg overflow-hidden">

        {/* En-tête du profil avec avatar et email */}
        <div className="px-6 py-8 bg-gradient-to-r from-purple-500 to-indigo-600">
          <div className="flex items-center">
            {/* Avatar : première lettre de l’email */}
            <div className="h-20 w-20 rounded-full bg-white flex items-center justify-center text-2xl font-bold text-purple-600">
              {profile?.email?.charAt(0).toUpperCase()}
            </div>

            {/* Email et date d'inscription */}
            <div className="ml-6">
              <h2 className="text-2xl font-bold text-white">{profile?.email}</h2>
              <div className="flex items-center mt-2 text-purple-100">
                <Activity className="h-4 w-4 mr-2" />
                <span>Membre depuis le {new Date(profile?.created_at || '').toLocaleDateString('fr-FR')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section statistiques : nombre de prédictions et dernière activité */}
        <div className="p-6">
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Statistiques</h3>
            <div className="space-y-4">
              {/* Total de prédictions */}
              <div>
                <p className="text-sm text-gray-500">Total des prédictions</p>
                <p className="mt-1 text-2xl font-semibold text-purple-600">
                  {profile?.prediction_count || 0}
                </p>
              </div>

              {/* Dernière prédiction */}
              <div>
                <p className="text-sm text-gray-500">Dernière activité</p>
                <p className="mt-1 text-sm text-gray-900">
                  {profile?.last_prediction
                    ? new Date(profile.last_prediction).toLocaleDateString('fr-FR')
                    : 'Aucune prédiction'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
