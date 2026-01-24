import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './ProductCard.css';

export default function ProductCard({ product }) {
    const { addToCart } = useCart();

    const handleAddToCart = (e) => {
        e.preventDefault();
        e.stopPropagation();
        addToCart(product);
    };

    const discount = product.originalPrice
        ? Math.round((1 - product.price / product.originalPrice) * 100)
        : 0;

    return (
        <Link to={`/product/${product.id}`} className="product-card">
            <div className="product-image-wrapper">
                <img
                    src={product.image_url || product.image || 'https://via.placeholder.com/300?text=No+Image'}
                    alt={product.name}
                    className="product-image"
                    loading="lazy"
                />
                <div className="product-badges">
                    {product.isSale && discount > 0 && (
                        <span className="badge badge-sale">-{discount}%</span>
                    )}
                    {product.isNew && (
                        <span className="badge badge-new">新品</span>
                    )}
                    {product.isHot && !product.isNew && (
                        <span className="badge badge-hot">热卖</span>
                    )}
                </div>
                <button
                    className="add-to-cart-btn"
                    onClick={handleAddToCart}
                    aria-label="添加到购物车"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 5v14M5 12h14" />
                    </svg>
                </button>
            </div>

            <div className="product-info">
                <h3 className="product-name">{product.name}</h3>
                <p className="product-category">{product.description}</p>
                <div className="product-price-row">
                    <div className="product-prices">
                        <span className="product-price">RM {product.price.toFixed(2)}</span>
                        {product.originalPrice && (
                            <span className="product-original-price">
                                RM {product.originalPrice.toFixed(2)}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </Link>
    );
}
