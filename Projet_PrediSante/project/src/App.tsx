import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Activity, Loader2 } from 'lucide-react';
import { Auth } from './components/Auth';

import { Dashboard } from './components/Dashboard';
import { CreateProfile } from './components/CreateProfile';
import { Settings } from './components/Settings';
import { ResetPassword } from './components/ResetPassword';
import { LandingPage } from './components/LandingPage';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import type { Profile as ProfileType } from './lib/database.types';



function App() {
  // État pour stocker l'utilisateur connecté
  const [user, setUser] = useState<User | null>(null);

  // État pour stocker le profil utilisateur à partir de Firestore
  const [profile, setProfile] = useState<ProfileType | null>(null);

  // Indique si les données sont en cours de chargement
  const [loading, setLoading] = useState(true);

  // Stocke une erreur s'il y en a pendant le chargement ou l'authentification
  const [error, setError] = useState<string | null>(null);

  // Contrôle l'affichage du menu déroulant de l'utilisateur
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const navigate = useNavigate(); // Hook pour la navigation
  const location = useLocation(); // Hook pour connaître l'URL actuelle

  // Détermine si la route actuelle est celle de réinitialisation de mot de passe
  const isResetPasswordRoute = location.pathname === '/reset-password';

  // Définit les routes accessibles sans authentification
  const isPublicRoute = isResetPasswordRoute || location.pathname === '/login' || location.pathname === '/';

  // Vérifie si l'utilisateur est dans la page des paramètres
  const isSettingsRoute = location.pathname === '/settings';

  useEffect(() => {
    // Écoute les changements d'état de l'authentification Firebase
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      try {
        setUser(currentUser); // Met à jour l'utilisateur

        // Si aucun utilisateur n'est connecté
        if (!currentUser) {
          setProfile(null);
          // Redirige vers la page d'accueil si ce n'est pas une route publique
          if (!isPublicRoute) {
            navigate('/', { replace: true });
          }
          return;
        }

        // Récupère le document du profil dans Firestore
        const profileRef = doc(db, 'profiles', currentUser.uid);
        const profileSnap = await getDoc(profileRef);

        if (profileSnap.exists()) {
          // Convertit les dates Firestore en objets Date JS
          const profileData = {
            id: profileSnap.id,
            ...profileSnap.data(),
            createdAt: profileSnap.data().createdAt.toDate(),
            updatedAt: profileSnap.data().updatedAt.toDate(),
            lastPrediction: profileSnap.data().lastPrediction?.toDate(),
            birthDate: profileSnap.data().birthDate?.toDate()
          } as ProfileType;

          setProfile(profileData);

          // Redirige vers le tableau de bord si connecté et non dans paramètres
          if ((location.pathname === '/login' || location.pathname === '/') && !isSettingsRoute) {
            navigate('/dashboard', { replace: true });
          }
        } else {
          // Aucun profil trouvé
          setProfile(null);
          // Redirige vers la création de profil
          if (!isPublicRoute && location.pathname !== '/create-profile') {
            navigate('/create-profile', { replace: true });
          }
        }
      } catch (err) {
        // Gère les erreurs lors de la récupération de l'utilisateur
        console.error('Error checking auth state:', err);
        setError(err instanceof Error ? err.message : 'Une erreur est survenue');
        if (!isPublicRoute) navigate('/login', { replace: true });
      } finally {
        setLoading(false); // Fin du chargement
      }
    });

    // Nettoie l'abonnement au changement d'état lors du démontage
    return () => unsubscribe();
  }, [navigate, isPublicRoute, isSettingsRoute, location.pathname]);

  // Fonction pour gérer la déconnexion de l'utilisateur
  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setProfile(null);
      navigate('/', { replace: true });
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  // Affiche un écran de chargement pendant que l'application vérifie l'utilisateur
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col items-center justify-center">
        <Loader2 className="h-8 w-8 text-indigo-600 animate-spin mb-4" />
        <div className="text-gray-600">Chargement de l'application...</div>
        {error && (
          <div className="mt-4 text-red-600 text-sm">{error}</div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Affiche l'en-tête si l'utilisateur est connecté, sur une route privée, et a un profil */}
      {!isPublicRoute && user && profile && !isSettingsRoute && (
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex items-center justify-between">
            <div className="flex items-center">
              <Activity className="h-8 w-8 text-indigo-600" />
              <h1 className="ml-3 text-2xl font-bold text-gray-900">IA Prédiction Santé</h1>
            </div>
            <div className="relative">
              {/* Bouton pour afficher/masquer le menu utilisateur */}
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 focus:outline-none"
              >
                <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-lg font-semibold text-white">
                    {user.email?.charAt(0).toUpperCase()}
                  </span>
                </div>
              </button>

              {/* Menu déroulant de profil */}
              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10 border border-gray-200">
                  <div className="px-4 py-2 text-sm text-gray-700 border-b border-gray-200">
                    {user.email}
                  </div>
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      navigate('/settings');
                    }}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Paramètres
                  </button>
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      handleSignOut();
                    }}
                    className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                  >
                    Se déconnecter
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
      )}

      {/* Contenu principal avec système de routage */}
      <main className={`max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8 ${isSettingsRoute ? 'p-0' : ''}`}>
        <Routes>
          {/* Page d’accueil publique */}
          <Route path="/" element={<LandingPage />} />

          {/* Page de connexion */}
          <Route path="/login" element={!user ? (<Auth onSuccess={() => {}} />) : (<Navigate to="/dashboard" replace />)} />

          {/* Page de réinitialisation de mot de passe */}
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Page de création de profil */}
          <Route path="/create-profile" element={user && !profile ? (<CreateProfile />) : (<Navigate to={user ? '/dashboard' : '/login'} replace />)} />

          {/* Page des paramètres */}
          <Route path="/settings" element={user && profile ? (<Settings profile={profile} />) : (<Navigate to="/login" replace />)} />

          {/* Tableau de bord de l'utilisateur */}
          <Route path="/dashboard" element={user && profile ? (<Dashboard />) : (<Navigate to={user ? '/create-profile' : '/login'} replace />)} />
        </Routes>
      </main>

      {/* Pied de page affiché uniquement si l'utilisateur est connecté et pas sur les paramètres */}
      {!isPublicRoute && !isSettingsRoute && (
        <footer className="bg-white mt-12">
          <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
            <p className="text-center text-sm text-gray-500">
              Avertissement : Cet outil de prédiction ne remplace pas l'avis d'un professionnel de santé.
            </p>
          </div>
        </footer>
      )}
    </div>
  );
}

export default App;
