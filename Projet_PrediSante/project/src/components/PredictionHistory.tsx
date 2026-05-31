import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Activity, ArrowLeft, Brain, Droplets, Loader2 } from 'lucide-react';
import { auth, db } from '../lib/firebase';
import { collection, query, where, orderBy, getDocs, doc, getDoc } from 'firebase/firestore';
import type { PredictionHistory as PredictionHistoryType } from '../lib/firebase';
import GlobalHealthAssessment from './GlobalHealthAssessment';

// Composant qui affiche l'historique des prédictions de l'utilisateur connecté
export function PredictionHistory() {
  // Stocke les prédictions à afficher
  const [predictions, setPredictions] = useState<PredictionHistoryType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { id } = useParams();
// Effet qui récupère les prédictions depuis Firestore dès le chargement
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError(null);

        const user = auth.currentUser;
        if (!user) {
          // Si l'utilisateur n'est pas connecté, redirige vers la page de connexion
          navigate('/login');
          return;
        }

        let predictionsData: PredictionHistoryType[] = [];

        if (id) {
          // Si un ID est fourni dans l'URL, on charge uniquement cette prédiction

          const predictionDoc = await getDoc(doc(db, 'predictions', id));
          if (predictionDoc.exists() && predictionDoc.data().userId === user.uid) {
            predictionsData = [{
              id: predictionDoc.id,
              ...predictionDoc.data()
            } as PredictionHistoryType];
          }
        } else {
       // Sinon, on charge toutes les prédictions de l'utilisateur
          const predictionsQuery = query(
            collection(db, 'predictions'),
            where('userId', '==', user.uid),
            orderBy('createdAt', 'desc')
          );
          // On utilise une requête Firestore pour récupérer les prédictions
          const querySnapshot = await getDocs(predictionsQuery);
          predictionsData = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as PredictionHistoryType[];
        }
        // Si aucune prédiction trouvée, on affiche un message d'erreur
        if (predictionsData.length === 0) {
          setError('Aucune prédiction trouvée dans l\'historique');
        } else {
          setPredictions(predictionsData);
        }
      } catch (err) {
        console.error('Error fetching history:', err);
        setError('Une erreur est survenue lors du chargement de l\'historique');
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [navigate, id]);

  // Retourne l’icône selon le type de maladie
  const getIcon = (type: string) => {
    switch (type) {
      case 'cardiovascular':
        return Activity;
      case 'diabetes':
        return Droplets;
      case 'parkinsons':
        return Brain;
      default:
        return Activity;
    }
  };

    // Libellé lisible pour chaque type de prédiction
  const getTypeName = (type: string) => {
    switch (type) {
      case 'cardiovascular':
        return 'Prédiction Cardiovasculaire';
      case 'diabetes':
        return 'Prédiction Diabète';
      case 'parkinsons':
        return 'Prédiction Parkinson';
      default:
        return 'Prédiction';
    }
  };

    // Donne un niveau de risque coloré basé sur le pourcentage de résultat
  const getRiskLevel = (result: number) => {
    if (result > 70) return { text: 'Élevé', color: 'text-red-600 bg-red-50' };
    if (result > 30) return { text: 'Modéré', color: 'text-yellow-600 bg-yellow-50' };
    return { text: 'Faible', color: 'text-green-600 bg-green-50' };
  };

  const formatDate = (date: any) => {
    // Convertit la date Firestore en objet Date
    const dateObj = date instanceof Date ? date : new Date(date.seconds * 1000);
    
    // Vérifie si la date est valide
    if (isNaN(dateObj.getTime())) {
      return 'Date invalide';
    }

    return dateObj.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  // Affiche le contenu de l’historique ou un message de chargement / erreur
  const renderHistory = () => {
    if (loading) {
      return (
        <div className="min-h-[400px] flex flex-col items-center justify-center">
          <Loader2 className="h-8 w-8 text-purple-600 animate-spin mb-4" />
          <p className="text-gray-600">Chargement de l'historique...</p>
        </div>
      );
    }
// Affiche un message d'erreur si une erreur est survenue
    if (error) {
      return (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-yellow-700">
          {error}
        </div>
      );
    }
     // Interface utilisateur principale
    return (
      <div className="bg-white shadow rounded-lg divide-y divide-gray-200">
        {predictions.map((prediction) => {
          const Icon = getIcon(prediction.type);
          const risk = getRiskLevel(prediction.result);
          
          return (
            <div
              key={prediction.id}
              className="p-6 hover:bg-gray-50 transition-colors cursor-pointer"
              onClick={() => navigate(`/history/${prediction.id}`)}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <Icon className="h-8 w-8 text-purple-600" />
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">
                      {getTypeName(prediction.type)}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {formatDate(prediction.createdAt)}
                    </p>
                  </div>
                </div>
                <div className={`px-4 py-2 rounded-full ${risk.color}`}>
                  <span className="text-sm font-medium">
                    Risque {risk.text} ({prediction.result.toFixed(1)}%)
                  </span>
                </div>
              </div>

              {id && prediction.data && (
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {Object.entries(prediction.data).map(([key, value]) => (
                    <div key={key} className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm font-medium text-gray-500 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </p>
                      <p className="mt-1 text-sm text-gray-900">
                        {typeof value === 'boolean' ? (value ? 'Oui' : 'Non') : value}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {predictions.length === 0 && !error && (
          <div className="p-6 text-center text-gray-500">
            Aucune prédiction n'a encore été effectuée
          </div>
        )}
      </div>
    );
  };
// Affichage principal du composant
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center mb-8">
        <button
          onClick={() => navigate(id ? '/history' : '/dashboard')}
          className="mr-4 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">
          {id ? 'Détails de la Prédiction' : 'Historique des Prédictions'}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {!id && (
          <div className="lg:order-2">
            <GlobalHealthAssessment />
          </div>
        )}
        <div className={id ? 'lg:col-span-2' : 'lg:order-1'}>
          {renderHistory()}
        </div>
      </div>
    </div>
  );
}