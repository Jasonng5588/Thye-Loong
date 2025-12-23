import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { products, categories } from '../data/products';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import './ProductDetailPage.css';

export default function ProductDetailPage() {
    const { id } = useParams();
    const { addToCart, setIsCartOpen } = useCart();
    const [quantity, setQuantity] = useState(1);
    const [addedToCart, setAddedToCart] = useState(false);

    const product = products.find(p => p.id === parseInt(id));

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

    const category = categories.find(c => c.id === product.category);
    const relatedProducts = products
        .filter(p => p.category === product.category && p.id !== product.id)
        .slice(0, 4);

    const discount = product.originalPrice
        ? Math.round((1 - product.price / product.originalPrice) * 100)
        : 0;

    const handleAddToCart = () => {
        addToCart(product, quantity);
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
                        <Link to={`/products?category=${product.category}`}>{category?.name}</Link>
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
                                {product.isSale && discount > 0 && (
                                    <span className="badge badge-sale">-{discount}%</span>
                                )}
                                {product.isNew && (
                                    <span className="badge badge-new">新品</span>
                                )}
                                <img
                                    src={product.image}
                                    alt={product.name}
                                    className="main-image"
                                />
                            </div>
                        </div>

                        {/* Product Info */}
                        <div className="product-info">
                            <div className="product-category-tag">
                                {category?.icon} {category?.name}
                            </div>

                            <h1 className="product-title">{product.name}</h1>
                            <p className="product-title-en">{product.nameEn}</p>

                            <div className="product-pricing">
                                <span className="current-price">RM {product.price.toFixed(2)}</span>
                                {product.originalPrice && (
                                    <>
                                        <span className="original-price">
                                            RM {product.originalPrice.toFixed(2)}
                                        </span>
                                        <span className="discount-tag">节省 RM {(product.originalPrice - product.price).toFixed(2)}</span>
                                    </>
                                )}
                            </div>

                            <p className="product-description">{product.description}</p>

                            <div className="stock-info">
                                <span className={`stock-status ${product.stock > 10 ? 'in-stock' : 'low-stock'}`}>
                                    {product.stock > 10 ? '✓ 有库存' : `⚠ 仅剩 ${product.stock} 件`}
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
                                    disabled={addedToCart}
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
                            {relatedProducts.map(product => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </div>
    );
}
