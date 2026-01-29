from sentence_transformers import SentenceTransformer
import os
import logging
from typing import List

logger = logging.getLogger(__name__)


class EmbeddingService:
    """Service for generating text embeddings using sentence-transformers."""
    
    def __init__(self):
        self.model_name = os.getenv("EMBEDDING_MODEL", "all-MiniLM-L6-v2")
        logger.info(f"Loading embedding model: {self.model_name}")
        self.model = SentenceTransformer(self.model_name)
        logger.info("Embedding model loaded successfully")
        
    def embed_text(self, text: str) -> List[float]:
        """Generate embedding for a single text."""
        text = text.replace("\n", " ").strip()
        
        if not text:
            raise ValueError("Cannot embed empty text")
        
        embedding = self.model.encode([text])[0]
        return embedding.tolist()
    
    def embed_batch(self, texts: List[str]) -> List[List[float]]:
        """Generate embeddings for multiple texts efficiently."""
        texts = [t.replace("\n", " ").strip() for t in texts]
        non_empty_texts = [t for t in texts if t]
        
        if not non_empty_texts:
            raise ValueError("All texts are empty")
        
        embeddings = self.model.encode(non_empty_texts)
        return embeddings.tolist()


# Singleton instance
_embedding_service = None


def get_embedding_service() -> EmbeddingService:
    """Get or create the embedding service singleton."""
    global _embedding_service
    if _embedding_service is None:
        _embedding_service = EmbeddingService()
    return _embedding_service
