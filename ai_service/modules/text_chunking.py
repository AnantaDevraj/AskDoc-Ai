import nltk
from nltk.tokenize import sent_tokenize

# Ensure punkt is available; user may need to run nltk.download('punkt') once
def chunk_text(text, max_chunk_size=800):
    try:
        sentences = sent_tokenize(text)
    except:
        import nltk
        nltk.download('punkt')
        sentences = sent_tokenize(text)
    chunks = []
    current_chunk = ""

    for sentence in sentences:
        if len(current_chunk) + len(sentence) <= max_chunk_size:
            current_chunk += " " + sentence
        else:
            chunks.append(current_chunk.strip())
            current_chunk = sentence
    if current_chunk:
        chunks.append(current_chunk.strip())
    return chunks
