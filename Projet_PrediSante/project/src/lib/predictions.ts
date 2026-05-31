import { db } from './firebase';

// Importation des fonctions Firestore nécessaires pour manipuler les documents
import { doc, collection, addDoc, updateDoc, serverTimestamp, increment } from 'firebase/firestore';

// Importation du type User de Firebase Authentication
import type { User } from 'firebase/auth';

// Fonction asynchrone qui enregistre une prédiction dans Firestore
export async function savePrediction(
  user: User, // Utilisateur actuellement connecté
  type: 'cardiovascular' | 'diabetes' | 'parkinsons', // Type de prédiction effectuée
  result: number, // Résultat de la prédiction (probabilité ou score)
  data: any // Données d’entrée ayant servi à la prédiction
) {
  try {
    // Vérifie que l'utilisateur est bien authentifié
    if (!user) throw new Error('User not authenticated');

    // Référence à la collection Firestore où les prédictions sont stockées
    const predictionsRef = collection(db, 'prediction_history');

    // Ajout d'un nouveau document de prédiction dans Firestore
    await addDoc(predictionsRef, {
      user_id: user.uid,       // ID de l'utilisateur pour relier la prédiction
      type,                    // Type de maladie analysée
      result,                  // Résultat du modèle IA
      data,                    // Données d’entrée du formulaire
      created_at: serverTimestamp() // Horodatage automatique du moment de la prédiction
    });

    // Référence au document du profil utilisateur
    const profileRef = doc(db, 'profiles', user.uid);

    // Mise à jour du profil : ajoute la date de dernière prédiction + incrémente un compteur
    await updateDoc(profileRef, {
      lastPrediction: serverTimestamp(), // Date de la dernière prédiction
      predictionCount: increment(1),     // Incrémente le compteur de prédictions
      updatedAt: serverTimestamp()       // Met à jour la date de modification du profil
    });

    // Si tout se passe bien, on retourne true
    return true;

  } catch (error) {
    // En cas d'erreur lors de l'enregistrement ou mise à jour
    console.error('Error saving prediction:', error);
    throw error;
  }
}
