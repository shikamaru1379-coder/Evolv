import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { instructorAPI } from '@/lib/api'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { UserAvatar } from '@/components/ui/Avatar'
import { Spinner, LoadingScreen } from '@/components/ui/Spinner'
import { toast } from '@/store/toastStore'
import { formatDate } from '@/lib/utils'
import { mockClients, mockDashboard, isDemoMode } from '@/lib/mockData'
import {
  Users,
  TrendingUp,
  MessageSquare,
  Calendar,
  Plus,
  ChevronRight,
  Activity,
  UserPlus,
  BarChart3,
} from 'lucide-react'

function StatCard({ title, value, icon: Icon, trend }) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-3xl font-heading font-semibold mt-1">{value}</p>
            {trend && (
              <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                {trend}
              </p>
            )}
          </div>
          <div className="p-4 bg-primary-50 rounded-2xl">
            <Icon className="h-8 w-8 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function ClientCard({ client }) {
  return (
    <Link
      to={`/client/${client.id}`}
      className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border/50 hover:shadow-md hover:-translate-y-0.5 transition-all"
      data-testid="client-card"
    >
      <UserAvatar user={client} size="md" />
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate">{client.full_name}</p>
        <p className="text-sm text-muted-foreground truncate">{client.email}</p>
        {client.goal && (
          <p className="text-xs text-primary mt-1 capitalize">{client.goal}</p>
        )}
      </div>
      <div className="text-right shrink-0">
        <p className="text-sm font-medium">{client.progress_entries || 0}</p>
        <p className="text-xs text-muted-foreground">Entries</p>
      </div>
      <ChevronRight className="h-5 w-5 text-muted-foreground" />
    </Link>
  )
}

function AddClientDialog({ onSuccess }) {
  const [email, setEmail] = useState('')
  const [goal, setGoal] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email) return

    setIsSubmitting(true)
    try {
      await instructorAPI.addClient({ email, goal })
      toast.success('Client added', 'Client has been added to your list.')
      setEmail('')
      setGoal('')
      setIsOpen(false)
      onSuccess()
    } catch (error) {
      toast.error('Error', error.response?.data?.error || 'Could not add client')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) {
    return (
      <Button onClick={() => setIsOpen(true)} data-testid="add-client-button">
        <UserPlus className="h-4 w-4 mr-2" />
        Add Client
      </Button>
    )
  }

  return (
    <Card>
      <CardContent className="p-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="client-email">Client Email</Label>
            <Input
              id="client-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="client@example.com"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="client-goal">Goal (optional)</Label>
            <Input
              id="client-goal"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g., Weight Loss, Muscle Gain"
            />
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Spinner size="sm" className="mr-2" />}
              Add Client
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

function RecentActivity({ activity }) {
  if (!activity || activity.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No recent activity
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {activity.map((item, index) => (
        <div
          key={index}
          className="flex items-center gap-3 p-3 rounded-lg bg-muted/30"
        >
          <div className="p-2 bg-primary-50 rounded-lg">
            <Activity className="h-4 w-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              {item.client_name || 'Client'}
            </p>
            <p className="text-xs text-muted-foreground">
              {item.metric_type}: {item.value}
            </p>
          </div>
          <p className="text-xs text-muted-foreground shrink-0">
            {formatDate(item.created_at)}
          </p>
        </div>
      ))}
    </div>
  )
}

export default function InstructorDashboard() {
  const { user } = useAuthStore()
  const [clients, setClients] = useState([])
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    // Use mock data in demo mode
    if (isDemoMode()) {
      setClients(mockClients)
      setDashboard(mockDashboard)
      setLoading(false)
      return
    }
    
    try {
      const [clientsRes, dashboardRes] = await Promise.all([
        instructorAPI.getClients(),
        instructorAPI.getDashboard(),
      ])
      setClients(clientsRes.data)
      setDashboard(dashboardRes.data)
    } catch (error) {
      toast.error('Error', 'Could not load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <LoadingScreen message="Loading dashboard..." />
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="heading-2 mb-2">Instructor Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {user?.full_name}. Manage your clients and track their progress.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Clients"
          value={dashboard?.total_clients || 0}
          icon={Users}
        />
        <StatCard
          title="Active Clients"
          value={dashboard?.active_clients || 0}
          icon={Activity}
          trend="+2 this week"
        />
        <StatCard
          title="Messages"
          value="-"
          icon={MessageSquare}
        />
        <StatCard
          title="Sessions"
          value="-"
          icon={Calendar}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Clients List */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" /> Clients
              </CardTitle>
              <AddClientDialog onSuccess={loadData} />
            </CardHeader>
            <CardContent>
              {clients.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-2">No clients yet</p>
                  <p className="text-sm text-muted-foreground">
                    Add your first client to get started
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {clients.map((client) => (
                    <ClientCard key={client.id} client={client} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" /> Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RecentActivity activity={dashboard?.recent_activity} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
