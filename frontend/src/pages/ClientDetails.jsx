import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { instructorAPI } from '@/lib/api'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { UserAvatar } from '@/components/ui/Avatar'
import { Spinner, LoadingScreen } from '@/components/ui/Spinner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'
import { toast } from '@/store/toastStore'
import { formatDate } from '@/lib/utils'
import { mockClientDetails, isDemoMode } from '@/lib/mockData'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import {
  ArrowLeft,
  Mail,
  Target,
  TrendingUp,
  MessageSquare,
  Activity,
  Sparkles,
  Bot,
} from 'lucide-react'

function ProgressChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="h-[200px] flex items-center justify-center text-muted-foreground">
        No progress data available
      </div>
    )
  }

  const chartData = data.slice(0, 10).reverse().map(entry => ({
    date: new Date(entry.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    value: entry.value,
    type: entry.metric_type,
  }))

  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
        <Tooltip
          contentStyle={{
            backgroundColor: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '0.5rem',
          }}
        />
        <Line
          type="monotone"
          dataKey="value"
          stroke="hsl(var(--primary))"
          strokeWidth={2}
          dot={{ fill: 'hsl(var(--primary))' }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

function MessageHistory({ messages }) {
  if (!messages || messages.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No messages yet
      </div>
    )
  }

  return (
    <div className="space-y-3 max-h-[400px] overflow-y-auto">
      {messages.map((message, index) => (
        <div
          key={index}
          className={`p-3 rounded-xl ${
            message.sender_type === 'user'
              ? 'bg-primary-50 ml-8'
              : 'bg-muted/50 mr-8'
          }`}
        >
          <p className="text-xs text-muted-foreground mb-1">
            {message.sender_type === 'user' ? 'Client' : 'AI'} · {formatDate(message.timestamp)}
          </p>
          <p className="text-sm">{message.content}</p>
        </div>
      ))}
    </div>
  )
}

function AIAnalysis({ clientId }) {
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)

  const runAnalysis = async () => {
    setLoading(true)
    
    // Use mock analysis in demo mode
    if (isDemoMode()) {
      await new Promise(resolve => setTimeout(resolve, 1500))
      setAnalysis({
        client_id: clientId,
        analysis: `## Client Progress Summary

**Overall Assessment:** Good progress with consistent engagement.

### Key Observations:
- Weight has decreased by 4 kg over the past month (86 → 82 kg)
- Consistent communication and question-asking behavior
- Shows motivation to learn about nutrition and supplementation

### Patterns Identified:
1. **Late-night snacking challenge** - Client mentioned struggling with evening cravings
2. **Protein timing interest** - Asking about supplements suggests readiness for optimization
3. **Steady weight loss pace** - Losing approximately 1 kg/week (healthy range)

### Recommendations:
1. Introduce structured evening snack protocol (protein-rich, 8pm timing)
2. Consider adding progress photos to track body composition changes
3. Schedule a check-in call to discuss supplement strategy
4. Set a goal for next month: reach 80 kg

### Predicted Timeline:
At current pace, client should reach goal weight of 75 kg in approximately **7 weeks**.`,
        message_count: 3,
        progress_count: 4
      })
      setLoading(false)
      return
    }
    
    try {
      const response = await instructorAPI.analyzeClient(clientId)
      setAnalysis(response.data)
    } catch (error) {
      toast.error('Error', 'Could not generate analysis')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      {!analysis ? (
        <div className="text-center py-8">
          <div className="p-4 bg-primary-50 rounded-full w-fit mx-auto mb-4">
            <Bot className="h-8 w-8 text-primary" />
          </div>
          <h3 className="font-heading text-lg font-semibold mb-2">
            AI Client Analysis
          </h3>
          <p className="text-sm text-muted-foreground mb-4 max-w-md mx-auto">
            Get AI-powered insights about this client's progress, patterns, and recommendations.
          </p>
          <Button onClick={runAnalysis} disabled={loading}>
            {loading ? (
              <Spinner size="sm" className="mr-2" />
            ) : (
              <Sparkles className="h-4 w-4 mr-2" />
            )}
            Generate Analysis
          </Button>
        </div>
      ) : (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Bot className="h-5 w-5 text-primary" />
            <h3 className="font-medium">AI Analysis</h3>
          </div>
          <div className="bg-muted/30 rounded-xl p-4 whitespace-pre-wrap text-sm">
            {analysis.analysis}
          </div>
          <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
            <span>Messages analyzed: {analysis.message_count}</span>
            <span>Progress entries: {analysis.progress_count}</span>
          </div>
          <Button
            variant="outline"
            onClick={runAnalysis}
            disabled={loading}
            className="mt-4"
          >
            {loading ? <Spinner size="sm" className="mr-2" /> : null}
            Regenerate
          </Button>
        </div>
      )}
    </div>
  )
}

export default function ClientDetails() {
  const { clientId } = useParams()
  const [client, setClient] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadClient()
  }, [clientId])

  const loadClient = async () => {
    // Use mock data in demo mode
    if (isDemoMode()) {
      const mockClient = mockClientDetails[clientId] || mockClientDetails['client-1']
      setClient(mockClient)
      setLoading(false)
      return
    }
    
    try {
      const response = await instructorAPI.getClientDetails(clientId)
      setClient(response.data)
    } catch (error) {
      toast.error('Error', 'Could not load client details')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <LoadingScreen message="Loading client details..." />
  }

  if (!client) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <p className="text-muted-foreground mb-4">Client not found</p>
        <Button asChild variant="outline">
          <Link to="/dashboard">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back button */}
      <Button asChild variant="ghost" className="mb-6">
        <Link to="/dashboard">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Link>
      </Button>

      {/* Client Header */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-start gap-6">
            <UserAvatar user={client} size="xl" />
            <div className="flex-1">
              <h1 className="heading-3 mb-1">{client.full_name}</h1>
              <p className="flex items-center gap-2 text-muted-foreground">
                <Mail className="h-4 w-4" />
                {client.email}
              </p>
              {client.goal && (
                <p className="flex items-center gap-2 text-primary mt-2">
                  <Target className="h-4 w-4" />
                  {client.goal}
                </p>
              )}
              {client.bio && (
                <p className="text-sm text-muted-foreground mt-3">{client.bio}</p>
              )}
            </div>
            <div className="text-right">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                client.status === 'active'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-700'
              }`}>
                {client.status || 'Active'}
              </span>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-border/50">
            <div className="text-center">
              <p className="text-2xl font-heading font-semibold text-primary">
                {client.progress?.length || 0}
              </p>
              <p className="text-sm text-muted-foreground">Progress Entries</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-heading font-semibold text-primary">
                {client.messages?.length || 0}
              </p>
              <p className="text-sm text-muted-foreground">Messages</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-heading font-semibold text-primary">-</p>
              <p className="text-sm text-muted-foreground">Sessions</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs for Progress, Messages, Analysis */}
      <Card>
        <CardContent className="p-6">
          <Tabs defaultValue="progress">
            <TabsList className="mb-6">
              <TabsTrigger value="progress">
                <TrendingUp className="h-4 w-4 mr-2" />
                Progress
              </TabsTrigger>
              <TabsTrigger value="messages">
                <MessageSquare className="h-4 w-4 mr-2" />
                Messages
              </TabsTrigger>
              <TabsTrigger value="analysis">
                <Sparkles className="h-4 w-4 mr-2" />
                AI Analysis
              </TabsTrigger>
            </TabsList>

            <TabsContent value="progress">
              <div className="mb-6">
                <h3 className="font-medium mb-4">Progress Chart</h3>
                <ProgressChart data={client.progress} />
              </div>
              
              {client.progress && client.progress.length > 0 && (
                <div>
                  <h3 className="font-medium mb-4">Recent Entries</h3>
                  <div className="space-y-2">
                    {client.progress.slice(0, 5).map((entry, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 rounded-lg bg-muted/30"
                      >
                        <div className="flex items-center gap-3">
                          <Activity className="h-4 w-4 text-primary" />
                          <div>
                            <p className="font-medium text-sm capitalize">
                              {entry.metric_type?.replace('_', ' ')}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatDate(entry.created_at)}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-heading text-lg font-semibold">
                            {entry.value}
                          </p>
                          {entry.notes && (
                            <p className="text-xs text-muted-foreground truncate max-w-[150px]">
                              {entry.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="messages">
              <MessageHistory messages={client.messages} />
            </TabsContent>

            <TabsContent value="analysis">
              <AIAnalysis clientId={clientId} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
