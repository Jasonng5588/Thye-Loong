import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { products, categories, banners } from '../data/products';
import ProductCard from '../components/ProductCard';
import './HomePage.css';

export default function HomePage() {
    const [currentBanner, setCurrentBanner] = useState(0);
    const [searchParams] = useSearchParams();

    // Auto-rotate banners
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentBanner(prev => (prev + 1) % banners.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const hotProducts = products.filter(p => p.isHot).slice(0, 8);
    const saleProducts = products.filter(p => p.isSale).slice(0, 8);
    const newProducts = products.filter(p => p.isNew).slice(0, 4);

    return (
        <div className="home-page">
            {/* Hero Banner */}
            <section className="hero-section">
                <div className="hero-banners">
                    {banners.map((banner, index) => (
                        <div
                            key={banner.id}
                            className={`hero-banner ${index === currentBanner ? 'active' : ''}`}
                            style={{ backgroundImage: `url(${banner.image})` }}
                        >
                            <div className="hero-overlay" />
                            <div className="container">
                                <div className="hero-content">
                                    <span className="hero-badge">限时优惠</span>
                                    <h1 className="hero-title">{banner.title}</h1>
                                    <p className="hero-subtitle">{banner.subtitle}</p>
                                    <Link to="/products?sale=true" className="btn btn-accent hero-btn">
                                        立即抢购
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M5 12h14M12 5l7 7-7 7" />
                                        </svg>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="hero-dots">
                    {banners.map((_, index) => (
                        <button
                            key={index}
                            className={`hero-dot ${index === currentBanner ? 'active' : ''}`}
                            onClick={() => setCurrentBanner(index)}
                            aria-label={`Banner ${index + 1}`}
                        />
                    ))}
                </div>
            </section>

            {/* Categories */}
            <section className="categories-section">
                <div className="container">
                    <div className="section-header">
                        <h2 className="section-title">🏪 商品分类</h2>
                        <Link to="/products" className="section-link">查看全部 →</Link>
                    </div>
                    <div className="categories-grid">
                        {categories.map(category => (
                            <Link
                                key={category.id}
                                to={`/products?category=${category.id}`}
                                className="category-card"
                            >
                                <div className="category-icon" style={{ background: `${category.color}20` }}>
                                    <span>{category.icon}</span>
                                </div>
                                <span className="category-name">{category.name}</span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Hot Products */}
            <section className="products-section">
                <div className="container">
                    <div className="section-header">
                        <h2 className="section-title">🔥 热卖商品</h2>
                        <Link to="/products" className="section-link">查看全部 →</Link>
                    </div>
                    <div className="products-grid">
                        {hotProducts.map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </div>
            </section>

            {/* Promo Banner */}
            <section className="promo-section">
                <div className="container">
                    <div className="promo-banner">
                        <div className="promo-content">
                            <span className="promo-badge">会员专享</span>
                            <h2>购满 RM50 免费送货！</h2>
                            <p>立即注册会员，享受更多优惠</p>
                            <Link to="/products" className="btn btn-primary">
                                开始购物
                            </Link>
                        </div>
                        <div className="promo-image">
                            🚚
                        </div>
                    </div>
                </div>
            </section>

            {/* Sale Products */}
            <section className="products-section sale-section">
                <div className="container">
                    <div className="section-header">
                        <h2 className="section-title">💰 特价优惠</h2>
                        <Link to="/products?sale=true" className="section-link">查看全部 →</Link>
                    </div>
                    <div className="products-grid">
                        {saleProducts.map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </div>
            </section>

            {/* New Products */}
            {newProducts.length > 0 && (
                <section className="products-section">
                    <div className="container">
                        <div className="section-header">
                            <h2 className="section-title">✨ 新品上架</h2>
                            <Link to="/products?new=true" className="section-link">查看全部 →</Link>
                        </div>
                        <div className="products-grid">
                            {newProducts.map(product => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Features */}
            <section className="features-section">
                <div className="container">
                    <div className="features-grid">
                        <div className="feature-card">
                            <div className="feature-icon">🚚</div>
                            <h3>快速配送</h3>
                            <p>市内当日送达</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">✅</div>
                            <h3>品质保证</h3>
                            <p>正品保障无忧</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">💰</div>
                            <h3>最优价格</h3>
                            <p>天天低价优惠</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">📞</div>
                            <h3>贴心服务</h3>
                            <p>7天无理由退换</p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
