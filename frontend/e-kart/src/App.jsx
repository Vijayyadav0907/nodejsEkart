import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Verify from './pages/Verify'
import Profile from './pages/Profile'
import Products from './pages/Products'
import Footer from './components/Footer'
import { Toaster } from 'sonner'
import Cart from './pages/Cart'
import ProductDetail from './pages/ProductDetail'
import Dashboard from './pages/Dashboard'
import ProtectedRoute from './components/ProtectedRoute'
import Checkout from './pages/Checkout'
import AdminProducts from './pages/AdminProducts'
import AdminUsers from './pages/AdminUsers'
import AdminOrders from './pages/AdminOrders'
import AdminAddresses from './pages/AdminAddresses'
import AdminLayout from './components/AdminLayout'
import Orders from './pages/Orders'
import Analytics from './pages/Analytics'
import AIChatWidget from './components/AIChatWidget'

const PlaceholderPage = ({ title }) => (
  <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
    <h1 className="text-3xl font-bold">{title}</h1>
    <p className="mt-2 text-muted-foreground">This page is coming soon.</p>
  </main>
)

const App = () => (
  <BrowserRouter>
    <Toaster position="top-right" richColors />
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:productId" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/orders" element={<Orders />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route element={<AdminLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/dashboard/products" element={<AdminProducts />} />
              <Route path="/dashboard/users" element={<AdminUsers />} />
              <Route path="/dashboard/addresses" element={<AdminAddresses />} />
              <Route path="/dashboard/orders" element={<AdminOrders />} />
              <Route path="/dashboard/analytics" element={<Analytics />} />
            </Route>
          </Route>
          <Route path="/about" element={<PlaceholderPage title="About e-Kart" />} />
          <Route path="/contact" element={<PlaceholderPage title="Contact" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/verify/:token" element={<Verify />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<PlaceholderPage title="Page not found" />} />
        </Routes>
      </div>
      <Footer />
      <AIChatWidget />
    </div>
  </BrowserRouter>
)

export default App
