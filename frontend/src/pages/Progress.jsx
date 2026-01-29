import { useState, useEffect } from 'react'
import { progressAPI } from '@/lib/api'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'
import { Spinner, LoadingScreen } from '@/components/ui/Spinner'
import { toast } from '@/store/toastStore'
import { formatDate } from '@/lib/utils'
import { mockProgressEntries, mockProgressStats, isDemoMode } from '@/lib/mockData'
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
  TrendingUp,
  TrendingDown,
  Plus,
  Scale,
  Ruler,
  Activity,
  Target,
  Calendar,
} from 'lucide-react'

const metricTypes = [
  { value: 'weight', label: 'Weight (kg)', icon: Scale },
  { value: 'body_fat', label: 'Body Fat (%)', icon: Ruler },
  { value: 'workout', label: 'Workout Duration (min)', icon: Activity },
  { value: 'steps', label: 'Daily Steps', icon: Activity },
  { value: 'calories', label: 'Calories', icon: Target },
  { value: 'water', label: 'Water Intake (L)', icon: Target },
]

function StatCard({ title, value, trend, icon: Icon }) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-heading font-semibold mt-1">{value}</p>
          </div>
          <div className="flex items-center gap-2">
            {trend && (
              <span className={`text-sm ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                {trend === 'up' ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
              </span>
            )}
            <div className="p-3 bg-primary-50 rounded-xl">
              <Icon className="h-6 w-6 text-primary" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function AddProgressForm({ onSuccess }) {
  const [formData, setFormData] = useState({
    metric_type: '',
    value: '',
    notes: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.metric_type || !formData.value) return

    setIsSubmitting(true)
    try {
      await progressAPI.addProgress({
        metric_type: formData.metric_type,
        value: parseFloat(formData.value),
        notes: formData.notes,
      })
      toast.success('Progress saved!', 'Your progress has been recorded.')
      setFormData({ metric_type: '', value: '', notes: '' })
      onSuccess()
    } catch (error) {
      toast.error('Error', 'Could not save progress')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5" /> Log Progress
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Metric Type</Label>
              <Select
                value={formData.metric_type}
                onValueChange={(value) => setFormData({ ...formData, metric_type: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select metric" />
                </SelectTrigger>
                <SelectContent>
                  {metricTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Value</Label>
              <Input
                type="number"
                step="0.01"
                value={formData.value}
                onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                placeholder="Enter value"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Notes (optional)</Label>
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="How are you feeling? Any observations?"
              className="min-h-[80px]"
            />
          </div>
          <Button type="submit" disabled={isSubmitting || !formData.metric_type || !formData.value}>
            {isSubmitting ? <Spinner size="sm" className="mr-2" /> : null}
            Save Progress
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

function ProgressChart({ data, metricType }) {
  if (!data || data.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center text-muted-foreground">
        No data available for this metric
      </div>
    )
  }

  const chartData = data
    .filter(entry => entry.metric_type === metricType)
    .slice(-30)
    .reverse()
    .map(entry => ({
      date: new Date(entry.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      value: entry.value,
    }))

  if (chartData.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center text-muted-foreground">
        No data available for this metric
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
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

function ProgressHistory({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No progress entries yet. Start logging your progress!
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {data.slice(0, 20).map((entry) => {
        const metric = metricTypes.find(m => m.value === entry.metric_type)
        const Icon = metric?.icon || Activity
        
        return (
          <div
            key={entry.id}
            className="flex items-center gap-4 p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors"
          >
            <div className="p-2 bg-primary-50 rounded-lg">
              <Icon className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">{metric?.label || entry.metric_type}</p>
              <p className="text-xs text-muted-foreground">{formatDate(entry.created_at)}</p>
            </div>
            <div className="text-right">
              <p className="font-heading text-xl font-semibold">{entry.value}</p>
              {entry.notes && (
                <p className="text-xs text-muted-foreground truncate max-w-[150px]">
                  {entry.notes}
                </p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function Progress() {
  const [entries, setEntries] = useState([])
  const [stats, setStats] = useState({})
  const [loading, setLoading] = useState(true)
  const [selectedMetric, setSelectedMetric] = useState('weight')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    // Use mock data in demo mode
    if (isDemoMode()) {
      setEntries(mockProgressEntries)
      setStats(mockProgressStats)
      setLoading(false)
      return
    }
    
    try {
      const [entriesRes, statsRes] = await Promise.all([
        progressAPI.getProgress(),
        progressAPI.getStats(),
      ])
      setEntries(entriesRes.data)
      setStats(statsRes.data)
    } catch (error) {
      toast.error('Error', 'Could not load progress data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <LoadingScreen message="Loading progress..." />
  }

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="heading-2 mb-8">Progress Tracking</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Entries"
          value={entries.length}
          icon={Calendar}
        />
        {Object.entries(stats).slice(0, 3).map(([key, data]) => {
          const metric = metricTypes.find(m => m.value === key)
          return (
            <StatCard
              key={key}
              title={metric?.label || key}
              value={data.latest?.value || '-'}
              trend={data.trend}
              icon={metric?.icon || Activity}
            />
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Add Progress Form */}
        <div className="lg:col-span-1">
          <AddProgressForm onSuccess={loadData} />
        </div>

        {/* Charts and History */}
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-6">
              <Tabs defaultValue="chart">
                <div className="flex items-center justify-between mb-6">
                  <TabsList>
                    <TabsTrigger value="chart">Chart</TabsTrigger>
                    <TabsTrigger value="history">History</TabsTrigger>
                  </TabsList>
                  
                  <Select value={selectedMetric} onValueChange={setSelectedMetric}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {metricTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <TabsContent value="chart">
                  <ProgressChart data={entries} metricType={selectedMetric} />
                </TabsContent>

                <TabsContent value="history">
                  <ProgressHistory data={entries.filter(e => e.metric_type === selectedMetric)} />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
