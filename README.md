# 🏥 PrediSanté — AI Disease Prediction App

An intelligent web application that predicts the risk of chronic diseases 
(Cardiovascular, Diabetes, Parkinson's) using Machine Learning models 
and personalized health data.

## ✨ Features

- 🔐 **Firebase Authentication** — Secure login, registration, password reset
- 🧠 **ML Predictions** — 3 disease models with detailed results
- 📊 **Health Dashboard** — Global health overview for each user
- 📋 **Prediction History** — Track all past predictions
- 🔒 **Data Privacy** — Each user's data isolated via Firebase security rules

## 🤖 Machine Learning Models

| Disease | Algorithm | Technique |
|---|---|---|
| Cardiovascular | GradientBoostingClassifier | Cross-validation + Standardization |
| Diabetes | RandomForestClassifier | Cross-validation + Standardization |
| Parkinson's | GradientBoostingClassifier | Cross-validation + Standardization |

All models trained with scikit-learn, serialized with joblib.

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React + Vite | UI Framework |
| TypeScript | Type-safe frontend |
| TailwindCSS | Styling |
| Firebase Auth | Authentication |
| Firestore | Real-time database |

### Backend / ML
| Technology | Purpose |
|---|---|
| Python | Model training |
| scikit-learn | ML algorithms |
| joblib | Model serialization |
| TensorFlow.js | Client-side inference |

## ⚙️ Installation

```bash
# Clone the repo
git clone https://github.com/oumaymaeddy/PrediSante-ML-Disease-Prediction.git
cd PrediSante-ML-Disease-Prediction

# Install dependencies
npm install

# Create .env.local with Firebase config
VITE_FIREBASE_API_KEY=your_key
VITE_FIREBASE_AUTH_DOMAIN=your_domain
VITE_FIREBASE_PROJECT_ID=your_project
VITE_FIREBASE_STORAGE_BUCKET=your_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# Start the app
npm run dev
```

App runs at: `http://localhost:5173`

## 🏗️ Architecture

React Frontend (Vite + TypeScript)
│
├── Firebase Auth (Authentication)
├── Firestore (User data + History)
└── ML Models (scikit-learn → joblib → TensorFlow.js)
## 🎯 How It Works

1. User logs in via Firebase Authentication
2. Creates a health profile
3. Selects a disease to predict
4. Fills in clinical parameters (age, blood pressure, cholesterol, etc.)
5. ML model returns a risk prediction with recommendations
6. Result saved to prediction history

## 👩‍💻 Author

**Oumayma Oumouhou**
GitHub: [@oumaymaeddy](https://github.com/oumaymaeddy)
LinkedIn: [linkedin.com/in/oumayma-oumouhou](https://linkedin.com/in/oumayma-oumouhou)
