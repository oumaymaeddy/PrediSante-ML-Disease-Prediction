
// Définition de l'interface TypeScript représentant un profil utilisateur
export interface Profile {
  id: string;
  email: string;
  createdAt: Date;
  lastPrediction?: Date;
  updatedAt: Date;
  fullName?: string;
  phoneNumber?: string;
  birthDate?: Date;
  gender?: string;
  language?: string;
  notifications?: boolean;
}