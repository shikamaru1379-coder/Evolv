// Mock data for demo mode

export const DEMO_MODE_KEY = 'evolv_demo_mode'

export const mockUsers = {
  user: {
    id: 'demo-user-1',
    email: 'demo@evolv.com',
    full_name: 'Demo User',
    role: 'user',
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop',
    bio: 'On a wellness journey to become the best version of myself.',
  },
  instructor: {
    id: 'demo-instructor-1',
    email: 'instructor@evolv.com',
    full_name: 'Dr. Sarah Chen',
    role: 'instructor',
    specialization: 'nutrition',
    avatar_url: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&h=150&fit=crop',
    bio: 'Certified nutritionist with 10+ years of experience helping clients achieve their wellness goals.',
  }
}

export const mockPosts = [
  {
    id: 'post-1',
    user_id: 'demo-user-2',
    content: 'Just completed my first 30-day yoga challenge! 🧘‍♀️ The transformation in both my flexibility and mental clarity has been incredible. Remember, consistency beats intensity every time.',
    media_url: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800',
    media_type: 'image',
    likes_count: 42,
    comments_count: 8,
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    user: {
      full_name: 'Maya Johnson',
      avatar_url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop',
      role: 'user'
    }
  },
  {
    id: 'post-2',
    user_id: 'demo-instructor-2',
    content: 'Quick tip for sustainable weight loss: Focus on adding nutritious foods rather than restricting. When you fill your plate with whole foods, processed foods naturally take a backseat. What healthy food are you adding to your diet this week?',
    likes_count: 156,
    comments_count: 23,
    created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    user: {
      full_name: 'Dr. Michael Torres',
      avatar_url: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=150&h=150&fit=crop',
      role: 'instructor'
    }
  },
  {
    id: 'post-3',
    user_id: 'demo-user-3',
    content: 'Morning meditation view ✨ Starting the day with 10 minutes of mindfulness has completely changed how I handle stress at work.',
    media_url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
    media_type: 'image',
    likes_count: 89,
    comments_count: 12,
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    user: {
      full_name: 'Alex Rivera',
      avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop',
      role: 'user'
    }
  },
  {
    id: 'post-4',
    user_id: 'demo-user-4',
    content: 'Week 8 of my fitness journey! Down 12 lbs and feeling stronger than ever. The key was finding workouts I actually enjoy. Turns out I love boxing! 🥊',
    likes_count: 234,
    comments_count: 45,
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    user: {
      full_name: 'Jordan Lee',
      avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop',
      role: 'user'
    }
  },
  {
    id: 'post-5',
    user_id: 'demo-instructor-3',
    content: 'Remember: Rest is not the opposite of productivity, it\'s the foundation of it. Your body repairs and grows stronger during recovery. How are you prioritizing rest this week?',
    likes_count: 312,
    comments_count: 67,
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    user: {
      full_name: 'Coach Emma Williams',
      avatar_url: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?w=150&h=150&fit=crop',
      role: 'instructor'
    }
  }
]

export const mockComments = {
  'post-1': [
    { id: 'c1', content: 'This is so inspiring! Starting my own challenge next week.', user: { full_name: 'Sarah M.', avatar_url: null }, created_at: new Date().toISOString() },
    { id: 'c2', content: 'Congratulations! What was the hardest part?', user: { full_name: 'Tom K.', avatar_url: null }, created_at: new Date().toISOString() },
  ]
}

