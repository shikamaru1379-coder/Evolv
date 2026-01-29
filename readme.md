# Evolv - Wellness Platform

A focused, noise-free wellness ecosystem connecting users with certified professionals and AI-driven support.

## Project Structure

```
new_project/
├── frontend/          # React + Vite frontend
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── layouts/      # Layout components
│   │   ├── pages/        # Page components
│   │   ├── store/        # Zustand state management
│   │   ├── lib/          # Utilities and API client
│   │   └── App.jsx       # Main app component
│   └── package.json
│
├── backend/           # Flask Python backend
│   ├── app.py            # Main Flask application
│   ├── models.py         # Pydantic models
│   ├── auth.py           # JWT authentication
│   ├── llm_service.py    # LangChain LLM integration
│   ├── embedding_service.py  # Sentence transformers
│   ├── chroma_config.py  # Vector database config
│   └── requirements.txt
│
└── README.md
```

## Features

### User Features
- **Social Feed**: Share posts with text, images, and reels (Instagram-style)
- **AI Wellness Advisor**: Chat with an AI trained on wellness knowledge using LangChain
- **Progress Tracking**: Log and visualize health metrics with charts
- **Instructor Discovery**: Find and connect with certified wellness professionals

### Instructor Features
- **Client Dashboard**: Manage multiple clients in one place
- **Client Analytics**: View detailed progress and message history
- **AI Client Analysis**: Get AI-powered insights about client progress and recommendations
- **Knowledge Base**: Add wellness content to the AI knowledge base

## Tech Stack

### Frontend
- **React 18** with Vite
- **Tailwind CSS** for styling
- **Radix UI** for accessible components
- **Zustand** for state management
- **React Router** for navigation
- **Recharts** for data visualization

### Backend
- **Flask** (Python)
- **MongoDB** for data storage
- **ChromaDB** for vector storage
- **LangChain** for AI/LLM integration
- **Sentence Transformers** for embeddings
- **JWT** for authentication

## Getting Started

### Prerequisites
- Node.js 18+
- Python 3.11+
- MongoDB

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd new_project/backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Configure environment variables in `.env`:
   ```
   MONGO_URL=mongodb://localhost:27017
   DB_NAME=evolv_wellness
   OPENAI_API_KEY=your_api_key_here  # Optional, mock responses work without it
   JWT_SECRET_KEY=your_secret_key
   ```

5. Run the backend:
   ```bash
   python app.py
   ```
   The API will be available at `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd new_project/frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Social Feed
- `GET /api/posts` - Get all posts
- `POST /api/posts` - Create a post
- `POST /api/posts/:id/like` - Like a post
- `POST /api/posts/:id/comments` - Add comment

### AI Chat
- `POST /api/ai/chat` - Chat with AI advisor
- `GET /api/conversations` - Get user conversations

### Progress
- `GET /api/progress` - Get progress entries
- `POST /api/progress` - Add progress entry
- `GET /api/progress/stats` - Get progress statistics

### Instructor
- `GET /api/instructor/clients` - Get instructor's clients
- `POST /api/instructor/clients` - Add client
- `GET /api/instructor/client/:id` - Get client details
- `GET /api/instructor/client/:id/analysis` - AI client analysis

## Design System

The app uses a custom design system inspired by Zen aesthetics:

### Colors
- **Primary**: Forest Green (#4A6741)
- **Secondary**: Warm Sand (#D4A373)
- **Neutral**: Cream (#F9F7F2)
- **Accent**: Soft Teal (#A8C3C9)

### Typography
- **Headings**: Cormorant Garamond (serif)
- **Body**: Manrope (sans-serif)

### Components
- Rounded corners (2xl, 3xl)
- Soft shadows
- Glassmorphism effects
- Subtle animations

## License

MIT
