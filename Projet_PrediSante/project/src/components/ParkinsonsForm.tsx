import React, { useState } from 'react';
import { Loader2, AlertTriangle, Info } from 'lucide-react';
import { PredictionResult } from './PredictionResult';
import { healthPredictor } from '../lib/ml/models';
import { auth } from '../lib/firebase';
import { savePrediction } from '../lib/predictions';
import { validateMedicalValue } from '../lib/validation/medicalRanges';
//// Interface représentant les données saisies dans le formulaire

interface FormData {
  age: number;
  tremor: number;
  handMovement: number;
  balance: number;
  speechDifficulty: number;
  rigidity: number;
  familyHistory: boolean;
}
// Interface des props attendues : ici, juste une fonction de retour
interface Props {
  onBack: () => void;
}
// Composant principal du formulaire de Parkinson
export function ParkinsonsForm({ onBack }: Props) {
  const [formData, setFormData] = useState<FormData>({
    age: 30,
    tremor: 0,
    handMovement: 0,
    balance: 0,
    speechDifficulty: 0,
    rigidity: 0,
    familyHistory: false,
  });

  // États pour gérer le processus de prédiction
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showRanges, setShowRanges] = useState(false);
// Fonction pour gérer la soumission du formulaire
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const user = auth.currentUser;
      // Vérification de l'authentification de l'utilisateur
      if (!user) {
        throw new Error('Utilisateur non authentifié');
      }

    // Vérification des valeurs saisies
      if (!validateMedicalValue(formData.age, 'age')) {
        throw new Error('Veuillez vérifier les valeurs saisies');
      }
// Vérification des valeurs médicales
      const probability = await healthPredictor.predictParkinsons(formData);
      await savePrediction(user, 'parkinsons', probability, formData);// Enregistrement de la prédiction dans Firestore
      setShowResults(true);
    } catch (error) {
      console.error('Prediction error:', error);
      setError('Une erreur est survenue lors de la prédiction. Veuillez réessayer.');
    } finally {// Fin du processus de prédiction
      setLoading(false);
    }
  };
// Fonction pour obtenir la couleur de sévérité en fonction de la valeur
  const getSeverityColor = (value: number) => {
    switch (value) {
      case 5:
        return 'bg-red-50 text-red-700 border-red-200';
      case 4:
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 3:
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 2:
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 1:
        return 'bg-purple-50 text-purple-700 border-purple-200';
      default:
        return 'bg-green-50 text-green-700 border-green-200';
    }
  };
// Options de notation pour les symptômes
  const ratingOptions = [
    { value: 0, label: 'Aucun', description: 'Absence totale de symptômes' },
    { value: 1, label: 'Minimal', description: 'Symptômes à peine perceptibles' },
    { value: 2, label: 'Léger', description: 'Symptômes présents mais peu gênants' },
    { value: 3, label: 'Modéré', description: 'Symptômes affectant certaines activités' },
    { value: 4, label: 'Important', description: 'Symptômes limitant significativement les activités' },
    { value: 5, label: 'Sévère', description: 'Symptômes invalidants' }
  ];
// Fonction pour obtenir la description d'un symptôme en fonction de sa valeur
  const getSymptomDescription = (symptom: string, value: number) => {
    const descriptions = {
      tremor: [
        'Aucun tremblement',
        'Tremblements occasionnels au repos',
        'Tremblements persistants au repos',
        'Tremblements affectant les mouvements',
        'Tremblements importants perturbant les activités',
        'Tremblements constants et invalidants'
      ],
      handMovement: [
        'Mouvements normaux',
        'Légère lenteur ou maladresse',
        'Difficulté pour les mouvements fins',
        'Difficulté pour les tâches quotidiennes',
        'Besoin d\'aide pour la plupart des tâches',
        'Incapacité presque totale des mouvements'
      ],
      balance: [
        'Équilibre normal',
        'Légère instabilité occasionnelle',
        'Instabilité lors des demi-tours',
        'Besoin d\'aide pour les changements de direction',
        'Instabilité importante nécessitant une assistance',
        'Incapacité à se tenir debout sans aide'
      ],
      speechDifficulty: [
        'Parole normale',
        'Légers changements dans l\'expression',
        'Parole monotone mais compréhensible',
        'Difficulté de compréhension occasionnelle',
        'Parole difficile à comprendre',
        'Parole incompréhensible'
      ],
      rigidity: [
        'Aucune rigidité',
        'Légère raideur matinale',
        'Raideur notable mais non limitante',
        'Raideur affectant les mouvements',
        'Raideur limitant sévèrement les mouvements',
        'Rigidité extrême empêchant les mouvements'
      ]
    };
// Vérification de la valeur du symptôme
    return descriptions[symptom as keyof typeof descriptions][value];
  };
  // Si les résultats sont disponibles, afficher la carte de résultats
  // Sinon, afficher le formulaire
  if (showResults && prediction !== null) {
    const totalSeverity = (
      formData.tremor +
      formData.handMovement +
      formData.balance +
      formData.speechDifficulty +
      formData.rigidity
    ) / 5;
// Calcul de la sévérité totale des symptômes
    return (
      <PredictionResult
        disease="parkinsons"
        probability={prediction}
        riskLevel={prediction > 70 ? "high" : prediction > 30 ? "medium" : "low"}
        riskFactors={[
          {
            name: "Symptômes Moteurs",
            impact: totalSeverity >= 3 ? "high" : totalSeverity >= 2 ? "medium" : "low",
            description: `La sévérité moyenne des symptômes moteurs est ${
              totalSeverity >= 4 ? "très préoccupante" :
              totalSeverity >= 3 ? "préoccupante" :
              totalSeverity >= 2 ? "modérée" :
              totalSeverity >= 1 ? "légère" :
              "minimale"
            }.`
          },
          {
            name: "Tremblements et Rigidité",
            impact: (formData.tremor + formData.rigidity) / 2 >= 3 ? "high" : (formData.tremor + formData.rigidity) / 2 >= 2 ? "medium" : "low",
            description: `Les tremblements sont ${getSymptomDescription('tremor', formData.tremor).toLowerCase()}. La rigidité est ${getSymptomDescription('rigidity', formData.rigidity).toLowerCase()}.`
          },
          {
            name: "Mobilité et Équilibre",
            impact: (formData.handMovement + formData.balance) / 2 >= 3 ? "high" : (formData.handMovement + formData.balance) / 2 >= 2 ? "medium" : "low",
            description: `Les mouvements des mains sont ${getSymptomDescription('handMovement', formData.handMovement).toLowerCase()}. L'équilibre montre ${getSymptomDescription('balance', formData.balance).toLowerCase()}.`
          },
          {
            name: "Communication",
            impact: formData.speechDifficulty >= 3 ? "high" : formData.speechDifficulty >= 2 ? "medium" : "low",
            description: getSymptomDescription('speechDifficulty', formData.speechDifficulty)
          },
          {
            name: "Antécédents Familiaux",
            impact: formData.familyHistory ? "high" : "low",
            description: formData.familyHistory
              ? "La présence d'antécédents familiaux augmente significativement le risque."
              : "Absence d'antécédents familiaux de la maladie de Parkinson."
          }
        ]}
        onClose={() => setShowResults(false)}
      />
    );
  }
