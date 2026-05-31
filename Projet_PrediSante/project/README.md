# PrédiSanté - Application de Prédiction de Santé

Application d'IA pour la prédiction des risques de santé cardiovasculaire, diabète et Parkinson.

## Installation

1. Cloner le projet :
```bash
git clone [url-du-projet]
cd [nom-du-projet]
```

2. Installer les dépendances Node.js :
```bash
npm install
```

3. Installer les dépendances Python :
```bash
pip install -r requirements.txt
```

4. Configurer les variables d'environnement :
- Copier `.env.example` vers `.env`
- Remplir les variables Supabase nécessaires

## Structure du Projet

```
├── src/
│   ├── components/      # Composants React
│   ├── lib/
│   │   ├── ml/         # Modèles d'IA et prédictions
│   │   ├── supabase/   # Configuration Supabase
│   │   └── validation/ # Validation des données
│   └── ...
├── clinical_data/      # Données d'entraînement
├── models/            # Modèles entraînés
└── ...
```

## Fonctionnalités

- Prédiction des risques cardiovasculaires
- Prédiction du diabète
- Prédiction de la maladie de Parkinson
- Historique des prédictions
- Authentification utilisateur
- Tableau de bord personnalisé

## Technologies Utilisées

- React avec TypeScript
- TailwindCSS pour le style
- Supabase pour la base de données et l'authentification
- TensorFlow.js pour les prédictions côté client
- Python (scikit-learn) pour l'entraînement des modèles

## Développement

Lancer le serveur de développement :
```bash
npm run dev
```

Entraîner les modèles :
```bash
npm run train
```

## Production

Construire l'application :
```bash
npm run build
```

## Licence

MIT