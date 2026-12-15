import { BrowserRouter, Link, NavLink, Route, Routes } from 'react-router'
import { CurrentUserProvider, UserPicker } from './auth/UserProvider'
import ProfilePage from './pages/ProfilePage'
import TrailDetailPage from './pages/TrailDetailPage'
import TrailsPage from './pages/TrailsPage'

// Layout (header) + routes. React Router picks the page by the URL in the browser,
// without asking the server for a new HTML page (client-side routing).
export default function App() {
  return (
    <CurrentUserProvider>
      <BrowserRouter>
        <header className="app-header">
          <Link to="/" className="app-title">
            Pohodniški načrtovalec
          </Link>
          <nav className="app-nav">
            <NavLink to="/" end>
              Poti
            </NavLink>
            <NavLink to="/profil">Moj profil</NavLink>
          </nav>
          <UserPicker />
        </header>
        <main className="app-main">
          <Routes>
            <Route path="/" element={<TrailsPage />} />
            {/* :trailId is a URL parameter: /poti/6f1c… → useParams() gives { trailId: "6f1c…" } */}
            <Route path="/poti/:trailId" element={<TrailDetailPage />} />
            <Route path="/profil" element={<ProfilePage />} />
            <Route path="*" element={<p>Ta stran ne obstaja.</p>} />
          </Routes>
        </main>
      </BrowserRouter>
    </CurrentUserProvider>
  )
}
