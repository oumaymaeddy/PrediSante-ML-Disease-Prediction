from flask import Flask, request, jsonify
import joblib
import numpy as np
from models import HealthPredictor

app = Flask(__name__)
predictor = HealthPredictor()

@app.route('/predict/cardiovascular', methods=['POST'])
def predict_cardiovascular():
    try:
        data = request.json
        result = predictor.predict_cardiovascular(data)
        return jsonify({'probability': result})
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/predict/diabetes', methods=['POST'])
def predict_diabetes():
    try:
        data = request.json
        result = predictor.predict_diabetes(data)
        return jsonify({'probability': result})
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/predict/parkinsons', methods=['POST'])
def predict_parkinsons():
    try:
        data = request.json
        result = predictor.predict_parkinsons(data)
        return jsonify({'probability': result})
    except Exception as e:
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    app.run(port=5000)