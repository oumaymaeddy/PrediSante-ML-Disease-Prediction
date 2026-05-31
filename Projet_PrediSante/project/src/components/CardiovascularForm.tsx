import React, { useState } from 'react';
import { Loader2, AlertTriangle, Info } from 'lucide-react';
import { PredictionResult } from './PredictionResult';
import { healthPredictor } from '../lib/ml/models';
import { auth } from '../lib/firebase';
import { savePrediction } from '../lib/predictions';
import { validateMedicalValue } from '../lib/validation/medicalRanges';

// Interface pour les données du formulaire utilisateur
interface FormData {
  age: number;
  systolicBP: number;
  diastolicBP: number;
  cholesterol: number;
  heartRate: number;
  diabetic: boolean;
  smoker: boolean;
}
// Interface pour recevoir une fonction de retour dans les props
interface Props {
  onBack: () => void;
}

export function CardiovascularForm({ onBack }: Props) {
    // État pour les champs saisis par l'utilisateur
  const [formData, setFormData] = useState<FormData>({
    age: 30,
    systolicBP: 120,
    diastolicBP: 80,
    cholesterol: 200,
    heartRate: 75,
    diabetic: false,
    smoker: false,
  });
  // États pour gérer l'affichage des résultats, le chargement, les erreurs et les plages de valeurs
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
// Réinitialise l'état de la prédiction
    try {
      const user = auth.currentUser;
      if (!user) {// Vérifie si l'utilisateur est authentifié
        throw new Error('Utilisateur non authentifié');
      }

      // Vérifie les valeurs médicales saisies par l'utilisateur
      if (!validateMedicalValue(formData.systolicBP, 'bloodPressure', 'systolic') ||
          !validateMedicalValue(formData.diastolicBP, 'bloodPressure', 'diastolic') ||
          !validateMedicalValue(formData.cholesterol, 'cholesterol', 'total') ||
          !validateMedicalValue(formData.heartRate, 'heartRate', 'rest')) {
        throw new Error('Veuillez vérifier les valeurs saisies');// Vérifie si les valeurs sont valides
      }
      // Prépare les données pour la prédiction
      const probability = await healthPredictor.predictCardiovascular(formData);
      await savePrediction(user, 'cardiovascular', probability, formData);// Enregistre la prédiction dans Firestore
      // Met à jour l'état de la prédiction
      setPrediction(probability);
      setShowResults(true);// Affiche les résultats
    } catch (error) {
      console.error('Prediction error:', error);
      setError(error instanceof Error ? error.message : 'Une erreur est survenue lors de la prédiction');
    } finally {
      setLoading(false);
    }
  };
// Fonctions pour déterminer la catégorie de chaque paramètre médical
  const getSystolicCategory = (value: number) => {
    if (value >= 180) return "crisis";
    if (value >= 140) return "high";
    if (value >= 130) return "elevated";
    if (value >= 90) return "normal";
    return "low";
  };
// Fonction pour déterminer la catégorie de la tension diastolique
  const getDiastolicCategory = (value: number) => {
    if (value >= 120) return "crisis";
    if (value >= 90) return "high";
    if (value >= 80) return "elevated";
    if (value >= 60) return "normal";
    return "low";
  };
// Fonction pour déterminer la catégorie du cholestérol
  const getCholesterolCategory = (value: number) => {
    if (value >= 240) return "very-high";
    if (value >= 200) return "borderline";
    if (value >= 150) return "normal";
    if (value >= 100) return "low";
    return "very-low";
  };
// Fonction pour déterminer la catégorie de la fréquence cardiaque
  const getHeartRateCategory = (value: number) => {
    if (value >= 130) return "tachycardia";
    if (value >= 100) return "elevated";
    if (value >= 60) return "normal";
    if (value >= 40) return "athletic";
    return "bradycardia";
  };
// Fonction pour déterminer la couleur de la plage de valeurs
  const getRangeColor = (category: string) => {
    switch (category) {
      case 'crisis':
      case 'very-high':
      case 'tachycardia':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'high':
      case 'borderline':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'elevated':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'low':
      case 'very-low':
      case 'bradycardia':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'athletic':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      default:
        return 'bg-green-50 text-green-700 border-green-200';
    }
  };
