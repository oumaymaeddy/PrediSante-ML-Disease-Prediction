import React, { useEffect, useState } from 'react';
import { Activity, Brain, Droplets, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import { auth, db } from '../lib/firebase';
import { collection, query, where, orderBy, getDocs, Timestamp } from 'firebase/firestore';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

// Enregistrement des composants nécessaires pour Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Interface définissant la structure d'une prédiction
interface Prediction {
  id: string;
  user_id: string;
  type: 'cardiovascular' | 'diabetes' | 'parkinsons';
  result: number;
  data: any;
  created_at: Timestamp;
}

// Composant principal pour l'évaluation globale de la santé
export default function GlobalHealthAssessment() {
  // États pour gérer le chargement, les erreurs et les données
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [predictions, setPredictions] = useState<Prediction[]>([]);

  // Effet pour charger les prédictions de l'utilisateur
  useEffect(() => {
    const fetchUserPredictions = async () => {
      try {
        const user = auth.currentUser;
        if (!user) {
          throw new Error('User not authenticated');
        }

        // Récupération des prédictions à partir d'avril 2025
        const startDate = new Date('2025-04-01T00:00:00Z');
        const predictionsRef = collection(db, 'prediction_history');
        const q = query(
          predictionsRef,
          where('user_id', '==', user.uid),
          where('created_at', '>=', startDate),
          orderBy('created_at', 'desc')
        );

        const querySnapshot = await getDocs(q);
        const userPredictions = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Prediction[];

        setPredictions(userPredictions);
      } catch (err) {
        console.error('Error fetching predictions:', err);
        setError('Erreur lors du chargement des données');
      } finally {
        setLoading(false);
      }
    };

    fetchUserPredictions();
  }, []);

  // Fonction pour regrouper les prédictions par mois
  const getMonthlyData = () => {
    // Définition des mois à afficher
    const months = ['Avril 2025', 'Mai 2025', 'Juin 2025', 'Juillet 2025', 'Août 2025', 'Septembre 2025'];
    
    // Initialisation de la structure de données
    const monthlyData = {
      months,
      cardiovascular: new Array(months.length).fill(null),
      diabetes: new Array(months.length).fill(null),
      parkinsons: new Array(months.length).fill(null),
      counts: {
        cardiovascular: new Array(months.length).fill(0),
        diabetes: new Array(months.length).fill(0),
        parkinsons: new Array(months.length).fill(0)
      }
    };

    // Traitement des prédictions pour les regrouper par mois
    predictions.forEach(prediction => {
      if (!prediction.created_at) return;

      const date = prediction.created_at.toDate();
      const monthIndex = date.getMonth() - 3; // Avril est l'index 0
      
      if (monthIndex >= 0 && monthIndex < months.length) {
        const type = prediction.type;
        if (monthlyData[type][monthIndex] === null) {
          monthlyData[type][monthIndex] = prediction.result;
        } else {
          // Calcul de la moyenne pour le mois
          monthlyData[type][monthIndex] = (monthlyData[type][monthIndex] * monthlyData.counts[type][monthIndex] + prediction.result) / (monthlyData.counts[type][monthIndex] + 1);
        }
        monthlyData.counts[type][monthIndex]++;
      }
    });

    // Remplacement des valeurs null par 0
    ['cardiovascular', 'diabetes', 'parkinsons'].forEach(type => {
      monthlyData[type] = monthlyData[type].map(value => value === null ? 0 : value);
    });

    return monthlyData;
  };

  const monthlyData = getMonthlyData();

  // Configuration des données pour le graphique
  const chartData = {
    labels: monthlyData.months,
    datasets: [
      {
        label: 'Cardiovasculaire',
        data: monthlyData.cardiovascular,
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.4,
        fill: true
      },
      {
        label: 'Diabète',
        data: monthlyData.diabetes,
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true
      },
      {
        label: 'Parkinson',
        data: monthlyData.parkinsons,
        borderColor: 'rgb(139, 92, 246)',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  };

  // Options de configuration du graphique
  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Évolution des Risques par Mois'
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: 'Niveau de Risque (%)'
        }
      }
    }
  };

  // Calcul des tendances basé sur les données réelles de l'utilisateur
  const calculateTrend = (type: string) => {
    const typePredictions = predictions
      .filter(p => p.type === type)
      .sort((a, b) => b.created_at.toDate().getTime() - a.created_at.toDate().getTime());

    if (typePredictions.length < 2) return 'stable';
    
    const latest = typePredictions[0].result;
    const previous = typePredictions[1].result;
    return latest < previous ? 'improving' : latest > previous ? 'worsening' : 'stable';
  };

  // Calcul des tendances pour chaque type de maladie
  const trends = {
    cardiovascular: calculateTrend('cardiovascular'),
    diabetes: calculateTrend('diabetes'),
    parkinsons: calculateTrend('parkinsons')
  };

  // Calcul du risque global basé sur les dernières prédictions
  const calculateOverallRisk = () => {
    if (predictions.length === 0) return 0;
    
    const latestByType = new Map();
    predictions.forEach(pred => {
      const existingPred = latestByType.get(pred.type);
      if (!existingPred || pred.created_at.toDate() > existingPred.created_at.toDate()) {
        latestByType.set(pred.type, pred);
      }
    });
    
    const values = Array.from(latestByType.values()).map(pred => pred.result);
    return values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0;
  };

  const overallRisk = calculateOverallRisk();

  // Affichage pendant le chargement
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

  // Affichage en cas d'erreur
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

  // Fonction pour obtenir la couleur en fonction du niveau de risque
  const getRiskColor = (risk: number) => {
    if (risk > 70) return 'text-red-600 bg-red-50';
    if (risk > 30) return 'text-yellow-600 bg-yellow-50';
    return 'text-green-600 bg-green-50';
  };

  // Fonction pour obtenir l'icône en fonction de la tendance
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

  // Rendu principal du composant
  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-xl font-semibold text-gray-900 mb-6">Bilan de Santé - 2025</h3>
      
      {/* Affichage du risque global */}
      <div className="mb-6">
        <div className={`rounded-lg p-4 ${getRiskColor(overallRisk)}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Niveau de Risque Global</p>
              <p className="text-2xl font-bold">{overallRisk.toFixed(1)}%</p>
            </div>
            <Activity className="h-8 w-8" />
          </div>
        </div>
      </div>

      {/* Graphique d'évolution */}
      <div className="mb-8">
        <div className="bg-gray-50 rounded-lg p-4" style={{ height: '400px' }}>
          <Line data={chartData} options={chartOptions} />
        </div>
      </div>

      {/* Cartes de tendances par maladie */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          { type: 'cardiovascular', name: 'Cardiovasculaire', trend: trends.cardiovascular, Icon: Activity },
          { type: 'diabetes', name: 'Diabète', trend: trends.diabetes, Icon: Droplets },
          { type: 'parkinsons', name: 'Parkinson', trend: trends.parkinsons, Icon: Brain }
        ].map(({ type, name, trend, Icon }) => (
          <div key={type} className="border rounded-lg p-4 bg-white shadow-sm">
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

      {/* Affichage conditionnel des recommandations */}
      {predictions.length === 0 ? (
        <div className="text-center text-gray-500 py-4">
          Aucune prédiction n'a encore été effectuée. Commencez par faire une prédiction pour voir votre bilan de santé.
        </div>
      ) : (
        <>
          <div className="border-t pt-4">
            <h4 className="font-medium text-gray-900 mb-3">Recommandations</h4>
            <ul className="space-y-2">
              <li className="flex items-center text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                Maintenir la surveillance cardiovasculaire régulière
              </li>
              <li className="flex items-center text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                Continuer le suivi glycémique mensuel
              </li>
              <li className="flex items-center text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                Poursuivre les exercices de mobilité quotidiens
              </li>
            </ul>
          </div>

          <div className="mt-4 text-sm text-gray-500 text-center">
            Dernière évaluation : {new Date().toLocaleDateString('fr-FR')}
          </div>
        </>
      )}
    </div>
  );
}

export { GlobalHealthAssessment }