import { Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import Footer from './components/Footer';
import CartSidebar from './components/CartSidebar';
import LoginModal from './components/LoginModal';
import MobileBottomNav from './components/MobileBottomNav';
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CheckoutPage from './pages/CheckoutPage';
import ProfilePage from './pages/ProfilePage';
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProductManagement from './pages/admin/AdminProductManagement';
import AdminOrderManagement from './pages/admin/AdminOrderManagement';
import AdminUserManagement from './pages/admin/AdminUserManagement';
import AdminInventoryManagement from './pages/admin/AdminInventoryManagement';
import AdminVoucherManagement from './pages/admin/AdminVoucherManagement';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminContentManagement from './pages/admin/AdminContentManagement';
import AdminLoyaltyManagement from './pages/admin/AdminLoyaltyManagement';
import AdminSettings from './pages/admin/AdminSettings';
import ErrorBoundary from './components/ErrorBoundary';
import './App.css';

function App() {
    return (
        <ErrorBoundary>
            <AuthProvider>
                <CartProvider>
                    <Routes>
                        {/* Admin Routes */}
                        <Route path="/admin" element={<AdminLayout />}>
                            <Route index element={<AdminDashboard />} />
                            <Route path="products" element={<AdminProductManagement />} />
                            <Route path="inventory" element={<AdminInventoryManagement />} />
                            <Route path="vouchers" element={<AdminVoucherManagement />} />
                            <Route path="orders" element={<AdminOrderManagement />} />
                            <Route path="users" element={<AdminUserManagement />} />
                            <Route path="analytics" element={<AdminAnalytics />} />
                            <Route path="loyalty" element={<AdminLoyaltyManagement />} />
                            <Route path="content" element={<AdminContentManagement />} />
                            <Route path="settings" element={<AdminSettings />} />
                        </Route>

                        {/* Public Routes */}
                        <Route path="*" element={
                            <div className="app">
                                <Header />
                                <main className="main-content">
                                    <Routes>
                                        <Route path="/" element={<HomePage />} />
                                        <Route path="/products" element={<ProductsPage />} />
                                        <Route path="/product/:id" element={<ProductDetailPage />} />
                                        <Route path="/checkout" element={<CheckoutPage />} />
                                        <Route path="/profile" element={<ProfilePage />} />
                                        <Route path="/orders" element={<ProfilePage />} />
                                    </Routes>
                                </main>
                                <Footer />
                                <CartSidebar />
                                <LoginModal />
                                <MobileBottomNav />
                            </div>
                        } />
                    </Routes>
                </CartProvider>
            </AuthProvider>
        </ErrorBoundary>
    );
}

export default App;
