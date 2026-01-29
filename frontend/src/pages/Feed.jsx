import { useState, useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'
import { postsAPI } from '@/lib/api'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Textarea } from '@/components/ui/Textarea'
import { UserAvatar } from '@/components/ui/Avatar'
import { Spinner, LoadingScreen } from '@/components/ui/Spinner'
import { toast } from '@/store/toastStore'
import { formatDate, formatNumber } from '@/lib/utils'
import { mockPosts, mockComments, isDemoMode } from '@/lib/mockData'
import {
  Heart,
  MessageCircle,
  Share2,
  Image,
  Video,
  Send,
  Play,
} from 'lucide-react'

function PostCard({ post, onLike }) {
  const [liked, setLiked] = useState(false)
  const [likesCount, setLikesCount] = useState(post.likes_count || 0)
  const [showComments, setShowComments] = useState(false)
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [loadingComments, setLoadingComments] = useState(false)

  const handleLike = async () => {
    try {
      if (liked) {
        await postsAPI.unlikePost(post.id)
        setLikesCount(prev => prev - 1)
      } else {
        await postsAPI.likePost(post.id)
        setLikesCount(prev => prev + 1)
      }
      setLiked(!liked)
    } catch (error) {
      toast.error('Error', 'Could not update like')
    }
  }

  const loadComments = async () => {
    if (comments.length > 0) return
    setLoadingComments(true)
    try {
      const response = await postsAPI.getComments(post.id)
      setComments(response.data)
    } catch (error) {
      toast.error('Error', 'Could not load comments')
    } finally {
      setLoadingComments(false)
    }
  }

  const handleComment = async (e) => {
    e.preventDefault()
    if (!newComment.trim()) return

    try {
      const response = await postsAPI.addComment(post.id, { content: newComment })
      setComments([...comments, response.data])
      setNewComment('')
    } catch (error) {
      toast.error('Error', 'Could not add comment')
    }
  }

  const toggleComments = () => {
    if (!showComments) {
      loadComments()
    }
    setShowComments(!showComments)
  }

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow" data-testid="post-card">
      <CardContent className="p-0">
        {/* Header */}
        <div className="flex items-center gap-3 p-4">
          <UserAvatar user={post.user} size="md" />
          <div className="flex-1">
            <p className="font-medium text-sm">{post.user?.full_name}</p>
            <p className="text-xs text-muted-foreground capitalize">
              {post.user?.role} · {formatDate(post.created_at)}
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="px-4 pb-3">
          <p className="text-sm whitespace-pre-wrap">{post.content}</p>
        </div>

        {/* Media */}
        {post.media_url && (
          <div className="relative">
            {post.media_type === 'video' || post.media_type === 'reel' ? (
              <div className="relative aspect-video bg-black">
                <video
                  src={post.media_url}
                  controls
                  className="w-full h-full object-contain"
                />
                {post.media_type === 'reel' && (
                  <div className="absolute top-3 right-3 bg-black/50 px-2 py-1 rounded-full flex items-center gap-1">
                    <Play className="h-3 w-3 text-white" />
                    <span className="text-xs text-white">Reel</span>
                  </div>
                )}
              </div>
            ) : (
              <img
                src={post.media_url}
                alt="Post media"
                className="w-full object-cover max-h-[500px]"
              />
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-1 p-4 border-t border-border/50">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLike}
            className={liked ? 'text-red-500' : ''}
            data-testid="like-button"
          >
            <Heart className={`h-5 w-5 mr-1 ${liked ? 'fill-current' : ''}`} />
            {formatNumber(likesCount)}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleComments}
            data-testid="comment-button"
          >
            <MessageCircle className="h-5 w-5 mr-1" />
            {formatNumber(post.comments_count || 0)}
          </Button>
          <Button variant="ghost" size="sm">
            <Share2 className="h-5 w-5" />
          </Button>
        </div>

        {/* Comments Section */}
        {showComments && (
          <div className="border-t border-border/50 p-4 space-y-4">
            {loadingComments ? (
              <div className="flex justify-center py-4">
                <Spinner size="sm" />
              </div>
            ) : (
              <>
                {comments.map((comment) => (
                  <div key={comment.id} className="flex gap-3">
                    <UserAvatar user={comment.user} size="sm" />
                    <div className="flex-1 bg-muted rounded-xl p-3">
                      <p className="font-medium text-xs">{comment.user?.full_name}</p>
                      <p className="text-sm mt-1">{comment.content}</p>
                    </div>
                  </div>
                ))}
              </>
            )}
            
            {/* Add comment */}
            <form onSubmit={handleComment} className="flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 h-10 rounded-full border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <Button type="submit" size="icon" className="h-10 w-10">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function CreatePost({ onPostCreated }) {
  const { user } = useAuthStore()
  const [content, setContent] = useState('')
  const [mediaUrl, setMediaUrl] = useState('')
  const [mediaType, setMediaType] = useState('')
  const [showMediaInput, setShowMediaInput] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!content.trim()) return

    setIsSubmitting(true)
    try {
      const response = await postsAPI.createPost({
        content,
        media_url: mediaUrl || null,
        media_type: mediaType || null,
      })
      setContent('')
      setMediaUrl('')
      setMediaType('')
      setShowMediaInput(false)
      onPostCreated(response.data)
      toast.success('Posted!', 'Your post has been shared.')
    } catch (error) {
      toast.error('Error', 'Could not create post')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="mb-6" data-testid="create-post">
      <CardContent className="p-4">
        <form onSubmit={handleSubmit}>
          <div className="flex gap-3">
            <UserAvatar user={user} size="md" />
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share your wellness journey..."
              className="flex-1 min-h-[80px]"
              data-testid="post-content"
            />
          </div>

          {showMediaInput && (
            <div className="mt-4 space-y-3">
              <input
                type="url"
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                placeholder="Enter media URL"
                className="w-full h-10 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={mediaType === 'image' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setMediaType('image')}
                >
                  <Image className="h-4 w-4 mr-1" /> Image
                </Button>
                <Button
                  type="button"
                  variant={mediaType === 'video' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setMediaType('video')}
                >
                  <Video className="h-4 w-4 mr-1" /> Video
                </Button>
                <Button
                  type="button"
                  variant={mediaType === 'reel' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setMediaType('reel')}
                >
                  <Play className="h-4 w-4 mr-1" /> Reel
                </Button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/50">
            <div className="flex gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowMediaInput(!showMediaInput)}
              >
                <Image className="h-4 w-4 mr-1" /> Media
              </Button>
            </div>
            <Button
              type="submit"
              disabled={!content.trim() || isSubmitting}
              data-testid="post-submit"
            >
              {isSubmitting ? <Spinner size="sm" className="mr-2" /> : null}
              Post
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

export default function Feed() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const { isDemoMode: isDemo } = useAuthStore()

  useEffect(() => {
    loadPosts()
  }, [])

  const loadPosts = async () => {
    // Use mock data in demo mode
    if (isDemoMode()) {
      setPosts(mockPosts)
      setLoading(false)
      return
    }
    
    try {
      const response = await postsAPI.getPosts({ limit: 50 })
      setPosts(response.data)
    } catch (error) {
      toast.error('Error', 'Could not load posts')
    } finally {
      setLoading(false)
    }
  }

  const handlePostCreated = (newPost) => {
    setPosts([newPost, ...posts])
  }

  if (loading) {
    return <LoadingScreen message="Loading feed..." />
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="heading-2">Social Feed</h1>
        {isDemo && (
          <span className="px-3 py-1 bg-secondary/20 text-secondary-700 text-xs font-medium rounded-full">
            Demo Mode
          </span>
        )}
      </div>
      
      <CreatePost onPostCreated={handlePostCreated} />

      <div className="space-y-6">
        {posts.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground mb-4">No posts yet</p>
            <p className="text-sm text-muted-foreground">
              Be the first to share your wellness journey!
            </p>
          </Card>
        ) : (
          posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))
        )}
      </div>
    </div>
  )
}
