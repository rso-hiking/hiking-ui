import { BrowserRouter, Link, Route, Routes } from 'react-router'
import TrailsPage from './pages/TrailsPage'

// Layout (header) + routes. React Router picks the page by the URL in the browser,
// without asking the server for a new HTML page (client-side routing).
export default function App() {
  return (
    <BrowserRouter>
      <header className="app-header">
        <Link to="/">Pohodniški načrtovalec</Link>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<TrailsPage />} />
          <Route path="*" element={<p>Ta stran ne obstaja.</p>} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}
