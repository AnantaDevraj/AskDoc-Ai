import fitz  # PyMuPDF

def extract_text_from_file(filepath):
    text = ""
    if filepath.lower().endswith(".pdf"):
        with fitz.open(filepath) as pdf:
            for page in pdf:
                text += page.get_text()
    elif filepath.lower().endswith(".txt") or filepath.lower().endswith(".md"):
        with open(filepath, "r", encoding="utf-8") as f:
            text = f.read()
    else:
        raise ValueError("Unsupported file format")
    return text