// Affichage du formulaire de saisie des symptômes
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-md bg-red-50 p-4">
          <div className="flex">
            <AlertTriangle className="h-5 w-5 text-red-400" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">{error}</h3>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium text-gray-900">Évaluation des Symptômes</h3>
        <button
          type="button"
          onClick={() => setShowRanges(!showRanges)}
          className="inline-flex items-center px-3 py-1 border border-gray-300 text-sm rounded-md text-gray-700 bg-white hover:bg-gray-50"
        >
          <Info className="h-4 w-4 mr-1" />
          {showRanges ? 'Masquer les Descriptions' : 'Voir les Descriptions'}
        </button>
      </div>

      {showRanges && (
        <div className="rounded-lg border border-gray-200 p-4 bg-gray-50">
          <h4 className="font-medium text-gray-900 mb-3">Guide d'Évaluation des Symptômes</h4>
          <div className="space-y-6">
            {[
              { title: 'Tremblements', key: 'tremor' },
              { title: 'Mouvements des Mains', key: 'handMovement' },
              { title: 'Équilibre', key: 'balance' },
              { title: 'Parole', key: 'speechDifficulty' },
              { title: 'Rigidité Musculaire', key: 'rigidity' }
            ].map(({ title, key }) => (
              <div key={key}>
                <h5 className="text-sm font-medium text-gray-700 mb-2">{title}</h5>
                <div className="grid grid-cols-1 gap-2">
                  {ratingOptions.map((option) => (
                    <div key={option.value} className={`rounded-md border p-2 ${getSeverityColor(option.value)}`}>
                      <span className="font-medium">{option.label}:</span>
                      <span className="ml-2">{getSymptomDescription(key, option.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Âge
          </label>
          <input
            type="number"
            value={formData.age}
            onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
        </div>

        {[
          { key: 'tremor', label: 'Sévérité des Tremblements' },
          { key: 'handMovement', label: 'Difficulté de Mouvement des Mains' },
          { key: 'balance', label: 'Problèmes d\'Équilibre' },
          { key: 'speechDifficulty', label: 'Difficulté d\'Élocution' },
          { key: 'rigidity', label: 'Rigidité Musculaire' }
        ].map(({ key, label }) => (
          <div key={key}>
            <label className="block text-sm font-medium text-gray-700">{label}</label>
            <select
              value={formData[key as keyof typeof formData]}
              onChange={(e) => setFormData({ ...formData, [key]: Number(e.target.value) })}
              className={`mt-1 block w-full rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
                formData[key as keyof typeof formData] > 0
                  ? `border-l-4 ${getSeverityColor(formData[key as keyof typeof formData] as number)}`
                  : 'border-gray-300'
              }`}
            >
              {ratingOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label} - {option.description}
                </option>
              ))}
            </select>
            {formData[key as keyof typeof formData] > 0 && (
              <p className="mt-1 text-sm text-gray-500">
                {getSymptomDescription(key, formData[key as keyof typeof formData] as number)}
              </p>
            )}
          </div>
        ))}

        <div className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
          <label className="text-sm font-medium text-gray-700">
            Antécédents Familiaux de Parkinson
          </label>
          <button
            type="button"
            onClick={() => setFormData(prev => ({ ...prev, familyHistory: !prev.familyHistory }))}
            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
              formData.familyHistory ? 'bg-indigo-600' : 'bg-gray-200'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                formData.familyHistory ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
        >
          Retour
        </button>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />
              Analyse en cours...
            </>
          ) : (
            'Obtenir la Prédiction'
          )}
        </button>
      </div>
    </form>
  );
}