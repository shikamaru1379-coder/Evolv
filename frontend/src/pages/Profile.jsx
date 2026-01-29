import { useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
import { UserAvatar } from '@/components/ui/Avatar'
import { Spinner } from '@/components/ui/Spinner'
import { toast } from '@/store/toastStore'
import {
  User,
  Mail,
  Briefcase,
  Save,
  Camera,
} from 'lucide-react'

export default function Profile() {
  const { user, updateProfile, isLoading } = useAuthStore()
  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    bio: user?.bio || '',
    avatar_url: user?.avatar_url || '',
  })
  const [isEditing, setIsEditing] = useState(false)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const result = await updateProfile(formData)
    
    if (result.success) {
      toast.success('Profile updated', 'Your profile has been updated successfully.')
      setIsEditing(false)
    } else {
      toast.error('Error', result.error)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="heading-2 mb-8">Profile</h1>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" /> Account Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Avatar Section */}
            <div className="flex items-center gap-6">
              <div className="relative">
                <UserAvatar user={{ ...user, avatar_url: formData.avatar_url }} size="xl" />
                {isEditing && (
                  <div className="absolute bottom-0 right-0 p-1.5 bg-primary rounded-full text-white">
                    <Camera className="h-4 w-4" />
                  </div>
                )}
              </div>
              <div>
                <h3 className="font-heading text-xl font-semibold">{user?.full_name}</h3>
                <p className="text-muted-foreground capitalize">{user?.role}</p>
                {user?.specialization && (
                  <p className="text-sm text-primary mt-1 capitalize">{user?.specialization}</p>
                )}
              </div>
            </div>

            {isEditing && (
              <div className="space-y-2">
                <Label htmlFor="avatar_url">Avatar URL</Label>
                <Input
                  id="avatar_url"
                  name="avatar_url"
                  type="url"
                  value={formData.avatar_url}
                  onChange={handleChange}
                  placeholder="https://example.com/avatar.jpg"
                />
              </div>
            )}

            {/* Full Name */}
            <div className="space-y-2">
              <Label htmlFor="full_name">Full Name</Label>
              <Input
                id="full_name"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                disabled={!isEditing}
                data-testid="profile-name"
              />
            </div>

            {/* Email (read-only) */}
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="h-4 w-4" /> Email
              </Label>
              <Input
                id="email"
                value={user?.email || ''}
                disabled
                className="bg-muted"
              />
            </div>

            {/* Role (read-only) */}
            <div className="space-y-2">
              <Label htmlFor="role" className="flex items-center gap-2">
                <Briefcase className="h-4 w-4" /> Account Type
              </Label>
              <Input
                id="role"
                value={user?.role === 'instructor' ? 'Certified Instructor' : 'Wellness Seeker'}
                disabled
                className="bg-muted capitalize"
              />
            </div>

            {/* Bio */}
            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                disabled={!isEditing}
                placeholder="Tell us about yourself and your wellness journey..."
                className="min-h-[100px]"
                data-testid="profile-bio"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              {isEditing ? (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setFormData({
                        full_name: user?.full_name || '',
                        bio: user?.bio || '',
                        avatar_url: user?.avatar_url || '',
                      })
                      setIsEditing(false)
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? (
                      <Spinner size="sm" className="mr-2" />
                    ) : (
                      <Save className="h-4 w-4 mr-2" />
                    )}
                    Save Changes
                  </Button>
                </>
              ) : (
                <Button type="button" onClick={() => setIsEditing(true)}>
                  Edit Profile
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Account Stats */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Account Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-muted/30 rounded-xl">
              <p className="text-2xl font-heading font-semibold text-primary">-</p>
              <p className="text-sm text-muted-foreground">Posts</p>
            </div>
            <div className="text-center p-4 bg-muted/30 rounded-xl">
              <p className="text-2xl font-heading font-semibold text-primary">-</p>
              <p className="text-sm text-muted-foreground">Progress Entries</p>
            </div>
            <div className="text-center p-4 bg-muted/30 rounded-xl">
              <p className="text-2xl font-heading font-semibold text-primary">-</p>
              <p className="text-sm text-muted-foreground">AI Chats</p>
            </div>
            <div className="text-center p-4 bg-muted/30 rounded-xl">
              <p className="text-2xl font-heading font-semibold text-primary">-</p>
              <p className="text-sm text-muted-foreground">Days Active</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
