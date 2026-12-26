import { Routes, Route } from 'react-router-dom'

import MainLayout from '../layouts/MainLayout'
import AuthLayout from '../layouts/AuthLayout'
import ProtectedRoute from './ProtectedRoute'

import Register from '../pages/auth/Register'
import Login from '../pages/auth/Login'
import Shop from '../pages/shop/Shop'
import CategoryProducts from '../pages/shop/CategoryProducts'
import ProductDetail from '../pages/product/ProductDetail'
import Cart from '../pages/cart/cart'

// Temporary placeholder pages
const PlaceholderPage = ({ title }) => {
  return (
    <div className="container py-5">
      <h1>{title}</h1>
      <p>This page is under development.</p>
    </div>
  )
}

const AppRoutes = () => {
  return (
    <Routes>

      {/* Main Website Layout */}
      <Route element={<MainLayout />}>

        {/* Public Routes */}
        <Route
          path="/"
          element={<PlaceholderPage title="Home" />}
        />

        <Route
          path="/shop"
          element={<Shop />}
        />

        <Route
          path="/shop/:department/:category"
          element={<CategoryProducts />}
        />

        <Route
          path="/shop/men"
          element={<PlaceholderPage title="Men's Collection" />}
        />

        <Route
          path="/shop/women"
          element={<PlaceholderPage title="Women's Collection" />}
        />

        <Route
          path="/product/:slug"
          element={<ProductDetail />}
        />

        {/* Protected Shopping Cart */}
        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <Cart />
            </ProtectedRoute>
          }
        />

        {/* Protected Customer Routes */}
        <Route
          path="/wishlist"
          element={
            <ProtectedRoute>
              <PlaceholderPage title="My Wishlist" />
            </ProtectedRoute>
          }
        />

        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <PlaceholderPage title="My Account" />
            </ProtectedRoute>
          }
        />

        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <PlaceholderPage title="My Orders" />
            </ProtectedRoute>
          }
        />

      </Route>

      {/* Authentication Layout */}
      <Route element={<AuthLayout />}>

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

      </Route>

      {/* 404 Page */}
      <Route
        path="*"
        element={<PlaceholderPage title="404 - Page Not Found" />}
      />

    </Routes>
  )
}

export default AppRoutes