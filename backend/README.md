# Evolv Backend

Flask Python backend for the Evolv wellness platform.

## Getting Started

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the server
python app.py
```

## Project Structure

```
backend/
├── app.py                # Main Flask application with all routes
├── models.py             # Pydantic models for data validation
├── auth.py               # JWT authentication utilities
├── llm_service.py        # LangChain LLM integration
├── embedding_service.py  # Sentence transformers for embeddings
├── chroma_config.py      # ChromaDB vector database configuration
├── requirements.txt      # Python dependencies
└── .env                  # Environment variables
```

## Environment Variables

```
MONGO_URL=mongodb://localhost:27017
DB_NAME=evolv_wellness
CORS_ORIGINS=*
JWT_SECRET_KEY=your_secret_key_here
CHROMA_DB_PATH=./chroma_storage
EMBEDDING_MODEL=all-MiniLM-L6-v2
OPENAI_API_KEY=your_openai_key  # Optional - mock responses work without it
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires auth)
- `PUT /api/auth/update-profile` - Update profile (requires auth)

### Social Feed
- `GET /api/posts` - Get all posts
- `POST /api/posts` - Create post (requires auth)
- `GET /api/posts/:id` - Get single post
- `POST /api/posts/:id/like` - Like post (requires auth)
- `POST /api/posts/:id/unlike` - Unlike post (requires auth)
- `GET /api/posts/:id/comments` - Get comments
- `POST /api/posts/:id/comments` - Add comment (requires auth)

### AI Chat
- `POST /api/ai/chat` - Chat with AI (requires auth)
- `GET /api/conversations` - Get conversations (requires auth)
- `GET /api/conversations/:id/messages` - Get messages (requires auth)

### Progress
- `GET /api/progress` - Get progress entries (requires auth)
- `POST /api/progress` - Add progress entry (requires auth)
- `GET /api/progress/stats` - Get statistics (requires auth)

### Instructor (requires instructor role)
- `GET /api/instructor/clients` - Get clients
- `POST /api/instructor/clients` - Add client
- `GET /api/instructor/client/:id` - Get client details
- `GET /api/instructor/client/:id/analysis` - AI analysis
- `GET /api/instructor/dashboard` - Dashboard stats

### Wellness Knowledge
- `POST /api/wellness/ingest` - Add knowledge (instructor only)
- `GET /api/wellness/knowledge/count` - Get document count
- `POST /api/wellness/search` - Search knowledge base

### Users
- `GET /api/users/search` - Search users (requires auth)
- `GET /api/instructors` - List instructors

## AI Integration

The backend uses LangChain for AI integration:

1. **User AI Chat**: Provides wellness advice based on:
   - User's question
   - Retrieved context from ChromaDB knowledge base
   - Conversation memory

2. **Instructor AI Analysis**: Analyzes client data including:
   - Message history
   - Progress entries
   - Provides insights and recommendations

When `OPENAI_API_KEY` is not set, the system returns mock responses for testing.
