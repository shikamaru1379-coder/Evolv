import { useState, useEffect } from 'react'
import { usersAPI } from '@/lib/api'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { UserAvatar } from '@/components/ui/Avatar'
import { LoadingScreen } from '@/components/ui/Spinner'
import { toast } from '@/store/toastStore'
import { mockInstructors, isDemoMode } from '@/lib/mockData'
import { Search, Award, Star } from 'lucide-react'

const specializationIcons = {
  yoga: '🧘',
  nutrition: '🥗',
  fitness: '💪',
  psychology: '🧠',
  dermatology: '✨',
  meditation: '🕯️',
  other: '⭐',
}

function InstructorCard({ instructor }) {
  return (
    <Card className="hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-pointer">
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <UserAvatar user={instructor} size="lg" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-heading text-lg font-semibold truncate">
                {instructor.full_name}
              </h3>
              <Award className="h-4 w-4 text-primary shrink-0" />
            </div>
            {instructor.specialization && (
              <p className="text-sm text-primary capitalize mt-1">
                {specializationIcons[instructor.specialization] || '⭐'}{' '}
                {instructor.specialization.replace('_', ' ')}
              </p>
            )}
            {instructor.bio && (
              <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                {instructor.bio}
              </p>
            )}
            <div className="flex items-center gap-1 mt-3 text-sm text-muted-foreground">
              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
              <span>4.9</span>
              <span className="mx-1">·</span>
              <span>Verified Professional</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function Instructors() {
  const [instructors, setInstructors] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    loadInstructors()
  }, [])

  const loadInstructors = async () => {
    // Use mock data in demo mode
    if (isDemoMode()) {
      setInstructors(mockInstructors)
      setLoading(false)
      return
    }
    
    try {
      const response = await usersAPI.getInstructors()
      setInstructors(response.data)
    } catch (error) {
      toast.error('Error', 'Could not load instructors')
    } finally {
      setLoading(false)
    }
  }

  const filteredInstructors = instructors.filter((instructor) => {
    const query = searchQuery.toLowerCase()
    return (
      instructor.full_name?.toLowerCase().includes(query) ||
      instructor.specialization?.toLowerCase().includes(query)
    )
  })

  if (loading) {
    return <LoadingScreen message="Loading instructors..." />
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="heading-2 mb-2">Certified Instructors</h1>
        <p className="text-muted-foreground">
          Connect with verified wellness professionals
        </p>
      </div>

      {/* Search */}
      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name or specialization..."
          className="pl-12"
          data-testid="instructor-search"
        />
      </div>

      {/* Instructors Grid */}
      {filteredInstructors.length === 0 ? (
        <Card className="p-12 text-center">
          {instructors.length === 0 ? (
            <>
              <p className="text-muted-foreground mb-2">No instructors available yet</p>
              <p className="text-sm text-muted-foreground">
                Check back soon for verified wellness professionals
              </p>
            </>
          ) : (
            <>
              <p className="text-muted-foreground mb-2">No instructors found</p>
              <p className="text-sm text-muted-foreground">
                Try adjusting your search terms
              </p>
            </>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredInstructors.map((instructor) => (
            <InstructorCard key={instructor.id} instructor={instructor} />
          ))}
        </div>
      )}

      {/* Stats */}
      <Card className="mt-8">
        <CardContent className="p-6">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-3xl font-heading font-semibold text-primary">
                {instructors.length}
              </p>
              <p className="text-sm text-muted-foreground">Certified Instructors</p>
            </div>
            <div>
              <p className="text-3xl font-heading font-semibold text-primary">7</p>
              <p className="text-sm text-muted-foreground">Specializations</p>
            </div>
            <div>
              <p className="text-3xl font-heading font-semibold text-primary">4.9</p>
              <p className="text-sm text-muted-foreground">Average Rating</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
