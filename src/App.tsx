import { useEffect, useState } from 'react'
import { EventPage } from './pages/EventPage'
import { AuthPage } from './pages/AuthPage'
import { OrganizerPanelPage } from './pages/OrganizerPanelPage'
import { authService } from './services/authService'
import { tokenStorage } from './services/apiClient'
import type { AuthUserDto } from './types/api'

type AppRoute = '/' | '/login' | '/registro' | '/olvide-password' | '/panel'

const getRouteFromHash = (): AppRoute => {
  if (typeof window === 'undefined') {
    return '/'
  }

  const hash = window.location.hash
  if (!hash.startsWith('#/')) {
    return '/'
  }

  const route = hash.slice(1)
  if (route === '/login' || route === '/registro' || route === '/olvide-password' || route === '/panel') {
    return route
  }

  return '/'
}

function App() {
  const [route, setRoute] = useState<AppRoute>(getRouteFromHash)
  const [currentUser, setCurrentUser] = useState<AuthUserDto | null>(null)

  useEffect(() => {
    const loadCurrentUser = async () => {
      if (!tokenStorage.getAccessToken()) {
        setCurrentUser(null)
        return
      }

      try {
        const user = await authService.getCurrentUser()
        setCurrentUser(user)
      } catch {
        authService.logout()
        setCurrentUser(null)
      }
    }

    void loadCurrentUser()
  }, [])

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(getRouteFromHash())
    }

    window.addEventListener('hashchange', handleHashChange)
    return () => {
      window.removeEventListener('hashchange', handleHashChange)
    }
  }, [])

  const navigate = (path: AppRoute) => {
    if (path === '/') {
      window.location.hash = ''
      setRoute('/')
      return
    }

    window.location.hash = path
  }

  const handleLogout = () => {
    authService.logout()
    setCurrentUser(null)
    navigate('/')
  }

  if (route === '/login') {
    return <AuthPage mode="login" onNavigate={navigate} onAuthSuccess={setCurrentUser} />
  }

  if (route === '/registro') {
    return <AuthPage mode="register" onNavigate={navigate} onAuthSuccess={setCurrentUser} />
  }

  if (route === '/olvide-password') {
    return <AuthPage mode="forgot-password" onNavigate={navigate} onAuthSuccess={setCurrentUser} />
  }

  if (route === '/panel') {
    if (!currentUser) {
      return <AuthPage mode="login" onNavigate={navigate} onAuthSuccess={setCurrentUser} />
    }

    return <OrganizerPanelPage user={currentUser} onNavigateHome={() => navigate('/')} />
  }

  return <EventPage currentUser={currentUser} onLogout={handleLogout} />
}

export default App
