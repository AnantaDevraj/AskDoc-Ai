import google.generativeai as genai
import os
from dotenv import load_dotenv
load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")
if not API_KEY:
    raise EnvironmentError("GEMINI_API_KEY not found in environment.")

genai.configure(api_key=API_KEY)

def generate_response(question, context):
    prompt = f"""You are an AI assistant specialized in answering questions based ONLY on the provided context. 
If the context does not contain enough information, say you don't know, rather than hallucinating.

Context:
{context}

Question:
{question}

Answer concisely and clearly."""
    model = genai.GenerativeModel('gemini-2.5-pro')
    # Using generate_content to produce text output
    response = model.generate_content(prompt)
    # The response object may contain text attribute
    return response.text
