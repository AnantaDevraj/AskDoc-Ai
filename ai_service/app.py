# -------------------------------------------------------
# AskDoc AI - Flask Microservice
# Handles file upload, text processing, and Gemini queries
# -------------------------------------------------------

from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os
from modules.text_extraction import extract_text_from_file
from modules.text_chunking import chunk_text
from modules.retrieval import get_relevant_chunks
from modules.gemini_query import generate_response

# -------------------------------------------------------
# 🔧 Setup
# -------------------------------------------------------
load_dotenv()
app = Flask(__name__)
CORS(app)  # ✅ Allow Node.js and React to communicate with Flask

UPLOAD_FOLDER = os.path.join("data", "uploaded_files")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# In-memory text store
DOCUMENT_TEXT = ""

# -------------------------------------------------------
# 📤 Route: Upload File
# -------------------------------------------------------
@app.route('/upload', methods=['POST'])
def upload_file():
    global DOCUMENT_TEXT
    try:
        if 'file' not in request.files:
            return jsonify({"error": "No file part in request"}), 400

        file = request.files['file']
        if file.filename == '':
            return jsonify({"error": "No file selected"}), 400

        # Save uploaded file
        filepath = os.path.join(UPLOAD_FOLDER, file.filename)
        file.save(filepath)
        print(f"📁 File saved at: {filepath}")

        # Extract text from the uploaded file
        text = extract_text_from_file(filepath)
        DOCUMENT_TEXT = text

        print(f"✅ Text extracted successfully, length: {len(text)} characters")
        return jsonify({
            "message": "File uploaded successfully",
            "file": file.filename,
            "length": len(text)
        }), 200

    except Exception as e:
        print(f"❌ Upload failed: {str(e)}")
        return jsonify({"error": "Upload failed", "details": str(e)}), 500


# -------------------------------------------------------
# 💬 Route: Ask Question
# -------------------------------------------------------
@app.route('/ask', methods=['POST'])
def ask_question():
    global DOCUMENT_TEXT
    try:
        data = request.get_json(force=True)
        question = data.get('question', '').strip()

        if not question:
            return jsonify({"error": "Empty question"}), 400

        if not DOCUMENT_TEXT:
            return jsonify({"error": "No document uploaded yet"}), 400

        print(f"💬 Received question: {question}")

        # Split document into chunks and retrieve relevant ones
        chunks = chunk_text(DOCUMENT_TEXT)
        context = get_relevant_chunks(question, chunks)

        # Generate AI response
        answer = generate_response(question, context)

        print(f"✅ Answer generated successfully.")
        return jsonify({"answer": answer}), 200

    except Exception as e:
        print(f"❌ Error in /ask: {str(e)}")
        return jsonify({"error": "Failed to process question", "details": str(e)}), 500


# -------------------------------------------------------
# 🚀 Run Server
# -------------------------------------------------------
if __name__ == '__main__':
    port = int(os.environ.get("PORT", 5000))
    print("🚀 Flask AI Service starting...")
    print(f"🔗 Listening on http://127.0.0.1:{port}")
    print(f"📦 Upload folder: {UPLOAD_FOLDER}")
    app.run(host='0.0.0.0', port=port)
