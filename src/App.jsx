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
import './App.css';

function App() {
    return (
        <AuthProvider>
            <CartProvider>
                <div className="app">
                    <Header />
                    <main className="main-content">
                        <Routes>
                            <Route path="/" element={<HomePage />} />
                            <Route path="/products" element={<ProductsPage />} />
                            <Route path="/product/:id" element={<ProductDetailPage />} />
                            <Route path="/checkout" element={<CheckoutPage />} />
                        </Routes>
                    </main>
                    <Footer />
                    <CartSidebar />
                    <LoginModal />
                    <MobileBottomNav />
                </div>
            </CartProvider>
        </AuthProvider>
    );
}

export default App;

