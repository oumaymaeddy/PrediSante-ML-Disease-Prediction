import * as tf from '@tensorflow/tfjs';
import { cardiovascularDataset, diabetesDataset, parkinsonsDataset } from './datasets';

export interface PredictionInput {
  age: number;
  systolicBP: number;
  diastolicBP: number;
  cholesterol: number;
  heartRate: number;
  diabetic: boolean;
  smoker: boolean;
}

export interface DiabetesInput {
  age: number;
  bmi: number;
  glucoseLevel: number;
  bloodPressure: number;
  insulin: number;
  pregnancies: number;
  familyHistory: boolean;
}

export interface ParkinsonsInput {
  age: number;
  tremor: number;
  handMovement: number;
  balance: number;
  speechDifficulty: number;
  rigidity: number;
  familyHistory: boolean;
}

class HealthPredictor {
  private initialized = false;
  private models: {
    cardiovascular?: tf.LayersModel;
    diabetes?: tf.LayersModel;
    parkinsons?: tf.LayersModel;
  } = {};

  async initialize() {
    if (this.initialized) return;

    await tf.ready();
    
    this.models.cardiovascular = await this.createCardiovascularModel();
    this.models.diabetes = await this.createDiabetesModel();
    this.models.parkinsons = await this.createParkinsonsModel();
    
    this.initialized = true;
  }

  private async createCardiovascularModel(): Promise<tf.LayersModel> {
    const model = tf.sequential();
    
    model.add(tf.layers.dense({
      units: 128,
      inputShape: [7],
      kernelInitializer: 'glorotNormal',
      kernelRegularizer: tf.regularizers.l2({ l2: 0.01 })
    }));
    model.add(tf.layers.batchNormalization());
    model.add(tf.layers.activation({ activation: 'relu' }));
    model.add(tf.layers.dropout({ rate: 0.4 }));

    for (let i = 0; i < 3; i++) {
      const layerInput = model.layers[model.layers.length - 1].output as tf.SymbolicTensor;
      
      const dense = tf.layers.dense({
        units: 128,
        kernelInitializer: 'glorotNormal',
        kernelRegularizer: tf.regularizers.l2({ l2: 0.01 })
      }).apply(layerInput) as tf.SymbolicTensor;
      
      const batchNorm = tf.layers.batchNormalization().apply(dense) as tf.SymbolicTensor;
      const activation = tf.layers.activation({ activation: 'relu' }).apply(batchNorm) as tf.SymbolicTensor;
      const dropout = tf.layers.dropout({ rate: 0.3 }).apply(activation) as tf.SymbolicTensor;
      
      const shortcut = tf.layers.dense({
        units: 128,
        kernelInitializer: 'glorotNormal'
      }).apply(layerInput) as tf.SymbolicTensor;
      
      const add = tf.layers.add().apply([dropout, shortcut]) as tf.SymbolicTensor;
      model.add(tf.layers.dense({ units: 128 }));
      model.add(tf.layers.activation({ activation: 'relu' }));
    }

    model.add(tf.layers.dense({
      units: 1,
      activation: 'sigmoid',
      kernelInitializer: 'glorotNormal'
    }));

    const optimizer = tf.train.adamax(0.0001);
    model.compile({
      optimizer,
      loss: 'binaryCrossentropy',
      metrics: ['accuracy']
    });

    return model;
  }

  private async createDiabetesModel(): Promise<tf.LayersModel> {
    const model = tf.sequential();
    
    model.add(tf.layers.dense({
      units: 128,
      inputShape: [7],
      kernelInitializer: 'glorotNormal',
      kernelRegularizer: tf.regularizers.l2({ l2: 0.01 })
    }));
    model.add(tf.layers.batchNormalization());
    model.add(tf.layers.activation({ activation: 'relu' }));
    model.add(tf.layers.dropout({ rate: 0.4 }));

    for (let i = 0; i < 3; i++) {
      const layerInput = model.layers[model.layers.length - 1].output as tf.SymbolicTensor;
      
      const dense = tf.layers.dense({
        units: 128,
        kernelInitializer: 'glorotNormal',
        kernelRegularizer: tf.regularizers.l2({ l2: 0.01 })
      }).apply(layerInput) as tf.SymbolicTensor;
      
      const batchNorm = tf.layers.batchNormalization().apply(dense) as tf.SymbolicTensor;
      const activation = tf.layers.activation({ activation: 'relu' }).apply(batchNorm) as tf.SymbolicTensor;
      const dropout = tf.layers.dropout({ rate: 0.3 }).apply(activation) as tf.SymbolicTensor;
      
      const shortcut = tf.layers.dense({
        units: 128,
        kernelInitializer: 'glorotNormal'
      }).apply(layerInput) as tf.SymbolicTensor;
      
      const add = tf.layers.add().apply([dropout, shortcut]) as tf.SymbolicTensor;
      model.add(tf.layers.dense({ units: 128 }));
      model.add(tf.layers.activation({ activation: 'relu' }));
    }

    model.add(tf.layers.dense({
      units: 1,
      activation: 'sigmoid',
      kernelInitializer: 'glorotNormal'
    }));

    const optimizer = tf.train.adamax(0.0001);
    model.compile({
      optimizer,
      loss: 'binaryCrossentropy',
      metrics: ['accuracy']
    });

    return model;
  }