// Affiche les résultats de la prédiction si disponible
  if (showResults && prediction !== null) {
    return (// Affiche les résultats de la prédiction
      <PredictionResult
        disease="cardiovascular"
        probability={prediction}
        riskLevel={prediction > 70 ? "high" : prediction > 30 ? "medium" : "low"}
        riskFactors={[
          {
            name: "Tension Artérielle",
            impact: formData.systolicBP >= 140 || formData.diastolicBP >= 90 ? "high" : 
                   formData.systolicBP >= 130 || formData.diastolicBP >= 80 ? "medium" : "low",
            description: `Tension artérielle : ${formData.systolicBP}/${formData.diastolicBP} mmHg - ${
              formData.systolicBP >= 180 || formData.diastolicBP >= 120 ? "Crise hypertensive" :
              formData.systolicBP >= 140 || formData.diastolicBP >= 90 ? "Hypertension" :
              formData.systolicBP >= 130 || formData.diastolicBP >= 80 ? "Pré-hypertension" :
              formData.systolicBP < 90 || formData.diastolicBP < 60 ? "Hypotension" :
              "Normale"
            }`
          },
          {
            name: "Cholestérol",
            impact: formData.cholesterol >= 240 ? "high" : formData.cholesterol >= 200 ? "medium" : "low",
            description: `Cholestérol : ${formData.cholesterol} mg/dL - ${
              formData.cholesterol >= 240 ? "Très élevé" :
              formData.cholesterol >= 200 ? "Limite supérieure" :
              formData.cholesterol < 150 ? "Bas" :
              "Normal"
            }`
          },
          {
            name: "Fréquence Cardiaque",
            impact: formData.heartRate >= 100 || formData.heartRate < 60 ? "medium" : "low",
            description: `Fréquence cardiaque : ${formData.heartRate} bpm - ${
              formData.heartRate >= 130 ? "Tachycardie importante" :
              formData.heartRate >= 100 ? "Tachycardie légère" :
              formData.heartRate < 40 ? "Bradycardie importante" :
              formData.heartRate < 60 ? "Bradycardie légère" :
              formData.heartRate <= 65 ? "Condition physique excellente" :
              "Normale"
            }`
          },
          {
            name: "Facteurs de Risque",
            impact: (formData.smoker && formData.diabetic) ? "high" : (formData.smoker || formData.diabetic) ? "medium" : "low",
            description: `${
              formData.smoker ? "Tabagisme actif. " : ""
            }${
              formData.diabetic ? "Présence de diabète. " : ""
            }${
              !formData.smoker && !formData.diabetic ? "Aucun facteur de risque majeur." : ""
            }`
          }
        ]}
        onClose={() => setShowResults(false)}
      />
    );
  }
