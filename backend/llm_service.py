import os
from dotenv import load_dotenv
import logging
from langchain_openai import ChatOpenAI
from langchain.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain.memory import ConversationBufferWindowMemory
from langchain.chains import ConversationChain
from langchain_core.messages import HumanMessage, SystemMessage, AIMessage

logger = logging.getLogger(__name__)

load_dotenv()


class LLMService:
    """Service for LLM integration using LangChain."""
    
    def __init__(self):
        self.api_key = os.getenv("OPENAI_API_KEY")
        if not self.api_key:
            logger.warning("OPENAI_API_KEY not configured - using mock responses")
        
        # Store conversation memories by session
        self.memories = {}
    
    def _get_memory(self, session_id: str) -> ConversationBufferWindowMemory:
        """Get or create memory for a session."""
        if session_id not in self.memories:
            self.memories[session_id] = ConversationBufferWindowMemory(
                k=10,  # Keep last 10 exchanges
                return_messages=True
            )
        return self.memories[session_id]
    
    def generate_response(
        self,
        question: str,
        context: str,
        system_message: str,
        model: str = "gpt-3.5-turbo",
        session_id: str = "default"
    ) -> str:
        """Generate response using LangChain with OpenAI."""
        try:
            if not self.api_key:
                # Return mock response for testing
                return self._generate_mock_response(question, context)
            
            # Create the LLM
            llm = ChatOpenAI(
                model=model,
                temperature=0.7,
                openai_api_key=self.api_key
            )
            
            # Build the prompt with context
            full_prompt = f"""{system_message}

Context Information:
{context}

User Question: {question}

Please provide a helpful, personalized response based on the context and question."""

            # Get conversation memory
            memory = self._get_memory(session_id)
            
            # Create messages
            messages = [
                SystemMessage(content=system_message),
                HumanMessage(content=f"Context: {context}\n\nQuestion: {question}")
            ]
            
            # Generate response
            response = llm.invoke(messages)
            
            # Store in memory
            memory.save_context(
                {"input": question},
                {"output": response.content}
            )
            
            return response.content
        
        except Exception as e:
            logger.error(f"LLM generation error: {str(e)}")
            return self._generate_mock_response(question, context)
    
    def _generate_mock_response(self, question: str, context: str) -> str:
        """Generate mock response when API is not available."""
        responses = {
            "diet": "Based on your wellness goals, I recommend focusing on whole foods, lean proteins, and plenty of vegetables. A balanced meal should include 30% protein, 40% complex carbohydrates, and 30% healthy fats. Start your day with a protein-rich breakfast to maintain energy levels throughout the day.",
            "exercise": "For optimal results, I suggest a combination of strength training 3 times per week and cardio 2-3 times per week. Start with 30-minute sessions and gradually increase intensity. Remember to include warm-up and cool-down stretches to prevent injury.",
            "weight": "Healthy weight management involves creating a sustainable calorie deficit through balanced nutrition and regular exercise. Aim for 1-2 pounds per week for safe, lasting results. Track your progress with weekly measurements rather than daily weigh-ins.",
            "yoga": "Yoga is excellent for both physical and mental wellness. I recommend starting with beginner-friendly poses like Mountain Pose, Downward Dog, and Child's Pose. Practice 15-20 minutes daily to build flexibility and reduce stress.",
            "nutrition": "A nutrient-rich diet should include colorful vegetables, lean proteins, whole grains, and healthy fats. Consider meal prepping on weekends to ensure you have healthy options available. Stay hydrated with at least 8 glasses of water daily.",
            "mental": "Mental wellness is just as important as physical health. Consider incorporating mindfulness practices, adequate sleep (7-9 hours), and regular breaks throughout your day. Social connections and hobbies also contribute significantly to mental well-being."
        }
        
        question_lower = question.lower()
        for keyword, response in responses.items():
            if keyword in question_lower:
                return response
        
        return "Thank you for your question! As your wellness advisor, I'm here to help you achieve your health goals. To provide personalized guidance, please share more about your specific goals - whether it's nutrition, exercise, mental wellness, or any other aspect of your wellness journey. I'm here to support you every step of the way!"
    
    def analyze_client_progress(
        self,
        client_data: dict,
        session_id: str = "default"
    ) -> str:
        """Analyze client progress for instructors."""
        messages_summary = client_data.get('messages', [])
        progress_data = client_data.get('progress', [])
        
        context = f"""Client History:
{chr(10).join([f"- {m}" for m in messages_summary[:10]])}

Progress Entries: {len(progress_data)}
{chr(10).join([f"- {p.get('metric_type', 'Unknown')}: {p.get('value', 'N/A')}" for p in progress_data[:5]])}"""

        system_message = """You are an AI assistant helping wellness instructors analyze their clients. 
Provide insights, patterns, and recommendations based on the client's conversation history and progress data.
Be specific, actionable, and supportive in your analysis."""

        question = "Analyze this client's progress and provide a summary with key insights, patterns, and recommendations for the instructor."
        
        return self.generate_response(question, context, system_message, session_id=session_id)


# Singleton instance
_llm_service = None


def get_llm_service() -> LLMService:
    """Get or create the LLM service singleton."""
    global _llm_service
    if _llm_service is None:
        _llm_service = LLMService()
    return _llm_service