export const mockProgressEntries = [
  { id: 'p1', metric_type: 'weight', value: 75.5, notes: 'Morning weight', created_at: new Date(Date.now() - 0 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'p2', metric_type: 'weight', value: 76.0, notes: '', created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'p3', metric_type: 'weight', value: 76.8, notes: '', created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'p4', metric_type: 'weight', value: 77.2, notes: '', created_at: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'p5', metric_type: 'weight', value: 78.0, notes: 'Starting weight', created_at: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'p6', metric_type: 'workout', value: 45, notes: 'Upper body day', created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'p7', metric_type: 'workout', value: 60, notes: 'Cardio + core', created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'p8', metric_type: 'steps', value: 8500, notes: '', created_at: new Date(Date.now() - 0 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'p9', metric_type: 'steps', value: 10200, notes: 'Hiking day!', created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'p10', metric_type: 'water', value: 2.5, notes: '', created_at: new Date(Date.now() - 0 * 24 * 60 * 60 * 1000).toISOString() },
]

export const mockProgressStats = {
  weight: { count: 5, average: 76.7, min: 75.5, max: 78.0, trend: 'down', latest: { value: 75.5, created_at: new Date().toISOString() } },
  workout: { count: 2, average: 52.5, min: 45, max: 60, trend: 'up', latest: { value: 45, created_at: new Date().toISOString() } },
  steps: { count: 2, average: 9350, min: 8500, max: 10200, trend: 'stable', latest: { value: 8500, created_at: new Date().toISOString() } },
  water: { count: 1, average: 2.5, min: 2.5, max: 2.5, trend: 'stable', latest: { value: 2.5, created_at: new Date().toISOString() } },
}

export const mockInstructors = [
  {
    id: 'inst-1',
    full_name: 'Dr. Sarah Chen',
    specialization: 'nutrition',
    avatar_url: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&h=150&fit=crop',
    bio: 'Certified nutritionist helping clients build sustainable eating habits for over 10 years.'
  },
  {
    id: 'inst-2',
    full_name: 'Coach Marcus Johnson',
    specialization: 'fitness',
    avatar_url: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=150&h=150&fit=crop',
    bio: 'Former athlete turned personal trainer. Specializing in strength training and body recomposition.'
  },
  {
    id: 'inst-3',
    full_name: 'Dr. Emily Rodriguez',
    specialization: 'psychology',
    avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop',
    bio: 'Clinical psychologist focusing on stress management and mindful living practices.'
  },
  {
    id: 'inst-4',
    full_name: 'Yuki Tanaka',
    specialization: 'yoga',
    avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop',
    bio: 'RYT-500 certified yoga instructor with expertise in Vinyasa and restorative practices.'
  },
  {
    id: 'inst-5',
    full_name: 'Dr. James Wilson',
    specialization: 'dermatology',
    avatar_url: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=150&h=150&fit=crop',
    bio: 'Board-certified dermatologist specializing in holistic skin health and anti-aging.'
  },
  {
    id: 'inst-6',
    full_name: 'Aria Patel',
    specialization: 'meditation',
    avatar_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop',
    bio: 'Meditation teacher trained in Buddhist mindfulness traditions. Helping busy professionals find peace.'
  }
]

export const mockClients = [
  {
    id: 'client-1',
    full_name: 'Alex Thompson',
    email: 'alex@example.com',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop',
    goal: 'Weight Loss',
    status: 'active',
    progress_entries: 12,
    message_count: 45
  },
  {
    id: 'client-2',
    full_name: 'Maria Garcia',
    email: 'maria@example.com',
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop',
    goal: 'Muscle Gain',
    status: 'active',
    progress_entries: 8,
    message_count: 32
  },
  {
    id: 'client-3',
    full_name: 'David Kim',
    email: 'david@example.com',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop',
    goal: 'General Wellness',
    status: 'active',
    progress_entries: 5,
    message_count: 18
  }
]

export const mockClientDetails = {
  'client-1': {
    id: 'client-1',
    full_name: 'Alex Thompson',
    email: 'alex@example.com',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop',
    bio: 'Software engineer looking to lose weight and build healthy habits.',
    goal: 'Weight Loss',
    status: 'active',
    progress: [
      { metric_type: 'weight', value: 82, created_at: new Date(Date.now() - 0 * 24 * 60 * 60 * 1000).toISOString() },
      { metric_type: 'weight', value: 83.5, created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() },
      { metric_type: 'weight', value: 85, created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString() },
      { metric_type: 'weight', value: 86, created_at: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString() },
    ],
    messages: [
      { sender_type: 'user', content: 'Hi! I\'ve been following the meal plan but struggling with late night snacking.', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
      { sender_type: 'ai', content: 'That\'s a common challenge! Try having a protein-rich snack around 8pm to curb late cravings. Greek yogurt or cottage cheese work great.', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
      { sender_type: 'user', content: 'Great tip! Also, should I be taking any supplements?', timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
    ]
  }
}

export const mockDashboard = {
  total_clients: 3,
  active_clients: 3,
  recent_activity: [
    { client_name: 'Alex Thompson', metric_type: 'weight', value: 82, created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString() },
    { client_name: 'Maria Garcia', metric_type: 'workout', value: 60, created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString() },
    { client_name: 'David Kim', metric_type: 'steps', value: 12000, created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() },
  ]
}

export const mockAIResponses = {
  diet: "Based on your wellness goals, I recommend focusing on whole foods, lean proteins, and plenty of vegetables. Here's a balanced approach:\n\n**Breakfast:** Start with protein-rich foods like eggs or Greek yogurt with berries\n**Lunch:** Include lean protein (chicken, fish, tofu) with complex carbs and vegetables\n**Dinner:** Focus on vegetables with moderate protein and healthy fats\n**Snacks:** Nuts, fruits, or hummus with veggies\n\nRemember to stay hydrated with at least 8 glasses of water daily. Would you like me to create a more detailed meal plan?",
  
  exercise: "For optimal results, I recommend a balanced fitness routine:\n\n**Strength Training (3x/week):**\n- Day 1: Upper body (push movements)\n- Day 2: Lower body\n- Day 3: Upper body (pull movements)\n\n**Cardio (2-3x/week):**\n- 20-30 minutes of moderate intensity\n- Mix walking, cycling, or swimming\n\n**Recovery:**\n- At least 1-2 rest days per week\n- Stretch for 10 minutes after each workout\n\nStart with 30-minute sessions and gradually increase. What's your current fitness level?",
  
  mental: "Mental wellness is crucial for overall health. Here are evidence-based strategies:\n\n**Daily Practices:**\n1. **Mindfulness meditation:** Start with 5-10 minutes daily\n2. **Gratitude journaling:** Write 3 things you're grateful for\n3. **Deep breathing:** 4-7-8 technique for stress relief\n\n**Weekly Habits:**\n- Connect with loved ones\n- Spend time in nature\n- Engage in a hobby you enjoy\n\n**Sleep Hygiene:**\n- Aim for 7-9 hours\n- Consistent sleep schedule\n- Limit screens before bed\n\nWould you like specific techniques for any of these areas?",
  
  default: "Thank you for reaching out! As your wellness advisor, I'm here to support your health journey. I can help with:\n\n• **Nutrition** - Meal planning and dietary guidance\n• **Exercise** - Workout routines and fitness tips\n• **Mental Health** - Stress management and mindfulness\n• **Sleep** - Better rest and recovery\n• **General Wellness** - Holistic health strategies\n\nWhat aspect of your wellness would you like to focus on today?"
}

export function getMockAIResponse(question) {
  const q = question.toLowerCase()
  if (q.includes('diet') || q.includes('food') || q.includes('eat') || q.includes('meal') || q.includes('nutrition') || q.includes('weight loss')) {
    return mockAIResponses.diet
  }
  if (q.includes('exercise') || q.includes('workout') || q.includes('fitness') || q.includes('gym') || q.includes('training')) {
    return mockAIResponses.exercise
  }
  if (q.includes('stress') || q.includes('mental') || q.includes('anxiety') || q.includes('sleep') || q.includes('meditation') || q.includes('mindful')) {
    return mockAIResponses.mental
  }
  return mockAIResponses.default
}

export function isDemoMode() {
  return localStorage.getItem(DEMO_MODE_KEY) === 'true'
}

export function setDemoMode(enabled) {
  if (enabled) {
    localStorage.setItem(DEMO_MODE_KEY, 'true')
  } else {
    localStorage.removeItem(DEMO_MODE_KEY)
  }
}
