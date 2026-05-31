import React, { useEffect, useState } from 'react';
import { Activity, Brain, Droplets, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { auth, db } from '../lib/firebase';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import type { HealthAssessment } from '../lib/firebase';
import { getHealthAssessment } from '../lib/predictions';

export function HealthAssessment() {
  // États internes du composant
  const [assessment, setAssessment] = useState<HealthAssessment | null>(null); // Stocke les résultats du bilan
  const [loading, setLoading] = useState(true);  // Pour afficher l'état de chargement
  const [error, setError] = useState<string | null>(null);  // Pour afficher les erreurs éventuelles

  // Effet déclenché au montage du composant pour charger le bilan de santé de l'utilisateur
  useEffect(() => {
    const fetchAssessment = async () => {
      try {
        const user = auth.currentUser;
        if (!user) throw new Error('Non authentifié'); // Si l'utilisateur n'est pas connecté

        // Récupère les données de l'utilisateur via une fonction dédiée
        const assessmentData = await getHealthAssessment(user.uid);
        setAssessment(assessmentData);
      } catch (err) {
        console.error('Error fetching assessment:', err);
        setError('Erreur lors du chargement du bilan de santé');
      } finally {
        setLoading(false);
      }
    };

    fetchAssessment();
  }, []);

  // Fonction pour colorer la section selon le niveau de risque
  const getRiskColor = (risk: number) => {
    if (risk > 70) return 'text-red-600 bg-red-50';
    if (risk > 30) return 'text-yellow-600 bg-yellow-50';
    return 'text-green-600 bg-green-50';
  };

  // Fonction qui affiche une icône selon la tendance de santé (amélioration, détérioration, stable)
  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'worsening':
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      default:
        return <Info className="h-5 w-5 text-blue-500" />;
    }
  };

  // Affiche un squelette de chargement pendant que les données sont en cours de récupération
  if (loading) {
    return (
      <div className="animate-pulse bg-white rounded-xl shadow-lg p-6">
        <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="space-y-3">
          <div className="h-4 bg-gray-200 rounded"></div>
          <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          <div className="h-4 bg-gray-200 rounded w-4/6"></div>
        </div>
      </div>
    );
  }

  // Affiche un message d'erreur si le chargement échoue
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700">
        <div className="flex items-center">
          <AlertTriangle className="h-5 w-5 mr-2" />
          {error}
        </div>
      </div>
    );
  }

  // Si aucun bilan trouvé (pas encore de prédiction), informer l'utilisateur
  if (!assessment) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Bilan de Santé Global</h3>
        <p className="text-gray-600">
          Aucune prédiction n'a encore été effectuée. Commencez par faire une prédiction pour obtenir votre bilan de santé.
        </p>
      </div>
    );
  }

  // Affichage principal si les données sont présentes
  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-xl font-semibold text-gray-900 mb-6">Bilan de Santé Global</h3>
      
      {/* Affichage du niveau de risque global */}
      <div className="mb-6">
        <div className={`rounded-lg p-4 ${getRiskColor(assessment.overallRisk)}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Niveau de Risque Global</p>
              <p className="text-2xl font-bold">{assessment.overallRisk.toFixed(1)}%</p>
            </div>
            <Activity className="h-8 w-8" />
          </div>
        </div>
      </div>

      {/* Détails des tendances pour chaque maladie */}
      <div className="space-y-4 mb-6">
        {[
          { type: 'cardiovascular', name: 'Cardiovasculaire', trend: assessment.cardiovascularTrend, Icon: Activity },
          { type: 'diabetes', name: 'Diabète', trend: assessment.diabetesTrend, Icon: Droplets },
          { type: 'parkinsons', name: 'Parkinson', trend: assessment.parkinsonsTrend, Icon: Brain }
        ].map(({ type, name, trend, Icon }) => (
          <div key={type} className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center">
                <Icon className="h-5 w-5 mr-2 text-purple-600" />
                <h4 className="font-medium">{name}</h4>
              </div>
              {getTrendIcon(trend)}
            </div>
            <p className="text-sm text-gray-500 mt-2">
              Tendance : {
                trend === 'improving' ? 'En amélioration' :
                trend === 'worsening' ? 'En détérioration' :
                'Stable'
              }
            </p>
          </div>
        ))}
      </div>

      {/* Liste des recommandations si disponibles */}
      {assessment.recommendations.length > 0 && (
        <div className="border-t pt-4">
          <h4 className="font-medium text-gray-900 mb-3">Recommandations</h4>
          <ul className="space-y-2">
            {assessment.recommendations.map((rec, index) => (
              <li key={index} className="flex items-center text-sm text-gray-600">
                <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                {rec}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Date de la dernière évaluation affichée en bas */}
      <div className="mt-4 text-sm text-gray-500">
        Dernière évaluation : {assessment.lastAssessment.toLocaleDateString('fr-FR')}
      </div>
    </div>
  );
}
