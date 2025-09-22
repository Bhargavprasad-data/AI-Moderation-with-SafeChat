from flask import Flask, request, jsonify
from flask_cors import CORS
from transformers import pipeline, AutoTokenizer, AutoModelForSequenceClassification
import torch
import re
import logging
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Global variables for model
classifier = None
tokenizer = None
model = None

def load_toxicity_model():
    """Load the toxicity detection model"""
    global classifier, tokenizer, model
    
    try:
        logger.info("Loading toxicity detection model...")
        
        # Use a pre-trained toxicity detection model
        model_name = "unitary/toxic-bert"
        
        # Load tokenizer and model
        tokenizer = AutoTokenizer.from_pretrained(model_name)
        model = AutoModelForSequenceClassification.from_pretrained(model_name)
        
        # Create pipeline
        classifier = pipeline(
            "text-classification",
            model=model,
            tokenizer=tokenizer,
            device=0 if torch.cuda.is_available() else -1
        )
        
        logger.info("Model loaded successfully!")
        
    except Exception as e:
        logger.error(f"Error loading model: {str(e)}")
        raise e

def preprocess_text(text):
    """Preprocess text for better classification"""
    if not text or not isinstance(text, str):
        return ""
    
    # Convert to lowercase
    text = text.lower()
    
    # Remove excessive whitespace
    text = re.sub(r'\s+', ' ', text)
    
    # Remove URLs
    text = re.sub(r'http[s]?://(?:[a-zA-Z]|[0-9]|[$-_@.&+]|[!*\\(\\),]|(?:%[0-9a-fA-F][0-9a-fA-F]))+', '', text)
    
    # Remove email addresses
    text = re.sub(r'\S+@\S+', '', text)
    
    # Remove phone numbers
    text = re.sub(r'\b\d{3}[-.]?\d{3}[-.]?\d{4}\b', '', text)
    
    # Remove excessive punctuation
    text = re.sub(r'[!]{2,}', '!', text)
    text = re.sub(r'[?]{2,}', '?', text)
    text = re.sub(r'[.]{2,}', '.', text)
    
    # Normalize repeated characters (e.g., "sooo" -> "so")
    text = re.sub(r'(.)\1{2,}', r'\1', text)
    
    return text.strip()

def classify_toxicity(text):
    """Classify text for toxicity"""
    try:
        if not text or len(text.strip()) == 0:
            return {"label": "SAFE", "confidence": 0.0}
        
        # Preprocess text
        processed_text = preprocess_text(text)
        
        if len(processed_text) == 0:
            return {"label": "SAFE", "confidence": 0.0}
        
        # Get classification results
        results = classifier(processed_text)
        
        # Process results
        toxicity_score = 0.0
        label = "SAFE"
        
        for result in results:
            if result['label'] in ['TOXIC', 'SEVERE_TOXIC', 'OBSCENE', 'THREAT', 'INSULT', 'IDENTITY_HATE']:
                toxicity_score = max(toxicity_score, result['score'])
        
        # Determine label based on score
        if toxicity_score > 0.8:
            label = "HARASSMENT"
        elif toxicity_score > 0.6:
            label = "PROFANITY"
        elif toxicity_score > 0.4:
            label = "HATE_SPEECH"
        elif toxicity_score > 0.2:
            label = "THREAT"
        else:
            label = "SAFE"
        
        return {
            "label": label,
            "confidence": round(toxicity_score, 4)
        }
        
    except Exception as e:
        logger.error(f"Error classifying text: {str(e)}")
        return {"label": "SAFE", "confidence": 0.0}

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "OK",
        "model_loaded": classifier is not None,
        "cuda_available": torch.cuda.is_available()
    })

@app.route('/classify', methods=['POST'])
def classify_text():
    """Classify text for toxicity"""
    try:
        data = request.get_json()
        
        if not data or 'text' not in data:
            return jsonify({
                "error": "Text field is required"
            }), 400
        
        text = data['text']
        
        if not isinstance(text, str):
            return jsonify({
                "error": "Text must be a string"
            }), 400
        
        # Classify the text
        result = classify_toxicity(text)
        
        logger.info(f"Classified text: '{text[:50]}...' as {result['label']} (confidence: {result['confidence']})")
        
        return jsonify(result)
        
    except Exception as e:
        logger.error(f"Error in classify endpoint: {str(e)}")
        return jsonify({
            "error": "Internal server error"
        }), 500

@app.route('/batch_classify', methods=['POST'])
def batch_classify():
    """Classify multiple texts for toxicity"""
    try:
        data = request.get_json()
        
        if not data or 'texts' not in data:
            return jsonify({
                "error": "Texts field is required"
            }), 400
        
        texts = data['texts']
        
        if not isinstance(texts, list):
            return jsonify({
                "error": "Texts must be a list"
            }), 400
        
        if len(texts) > 100:  # Limit batch size
            return jsonify({
                "error": "Maximum 100 texts per batch"
            }), 400
        
        results = []
        for text in texts:
            if isinstance(text, str):
                result = classify_toxicity(text)
                results.append(result)
            else:
                results.append({"label": "SAFE", "confidence": 0.0})
        
        return jsonify({"results": results})
        
    except Exception as e:
        logger.error(f"Error in batch_classify endpoint: {str(e)}")
        return jsonify({
            "error": "Internal server error"
        }), 500

@app.route('/model_info', methods=['GET'])
def model_info():
    """Get information about the loaded model"""
    return jsonify({
        "model_name": "unitary/toxic-bert",
        "model_type": "BERT-based toxicity classifier",
        "labels": ["SAFE", "HARASSMENT", "HATE_SPEECH", "PROFANITY", "THREAT"],
        "thresholds": {
            "SAFE": 0.0,
            "THREAT": 0.2,
            "HATE_SPEECH": 0.4,
            "PROFANITY": 0.6,
            "HARASSMENT": 0.8
        }
    })

if __name__ == '__main__':
    # Load model on startup
    load_toxicity_model()
    
    port = int(os.environ.get('PORT', 5001))
    debug = os.environ.get('FLASK_ENV') == 'development'
    
    logger.info(f"Starting AI service on port {port}")
    app.run(host='0.0.0.0', port=port, debug=debug)
