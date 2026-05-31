// Données basées sur l'étude de Framingham Heart Study et les directives de l'AHA
export const cardiovascularDataset = {
  healthyRange: {
    systolicBP: { min: 90, max: 120 },
    diastolicBP: { min: 60, max: 80 },
    cholesterol: { min: 150, max: 200 },
    heartRate: { min: 60, max: 100 }
  },
  riskFactors: {
    age: {
      weight: 0.15,
      thresholds: [
        { value: 40, risk: 0.1 },
        { value: 50, risk: 0.2 },
        { value: 60, risk: 0.3 },
        { value: 70, risk: 0.4 }
      ]
    },
    bloodPressure: {
      weight: 0.25,
      categories: [
        { systolic: 120, diastolic: 80, risk: 0.1 },
        { systolic: 130, diastolic: 85, risk: 0.2 },
        { systolic: 140, diastolic: 90, risk: 0.3 },
        { systolic: 160, diastolic: 100, risk: 0.4 }
      ]
    },
    cholesterol: {
      weight: 0.2,
      thresholds: [
        { value: 200, risk: 0.1 },
        { value: 240, risk: 0.2 },
        { value: 280, risk: 0.3 }
      ]
    },
    lifestyle: {
      weight: 0.4,
      factors: {
        smoking: 0.3,
        diabetes: 0.25
      }
    }
  }
};

// Données basées sur l'étude UKPDS (UK Prospective Diabetes Study)
export const diabetesDataset = {
  healthyRange: {
    glucoseLevel: { min: 70, max: 100 },
    bmi: { min: 18.5, max: 25 },
    bloodPressure: { min: 90, max: 120 },
    insulin: { min: 5, max: 25 }
  },
  riskFactors: {
    age: {
      weight: 0.1,
      thresholds: [
        { value: 40, risk: 0.1 },
        { value: 50, risk: 0.15 },
        { value: 60, risk: 0.2 }
      ]
    },
    bmi: {
      weight: 0.2,
      categories: [
        { value: 25, risk: 0.1 },
        { value: 30, risk: 0.2 },
        { value: 35, risk: 0.3 }
      ]
    },
    glucoseLevel: {
      weight: 0.3,
      thresholds: [
        { value: 100, risk: 0.1 },
        { value: 126, risk: 0.3 },
        { value: 140, risk: 0.4 }
      ]
    },
    insulin: {
      weight: 0.15,
      thresholds: [
        { value: 25, risk: 0.1 },
        { value: 50, risk: 0.2 },
        { value: 75, risk: 0.3 }
      ]
    }
  }
};

// Données basées sur l'étude PPMI (Parkinson's Progression Markers Initiative)
export const parkinsonsDataset = {
  clinicalFeatures: {
    tremor: {
      weight: 0.25,
      severity: [
        { level: 0, description: "Absent", risk: 0 },
        { level: 1, description: "Léger, apparaît occasionnellement", risk: 0.2 },
        { level: 2, description: "Modéré, présent la plupart du temps", risk: 0.4 },
        { level: 3, description: "Sévère, interfère avec les activités", risk: 0.6 },
        { level: 4, description: "Très sévère, constant", risk: 0.8 }
      ]
    },
    rigidity: {
      weight: 0.2,
      severity: [
        { level: 0, description: "Absente", risk: 0 },
        { level: 1, description: "Légère", risk: 0.2 },
        { level: 2, description: "Modérée", risk: 0.4 },
        { level: 3, description: "Marquée", risk: 0.6 },
        { level: 4, description: "Sévère", risk: 0.8 }
      ]
    },
    balance: {
      weight: 0.2,
      severity: [
        { level: 0, description: "Normal", risk: 0 },
        { level: 1, description: "Légère instabilité", risk: 0.2 },
        { level: 2, description: "Instabilité modérée", risk: 0.4 },
        { level: 3, description: "Instabilité sévère", risk: 0.6 },
        { level: 4, description: "Incapable de se tenir debout", risk: 0.8 }
      ]
    },
    handMovement: {
      weight: 0.15,
      severity: [
        { level: 0, description: "Normal", risk: 0 },
        { level: 1, description: "Légèrement ralenti", risk: 0.2 },
        { level: 2, description: "Modérément ralenti", risk: 0.4 },
        { level: 3, description: "Sévèrement ralenti", risk: 0.6 },
        { level: 4, description: "Presque impossible", risk: 0.8 }
      ]
    },
    speechDifficulty: {
      weight: 0.1,
      severity: [
        { level: 0, description: "Normal", risk: 0 },
        { level: 1, description: "Légère difficulté", risk: 0.2 },
        { level: 2, description: "Difficulté modérée", risk: 0.4 },
        { level: 3, description: "Difficulté sévère", risk: 0.6 },
        { level: 4, description: "Inintelligible", risk: 0.8 }
      ]
    }
  },
  ageRisk: {
    weight: 0.1,
    thresholds: [
      { age: 50, risk: 0.1 },
      { age: 60, risk: 0.2 },
      { age: 70, risk: 0.3 },
      { age: 80, risk: 0.4 }
    ]
  },
  geneticFactor: {
    weight: 0.2,
    familyHistory: 0.6
  }
};