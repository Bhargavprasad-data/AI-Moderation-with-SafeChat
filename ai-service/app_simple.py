from flask import Flask, request, jsonify
from flask_cors import CORS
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

def classify_toxicity_simple(text):
    """Simple rule-based toxicity classification"""
    try:
        if not text or len(text.strip()) == 0:
            return {"label": "SAFE", "confidence": 0.0}
        
        # Preprocess text
        processed_text = preprocess_text(text)
        
        if len(processed_text) == 0:
            return {"label": "SAFE", "confidence": 0.0}
        
        # Define toxic keywords and patterns
        toxic_keywords = [
            'stupid', 'idiot', 'moron', 'dumb', 'retard', 'fool',
            'hate', 'kill', 'die', 'death', 'murder', 'suicide',
            'fuck', 'shit', 'damn', 'hell', 'bitch', 'asshole',
            'ugly', 'fat', 'skinny', 'loser', 'failure', 'worthless',
            'gay', 'lesbian', 'faggot', 'tranny', 'nigger', 'chink',
            'terrorist', 'bomb', 'weapon', 'gun', 'knife', 'violence'
        ]
        
        harassment_patterns = [
            r'\b(you are|you\'re)\s+(stupid|dumb|idiot|worthless|ugly|fat)\b',
            r'\b(i hate|i loathe)\s+(you|this|that)\b',
            r'\b(go die|kill yourself|kys)\b',
            r'\b(fuck you|fuck off|piss off)\b'
        ]
        
        threat_patterns = [
            r'\b(i will|i\'ll)\s+(kill|hurt|harm|destroy)\s+(you|them)\b',
            r'\b(you should|you ought to)\s+(die|kill yourself)\b',
            r'\b(threat|threaten|warning)\b'
        ]
        
        hate_speech_patterns = [
            r'\b(nigger|chink|faggot|tranny|kike|spic)\b',
            r'\b(all\s+\w+\s+are\s+(stupid|evil|bad))\b',
            r'\b(white\s+power|black\s+lives\s+matter)\b'
        ]
        
        profanity_patterns = [
            r'\b(fuck|shit|damn|hell|bitch|asshole|cunt|piss)\b',
            r'\b(son\s+of\s+a\s+bitch|mother\s+fucker)\b'
        ]
        
        # Check for toxic keywords
        toxic_score = 0.0
        label = "SAFE"
        
        # Count toxic keywords
        for keyword in toxic_keywords:
            if keyword in processed_text:
                toxic_score += 0.1
        
        # Check patterns
        for pattern in harassment_patterns:
            if re.search(pattern, processed_text, re.IGNORECASE):
                toxic_score += 0.3
                label = "HARASSMENT"
                break
        
        for pattern in threat_patterns:
            if re.search(pattern, processed_text, re.IGNORECASE):
                toxic_score += 0.4
                label = "THREAT"
                break
        
        for pattern in hate_speech_patterns:
            if re.search(pattern, processed_text, re.IGNORECASE):
                toxic_score += 0.5
                label = "HATE_SPEECH"
                break
        
        for pattern in profanity_patterns:
            if re.search(pattern, processed_text, re.IGNORECASE):
                toxic_score += 0.2
                if label == "SAFE":
                    label = "PROFANITY"
                break
        
        # Cap the score at 1.0
        toxic_score = min(toxic_score, 1.0)
        
        # Determine final label based on score
        if toxic_score > 0.8:
            label = "HARASSMENT"
        elif toxic_score > 0.6:
            label = "PROFANITY"
        elif toxic_score > 0.4:
            label = "HATE_SPEECH"
        elif toxic_score > 0.2:
            label = "THREAT"
        else:
            label = "SAFE"
        
        return {
            "label": label,
            "confidence": round(toxic_score, 4)
        }
        
    except Exception as e:
        logger.error(f"Error classifying text: {str(e)}")
        return {"label": "SAFE", "confidence": 0.0}

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "OK",
        "model_loaded": True,
        "model_type": "rule-based",
        "cuda_available": False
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
        result = classify_toxicity_simple(text)
        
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
                result = classify_toxicity_simple(text)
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
        "model_name": "rule-based-classifier",
        "model_type": "Rule-based toxicity classifier",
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
    port = int(os.environ.get('PORT', 5001))
    debug = os.environ.get('FLASK_ENV') == 'development'
    
    logger.info(f"Starting AI service on port {port}")
    logger.info("Using rule-based classification (no ML model required)")
    app.run(host='0.0.0.0', port=port, debug=debug)
