import React, { useState, useEffect } from 'react';
import { Heart, Brain, Droplets, ArrowRight, Loader2 } from 'lucide-react';
import { CardiovascularForm } from './CardiovascularForm';
import { DiabetesForm } from './DiabetesForm';
import { ParkinsonsForm } from './ParkinsonsForm';
import { GlobalHealthAssessment } from './GlobalHealthAssessment';
import { auth } from '../lib/firebase';
import { useNavigate } from 'react-router-dom';

// Définition des types de maladies possibles
type Disease = 'cardiovascular' | 'diabetes' | 'parkinsons';

// Composant principal du tableau de bord de prédiction
export function Dashboard() {
  const [selectedDisease, setSelectedDisease] = useState<Disease | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

// Vérifie si l'utilisateur est connecté à l'ouverture du composant
  useEffect(() => {
    const checkAuth = () => {
      const unsubscribe = auth.onAuthStateChanged((user) => {
        if (!user) {
          // Si aucun utilisateur n'est connecté, redirige vers la page de connexion
          navigate('/login', { replace: true });
        } else {
          setLoading(false);// Met à jour l'état de chargement
        }
      });

      return () => unsubscribe();// Nettoie l'écouteur d'événements
    };

    checkAuth();
  }, [navigate]);
// Vérifie si l'utilisateur est connecté à l'ouverture du composant
  const diseases = [
    {
      id: 'cardiovascular',
      name: 'Maladie Cardiovasculaire',
      icon: Heart,
      description: 'Prédire le risque de maladies cardiovasculaires basé sur les paramètres de santé',
      color: 'text-red-500',
    },
    {
      id: 'diabetes',
      name: 'Diabète',
      icon: Droplets,
      description: 'Analyser les facteurs de risque du diabète et prédire les résultats potentiels',
      color: 'text-blue-500',
    },
    {
      id: 'parkinsons',
      name: 'Maladie de Parkinson',
      icon: Brain,
      description: 'Détection précoce de la maladie de Parkinson par analyse des symptômes',
      color: 'text-purple-500',
    },
  ];
// Liste des maladies disponibles
  const renderForm = () => {
    switch (selectedDisease) {
      case 'cardiovascular':
        return <CardiovascularForm onBack={() => setSelectedDisease(null)} />;
      case 'diabetes':
        return <DiabetesForm onBack={() => setSelectedDisease(null)} />;
      case 'parkinsons':
        return <ParkinsonsForm onBack={() => setSelectedDisease(null)} />;
      default:
        return null;
    }
  };
// Fonction pour afficher le formulaire de prédiction en fonction de la maladie sélectionnée
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-600 p-4">
        {error}
      </div>
    );
  }
// Affiche le tableau de bord avec les options de prédiction
  return (
    <>
      <div className="text-center mb-12">
        <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
          Plateforme de Prédiction des Maladies
        </h2>
        <p className="mt-3 max-w-2xl mx-auto text-xl text-gray-500 sm:mt-4">
          Sélectionnez une condition pour analyser vos paramètres de santé et recevoir des prédictions basées sur l'IA
        </p>
      </div>

      {!selectedDisease ? (
        <>
          <div className="mb-8">
            <GlobalHealthAssessment />
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {diseases.map((disease) => (
              <button
                key={disease.id}
                onClick={() => setSelectedDisease(disease.id as Disease)}
                className="relative group bg-white p-6 focus:outline-none rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300"
              >
                <div className="flex items-center justify-between">
                  <disease.icon className={`h-8 w-8 ${disease.color}`} />
                  <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-gray-600" />
                </div>
                <div className="mt-4 text-left">
                  <h3 className="text-lg font-medium text-gray-900">{disease.name}</h3>
                  <p className="mt-2 text-sm text-gray-500">{disease.description}</p>
                </div>
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-6">
            Formulaire de Prédiction - {diseases.find(d => d.id === selectedDisease)?.name}
          </h3>
          {renderForm()}
        </div>
      )}
    </>
  );
}