# Evolv Frontend

React + Vite frontend for the Evolv wellness platform.

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── components/
│   └── ui/           # Reusable UI components (Button, Card, Input, etc.)
├── layouts/
│   ├── AuthLayout.jsx    # Layout for login/register pages
│   └── MainLayout.jsx    # Main app layout with sidebar navigation
├── pages/
│   ├── Login.jsx         # Login page
│   ├── Register.jsx      # Registration page
│   ├── Feed.jsx          # Social feed with posts
│   ├── AIChat.jsx        # AI wellness advisor chat
│   ├── Progress.jsx      # Progress tracking with charts
│   ├── Profile.jsx       # User profile management
│   ├── Instructors.jsx   # Instructor discovery
│   ├── InstructorDashboard.jsx  # Instructor client management
│   └── ClientDetails.jsx # Detailed client view for instructors
├── store/
│   ├── authStore.js      # Authentication state (Zustand)
│   └── toastStore.js     # Toast notifications state
├── lib/
│   ├── api.js            # Axios API client
│   └── utils.js          # Utility functions
├── App.jsx               # Main app with routing
├── main.jsx              # Entry point
└── index.css             # Global styles and CSS variables
```

## Environment Variables

Create a `.env` file:

```
VITE_API_URL=http://localhost:5000
```

## Key Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark Mode Ready**: CSS variables support dark mode
- **Accessible**: Built with Radix UI primitives
- **Type-Safe API**: Axios with interceptors for auth
