import React, { useState } from 'react';
import { Loader2, AlertTriangle, Info } from 'lucide-react';
import { PredictionResult } from './PredictionResult';
import { healthPredictor } from '../lib/ml/models';
import { auth } from '../lib/firebase';
import { savePrediction } from '../lib/predictions';
import { validateMedicalValue } from '../lib/validation/medicalRanges';

//Interface pour définir la structure des données du formulaire
interface FormData {
  age: number;
  bmi: number;
  glucoseLevel: number;
  bloodPressure: number;
  insulin: number;
  pregnancies: number;
  familyHistory: boolean;
}

interface Props {
  onBack: () => void;// Fonction de rappel pour revenir en arrière
}
// Composant de formulaire pour la prédiction du diabète
export function DiabetesForm({ onBack }: Props) {
  // État pour gérer les données du formulaire, les résultats, le chargement et les erreurs
  const [formData, setFormData] = useState<FormData>({
    age: 30,
    bmi: 25,
    glucoseLevel: 100,
    bloodPressure: 120,
    insulin: 80,
    pregnancies: 0,
    familyHistory: false,
  });
  // États pour la gestion de l'affichage, de l'erreur et du chargement

  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showRanges, setShowRanges] = useState(false);
  const [prediction, setPrediction] = useState<number | null>(null);
