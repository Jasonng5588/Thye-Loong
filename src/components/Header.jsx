import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import Icons from '../icons';
import './Header.css';

export default function Header() {
    const [searchQuery, setSearchQuery] = useState('');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const { cartCount, setIsCartOpen } = useCart();
    const { user, isLoggedIn, logout, setIsLoginModalOpen } = useAuth();
    const navigate = useNavigate();

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
            setSearchQuery('');
        }
    };

    return (
        <header className="header">
            <div className="header-top">
                <div className="container">
                    <div className="header-top-content">
                        <span><Icons.MapMarker style={{ marginRight: '4px', fontSize: '0.9rem' }} /> 营业时间: 7:00 AM - 11:00 PM | <Icons.Phone style={{ marginRight: '4px', fontSize: '0.9rem' }} /> +60 12-345 6789</span>
                        <span><Icons.Delivery style={{ marginRight: '4px', fontSize: '0.9rem' }} /> 购满 RM50 免费送货</span>
                    </div>
                </div>
            </div>

            <div className="header-main">
                <div className="container">
                    <div className="header-content">
                        {/* Logo */}
                        <Link to="/" className="logo">
                            <div className="logo-icon">TL</div>
                            <div className="logo-text">
                                <span className="logo-name">Thye Loong</span>
                                <span className="logo-tagline">Mini Market</span>
                            </div>
                        </Link>

                        {/* Search Bar */}
                        <form className="search-bar" onSubmit={handleSearch}>
                            <input
                                type="text"
                                placeholder="搜索商品..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="search-input"
                            />
                            <button type="submit" className="search-btn">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="11" cy="11" r="8" />
                                    <path d="m21 21-4.35-4.35" />
                                </svg>
                            </button>
                        </form>

                        {/* Actions */}
                        <div className="header-actions">
                            {isLoggedIn ? (
                                <div className="user-menu">
                                    <button className="user-btn">
                                        <div className="user-avatar">{user.name[0].toUpperCase()}</div>
                                        <span className="user-name">{user.name}</span>
                                    </button>
                                    <div className="user-dropdown">
                                        <Link to="/profile" className="dropdown-item"><Icons.User style={{ marginRight: '8px' }} /> 个人中心</Link>
                                        <Link to="/orders" className="dropdown-item"><Icons.Box style={{ marginRight: '8px' }} /> 我的订单</Link>
                                        <div className="dropdown-divider" style={{ height: '1px', background: '#e2e8f0', margin: '4px 0' }}></div>
                                        <button onClick={logout} className="dropdown-item" style={{ color: '#ef4444' }}>🚪 退出登录</button>
                                    </div>
                                </div>
                            ) : (
                                <button
                                    className="login-btn"
                                    onClick={() => setIsLoginModalOpen(true)}
                                >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                        <circle cx="12" cy="7" r="4" />
                                    </svg>
                                    <span>登录</span>
                                </button>
                            )}

                            <button
                                className="cart-btn"
                                onClick={() => setIsCartOpen(true)}
                            >
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="9" cy="21" r="1" />
                                    <circle cx="20" cy="21" r="1" />
                                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                                </svg>
                                {cartCount > 0 && (
                                    <span className="cart-badge">{cartCount}</span>
                                )}
                            </button>

                            <button
                                className="mobile-menu-btn"
                                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            >
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    {isMobileMenuOpen ? (
                                        <path d="M18 6 6 18M6 6l12 12" />
                                    ) : (
                                        <>
                                            <line x1="3" y1="6" x2="21" y2="6" />
                                            <line x1="3" y1="12" x2="21" y2="12" />
                                            <line x1="3" y1="18" x2="21" y2="18" />
                                        </>
                                    )}
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className={`header-nav ${isMobileMenuOpen ? 'open' : ''}`}>
                <div className="container">
                    <ul className="nav-list">
                        <li><Link to="/" className="nav-link"><Icons.Home style={{ marginRight: '6px' }} /> 首页</Link></li>
                        <li><Link to="/products" className="nav-link"><Icons.ShoppingCart style={{ marginRight: '6px' }} /> 所有商品</Link></li>
                        <li><Link to="/products?category=drinks" className="nav-link"><Icons.Drinks style={{ marginRight: '6px' }} /> 饮料</Link></li>
                        <li><Link to="/products?category=snacks" className="nav-link"><Icons.Snacks style={{ marginRight: '6px' }} /> 零食</Link></li>
                        <li><Link to="/products?category=instant" className="nav-link"><Icons.Food style={{ marginRight: '6px' }} /> 即食</Link></li>
                        <li><Link to="/products?category=daily" className="nav-link">🧴 日用品</Link></li>
                        <li><Link to="/products?sale=true" className="nav-link sale"><Icons.Fire style={{ marginRight: '6px', color: '#f59e0b' }} /> 特价</Link></li>
                    </ul>
                </div>
            </nav>
        </header>
    );
}