// Affiche le formulaire de saisie des paramètres cardiovasculaires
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
        <h3 className="text-lg font-medium text-gray-900">Paramètres Cardiovasculaires</h3>
        <button
          type="button"
          onClick={() => setShowRanges(!showRanges)}
          className="inline-flex items-center px-3 py-1 border border-gray-300 text-sm rounded-md text-gray-700 bg-white hover:bg-gray-50"
        >
          <Info className="h-4 w-4 mr-1" />
          {showRanges ? 'Masquer les Plages' : 'Voir les Plages'}
        </button>
      </div>

      {showRanges && (
        <div className="rounded-lg border border-gray-200 p-4 bg-gray-50">
          <h4 className="font-medium text-gray-900 mb-3">Guide des Valeurs</h4>
          <div className="space-y-4">
            <div>
              <h5 className="text-sm font-medium text-gray-700 mb-2">Tension Systolique</h5>
              <div className="grid grid-cols-1 gap-2">
                <div className={`rounded-md border p-2 ${getRangeColor('low')}`}>
                  <span className="font-medium">Basse:</span> &lt;90 mmHg
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('normal')}`}>
                  <span className="font-medium">Normale:</span> 90-129 mmHg
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('elevated')}`}>
                  <span className="font-medium">Élevée:</span> 130-139 mmHg
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('high')}`}>
                  <span className="font-medium">Haute:</span> 140-179 mmHg
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('crisis')}`}>
                  <span className="font-medium">Crise:</span> ≥180 mmHg
                </div>
              </div>
            </div>

            <div>
              <h5 className="text-sm font-medium text-gray-700 mb-2">Tension Diastolique</h5>
              <div className="grid grid-cols-1 gap-2">
                <div className={`rounded-md border p-2 ${getRangeColor('low')}`}>
                  <span className="font-medium">Basse:</span> &lt;60 mmHg
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('normal')}`}>
                  <span className="font-medium">Normale:</span> 60-79 mmHg
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('elevated')}`}>
                  <span className="font-medium">Élevée:</span> 80-89 mmHg
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('high')}`}>
                  <span className="font-medium">Haute:</span> 90-119 mmHg
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('crisis')}`}>
                  <span className="font-medium">Crise:</span> ≥120 mmHg
                </div>
              </div>
            </div>

            <div>
              <h5 className="text-sm font-medium text-gray-700 mb-2">Cholestérol Total</h5>
              <div className="grid grid-cols-1 gap-2">
                <div className={`rounded-md border p-2 ${getRangeColor('very-low')}`}>
                  <span className="font-medium">Très bas:</span> &lt;100 mg/dL
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('low')}`}>
                  <span className="font-medium">Bas:</span> 100-149 mg/dL
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('normal')}`}>
                  <span className="font-medium">Normal:</span> 150-199 mg/dL
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('borderline')}`}>
                  <span className="font-medium">Limite:</span> 200-239 mg/dL
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('very-high')}`}>
                  <span className="font-medium">Très élevé:</span> ≥240 mg/dL
                </div>
              </div>
            </div>

            <div>
              <h5 className="text-sm font-medium text-gray-700 mb-2">Fréquence Cardiaque</h5>
              <div className="grid grid-cols-1 gap-2">
                <div className={`rounded-md border p-2 ${getRangeColor('bradycardia')}`}>
                  <span className="font-medium">Bradycardie:</span> &lt;40 bpm
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('athletic')}`}>
                  <span className="font-medium">Athlétique:</span> 40-59 bpm
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('normal')}`}>
                  <span className="font-medium">Normale:</span> 60-99 bpm
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('elevated')}`}>
                  <span className="font-medium">Élevée:</span> 100-129 bpm
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('tachycardia')}`}>
                  <span className="font-medium">Tachycardie:</span> ≥130 bpm
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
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

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Tension Systolique (mmHg)
          </label>
          <input
            type="number"
            value={formData.systolicBP}
            onChange={(e) => setFormData({ ...formData, systolicBP: Number(e.target.value) })}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
              formData.systolicBP ? `border-l-4 ${getRangeColor(getSystolicCategory(formData.systolicBP))}` : ''
            }`}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Tension Diastolique (mmHg)
          </label>
          <input
            type="number"
            value={formData.diastolicBP}
            onChange={(e) => setFormData({ ...formData, diastolicBP: Number(e.target.value) })}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
              formData.diastolicBP ? `border-l-4 ${getRangeColor(getDiastolicCategory(formData.diastolicBP))}` : ''
            }`}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Cholestérol Total (mg/dL)
          </label>
          <input
            type="number"
            value={formData.cholesterol}
            onChange={(e) => setFormData({ ...formData, cholesterol: Number(e.target.value) })}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
              formData.cholesterol ? `border-l-4 ${getRangeColor(getCholesterolCategory(formData.cholesterol))}` : ''
            }`}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Fréquence Cardiaque (bpm)
          </label>
          <input
            type="number"
            value={formData.heartRate}
            onChange={(e) => setFormData({ ...formData, heartRate: Number(e.target.value) })}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
              formData.heartRate ? `border-l-4 ${getRangeColor(getHeartRateCategory(formData.heartRate))}` : ''
            }`}
          />
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
          <label className="text-sm font-medium text-gray-700">Diabétique</label>
          <button
            type="button"
            onClick={() => setFormData(prev => ({ ...prev, diabetic: !prev.diabetic }))}
            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
              formData.diabetic ? 'bg-indigo-600' : 'bg-gray-200'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                formData.diabetic ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
          <label className="text-sm font-medium text-gray-700">Fumeur</label>
          <button
            type="button"
            onClick={() => setFormData(prev => ({ ...prev, smoker: !prev.smoker }))}
            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
              formData.smoker ? 'bg-indigo-600' : 'bg-gray-200'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                formData.smoker ? 'translate-x-5' : 'translate-x-0'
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