// Fonction pour gérer la soumission du formulaire
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error('Utilisateur non authentifié');
      }

      // Validation des valeurs médicales
      if (!validateMedicalValue(formData.bmi, 'bmi') ||
          !validateMedicalValue(formData.glucoseLevel, 'glucose', 'random') ||
          !validateMedicalValue(formData.bloodPressure, 'bloodPressure', 'systolic')) {
        throw new Error('Veuillez vérifier les valeurs saisies');
      }

      // Exécution de la prédiction et sauvegarde des résultats
      const probability = await healthPredictor.predictDiabetes(formData);
      await savePrediction(user, 'diabetes', probability, formData);
      setPrediction(probability);
      setShowResults(true);
    } catch (error) {
      console.error('Prediction error:', error);
      setError('Une erreur est survenue lors de la prédiction. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };
// Fonction pour obtenir la catégorie de glycémie
  const getGlucoseCategory = (value: number) => {
    if (value >= 400) return "extremely-high";
    if (value >= 300) return "very-high";
    if (value >= 200) return "diabetic";
    if (value >= 140) return "prediabetic";
    if (value >= 70) return "normal";
    if (value >= 20) return "low";
    return "very-low";
  };
// Fonction pour obtenir la catégorie d'IMC
  const getBMICategory = (value: number) => {
    if (value >= 50) return "extremely-obese";
    if (value >= 40) return "severely-obese";
    if (value >= 35) return "very-obese";
    if (value >= 30) return "obese";
    if (value >= 25) return "overweight";
    if (value >= 18.5) return "normal";
    if (value >= 10) return "underweight";
    return "severely-underweight";
  };
// Fonction pour obtenir la catégorie de tension artérielle
  const getBloodPressureCategory = (value: number) => {
    if (value >= 250) return "extreme-crisis";
    if (value >= 180) return "crisis";
    if (value >= 140) return "high";
    if (value >= 130) return "elevated";
    if (value >= 90) return "normal";
    if (value >= 60) return "low";
    return "very-low";
  };
//  Fonction pour obtenir la catégorie d'insuline
  const getInsulinCategory = (value: number) => {
    if (value > 500) return "extremely-high";
    if (value > 300) return "very-high";
    if (value > 200) return "high";
    if (value > 25) return "elevated";
    if (value >= 3) return "normal";
    return "low";
  };
// Fonction pour obtenir la couleur de la plage en fonction de la catégorie
  const getRangeColor = (category: string) => {
    switch (category) {
      case 'extremely-high':
      case 'extreme-crisis':
      case 'extremely-obese':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'very-high':
      case 'crisis':
      case 'severely-obese':
      case 'very-obese':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'diabetic':
      case 'high':
      case 'obese':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'prediabetic':
      case 'elevated':
      case 'overweight':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'low':
      case 'underweight':
      case 'very-low':
      case 'severely-underweight':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      default:
        return 'bg-green-50 text-green-700 border-green-200';
    }
  };
  // Si la prédiction est faite, on affiche les résultats
  // Sinon, on affiche le formulaire
  if (showResults && prediction !== null) {
    return (
      <PredictionResult
        disease="diabetes"
        probability={prediction}
        riskLevel={prediction > 70 ? "high" : prediction > 30 ? "medium" : "low"}
        riskFactors={[
          {
            name: "Glycémie",
            impact: formData.glucoseLevel >= 200 ? "high" : formData.glucoseLevel >= 140 ? "medium" : "low",
            description: `Votre taux de glucose (${formData.glucoseLevel} mg/dL) est ${
              formData.glucoseLevel >= 400 ? "extrêmement élevé" :
              formData.glucoseLevel >= 300 ? "très élevé" :
              formData.glucoseLevel >= 200 ? "dans la plage diabétique" :
              formData.glucoseLevel >= 140 ? "dans la plage prédiabétique" :
              formData.glucoseLevel < 70 ? "bas" :
              formData.glucoseLevel < 20 ? "dangereusement bas" :
              "dans la plage normale"
            }.`
          },
          {
            name: "IMC",
            impact: formData.bmi >= 30 ? "high" : formData.bmi >= 25 ? "medium" : formData.bmi < 18.5 ? "medium" : "low",
            description: `Votre IMC de ${formData.bmi.toFixed(1)} indique ${
              formData.bmi >= 50 ? "une obésité extrême" :
              formData.bmi >= 40 ? "une obésité sévère" :
              formData.bmi >= 35 ? "une obésité importante" :
              formData.bmi >= 30 ? "une obésité" :
              formData.bmi >= 25 ? "un surpoids" :
              formData.bmi < 18.5 ? "une insuffisance pondérale" :
              formData.bmi < 10 ? "une insuffisance pondérale sévère" :
              "un poids normal"
            }.`
          },
          {
            name: "Tension Artérielle",
            impact: formData.bloodPressure >= 140 ? "high" : formData.bloodPressure >= 130 ? "medium" : formData.bloodPressure < 90 ? "medium" : "low",
            description: `Votre tension artérielle (${formData.bloodPressure} mmHg) est ${
              formData.bloodPressure >= 250 ? "en état de crise hypertensive extrême" :
              formData.bloodPressure >= 180 ? "en état de crise hypertensive" :
              formData.bloodPressure >= 140 ? "très élevée" :
              formData.bloodPressure >= 130 ? "élevée" :
              formData.bloodPressure < 60 ? "très basse" :
              formData.bloodPressure < 90 ? "basse" :
              "normale"
            }.`
          },
          {
            name: "Insuline",
            impact: formData.insulin > 200 ? "high" : formData.insulin > 25 ? "medium" : formData.insulin < 3 ? "medium" : "low",
            description: `Votre taux d'insuline (${formData.insulin} µU/mL) est ${
              formData.insulin > 500 ? "extrêmement élevé" :
              formData.insulin > 300 ? "très élevé" :
              formData.insulin > 200 ? "élevé" :
              formData.insulin > 25 ? "légèrement élevé" :
              formData.insulin < 3 ? "bas" :
              "normal"
            }.`
          },
          {
            name: "Antécédents Familiaux",
            impact: formData.familyHistory ? "high" : "low",
            description: formData.familyHistory
              ? "Les antécédents familiaux de diabète augmentent significativement votre risque."
              : "L'absence d'antécédents familiaux de diabète est un facteur protecteur."
          }
        ]}
        onClose={() => setShowResults(false)}
      />
    );
  }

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
        <h3 className="text-lg font-medium text-gray-900">Paramètres de Santé</h3>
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
              <h5 className="text-sm font-medium text-gray-700 mb-2">Glycémie</h5>
              <div className="grid grid-cols-1 gap-2">
                <div className={`rounded-md border p-2 ${getRangeColor('very-low')}`}>
                  <span className="font-medium">Très basse:</span> &lt;20 mg/dL
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('low')}`}>
                  <span className="font-medium">Basse:</span> 20-69 mg/dL
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('normal')}`}>
                  <span className="font-medium">Normale:</span> 70-139 mg/dL
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('prediabetic')}`}>
                  <span className="font-medium">Prédiabète:</span> 140-199 mg/dL
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('diabetic')}`}>
                  <span className="font-medium">Diabète:</span> 200-299 mg/dL
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('very-high')}`}>
                  <span className="font-medium">Très élevée:</span> 300-399 mg/dL
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('extremely-high')}`}>
                  <span className="font-medium">Extrêmement élevée:</span> ≥400 mg/dL
                </div>
              </div>
            </div>

            <div>
              <h5 className="text-sm font-medium text-gray-700 mb-2">IMC</h5>
              <div className="grid grid-cols-1 gap-2">
                <div className={`rounded-md border p-2 ${getRangeColor('severely-underweight')}`}>
                  <span className="font-medium">Insuffisance pondérale sévère:</span> &lt;10
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('underweight')}`}>
                  <span className="font-medium">Insuffisance pondérale:</span> 10-18.4
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('normal')}`}>
                  <span className="font-medium">Normal:</span> 18.5-24.9
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('overweight')}`}>
                  <span className="font-medium">Surpoids:</span> 25-29.9
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('obese')}`}>
                  <span className="font-medium">Obésité:</span> 30-34.9
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('very-obese')}`}>
                  <span className="font-medium">Obésité importante:</span> 35-39.9
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('severely-obese')}`}>
                  <span className="font-medium">Obésité sévère:</span> 40-49.9
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('extremely-obese')}`}>
                  <span className="font-medium">Obésité extrême:</span> ≥50
                </div>
              </div>
            </div>

            <div>
              <h5 className="text-sm font-medium text-gray-700 mb-2">Tension Artérielle</h5>
              <div className="grid grid-cols-1 gap-2">
                <div className={`rounded-md border p-2 ${getRangeColor('very-low')}`}>
                  <span className="font-medium">Très basse:</span> &lt;60 mmHg
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('low')}`}>
                  <span className="font-medium">Basse:</span> 60-89 mmHg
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
                  <span className="font-medium">Crise:</span> 180-249 mmHg
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('extreme-crisis')}`}>
                  <span className="font-medium">Crise extrême:</span> ≥250 mmHg
                </div>
              </div>
            </div>

            <div>
              <h5 className="text-sm font-medium text-gray-700 mb-2">Insuline</h5>
              <div className="grid grid-cols-1 gap-2">
                <div className={`rounded-md border p-2 ${getRangeColor('low')}`}>
                  <span className="font-medium">Basse:</span> &lt;3 µU/mL
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('normal')}`}>
                  <span className="font-medium">Normale:</span> 3-25 µU/mL
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('elevated')}`}>
                  <span className="font-medium">Élevée:</span> 26-200 µU/mL
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('high')}`}>
                  <span className="font-medium">Très élevée:</span> 201-300 µU/mL
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('very-high')}`}>
                  <span className="font-medium">Extrêmement élevée:</span> 301-500 µU/mL
                </div>
                <div className={`rounded-md border p-2 ${getRangeColor('extremely-high')}`}>
                  <span className="font-medium">Critique:</span> &gt;500 µU/mL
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
            IMC
          </label>
          <input
            type="number"
            step="0.1"
            value={formData.bmi}
            onChange={(e) => setFormData({ ...formData, bmi: Number(e.target.value) })}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
              formData.bmi ? `border-l-4 ${getRangeColor(getBMICategory(formData.bmi))}` : ''
            }`}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Glycémie (mg/dL)
          </label>
          <input
            type="number"
            value={formData.glucoseLevel}
            onChange={(e) => setFormData({ ...formData, glucoseLevel: Number(e.target.value) })}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
              formData.glucoseLevel ? `border-l-4 ${getRangeColor(getGlucoseCategory(formData.glucoseLevel))}` : ''
            }`}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Tension Artérielle (mmHg)
          </label>
          <input
            type="number"
            value={formData.bloodPressure}
            onChange={(e) => setFormData({ ...formData, bloodPressure: Number(e.target.value) })}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
              formData.bloodPressure ? `border-l-4 ${getRangeColor(getBloodPressureCategory(formData.bloodPressure))}` : ''
            }`}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Insuline (µU/mL)
          </label>
          <input
            type="number"
            value={formData.insulin}
            onChange={(e) => setFormData({ ...formData, insulin: Number(e.target.value) })}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
              formData.insulin ? `border-l-4 ${getRangeColor(getInsulinCategory(formData.insulin))}` : ''
            }`}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Nombre de Grossesses
          </label>
          <input
            type="number"
            value={formData.pregnancies}
            onChange={(e) => setFormData({ ...formData, pregnancies: Number(e.target.value) })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
        </div>
      </div>

      <div className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
        <label className="text-sm font-medium text-gray-700">Antécédents Familiaux de Diabète</label>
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