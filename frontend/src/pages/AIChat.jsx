import { useState, useEffect, useRef } from 'react'
import { useAuthStore } from '@/store/authStore'
import { aiAPI } from '@/lib/api'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { UserAvatar } from '@/components/ui/Avatar'
import { Spinner } from '@/components/ui/Spinner'
import { toast } from '@/store/toastStore'
import { cn } from '@/lib/utils'
import { getMockAIResponse, isDemoMode } from '@/lib/mockData'
import {
  Send,
  Sparkles,
  Bot,
  Apple,
  Dumbbell,
  Brain,
  Heart,
  Leaf,
} from 'lucide-react'

const quickPrompts = [
  { icon: Apple, text: "Create a diet plan for weight loss", category: "diet" },
  { icon: Dumbbell, text: "Suggest a beginner workout routine", category: "exercise" },
  { icon: Brain, text: "Tips for reducing stress", category: "mental" },
  { icon: Heart, text: "How to improve my cardiovascular health", category: "health" },
  { icon: Leaf, text: "Best practices for yoga beginners", category: "yoga" },
]

function ChatMessage({ message, isUser }) {
  const { user } = useAuthStore()

  return (
    <div
      className={cn(
        "flex gap-3 max-w-[85%]",
        isUser ? "ml-auto flex-row-reverse" : ""
      )}
    >
      <div className="shrink-0">
        {isUser ? (
          <UserAvatar user={user} size="md" />
        ) : (
          <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
            <Bot className="h-5 w-5 text-white" />
          </div>
        )}
      </div>
      <div
        className={cn(
          "rounded-2xl p-4",
          isUser
            ? "bg-primary text-primary-foreground rounded-tr-sm"
            : "bg-card border border-border/50 rounded-tl-sm"
        )}
      >
        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
      </div>
    </div>
  )
}

export default function AIChat() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async (text = input) => {
    if (!text.trim() || isLoading) return

    const userMessage = { content: text, sender_type: 'user' }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    // Use mock response in demo mode
    if (isDemoMode()) {
      await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate delay
      const aiMessage = { content: getMockAIResponse(text), sender_type: 'ai' }
      setMessages(prev => [...prev, aiMessage])
      setIsLoading(false)
      return
    }

    try {
      const response = await aiAPI.chat({ question: text })
      const aiMessage = { content: response.data.response, sender_type: 'ai' }
      setMessages(prev => [...prev, aiMessage])
    } catch (error) {
      toast.error('Error', 'Could not get AI response')
      // Remove the user message if we couldn't get a response
      setMessages(prev => prev.slice(0, -1))
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)]">
      <Card className="h-full flex flex-col">
        <CardHeader className="border-b border-border/50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary rounded-xl">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg">AI Wellness Advisor</CardTitle>
              <p className="text-sm text-muted-foreground">
                Your personal wellness guide, powered by AI
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
          {/* Messages area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <div className="p-4 bg-primary-50 rounded-full mb-6">
                  <Bot className="h-12 w-12 text-primary" />
                </div>
                <h3 className="heading-3 mb-2">How can I help you today?</h3>
                <p className="text-muted-foreground max-w-md mb-8">
                  I'm your AI wellness advisor. Ask me about nutrition, exercise, 
                  mental health, or any wellness-related questions.
                </p>
                
                {/* Quick prompts */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-lg">
                  {quickPrompts.map((prompt, index) => (
                    <button
                      key={index}
                      onClick={() => handleSend(prompt.text)}
                      className="flex items-center gap-3 p-4 rounded-xl border border-border/50 bg-card hover:bg-muted/50 text-left transition-colors"
                      data-testid={`quick-prompt-${index}`}
                    >
                      <prompt.icon className="h-5 w-5 text-primary shrink-0" />
                      <span className="text-sm">{prompt.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((message, index) => (
                  <ChatMessage
                    key={index}
                    message={message}
                    isUser={message.sender_type === 'user'}
                  />
                ))}
                {isLoading && (
                  <div className="flex gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
                      <Bot className="h-5 w-5 text-white" />
                    </div>
                    <div className="bg-card border border-border/50 rounded-2xl rounded-tl-sm p-4">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input area */}
          <div className="p-4 border-t border-border/50 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleSend()
              }}
              className="flex gap-3"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about diet, exercise, wellness..."
                disabled={isLoading}
                className="flex-1"
                data-testid="chat-input"
              />
              <Button
                type="submit"
                disabled={!input.trim() || isLoading}
                data-testid="chat-send"
              >
                {isLoading ? (
                  <Spinner size="sm" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
              </Button>
            </form>
            <p className="text-xs text-muted-foreground mt-2 text-center">
              AI responses are for informational purposes. Consult professionals for medical advice.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
