import { Outlet, Link } from 'react-router-dom'

const AuthLayout = () => {
  return (
    <div className="auth-layout">

      {/* Brand Header */}
      <header className="auth-header">
        <div className="container py-4 text-center">
          <Link to="/" className="auth-brand">
            MURALIDHARA FASHION
          </Link>

          <p className="mt-2">
            Wake Up Your Confidence.
          </p>
        </div>
      </header>

      {/* Authentication Content */}
      <main className="auth-main">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="auth-footer text-center py-4">
        <p>
          MURALIDHARA FASHION &copy; {new Date().getFullYear()}
        </p>
      </footer>

    </div>
  )
}

export default AuthLayout