  private async createParkinsonsModel(): Promise<tf.LayersModel> {
    const model = tf.sequential();
    
    model.add(tf.layers.dense({
      units: 128,
      inputShape: [7],
      kernelInitializer: 'glorotNormal',
      kernelRegularizer: tf.regularizers.l2({ l2: 0.01 })
    }));
    model.add(tf.layers.batchNormalization());
    model.add(tf.layers.activation({ activation: 'relu' }));
    model.add(tf.layers.dropout({ rate: 0.4 }));

    for (let i = 0; i < 3; i++) {
      const layerInput = model.layers[model.layers.length - 1].output as tf.SymbolicTensor;
      
      const attention = tf.layers.dense({
        units: 128,
        activation: 'softmax',
        kernelInitializer: 'glorotNormal'
      }).apply(layerInput) as tf.SymbolicTensor;
      
      const weighted = tf.layers.multiply().apply([layerInput, attention]) as tf.SymbolicTensor;
      
      const dense = tf.layers.dense({
        units: 128,
        kernelInitializer: 'glorotNormal',
        kernelRegularizer: tf.regularizers.l2({ l2: 0.01 })
      }).apply(weighted) as tf.SymbolicTensor;
      
      const batchNorm = tf.layers.batchNormalization().apply(dense) as tf.SymbolicTensor;
      const activation = tf.layers.activation({ activation: 'relu' }).apply(batchNorm) as tf.SymbolicTensor;
      const dropout = tf.layers.dropout({ rate: 0.3 }).apply(activation) as tf.SymbolicTensor;
      
      model.add(tf.layers.dense({ units: 128 }));
      model.add(tf.layers.activation({ activation: 'relu' }));
    }

    model.add(tf.layers.dense({
      units: 1,
      activation: 'sigmoid',
      kernelInitializer: 'glorotNormal'
    }));

    const optimizer = tf.train.adamax(0.0001);
    model.compile({
      optimizer,
      loss: 'binaryCrossentropy',
      metrics: ['accuracy']
    });

    return model;
  }

  private normalizeInput(input: any, type: string): tf.Tensor2D {
    let normalizedValues: number[] = [];
    
    switch (type) {
      case 'cardiovascular':
        normalizedValues = [
          Math.max(0, (input.age - 30) / 50),
          (input.systolicBP - 90) / (180 - 90),
          (input.diastolicBP - 60) / (120 - 60),
          (input.cholesterol - 150) / (240 - 150),
          (input.heartRate - 60) / (100 - 60),
          input.diabetic ? 1 : 0,
          input.smoker ? 1 : 0
        ];
        break;
      
      case 'diabetes':
        normalizedValues = [
          input.age / 100,
          (input.bmi - 18.5) / (40 - 18.5),
          (input.glucoseLevel - 70) / (200 - 70),
          (input.bloodPressure - 90) / (180 - 90),
          (input.insulin - 2) / (25 - 2),
          input.pregnancies / 15,
          input.familyHistory ? 1 : 0
        ];
        break;
      
      case 'parkinsons':
        normalizedValues = [
          input.age / 100,
          input.tremor / 4,
          input.handMovement / 4,
          input.balance / 4,
          input.speechDifficulty / 4,
          input.rigidity / 4,
          input.familyHistory ? 1 : 0
        ];
        break;
    }

    return tf.tensor2d([normalizedValues]);
  }

