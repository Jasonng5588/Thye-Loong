import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import './MobileBottomNav.css';

export default function MobileBottomNav() {
    const location = useLocation();
    const { cartCount, setIsCartOpen } = useCart();
    const { isLoggedIn, setIsLoginModalOpen } = useAuth();

    const isActive = (path) => {
        if (path === '/') return location.pathname === '/';
        return location.pathname.startsWith(path);
    };

    const handleCartClick = (e) => {
        e.preventDefault();
        setIsCartOpen(true);
    };

    const handleProfileClick = (e) => {
        if (!isLoggedIn) {
            e.preventDefault();
            setIsLoginModalOpen(true);
        }
    };

    return (
        <nav className="mobile-bottom-nav">
            <Link to="/" className={`nav-item ${isActive('/') ? 'active' : ''}`}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
                <span>首页</span>
            </Link>

            <Link to="/products" className={`nav-item ${isActive('/products') ? 'active' : ''}`}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
                <span>商品</span>
            </Link>

            <button className="nav-item cart-nav-item" onClick={handleCartClick}>
                <div className="cart-icon-wrapper">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="9" cy="21" r="1" />
                        <circle cx="20" cy="21" r="1" />
                        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                    </svg>
                    {cartCount > 0 && (
                        <span className="cart-badge">{cartCount}</span>
                    )}
                </div>
                <span>购物车</span>
            </button>

            <Link
                to={isLoggedIn ? "/orders" : "#"}
                className={`nav-item ${isActive('/orders') ? 'active' : ''}`}
                onClick={handleProfileClick}
            >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                </svg>
                <span>{isLoggedIn ? '我的' : '登录'}</span>
            </Link>
        </nav>
    );
}
