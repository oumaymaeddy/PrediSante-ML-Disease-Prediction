
// Définition d’un objet contenant les plages (valeurs normales/à risque) pour différents paramètres médicaux
export const medicalRanges = {
  bloodPressure: {
    systolic: {
      normal: { min: 90, max: 120 },
      elevated: { min: 120, max: 129 },
      stage1: { min: 130, max: 139 },
      stage2: { min: 140, max: Infinity },
      crisis: 180,
    },
    diastolic: {
      normal: { min: 60, max: 80 },
      elevated: { min: 80, max: 89 },
      stage1: { min: 80, max: 89 },
      stage2: { min: 90, max: Infinity },
      crisis: 120,
    }
  },
  cholesterol: {
    total: {
      optimal: { min: 0, max: 200 },
      borderline: { min: 200, max: 239 },
      high: { min: 240, max: Infinity }
    },
    hdl: {
      low: { min: 0, max: 40 },
      optimal: { min: 40, max: 60 },
      high: { min: 60, max: Infinity }
    },
    ldl: {
      optimal: { min: 0, max: 100 },
      nearOptimal: { min: 100, max: 129 },
      borderline: { min: 130, max: 159 },
      high: { min: 160, max: 189 },
      veryHigh: { min: 190, max: Infinity }
    }
  },
  glucose: {
    fasting: {
      normal: { min: 70, max: 99 },
      prediabetes: { min: 100, max: 125 },
      diabetes: { min: 126, max: Infinity }
    },
    random: {
      normal: { min: 70, max: 139 },
      prediabetes: { min: 140, max: 199 },
      diabetes: { min: 200, max: Infinity }
    }
  },
  bmi: {
    underweight: { min: 0, max: 18.5 },
    normal: { min: 18.5, max: 24.9 },
    overweight: { min: 25, max: 29.9 },
    obese: { min: 30, max: Infinity }
  },
  heartRate: {
    rest: {
      athletic: { min: 40, max: 60 },
      normal: { min: 60, max: 100 },
      elevated: { min: 100, max: Infinity }
    }
  }
};

// Fonction utilitaire pour vérifier la validité d'une valeur médicale
export const validateMedicalValue = (
  value: number,
  type: keyof typeof medicalRanges, // Le type de paramètre médical (ex: 'bmi', 'glucose', etc.)
  subtype?: string
) => {
    // Vérifie si la valeur est bien un nombre valide
  if (isNaN(value) || !isFinite(value)) {
    return false;
  }
  return true;// Si tout va bien, retourne vrai
};