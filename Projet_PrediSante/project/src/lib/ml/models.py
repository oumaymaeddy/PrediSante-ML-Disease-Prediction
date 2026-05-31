# Importation des bibliothèques nécessaires pour le traitement de données, apprentissage automatique, journalisation, etc.
import numpy as np
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score
import pandas as pd
import joblib
import json
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class HealthPredictor:
    def __init__(self):
        self.models = {
            'cardiovascular': GradientBoostingClassifier(
                n_estimators=200,
                learning_rate=0.05,
                max_depth=4,
                subsample=0.8,
                random_state=42
            ),
            'diabetes': RandomForestClassifier(
                n_estimators=200,
                max_depth=6,
                min_samples_split=5,
                min_samples_leaf=2,
                random_state=42
            ),
            'parkinsons': GradientBoostingClassifier(
                n_estimators=200,
                learning_rate=0.05,
                max_depth=5,
                subsample=0.8,
                random_state=42
            )
        }
        self.scalers = {
            'cardiovascular': StandardScaler(),
            'diabetes': StandardScaler(),
            'parkinsons': StandardScaler()
        }
        
    def load_clinical_data(self, data_path, condition):
        """
        Charge les données cliniques à partir d'un fichier CSV
        """
        try:
            df = pd.read_csv(data_path)
            logger.info(f"Données chargées pour {condition}: {df.shape[0]} observations")
            return df
        except Exception as e:
            logger.error(f"Erreur lors du chargement des données pour {condition}: {str(e)}")
            raise

    def preprocess_data(self, df, condition):
        """
        Prétraite les données cliniques selon le type de prédiction
        """
        if condition == 'cardiovascular':
            features = ['age', 'systolic_bp', 'diastolic_bp', 'cholesterol', 
                       'heart_rate', 'diabetic', 'smoker']
        elif condition == 'diabetes':
            features = ['age', 'bmi', 'glucose_level', 'blood_pressure',
                       'insulin', 'pregnancies', 'family_history']
        elif condition == 'parkinsons':
            features = ['age', 'tremor', 'hand_movement', 'balance',
                       'speech_difficulty', 'rigidity', 'family_history']
        
        X = df[features]
        y = df['target']
        
        return X, y

    def train_and_evaluate(self, X, y, condition):
        """
        Entraîne et évalue le modèle avec validation croisée
        """
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )
        
        # Standardisation
        X_train_scaled = self.scalers[condition].fit_transform(X_train)
        X_test_scaled = self.scalers[condition].transform(X_test)
        
        # Entraînement
        model = self.models[condition]
        model.fit(X_train_scaled, y_train)
        
        # Validation croisée
        cv_scores = cross_val_score(model, X_train_scaled, y_train, cv=5)
        logger.info(f"Scores de validation croisée pour {condition}: {cv_scores.mean():.3f} (+/- {cv_scores.std() * 2:.3f})")
        
        # Évaluation sur le jeu de test
        y_pred = model.predict(X_test_scaled)
        logger.info(f"\nRapport de classification pour {condition}:")
        logger.info(classification_report(y_test, y_pred))
        
        # ROC AUC
        roc_auc = roc_auc_score(y_test, model.predict_proba(X_test_scaled)[:, 1])
        logger.info(f"ROC AUC Score: {roc_auc:.3f}")
        
        return model

    def train_all_models(self, data_directory):
        """
        Entraîne tous les modèles avec les données cliniques
        """
        for condition in self.models.keys():
            try:
                logger.info(f"\nEntraînement du modèle {condition}")
                data_path = f"{data_directory}/{condition}_clinical_data.csv"
                
                # Chargement et prétraitement
                df = self.load_clinical_data(data_path, condition)
                X, y = self.preprocess_data(df, condition)
                
                # Entraînement et évaluation
                self.models[condition] = self.train_and_evaluate(X, y, condition)
                
                # Sauvegarde du modèle
                joblib.dump(self.models[condition], f"models/{condition}_model.joblib")
                joblib.dump(self.scalers[condition], f"models/{condition}_scaler.joblib")
                
                logger.info(f"Modèle {condition} entraîné et sauvegardé avec succès")
                
            except Exception as e:
                logger.error(f"Erreur lors de l'entraînement du modèle {condition}: {str(e)}")
                raise

    def predict(self, input_data, condition):
        """
        Effectue une prédiction avec le modèle entraîné
        """
        try:
            if condition not in self.models:
                raise ValueError(f"Modèle non trouvé pour {condition}")
            
            # Préparation des features
            features = np.array(list(input_data.values())).reshape(1, -1)
            
            # Standardisation
            features_scaled = self.scalers[condition].transform(features)
            
            # Prédiction
            probability = self.models[condition].predict_proba(features_scaled)[0][1]
            
            return float(probability * 100)
            
        except Exception as e:
            logger.error(f"Erreur lors de la prédiction pour {condition}: {str(e)}")
            raise

if __name__ == "__main__":
    # Initialisation et entraînement
    predictor = HealthPredictor()
    predictor.train_all_models("clinical_data")