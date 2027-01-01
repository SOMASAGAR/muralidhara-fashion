import { Routes, Route } from 'react-router-dom'

import MainLayout from '../layouts/MainLayout'
import AuthLayout from '../layouts/AuthLayout'
import AdminLayout from '../layouts/AdminLayout'

import ProtectedRoute from './ProtectedRoute'
import AdminRoute from './AdminRoute'

import Home from '../pages/home/Home'
import About from '../pages/about/About'
import Contact from '../pages/contact/Contact'
import HelpSupport from '../pages/help/HelpSupport'
import Register from '../pages/auth/Register'
import Login from '../pages/auth/Login'
import Shop from '../pages/shop/Shop'
import CategoryProducts from '../pages/shop/CategoryProducts'
import ProductDetail from '../pages/product/ProductDetail'
import Cart from '../pages/cart/cart'
import Wishlist from '../pages/wishlist/Wishlist'
import Account from '../pages/account/Account'
import Orders from '../pages/orders/Orders'
import OrderDetail from '../pages/orders/OrderDetail'
import Checkout from '../pages/orders/Checkout'
import OrderSuccess from '../pages/orders/OrderSuccess'
import DepartmentShop from '../pages/shop/DepartmentShop'
import Collections from '../pages/collections/Collections'
import CollectionDetail from '../pages/collections/CollectionDetail'

import AdminOrders from '../pages/admin/AdminOrders'
import AdminOrderDetail from '../pages/admin/AdminOrderDetail'

// Temporary placeholder pages
const PlaceholderPage = ({ title, description }) => {
  return (
    <div className="container py-5">
      <h1>{title}</h1>
      <p>{description || 'This page is under development.'}</p>
    </div>
  )
}

const AppRoutes = () => {
  return (
    <Routes>

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route
          path="orders"
          element={<AdminOrders />}
        />

        <Route
          path="orders/:id"
          element={<AdminOrderDetail />}
        />
      </Route>

      {/* Main Website Layout */}
      <Route element={<MainLayout />}>

        {/* Home */}
        <Route
          path="/"
          element={
            <Home />
          }
        />

        {/* Shopping */}
        <Route path="/shop" element={<Shop />} />

        <Route
          path="/shop/:department/:category"
          element={<CategoryProducts />}
        />

        <Route
          path="/shop/men"
          element={
            <DepartmentShop
              departmentSlug="men"
             title="Men's Collection"
            />
          }
        />

        <Route
          path="/shop/women"
          element={
            <DepartmentShop
              departmentSlug="female"
              title="Women's Collection"
            />
          }
        />

        <Route
          path="/collections"
          element={<Collections />}
        />

        <Route
          path="/collections/:slug"
          element={<CollectionDetail />}
        />

        <Route
          path="/new-arrivals"
          element={<PlaceholderPage title="New Arrivals" />}
        />

        {/* Product Details */}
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

        {/* Protected Checkout */}
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />

        {/* Protected Order Confirmation */}
        <Route
          path="/order-success"
          element={
            <ProtectedRoute>
              <OrderSuccess />
            </ProtectedRoute>
          }
        />

        {/* Protected Customer Routes */}
        <Route
          path="/wishlist"
          element={
            <ProtectedRoute>
              <Wishlist />
            </ProtectedRoute>
          }
        />

        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <Account />
            </ProtectedRoute>
          }
        />

        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
         }
       />

               {/* Protected Customer Order Details */}
        <Route
          path="/orders/:id"
          element={
            <ProtectedRoute>
              <OrderDetail />
            </ProtectedRoute>
          }
        />

        {/* Brand Information */}
        <Route
          path="/about"
          element={<About />}
        />

        <Route
          path="/contact"
          element={<Contact />}
        />

        <Route
          path="/help"
          element={<HelpSupport />}
        />

      </Route>

      {/* Authentication Layout */}
      <Route element={<AuthLayout />}>

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

      </Route>

      {/* 404 Page */}
      <Route
        path="*"
        element={
          <PlaceholderPage
            title="404 - Page Not Found"
            description="The page you are looking for does not exist."
          />
        }
      />

    </Routes>
  )
}

export default AppRoutes