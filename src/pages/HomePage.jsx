import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import ProductCard from '../components/ProductCard';
import Icons from '../icons';
import './HomePage.css';

// Backup categories for icon mapping
const categoryIcons = {
    drinks: { icon: '🥤', color: '#3b82f6' },
    snacks: { icon: '🍿', color: '#f59e0b' },
    instant: { icon: '🍜', color: '#ef4444' },
    daily: { icon: '🧴', color: '#10b981' },
    frozen: { icon: '🧊', color: '#06b6d4' },
    bakery: { icon: '🥖', color: '#d97706' },
    dairy: { icon: '🥛', color: '#8b5cf6' },
    household: { icon: '🏠', color: '#64748b' }
};

export default function HomePage() {
    const [banners, setBanners] = useState([]);
    const [hotProducts, setHotProducts] = useState([]);
    const [saleProducts, setSaleProducts] = useState([]);
    const [newProducts, setNewProducts] = useState([]);
    const [currentBanner, setCurrentBanner] = useState(0);
    const [loading, setLoading] = useState(true);

    // Auto-rotate banners
    useEffect(() => {
        if (banners.length === 0) return;
        const timer = setInterval(() => {
            setCurrentBanner(prev => (prev + 1) % banners.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [banners]);

    // Fetch real data
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                // 1. Fetch Active Banners
                const { data: bannerData } = await supabase
                    .from('banners')
                    .select('*')
                    .eq('status', 'active')
                    .order('display_order');

                if (bannerData && bannerData.length > 0) {
                    setBanners(bannerData);
                } else {
                    // Fallback banners if DB is empty
                    setBanners([
                        { id: 1, title: '新年大促销', image_url: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200', subtitle: '全场高达 50% 折扣' },
                        { id: 2, title: '新鲜到货', image_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200', subtitle: '每日精选生鲜食材' }
                    ]);
                }

                // 2. Fetch Products (Hot, Sale, New)
                const { data: hotData } = await supabase
                    .from('products')
                    .select('*')
                    .eq('is_hot', true)
                    .eq('status', 'active')
                    .limit(8);
                setHotProducts(hotData || []);

                const { data: saleData } = await supabase
                    .from('products')
                    .select('*')
                    .eq('is_sale', true)
                    .eq('status', 'active')
                    .limit(8);
                setSaleProducts(saleData || []);

                const { data: newData } = await supabase
                    .from('products')
                    .select('*')
                    .eq('is_new', true)
                    .eq('status', 'active')
                    .limit(4);
                setNewProducts(newData || []);

            } catch (error) {
                console.error('Error fetching home data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const categories = Object.entries(categoryIcons).map(([id, conf]) => ({
        id,
        name: id.charAt(0).toUpperCase() + id.slice(1), // Simple name formatting
        ...conf
    }));

    if (loading) return <div className="loading-screen">加载中...</div>;

    return (
        <div className="home-page">
            {/* Hero Banner */}
            <section className="hero-section">
                <div className="hero-banners">
                    {banners.map((banner, index) => (
                        <div
                            key={banner.id}
                            className={`hero-banner ${index === currentBanner ? 'active' : ''}`}
                            style={{ backgroundImage: `url(${banner.image_url})` }}
                        >
                            <div className="hero-overlay" />
                            <div className="container">
                                <div className="hero-content">
                                    <span className="hero-badge">限时优惠</span>
                                    <h1 className="hero-title">{banner.title}</h1>
                                    <p className="hero-subtitle">{banner.link || '欢迎光临 Thye Loong'}</p>
                                    <Link to="/products?sale=true" className="btn btn-accent hero-btn">
                                        立即抢购
                                        <Icons.ArrowRight style={{ marginLeft: '8px' }} />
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
                        />
                    ))}
                </div>
            </section>

            {/* Categories */}
            <section className="categories-section">
                <div className="container">
                    <div className="section-header">
                        <h2 className="section-title"><Icons.Store style={{ marginRight: '8px', verticalAlign: 'middle' }} /> 商品分类</h2>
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
            {hotProducts.length > 0 && (
                <section className="products-section">
                    <div className="container">
                        <div className="section-header">
                            <h2 className="section-title"><Icons.Fire style={{ marginRight: '8px', verticalAlign: 'middle', color: '#f59e0b' }} /> 热卖商品</h2>
                            <Link to="/products" className="section-link">查看全部 →</Link>
                        </div>
                        <div className="products-grid">
                            {hotProducts.map(product => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Promo Banner */}
            <section className="promo-section">
                <div className="container">
                    <div className="promo-banner">
                        <div className="promo-content">
                            <span className="promo-badge">会员专享</span>
                            <h2>购满 RM50 免费送货！</h2>
                            <p>立即注册会员，享受积分返利和更多优惠</p>
                            <Link to="/products" className="btn btn-primary">
                                开始购物
                            </Link>
                        </div>
                        <div className="promo-image">
                            <Icons.Delivery style={{ fontSize: '4rem', color: '#0ea5e9' }} />
                        </div>
                    </div>
                </div>
            </section>

            {/* Sale Products */}
            {saleProducts.length > 0 && (
                <section className="products-section sale-section">
                    <div className="container">
                        <div className="section-header">
                            <h2 className="section-title"><Icons.Money style={{ marginRight: '8px', verticalAlign: 'middle', color: '#10b981' }} /> 特价优惠</h2>
                            <Link to="/products?sale=true" className="section-link">查看全部 →</Link>
                        </div>
                        <div className="products-grid">
                            {saleProducts.map(product => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* New Products */}
            {newProducts.length > 0 && (
                <section className="products-section">
                    <div className="container">
                        <div className="section-header">
                            <h2 className="section-title"><Icons.Sparkles style={{ marginRight: '8px', verticalAlign: 'middle', color: '#8b5cf6' }} /> 新品上架</h2>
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
        </div>
    );
}
