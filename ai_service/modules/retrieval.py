from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

def get_relevant_chunks(question, chunks, top_k=3):
    if not chunks:
        return ""
    vectorizer = TfidfVectorizer().fit_transform([question] + chunks)
    vectors = vectorizer.toarray()
    cosine_sim = cosine_similarity(vectors[0:1], vectors[1:]).flatten()
    top_indices = cosine_sim.argsort()[-top_k:][::-1]
    relevant_chunks = [chunks[i] for i in top_indices]
    return "\n\n".join(relevant_chunks)