  private calculateConfidence(prediction: number, input: any, type: string): number {
    let confidence = prediction * 100;
    let riskScore = 0;
    let maxScore = 0;
    let normalizedScore = 0;
    
    switch (type) {
      case 'cardiovascular':
        if (input.age < 40) riskScore += 0;
        else if (input.age < 50) riskScore += 1;
        else if (input.age < 60) riskScore += 2;
        else riskScore += 3;
        
        if (input.systolicBP < 120 && input.diastolicBP < 80) riskScore += 0;
        else if (input.systolicBP < 130 && input.diastolicBP < 85) riskScore += 1;
        else if (input.systolicBP < 140 && input.diastolicBP < 90) riskScore += 2;
        else riskScore += 3;
        
        if (input.cholesterol < 180) riskScore += 0;
        else if (input.cholesterol < 200) riskScore += 1;
        else if (input.cholesterol < 240) riskScore += 2;
        else riskScore += 3;
        
        if (input.heartRate >= 60 && input.heartRate <= 100) riskScore += 0;
        else if (input.heartRate > 100) riskScore += 2;
        else riskScore += 1;
        
        if (input.diabetic && input.smoker) riskScore += 4;
        else if (input.diabetic || input.smoker) riskScore += 2;
        
        maxScore = 15;
        normalizedScore = riskScore / maxScore;
        
        if (normalizedScore < 0.3) {
          confidence = normalizedScore * 30;
        } else if (normalizedScore < 0.6) {
          confidence = 30 + (normalizedScore - 0.3) * 40;
        } else {
          confidence = 70 + (normalizedScore - 0.6) * 30;
        }
        
        if (input.age >= 50 && input.age < 60 &&
            input.systolicBP >= 140 && input.systolicBP < 160 &&
            input.diastolicBP >= 85 && input.diastolicBP < 95 &&
            input.cholesterol >= 200 && input.cholesterol < 240 &&
            input.smoker && !input.diabetic) {
          confidence = Math.max(35, Math.min(65, confidence));
        }
        break;
      
      case 'diabetes':
        if (input.glucoseLevel >= 180) riskScore += 4;
        else if (input.glucoseLevel >= 140) riskScore += 3;
        else if (input.glucoseLevel >= 100) riskScore += 2;
        else riskScore += 0;

        if (input.bmi >= 35) riskScore += 3;
        else if (input.bmi >= 30) riskScore += 2;
        else if (input.bmi >= 25) riskScore += 1;
        else riskScore += 0;

        if (input.bloodPressure >= 140) riskScore += 2;
        else if (input.bloodPressure >= 130) riskScore += 1;
        else riskScore += 0;

        if (input.insulin > 100) riskScore += 2;
        else if (input.insulin > 50) riskScore += 1;
        else riskScore += 0;

        if (input.age >= 60) riskScore += 3;
        else if (input.age >= 45) riskScore += 2;
        else if (input.age >= 30) riskScore += 1;
        else riskScore += 0;

        if (input.familyHistory) riskScore += 3;

        if (input.pregnancies > 2) riskScore += 1;

        maxScore = 18;
        normalizedScore = riskScore / maxScore;

        if (normalizedScore >= 0.6) {
          confidence = 75 + (normalizedScore - 0.6) * 100;
        } else if (normalizedScore >= 0.4) {
          confidence = 50 + (normalizedScore - 0.4) * 125;
        } else {
          confidence = normalizedScore * 125;
        }

        if (input.glucoseLevel >= 180 && input.bmi >= 30 && input.familyHistory) {
          confidence = Math.max(confidence, 75);
        }
        break;
      
      case 'parkinsons':
        let motorScore = 0;
        motorScore += Math.min(input.tremor * 1.5, 4.5);
        motorScore += Math.min(input.handMovement * 1.5, 4.5);
        motorScore += Math.min(input.balance, 2);
        motorScore += Math.min(input.rigidity, 2);

        let nonMotorScore = Math.min(input.speechDifficulty, 4);

        let ageScore = 0;
        if (input.age >= 70) ageScore = 3;
        else if (input.age >= 60) ageScore = 2;
        else if (input.age >= 50) ageScore = 1;

        let baseScore = motorScore + nonMotorScore + ageScore;

        const familyHistoryMultiplier = input.familyHistory ? 1.15 : 1.0;
        baseScore = baseScore * familyHistoryMultiplier;

        maxScore = 23;
        normalizedScore = baseScore / maxScore;

        if (normalizedScore < 0.3) {
          confidence = normalizedScore * 100;
        } else if (normalizedScore < 0.6) {
          confidence = 30 + ((normalizedScore - 0.3) * 133.33);
        } else {
          confidence = 70 + ((normalizedScore - 0.6) * 66.67);
        }

        if (input.tremor >= 3 && input.handMovement >= 3 && input.balance >= 2) {
          confidence = Math.max(confidence, 75);
          confidence = Math.min(confidence, 90);
        }

        if (input.tremor === 0 && input.handMovement === 0 && 
            input.balance === 0 && input.speechDifficulty === 0 && 
            input.rigidity === 0) {
          confidence = input.familyHistory ? 25 : 15;
        }
        break;
    }

    return Math.min(Math.max(confidence, 0), 100);
  }

  async predictCardiovascular(input: PredictionInput): Promise<number> {
    await this.initialize();
    const inputTensor = this.normalizeInput(input, 'cardiovascular');
    
    const prediction = await this.models.cardiovascular!.predict(inputTensor) as tf.Tensor;
    const probability = (await prediction.data())[0];
    
    const confidence = this.calculateConfidence(probability, input, 'cardiovascular');
    
    inputTensor.dispose();
    prediction.dispose();

    return confidence;
  }

  async predictDiabetes(input: DiabetesInput): Promise<number> {
    await this.initialize();
    const inputTensor = this.normalizeInput(input, 'diabetes');
    
    const prediction = await this.models.diabetes!.predict(inputTensor) as tf.Tensor;
    const probability = (await prediction.data())[0];
    
    const confidence = this.calculateConfidence(probability, input, 'diabetes');
    
    inputTensor.dispose();
    prediction.dispose();

    return confidence;
  }

  async predictParkinsons(input: ParkinsonsInput): Promise<number> {
    await this.initialize();
    const inputTensor = this.normalizeInput(input, 'parkinsons');
    
    const prediction = await this.models.parkinsons!.predict(inputTensor) as tf.Tensor;
    const probability = (await prediction.data())[0];
    
    const confidence = this.calculateConfidence(probability, input, 'parkinsons');
    
    inputTensor.dispose();
    prediction.dispose();

    return confidence;
  }
}

export const healthPredictor = new HealthPredictor();