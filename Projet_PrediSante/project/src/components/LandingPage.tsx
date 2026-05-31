import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Heart, Brain, Droplets, Shield, LineChart, ArrowRight } from 'lucide-react';

export function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?ixlib=rb-1.2.1&auto=format&fit=crop&w=2850&q=80"
            alt="Medical background"
            className="w-full h-full object-cover opacity-10"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-50 to-purple-50 mix-blend-multiply" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-gray-900">
              <span className="block">PrédiSanté</span>
              <span className="block text-indigo-600 mt-3">Intelligence Artificielle au Service de Votre Santé</span>
            </h1>
            <p className="mt-6 max-w-lg mx-auto text-xl text-gray-500 sm:max-w-3xl">
              Anticipez et prévenez les risques de santé grâce à notre technologie d'IA avancée. Une approche moderne et précise de la prévention médicale.
            </p>
            <div className="mt-10 flex justify-center gap-4">
              <button
                onClick={() => navigate('/login?signup=true')}
                className="inline-flex items-center px-8 py-4 border border-transparent text-lg font-medium rounded-full text-white bg-indigo-600 hover:bg-indigo-700 transition-colors duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                Commencer gratuitement
                <ArrowRight className="ml-2 h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Une Solution Complète pour Votre Santé
            </h2>
            <p className="mt-4 text-lg text-gray-500">
              Découvrez nos outils de prédiction basés sur l'intelligence artificielle
            </p>
          </div>

          <div className="mt-20">
            <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-3">
              <div className="group relative">
                <div className="relative h-80 w-full overflow-hidden rounded-lg bg-white group-hover:opacity-75 sm:aspect-w-2 sm:aspect-h-1 lg:aspect-w-1 lg:aspect-h-1">
                  <img
                    src="https://images.unsplash.com/photo-1505751172876-fa1923c5c528?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80"
                    alt="Cardiovasculaire"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
                <h3 className="mt-6 text-xl font-semibold text-gray-900 flex items-center">
                  <Heart className="h-6 w-6 text-red-500 mr-2" />
                  Prédiction Cardiovasculaire
                </h3>
                <p className="text-base text-gray-500">
                  Évaluez vos risques cardiaques avec précision grâce à notre modèle d'IA avancé.
                </p>
              </div>

              <div className="group relative">
                <div className="relative h-80 w-full overflow-hidden rounded-lg bg-white group-hover:opacity-75 sm:aspect-w-2 sm:aspect-h-1 lg:aspect-w-1 lg:aspect-h-1">
                  <img
                    src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80"
                    alt="Diabète"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
                <h3 className="mt-6 text-xl font-semibold text-gray-900 flex items-center">
                  <Droplets className="h-6 w-6 text-blue-500 mr-2" />
                  Analyse du Diabète
                </h3>
                <p className="text-base text-gray-500">
                  Détectez précocement les risques de diabète et obtenez des recommandations personnalisées.
                </p>
              </div>

              <div className="group relative">
                <div className="relative h-80 w-full overflow-hidden rounded-lg bg-white group-hover:opacity-75 sm:aspect-w-2 sm:aspect-h-1 lg:aspect-w-1 lg:aspect-h-1">
                  <img
                    src="https://images.unsplash.com/photo-1559757175-5700dde675bc?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80"
                    alt="Parkinson"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
                <h3 className="mt-6 text-xl font-semibold text-gray-900 flex items-center">
                  <Brain className="h-6 w-6 text-purple-500 mr-2" />
                  Détection de Parkinson
                </h3>
                <p className="text-base text-gray-500">
                  Analysez les indicateurs précoces de la maladie de Parkinson avec notre technologie innovante.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="bg-gradient-to-b from-white to-indigo-50 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900">
              Pourquoi Choisir PrédiSanté ?
            </h2>
          </div>

          <div className="mt-20">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  title: "Précision Scientifique",
                  description: "Algorithmes basés sur des données cliniques validées",
                  icon: LineChart
                },
                {
                  title: "Suivi Personnalisé",
                  description: "Tableau de bord interactif pour suivre votre évolution",
                  icon: Activity
                },
                {
                  title: "Sécurité Maximale",
                  description: "Protection avancée de vos données de santé",
                  icon: Shield
                }
              ].map((benefit) => (
                <div key={benefit.title} className="relative bg-white p-6 rounded-xl shadow-md">
                  <div className="absolute top-6 left-6">
                    <benefit.icon className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div className="ml-12">
                    <h3 className="text-xl font-semibold text-gray-900">{benefit.title}</h3>
                    <p className="mt-2 text-gray-500">{benefit.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white">
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
          <div className="mt-8 border-t border-gray-200 pt-8 md:flex md:items-center md:justify-between">
            <div className="flex space-x-6 md:order-2">
              <Shield className="h-6 w-6 text-gray-400" />
            </div>
            <p className="mt-8 text-base text-gray-400 md:mt-0 md:order-1">
              © 2025 PrédiSanté. Tous droits réservés.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}