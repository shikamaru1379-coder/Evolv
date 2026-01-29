import os
import chromadb
from pathlib import Path
import logging

logger = logging.getLogger(__name__)

CHROMA_DB_PATH = os.getenv("CHROMA_DB_PATH", "./chroma_storage")

# Create directory if it doesn't exist
Path(CHROMA_DB_PATH).mkdir(parents=True, exist_ok=True)


def initialize_chroma_client():
    """Initialize ChromaDB client with persistent storage."""
    client = chromadb.PersistentClient(path=CHROMA_DB_PATH)
    return client


def initialize_collections(client):
    """Create or get existing collections for the wellness platform."""
    collections = {}
    
    # Wellness knowledge collection - stores book/literature content
    collections["wellness_knowledge"] = client.get_or_create_collection(
        name="wellness_knowledge",
        metadata={"description": "Embeddings from wellness and nutrition books"}
    )
    
    # User-AI conversation collection
    collections["user_ai_conversations"] = client.get_or_create_collection(
        name="user_ai_conversations",
        metadata={"description": "User questions and AI responses"}
    )
    
    # Instructor-client conversation collection
    collections["instructor_client_conversations"] = client.get_or_create_collection(
        name="instructor_client_conversations",
        metadata={"description": "Instructor and client interactions"}
    )
    
    return collections
