from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from pymongo import MongoClient
import os
import logging
from pathlib import Path
from datetime import datetime, timezone
import uuid

from models import (
    User, UserCreate, UserLogin, UserResponse,
    Post, PostCreate, Message, Conversation, ProgressEntry, Comment, ClientRelation
)
from auth import hash_password, verify_password, create_token, token_required, instructor_required
from chroma_config import initialize_chroma_client, initialize_collections
from embedding_service import get_embedding_service
from llm_service import get_llm_service

# Load environment variables
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)
CORS(app, origins=os.environ.get('CORS_ORIGINS', '*').split(','))

# Initialize MongoDB
mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
db_name = os.environ.get('DB_NAME', 'evolv_wellness')
mongo_client = MongoClient(mongo_url)
db = mongo_client[db_name]

# Initialize ChromaDB
logger.info("Initializing ChromaDB...")
chroma_client = initialize_chroma_client()
chroma_collections = initialize_collections(chroma_client)
logger.info("ChromaDB initialized successfully")


# ============================================
# HEALTH CHECK
# ============================================

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({
        "status": "healthy",
        "chroma_status": "connected" if chroma_client else "disconnected",
        "mongodb_status": "connected" if db else "disconnected"
    })


# ============================================
# AUTHENTICATION ROUTES
# ============================================

