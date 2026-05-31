import React from 'react';
import { AlertTriangle, CheckCircle, Info } from 'lucide-react';


// Interfaces pour structurer les données utilisées dans la prédiction
interface RiskFactor {
  name: string;
  impact: 'high' | 'medium' | 'low';
  description: string;
}
// Recommandations basées sur le niveau de risque
interface Recommendation {
  title: string;
  description: string;
  priority: 'urgent' | 'important' | 'general';
}
// Légende des niveaux de risque
interface RiskLegend {
  level: 'high' | 'medium' | 'low';
  description: string;
}
// Propriétés du composant PredictionResult
interface PredictionResultProps {
  disease: 'cardiovascular' | 'diabetes' | 'parkinsons';
  probability: number;
  riskLevel: 'high' | 'medium' | 'low';
  riskFactors: RiskFactor[];
  onClose: () => void;
}
// Composant principal qui affiche le résultat d'une prédiction avec résumé visuel, facteurs de risque et recommandations
export function PredictionResult({ disease, probability, riskLevel, riskFactors, onClose }: PredictionResultProps) {
  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high':
        return 'text-red-600 bg-red-50';
      case 'medium':
        return 'text-yellow-600 bg-yellow-50';
      case 'low':
        return 'text-green-600 bg-green-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };
  // Retourne une icône visuelle en fonction du niveau de risque
  const getIcon = (risk: string) => {
    switch (risk) {
      case 'high':
        return AlertTriangle;
      case 'medium':
        return Info;
      case 'low':
        return CheckCircle;
      default:
        return Info;
    }
  };
// Retourne une couleur de bordure et de fond en fonction de la priorité
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'border-red-200 bg-red-50';
      case 'important':
        return 'border-yellow-200 bg-yellow-50';
      case 'general':
        return 'border-green-200 bg-green-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };
// Retourne une légende de risque en fonction de la maladie
  const getRiskLegend = (): RiskLegend[] => {
    switch (disease) {
      case 'cardiovascular':
        return [
          {
            level: 'high',
            description: 'Risque de 20% ou plus d\'événement cardiovasculaire dans les 10 prochaines années'
          },
          {
            level: 'medium',
            description: 'Risque de 10-20% d\'événement cardiovasculaire dans les 10 prochaines années'
          },
          {
            level: 'low',
            description: 'Risque inférieur à 10% d\'événement cardiovasculaire dans les 10 prochaines années'
          }
        ];
      case 'diabetes':
        return [
          {
            level: 'high',
            description: 'Prédiabétique ou risque immédiat de développer un diabète de type 2'
          },
          {
            level: 'medium',
            description: 'Plusieurs facteurs de risque présents mais pas dans la plage prédiabétique'
          },
          {
            level: 'low',
            description: 'Peu ou pas de facteurs de risque de développer un diabète de type 2'
          }
        ];
      case 'parkinsons':
        return [
          {
            level: 'high',
            description: 'Plusieurs indicateurs précoces de la maladie de Parkinson présents'
          },
          {
            level: 'medium',
            description: 'Quelques indicateurs précoces présents mais peuvent être liés à d\'autres conditions'
          },
          {
            level: 'low',
            description: 'Peu ou pas d\'indicateurs de la maladie de Parkinson'
          }
        ];
      default:
        return [];
    }
  };
// Retourne une liste de recommandations en fonction de la maladie et du niveau de risque
  const getRecommendations = (): Recommendation[] => {
    switch (disease) {
      case 'cardiovascular':
        return [
          {
            title: 'Surveillance Régulière de la Tension',
            description: 'Mesurez votre tension au moins deux fois par jour et tenez un journal des relevés.',
            priority: riskLevel === 'high' ? 'urgent' : 'important'
          },
          {
            title: 'Alimentation Saine pour le Cœur',
            description: 'Suivez un régime DASH ou méditerranéen, riche en fruits, légumes et céréales complètes.',
            priority: 'important'
          },
          {
            title: 'Activité Physique',
            description: 'Visez 150 minutes d\'activité aérobique modérée ou 75 minutes d\'activité intense par semaine.',
            priority: 'important'
          },
          {
            title: 'Gestion du Stress',
            description: 'Pratiquez des techniques de réduction du stress comme la méditation ou les exercices de respiration.',
            priority: 'general'
          }
        ];
      
      case 'diabetes':
        return [
          {
            title: 'Surveillance de la Glycémie',
            description: 'Vérifiez régulièrement votre taux de glucose et maintenez un journal de suivi.',
            priority: riskLevel === 'high' ? 'urgent' : 'important'
          },
          {
            title: 'Changements Alimentaires',
            description: 'Suivez un régime équilibré avec un apport contrôlé en glucides et des repas réguliers.',
            priority: 'important'
          },
          {
            title: 'Gestion du Poids',
            description: 'Maintenez un IMC sain grâce à l\'alimentation et l\'exercice régulier.',
            priority: 'important'
          },
          {
            title: 'Modifications du Mode de Vie',
            description: 'Dormez suffisamment et évitez la consommation excessive d\'alcool.',
            priority: 'general'
          }
        ];
      
      case 'parkinsons':
        return [
          {
            title: 'Physiothérapie',
            description: 'Faites des exercices axés sur l\'équilibre, la flexibilité et la coordination.',
            priority: riskLevel === 'high' ? 'urgent' : 'important'
          },
          {
            title: 'Exercice Régulier',
            description: 'Participez à des activités comme la natation, la marche ou le tai-chi pour maintenir la mobilité.',
            priority: 'important'
          },
          {
            title: 'Orthophonie',
            description: 'Pratiquez des exercices d\'élocution pour maintenir une communication claire.',
            priority: 'important'
          },
          {
            title: 'Prévention des Chutes',
            description: 'Effectuez des modifications à domicile pour prévenir les chutes et assurer des déplacements sûrs.',
            priority: 'general'
          }
        ];
      
      default:
        return [];
    }
  };
// Icône de risque basée sur le niveau de risque
  // Utilisation de l'icône appropriée pour le niveau de risque
  const RiskIcon = getIcon(riskLevel);
  const recommendations = getRecommendations();
  const riskLegend = getRiskLegend();

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-900">Résultats de la Prédiction</h3>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-500"
        >
          <span className="sr-only">Fermer</span>
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className={`rounded-lg p-4 ${getRiskColor(riskLevel)} mb-6`}>
        <div className="flex items-center">
          <RiskIcon className="h-6 w-6 mr-3" />
          <div>
            <p className="font-medium">
              {probability.toFixed(1)}% de probabilité de {
                disease === 'cardiovascular' ? 'maladie cardiovasculaire' :
                disease === 'diabetes' ? 'diabète' :
                'maladie de Parkinson'
              }
            </p>
            <p className="text-sm mt-1">
              Niveau de Risque : <span className="font-semibold capitalize">
                {riskLevel === 'high' ? 'Élevé' : riskLevel === 'medium' ? 'Moyen' : 'Faible'}
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4 mb-6">
        <h4 className="font-medium text-gray-900">Comprendre les Niveaux de Risque</h4>
        {riskLegend.map((legend, index) => {
          const LegendIcon = getIcon(legend.level);
          return (
            <div
              key={index}
              className={`rounded-lg p-3 ${getRiskColor(legend.level)} transition-colors duration-200`}
            >
              <div className="flex items-center">
                <LegendIcon className="h-5 w-5 mr-2" />
                <div>
                  <span className="font-medium">
                    Risque {legend.level === 'high' ? 'Élevé' : legend.level === 'medium' ? 'Moyen' : 'Faible'} :
                  </span>
                  <span className="text-sm"> {legend.description}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="space-y-4 mb-6">
        <h4 className="font-medium text-gray-900">Facteurs de Risque Clés</h4>
        {riskFactors.map((factor, index) => (
          <div
            key={index}
            className={`rounded-lg p-4 ${getRiskColor(factor.impact)} transition-colors duration-200`}
          >
            <h5 className="font-medium mb-1">{factor.name}</h5>
            <p className="text-sm">{factor.description}</p>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <h4 className="font-medium text-gray-900">Actions Recommandées</h4>
        {recommendations.map((rec, index) => (
          <div
            key={index}
            className={`rounded-lg p-4 border ${getPriorityColor(rec.priority)} transition-colors duration-200`}
          >
            <h5 className="font-medium mb-1 flex items-center">
              {rec.priority === 'urgent' && <AlertTriangle className="h-4 w-4 mr-2 text-red-500" />}
              {rec.title}
            </h5>
            <p className="text-sm text-gray-700">{rec.description}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-6 border-t border-gray-200">
        <p className="text-sm text-gray-500">
          Cette prédiction est basée sur les paramètres de santé fournis et doit être discutée avec un professionnel de santé pour une évaluation médicale appropriée.
        </p>
      </div>
    </div>
  );
}