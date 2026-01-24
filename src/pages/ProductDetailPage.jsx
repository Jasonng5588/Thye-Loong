import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient'; // Use Supabase
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard'; // Ensure this can handle Supabase object structure
import Icons from '../icons'; // Import icons for categories
import './ProductDetailPage.css';

export default function ProductDetailPage() {
    const { id } = useParams();
    const { addToCart, setIsCartOpen } = useCart();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [addedToCart, setAddedToCart] = useState(false);
    const [relatedProducts, setRelatedProducts] = useState([]);

    useEffect(() => {
        fetchProduct();
    }, [id]);

    const fetchProduct = async () => {
        try {
            setLoading(true);
            // Fetch main product
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .eq('id', id)
                .single();

            if (error) throw error;
            setProduct(data);

            // Fetch related products (same category)
            if (data.category) {
                const { data: related } = await supabase
                    .from('products')
                    .select('*')
                    .eq('category', data.category)
                    .neq('id', data.id)
                    .limit(4);
                setRelatedProducts(related || []);
            }
        } catch (error) {
            console.error('Error fetching product:', error);
            setProduct(null);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="product-detail-page">
                <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
                    <div className="loading-spinner">加载中...</div>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="product-not-found">
                <div className="container">
                    <h1>商品未找到</h1>
                    <p>抱歉，该商品不存在或已下架</p>
                    <Link to="/products" className="btn btn-primary">
                        返回商品列表
                    </Link>
                </div>
            </div>
        );
    }

    // Adapt category icon logic if needed
    const getCategoryIcon = (cat) => {
        switch (cat) {
            case 'drinks': return <Icons.Drinks />;
            case 'snacks': return <Icons.Snacks />;
            default: return <Icons.Box />;
        }
    };

    // Calculate mock original price for demo if not in DB, or use DB field
    const price = parseFloat(product.price);
    const originalPrice = product.original_price ? parseFloat(product.original_price) : null;
    const discount = originalPrice ? Math.round((1 - price / originalPrice) * 100) : 0;

    const handleAddToCart = () => {
        // Map DB fields to Cart item structure
        const cartItem = {
            id: product.id,
            name: product.name,
            price: price,
            image: product.image_url,
            category: product.category
        };
        addToCart(cartItem, quantity);
        setAddedToCart(true);
        setTimeout(() => {
            setIsCartOpen(true);
            setAddedToCart(false);
        }, 500);
    };

    return (
        <div className="product-detail-page">
            {/* Breadcrumb */}
            <div className="breadcrumb-section">
                <div className="container">
                    <nav className="breadcrumb">
                        <Link to="/">首页</Link>
                        <span>/</span>
                        <Link to="/products">商品</Link>
                        <span>/</span>
                        <Link to={`/products?category=${product.category}`}>{product.category}</Link>
                        <span>/</span>
                        <span className="current">{product.name}</span>
                    </nav>
                </div>
            </div>

            {/* Product Detail */}
            <section className="product-detail-section">
                <div className="container">
                    <div className="product-detail">
                        {/* Product Image */}
                        <div className="product-gallery">
                            <div className="main-image-wrapper">
                                {discount > 0 && (
                                    <span className="badge badge-sale">-{discount}%</span>
                                )}
                                <img
                                    src={product.image_url || 'https://via.placeholder.com/400'}
                                    alt={product.name}
                                    className="main-image"
                                />
                            </div>
                        </div>

                        {/* Product Info */}
                        <div className="product-info">
                            <div className="product-category-tag">
                                {getCategoryIcon(product.category)} {product.category}
                            </div>

                            <h1 className="product-title">{product.name}</h1>
                            {/* <p className="product-title-en">{product.nameEn}</p> */}

                            <div className="product-pricing">
                                <span className="current-price">RM {price.toFixed(2)}</span>
                                {originalPrice && (
                                    <>
                                        <span className="original-price">
                                            RM {originalPrice.toFixed(2)}
                                        </span>
                                        <span className="discount-tag">节省 RM {(originalPrice - price).toFixed(2)}</span>
                                    </>
                                )}
                            </div>

                            <p className="product-description">{product.description || '暂无描述'}</p>

                            <div className="stock-info">
                                <span className={`stock-status ${product.stock > 10 ? 'in-stock' : 'low-stock'}`}>
                                    {product.stock > 10 ? '✓ 有库存' : product.stock > 0 ? `⚠ 仅剩 ${product.stock} 件` : '❌ 缺货'}
                                </span>
                            </div>

                            {/* Quantity & Add to Cart */}
                            <div className="purchase-section">
                                <div className="quantity-selector">
                                    <span className="qty-label">数量:</span>
                                    <div className="qty-controls">
                                        <button
                                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                            className="qty-btn"
                                            disabled={quantity <= 1}
                                        >
                                            −
                                        </button>
                                        <span className="qty-value">{quantity}</span>
                                        <button
                                            onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                                            className="qty-btn"
                                            disabled={quantity >= product.stock}
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>

                                <button
                                    className={`add-to-cart-btn btn ${addedToCart ? 'added' : 'btn-accent'}`}
                                    onClick={handleAddToCart}
                                    disabled={addedToCart || product.stock <= 0}
                                >
                                    {addedToCart ? (
                                        <>
                                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                                <polyline points="20 6 9 17 4 12" />
                                            </svg>
                                            已添加
                                        </>
                                    ) : (
                                        <>
                                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <circle cx="9" cy="21" r="1" />
                                                <circle cx="20" cy="21" r="1" />
                                                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                                            </svg>
                                            添加到购物车
                                        </>
                                    )}
                                </button>
                            </div>

                            {/* Features */}
                            <div className="product-features">
                                <div className="feature">
                                    <span className="feature-icon">🚚</span>
                                    <span>购满RM50免费送货</span>
                                </div>
                                <div className="feature">
                                    <span className="feature-icon">✓</span>
                                    <span>正品保证</span>
                                </div>
                                <div className="feature">
                                    <span className="feature-icon">↩</span>
                                    <span>7天无理由退换</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Related Products */}
            {relatedProducts.length > 0 && (
                <section className="related-section">
                    <div className="container">
                        <h2 className="section-title">🔗 相关商品</h2>
                        <div className="related-grid">
                            {relatedProducts.map(p => (
                                // Use a simple wrapper or ensure ProductCard handles plain DB objects
                                <ProductCard
                                    key={p.id}
                                    product={{
                                        id: p.id,
                                        name: p.name,
                                        price: parseFloat(p.price),
                                        image: p.image_url,
                                        category: p.category,
                                        originalPrice: p.original_price
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </div>
    );
}
