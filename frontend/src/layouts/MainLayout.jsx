import { Outlet } from 'react-router-dom'

const MainLayout = () => {
  return (
    <>
      {/* Announcement Bar */}
      <div className="announcement-bar">
        <p>Welcome to Muralidhara Fashion — Wake Up Your Confidence.</p>
      </div>

      {/* Header */}
      <header>
        <div className="container py-3">
          <h2>MURALIDHARA FASHION</h2>
        </div>
      </header>

      {/* Navigation */}
      <nav className="border-top border-bottom">
        <div className="container py-3">
          <p>Navigation will be implemented here.</p>
        </div>
      </nav>

      {/* Page Content */}
      <main>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-top mt-5 py-4">
        <div className="container">
          <p>MURALIDHARA FASHION &copy; {new Date().getFullYear()}</p>
          <p>Wake Up Your Confidence.</p>
        </div>
      </footer>
    </>
  )
}

export default MainLayout