@app.route('/api/auth/register', methods=['POST'])
def register():
    """Register a new user."""
    try:
        data = request.get_json()
        
        # Check if user exists
        existing_user = db.users.find_one({"email": data['email']})
        if existing_user:
            return jsonify({"error": "Email already registered"}), 400
        
        # Create user
        user = User(
            email=data['email'],
            password_hash=hash_password(data['password']),
            full_name=data['full_name'],
            role=data.get('role', 'user'),
            specialization=data.get('specialization')
        )
        
        user_dict = user.model_dump()
        user_dict['created_at'] = user_dict['created_at'].isoformat()
        user_dict['updated_at'] = user_dict['updated_at'].isoformat()
        
        db.users.insert_one(user_dict)
        
        token = create_token(user.id, user.email, user.role.value)
        
        return jsonify({
            "token": token,
            "user": {
                "id": user.id,
                "email": user.email,
                "full_name": user.full_name,
                "role": user.role.value,
                "avatar_url": user.avatar_url,
                "bio": user.bio,
                "specialization": user.specialization
            }
        })
    
    except Exception as e:
        logger.error(f"Registration error: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/auth/login', methods=['POST'])
def login():
    """Login user."""
    try:
        data = request.get_json()
        
        user = db.users.find_one({"email": data['email']})
        
        if not user or not verify_password(data['password'], user['password_hash']):
            return jsonify({"error": "Invalid credentials"}), 401
        
        token = create_token(user['id'], user['email'], user['role'])
        
        return jsonify({
            "token": token,
            "user": {
                "id": user['id'],
                "email": user['email'],
                "full_name": user['full_name'],
                "role": user['role'],
                "avatar_url": user.get('avatar_url'),
                "bio": user.get('bio'),
                "specialization": user.get('specialization')
            }
        })
    
    except Exception as e:
        logger.error(f"Login error: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/auth/me', methods=['GET'])
@token_required
def get_me():
    """Get current user info."""
    try:
        user = db.users.find_one({"id": request.current_user['user_id']})
        if not user:
            return jsonify({"error": "User not found"}), 404
        
        return jsonify({
            "id": user['id'],
            "email": user['email'],
            "full_name": user['full_name'],
            "role": user['role'],
            "avatar_url": user.get('avatar_url'),
            "bio": user.get('bio'),
            "specialization": user.get('specialization')
        })
    
    except Exception as e:
        logger.error(f"Get user error: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/auth/update-profile', methods=['PUT'])
@token_required
def update_profile():
    """Update user profile."""
    try:
        data = request.get_json()
        user_id = request.current_user['user_id']
        
        update_data = {}
        if 'full_name' in data:
            update_data['full_name'] = data['full_name']
        if 'bio' in data:
            update_data['bio'] = data['bio']
        if 'avatar_url' in data:
            update_data['avatar_url'] = data['avatar_url']
        if 'specialization' in data:
            update_data['specialization'] = data['specialization']
        
        update_data['updated_at'] = datetime.now(timezone.utc).isoformat()
        
        db.users.update_one({"id": user_id}, {"$set": update_data})
        
        user = db.users.find_one({"id": user_id})
        
        return jsonify({
            "id": user['id'],
            "email": user['email'],
            "full_name": user['full_name'],
            "role": user['role'],
            "avatar_url": user.get('avatar_url'),
            "bio": user.get('bio'),
            "specialization": user.get('specialization')
        })
    
    except Exception as e:
        logger.error(f"Update profile error: {str(e)}")
        return jsonify({"error": str(e)}), 500


# ============================================
# SOCIAL FEED ROUTES
# ============================================

@app.route('/api/posts', methods=['POST'])
@token_required
def create_post():
    """Create a new post."""
    try:
        data = request.get_json()
        
        post = Post(
            user_id=request.current_user['user_id'],
            content=data['content'],
            media_url=data.get('media_url'),
            media_type=data.get('media_type')
        )
        
        post_dict = post.model_dump()
        post_dict['created_at'] = post_dict['created_at'].isoformat()
        
        db.posts.insert_one(post_dict)
        
        # Get user info
        user = db.users.find_one({"id": request.current_user['user_id']})
        
        response = {
            **post_dict,
            "user": {
                "full_name": user['full_name'],
                "avatar_url": user.get('avatar_url'),
                "role": user.get('role')
            }
        }
        response.pop('_id', None)
        
        return jsonify(response)
    
    except Exception as e:
        logger.error(f"Create post error: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/posts', methods=['GET'])
def get_posts():
    """Get social feed posts."""
    try:
        limit = int(request.args.get('limit', 50))
        skip = int(request.args.get('skip', 0))
        
        posts = list(db.posts.find().sort("created_at", -1).skip(skip).limit(limit))
        
        # Enrich with user data
        for post in posts:
            post.pop('_id', None)
            user = db.users.find_one({"id": post['user_id']})
            if user:
                post['user'] = {
                    "full_name": user['full_name'],
                    "avatar_url": user.get('avatar_url'),
                    "role": user.get('role')
                }
            else:
                post['user'] = {
                    "full_name": "Unknown User",
                    "avatar_url": None,
                    "role": "user"
                }
        
        return jsonify(posts)
    
    except Exception as e:
        logger.error(f"Get posts error: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/posts/<post_id>', methods=['GET'])
def get_post(post_id):
    """Get a single post by ID."""
    try:
        post = db.posts.find_one({"id": post_id})
        if not post:
            return jsonify({"error": "Post not found"}), 404
        
        post.pop('_id', None)
        user = db.users.find_one({"id": post['user_id']})
        if user:
            post['user'] = {
                "full_name": user['full_name'],
                "avatar_url": user.get('avatar_url'),
                "role": user.get('role')
            }
        
        return jsonify(post)
    
    except Exception as e:
        logger.error(f"Get post error: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/posts/<post_id>/like', methods=['POST'])
@token_required
def like_post(post_id):
    """Like a post."""
    try:
        user_id = request.current_user['user_id']
        
        # Check if already liked
        existing_like = db.likes.find_one({"post_id": post_id, "user_id": user_id})
        if existing_like:
            return jsonify({"message": "Already liked"}), 200
        
        # Add like
        db.likes.insert_one({
            "id": str(uuid.uuid4()),
            "post_id": post_id,
            "user_id": user_id,
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        
        # Update likes count
        db.posts.update_one({"id": post_id}, {"$inc": {"likes_count": 1}})
        
        post = db.posts.find_one({"id": post_id})
        return jsonify({"likes_count": post['likes_count']})
    
    except Exception as e:
        logger.error(f"Like post error: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/posts/<post_id>/unlike', methods=['POST'])
@token_required
def unlike_post(post_id):
    """Unlike a post."""
    try:
        user_id = request.current_user['user_id']
        
        # Remove like
        result = db.likes.delete_one({"post_id": post_id, "user_id": user_id})
        
        if result.deleted_count > 0:
            db.posts.update_one({"id": post_id}, {"$inc": {"likes_count": -1}})
        
        post = db.posts.find_one({"id": post_id})
        return jsonify({"likes_count": post['likes_count']})
    
    except Exception as e:
        logger.error(f"Unlike post error: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/posts/<post_id>/comments', methods=['POST'])
@token_required
def add_comment(post_id):
    """Add a comment to a post."""
    try:
        data = request.get_json()
        
        comment = Comment(
            post_id=post_id,
            user_id=request.current_user['user_id'],
            content=data['content']
        )
        
        comment_dict = comment.model_dump()
        comment_dict['created_at'] = comment_dict['created_at'].isoformat()
        
        db.comments.insert_one(comment_dict)
        
        # Update comments count
        db.posts.update_one({"id": post_id}, {"$inc": {"comments_count": 1}})
        
        # Get user info
        user = db.users.find_one({"id": request.current_user['user_id']})
        
        response = {
            **comment_dict,
            "user": {
                "full_name": user['full_name'],
                "avatar_url": user.get('avatar_url')
            }
        }
        response.pop('_id', None)
        
        return jsonify(response)
    
    except Exception as e:
        logger.error(f"Add comment error: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/posts/<post_id>/comments', methods=['GET'])
def get_comments(post_id):
    """Get comments for a post."""
    try:
        comments = list(db.comments.find({"post_id": post_id}).sort("created_at", 1))
        
        for comment in comments:
            comment.pop('_id', None)
            user = db.users.find_one({"id": comment['user_id']})
            if user:
                comment['user'] = {
                    "full_name": user['full_name'],
                    "avatar_url": user.get('avatar_url')
                }
        
        return jsonify(comments)
    
    except Exception as e:
        logger.error(f"Get comments error: {str(e)}")
        return jsonify({"error": str(e)}), 500


# ============================================
# AI CHAT ROUTES
# ============================================

@app.route('/api/ai/chat', methods=['POST'])
@token_required
def ai_chat():
    """Chat with AI wellness advisor."""
    try:
        data = request.get_json()
        question = data.get('question')
        model = data.get('model', 'gpt-3.5-turbo')
        
        if not question:
            return jsonify({"error": "Question is required"}), 400
        
        # Get embedding service
        embedding_service = get_embedding_service()
        
        # Generate embedding for question
        query_embedding = embedding_service.embed_text(question)
        
        # Query ChromaDB for relevant context
        collection = chroma_collections["wellness_knowledge"]
        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=3,
            include=["documents", "metadatas", "distances"]
        )
        
        # Format context
        context_text = ""
        if results["documents"] and len(results["documents"]) > 0:
            for i, doc in enumerate(results["documents"][0]):
                context_text += f"\n[Source {i+1}]: {doc}"
        else:
            context_text = "No specific wellness knowledge found. Provide general wellness advice."
        
        # Get LLM service
        llm_service = get_llm_service()
        
        # Generate response
        system_message = """You are a helpful wellness and nutrition advisor. 
Provide evidence-based advice focused on diet, exercise, and overall well-being. 
Be supportive, encouraging, and personalized in your responses.
Always prioritize safety and recommend consulting healthcare professionals for medical concerns."""
        
        response = llm_service.generate_response(
            question=question,
            context=context_text,
            system_message=system_message,
            model=model,
            session_id=request.current_user['user_id']
        )
        
        # Store conversation in MongoDB
        conversation_id = str(uuid.uuid4())
        
        message_user = Message(
            conversation_id=conversation_id,
            sender_id=request.current_user['user_id'],
            sender_type="user",
            content=question
        )
        message_ai = Message(
            conversation_id=conversation_id,
            sender_id="ai",
            sender_type="ai",
            content=response
        )
        
        msg_user_dict = message_user.model_dump()
        msg_user_dict['timestamp'] = msg_user_dict['timestamp'].isoformat()
        msg_ai_dict = message_ai.model_dump()
        msg_ai_dict['timestamp'] = msg_ai_dict['timestamp'].isoformat()
        
        db.messages.insert_many([msg_user_dict, msg_ai_dict])
        
        return jsonify({
            "response": response,
            "conversation_id": conversation_id,
            "context_used": len(results["documents"][0]) if results["documents"] else 0
        })
    
    except Exception as e:
        logger.error(f"AI chat error: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/conversations', methods=['GET'])
@token_required
def get_conversations():
    """Get user's conversations."""
    try:
        messages = list(db.messages.find(
            {"sender_id": request.current_user['user_id']}
        ).sort("timestamp", -1).limit(50))
        
        # Group by conversation_id
        conversations_map = {}
        for msg in messages:
            msg.pop('_id', None)
            conv_id = msg['conversation_id']
            if conv_id not in conversations_map:
                conversations_map[conv_id] = []
            conversations_map[conv_id].append(msg)
        
        # Format conversations
        conversations = []
        for conv_id, msgs in conversations_map.items():
            conversations.append({
                "conversation_id": conv_id,
                "messages": msgs,
                "message_count": len(msgs)
            })
        
        return jsonify(conversations)
    
    except Exception as e:
        logger.error(f"Get conversations error: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/conversations/<conversation_id>/messages', methods=['GET'])
@token_required
def get_conversation_messages(conversation_id):
    """Get messages for a specific conversation."""
    try:
        messages = list(db.messages.find(
            {"conversation_id": conversation_id}
        ).sort("timestamp", 1))
        
        for msg in messages:
            msg.pop('_id', None)
        
        return jsonify(messages)
    
    except Exception as e:
        logger.error(f"Get conversation messages error: {str(e)}")
        return jsonify({"error": str(e)}), 500


# ============================================
# PROGRESS TRACKING
# ============================================

@app.route('/api/progress', methods=['POST'])
@token_required
def add_progress():
    """Add progress entry."""
    try:
        data = request.get_json()
        
        entry = ProgressEntry(
            user_id=request.current_user['user_id'],
            metric_type=data.get('metric_type'),
            value=data.get('value'),
            notes=data.get('notes'),
            photo_url=data.get('photo_url')
        )
        
        entry_dict = entry.model_dump()
        entry_dict['created_at'] = entry_dict['created_at'].isoformat()
        
        db.progress.insert_one(entry_dict)
        entry_dict.pop('_id', None)
        
        return jsonify(entry_dict)
    
    except Exception as e:
        logger.error(f"Add progress error: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/progress', methods=['GET'])
@token_required
def get_progress():
    """Get user's progress entries."""
    try:
        metric_type = request.args.get('metric_type')
        
        query = {"user_id": request.current_user['user_id']}
        if metric_type:
            query['metric_type'] = metric_type
        
        entries = list(db.progress.find(query).sort("created_at", -1).limit(100))
        
        for entry in entries:
            entry.pop('_id', None)
        
        return jsonify(entries)
    
    except Exception as e:
        logger.error(f"Get progress error: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/progress/stats', methods=['GET'])
@token_required
def get_progress_stats():
    """Get progress statistics."""
    try:
        user_id = request.current_user['user_id']
        
        # Get all progress entries
        entries = list(db.progress.find({"user_id": user_id}))
        
        # Group by metric type
        stats = {}
        for entry in entries:
            metric_type = entry['metric_type']
            if metric_type not in stats:
                stats[metric_type] = {
                    "count": 0,
                    "values": [],
                    "latest": None
                }
            stats[metric_type]['count'] += 1
            stats[metric_type]['values'].append(entry['value'])
            if stats[metric_type]['latest'] is None or entry['created_at'] > stats[metric_type]['latest']['created_at']:
                stats[metric_type]['latest'] = entry
        
        # Calculate averages and trends
        for metric_type, data in stats.items():
            if data['values']:
                data['average'] = sum(data['values']) / len(data['values'])
                data['min'] = min(data['values'])
                data['max'] = max(data['values'])
                if len(data['values']) >= 2:
                    data['trend'] = 'up' if data['values'][-1] > data['values'][0] else 'down'
                else:
                    data['trend'] = 'stable'
            del data['values']
            if data['latest']:
                data['latest'].pop('_id', None)
        
        return jsonify(stats)
    
    except Exception as e:
        logger.error(f"Get progress stats error: {str(e)}")
        return jsonify({"error": str(e)}), 500


# ============================================
# INSTRUCTOR ROUTES
# ============================================

@app.route('/api/instructor/clients', methods=['GET'])
@token_required
def get_clients():
    """Get instructor's clients."""
    try:
        if request.current_user['role'] != 'instructor':
            return jsonify({"error": "Only instructors can access this"}), 403
        
        instructor_id = request.current_user['user_id']
        
        # Get client relations
        relations = list(db.client_relations.find({"instructor_id": instructor_id}))
        
        clients = []
        for relation in relations:
            user = db.users.find_one({"id": relation['client_id']})
            if user:
                progress_count = db.progress.count_documents({"user_id": user['id']})
                message_count = db.messages.count_documents({"sender_id": user['id']})
                
                clients.append({
                    "id": user['id'],
                    "full_name": user['full_name'],
                    "email": user['email'],
                    "avatar_url": user.get('avatar_url'),
                    "goal": relation.get('goal'),
                    "status": relation.get('status', 'active'),
                    "progress_entries": progress_count,
                    "message_count": message_count
                })
        
        return jsonify(clients)
    
    except Exception as e:
        logger.error(f"Get clients error: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/instructor/clients', methods=['POST'])
@token_required
def add_client():
    """Add a client to instructor's list."""
    try:
        if request.current_user['role'] != 'instructor':
            return jsonify({"error": "Only instructors can access this"}), 403
        
        data = request.get_json()
        client_email = data.get('email')
        
        # Find client by email
        client = db.users.find_one({"email": client_email})
        if not client:
            return jsonify({"error": "User not found"}), 404
        
        # Check if relation already exists
        existing = db.client_relations.find_one({
            "instructor_id": request.current_user['user_id'],
            "client_id": client['id']
        })
        if existing:
            return jsonify({"error": "Client already added"}), 400
        
        # Create relation
        relation = ClientRelation(
            instructor_id=request.current_user['user_id'],
            client_id=client['id'],
            goal=data.get('goal')
        )
        
        relation_dict = relation.model_dump()
        relation_dict['created_at'] = relation_dict['created_at'].isoformat()
        
        db.client_relations.insert_one(relation_dict)
        
        return jsonify({
            "id": client['id'],
            "full_name": client['full_name'],
            "email": client['email'],
            "goal": data.get('goal')
        })
    
    except Exception as e:
        logger.error(f"Add client error: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/instructor/client/<client_id>', methods=['GET'])
@token_required
def get_client_details(client_id):
    """Get detailed client information."""
    try:
        if request.current_user['role'] != 'instructor':
            return jsonify({"error": "Only instructors can access this"}), 403
        
        # Get client
        client = db.users.find_one({"id": client_id})
        if not client:
            return jsonify({"error": "Client not found"}), 404
        
        # Get progress entries
        progress = list(db.progress.find({"user_id": client_id}).sort("created_at", -1).limit(20))
        for p in progress:
            p.pop('_id', None)
        
        # Get messages
        messages = list(db.messages.find({"sender_id": client_id}).sort("timestamp", -1).limit(20))
        for m in messages:
            m.pop('_id', None)
        
        # Get relation
        relation = db.client_relations.find_one({
            "instructor_id": request.current_user['user_id'],
            "client_id": client_id
        })
        
        return jsonify({
            "id": client['id'],
            "full_name": client['full_name'],
            "email": client['email'],
            "avatar_url": client.get('avatar_url'),
            "bio": client.get('bio'),
            "goal": relation.get('goal') if relation else None,
            "status": relation.get('status') if relation else None,
            "progress": progress,
            "messages": messages
        })
    
    except Exception as e:
        logger.error(f"Get client details error: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/instructor/client/<client_id>/analysis', methods=['GET'])
@token_required
def analyze_client(client_id):
    """AI-powered client analysis for instructors."""
    try:
        if request.current_user['role'] != 'instructor':
            return jsonify({"error": "Only instructors can access this"}), 403
        
        # Get client messages
        messages = list(db.messages.find({"sender_id": client_id}).sort("timestamp", -1).limit(20))
        
        # Get client progress
        progress = list(db.progress.find({"user_id": client_id}).sort("created_at", -1).limit(10))
        
        # Format for LLM
        client_data = {
            "messages": [msg['content'][:100] for msg in messages],
            "progress": [{"metric_type": p['metric_type'], "value": p['value']} for p in progress]
        }
        
        # Get LLM service
        llm_service = get_llm_service()
        
        analysis = llm_service.analyze_client_progress(
            client_data=client_data,
            session_id=f"instructor_{request.current_user['user_id']}_client_{client_id}"
        )
        
        return jsonify({
            "client_id": client_id,
            "analysis": analysis,
            "message_count": len(messages),
            "progress_count": len(progress)
        })
    
    except Exception as e:
        logger.error(f"Client analysis error: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/instructor/dashboard', methods=['GET'])
@token_required
def get_instructor_dashboard():
    """Get instructor dashboard data."""
    try:
        if request.current_user['role'] != 'instructor':
            return jsonify({"error": "Only instructors can access this"}), 403
        
        instructor_id = request.current_user['user_id']
        
        # Get client count
        client_count = db.client_relations.count_documents({"instructor_id": instructor_id})
        
        # Get active clients
        active_clients = db.client_relations.count_documents({
            "instructor_id": instructor_id,
            "status": "active"
        })
        
        # Get recent activity
        relations = list(db.client_relations.find({"instructor_id": instructor_id}))
        client_ids = [r['client_id'] for r in relations]
        
        recent_progress = list(db.progress.find(
            {"user_id": {"$in": client_ids}}
        ).sort("created_at", -1).limit(10))
        
        for p in recent_progress:
            p.pop('_id', None)
            client = db.users.find_one({"id": p['user_id']})
            if client:
                p['client_name'] = client['full_name']
        
        return jsonify({
            "total_clients": client_count,
            "active_clients": active_clients,
            "recent_activity": recent_progress
        })
    
    except Exception as e:
        logger.error(f"Get instructor dashboard error: {str(e)}")
        return jsonify({"error": str(e)}), 500


# ============================================
# WELLNESS KNOWLEDGE MANAGEMENT
# ============================================

@app.route('/api/wellness/ingest', methods=['POST'])
@token_required
def ingest_wellness_content():
    """Ingest wellness content into knowledge base."""
    try:
        if request.current_user['role'] != 'instructor':
            return jsonify({"error": "Only instructors can add knowledge"}), 403
        
        data = request.get_json()
        content = data.get('content')
        category = data.get('category', 'general')
        
        if not content:
            return jsonify({"error": "Content is required"}), 400
        
        # Get embedding service
        embedding_service = get_embedding_service()
        embedding = embedding_service.embed_text(content)
        
        # Store in ChromaDB
        doc_id = str(uuid.uuid4())
        collection = chroma_collections["wellness_knowledge"]
        collection.add(
            ids=[doc_id],
            embeddings=[embedding],
            documents=[content],
            metadatas=[{
                "category": category,
                "added_by": request.current_user['user_id']
            }]
        )
        
        return jsonify({
            "document_id": doc_id,
            "status": "ingested",
            "content_length": len(content)
        })
    
    except Exception as e:
        logger.error(f"Ingest content error: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/wellness/knowledge/count', methods=['GET'])
def get_knowledge_count():
    """Get count of wellness knowledge documents."""
    try:
        collection = chroma_collections["wellness_knowledge"]
        count = collection.count()
        return jsonify({"total_documents": count})
    
    except Exception as e:
        logger.error(f"Get knowledge count error: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/wellness/search', methods=['POST'])
@token_required
def search_wellness():
    """Search wellness knowledge base."""
    try:
        data = request.get_json()
        query = data.get('query')
        n_results = data.get('n_results', 5)
        
        if not query:
            return jsonify({"error": "Query is required"}), 400
        
        # Get embedding service
        embedding_service = get_embedding_service()
        query_embedding = embedding_service.embed_text(query)
        
        # Query ChromaDB
        collection = chroma_collections["wellness_knowledge"]
        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=n_results,
            include=["documents", "metadatas", "distances"]
        )
        
        # Format results
        formatted_results = []
        if results["documents"] and len(results["documents"]) > 0:
            for i, doc in enumerate(results["documents"][0]):
                formatted_results.append({
                    "content": doc,
                    "metadata": results["metadatas"][0][i] if results["metadatas"] else {},
                    "distance": results["distances"][0][i] if results["distances"] else None
                })
        
        return jsonify({"results": formatted_results})
    
    except Exception as e:
        logger.error(f"Search wellness error: {str(e)}")
        return jsonify({"error": str(e)}), 500


# ============================================
# USER DISCOVERY / SEARCH
# ============================================

@app.route('/api/users/search', methods=['GET'])
@token_required
def search_users():
    """Search for users."""
    try:
        query = request.args.get('q', '')
        role = request.args.get('role')
        
        search_filter = {}
        if query:
            search_filter['$or'] = [
                {"full_name": {"$regex": query, "$options": "i"}},
                {"email": {"$regex": query, "$options": "i"}}
            ]
        if role:
            search_filter['role'] = role
        
        users = list(db.users.find(search_filter).limit(20))
        
        results = []
        for user in users:
            results.append({
                "id": user['id'],
                "full_name": user['full_name'],
                "email": user['email'],
                "role": user['role'],
                "avatar_url": user.get('avatar_url'),
                "specialization": user.get('specialization')
            })
        
        return jsonify(results)
    
    except Exception as e:
        logger.error(f"Search users error: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/instructors', methods=['GET'])
def get_instructors():
    """Get list of instructors."""
    try:
        instructors = list(db.users.find({"role": "instructor"}).limit(50))
        
        results = []
        for user in instructors:
            results.append({
                "id": user['id'],
                "full_name": user['full_name'],
                "avatar_url": user.get('avatar_url'),
                "bio": user.get('bio'),
                "specialization": user.get('specialization')
            })
        
        return jsonify(results)
    
    except Exception as e:
        logger.error(f"Get instructors error: {str(e)}")
        return jsonify({"error": str(e)}), 500


# ============================================
# RUN APPLICATION
# ============================================

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_DEBUG', 'true').lower() == 'true'
    app.run(host='0.0.0.0', port=port, debug=debug)
