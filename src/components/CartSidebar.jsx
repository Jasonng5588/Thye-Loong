import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import Icons from '../icons';
import './CartSidebar.css';

export default function CartSidebar() {
    const {
        cartItems,
        isCartOpen,
        setIsCartOpen,
        updateQuantity,
        removeFromCart,
        cartTotal
    } = useCart();

    if (!isCartOpen) return null;

    return (
        <>
            <div className="cart-overlay" onClick={() => setIsCartOpen(false)} />
            <div className="cart-sidebar">
                <div className="cart-header">
                    <h2><Icons.ShoppingCart style={{ marginRight: '8px', verticalAlign: 'middle' }} /> 购物车</h2>
                    <button
                        className="cart-close-btn"
                        onClick={() => setIsCartOpen(false)}
                        aria-label="关闭购物车"
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 6 6 18M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {cartItems.length === 0 ? (
                    <div className="cart-empty">
                        <div className="cart-empty-icon"><Icons.ShoppingCart style={{ fontSize: '3rem', color: '#94a3b8' }} /></div>
                        <p>购物车是空的</p>
                        <button
                            className="btn btn-primary"
                            onClick={() => setIsCartOpen(false)}
                        >
                            开始购物
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="cart-items">
                            {cartItems.map(item => (
                                <div key={item.id} className="cart-item">
                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        className="cart-item-image"
                                    />
                                    <div className="cart-item-info">
                                        <h4 className="cart-item-name">{item.name}</h4>
                                        <p className="cart-item-price">RM {item.price.toFixed(2)}</p>
                                        <div className="cart-item-quantity">
                                            <button
                                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                className="qty-btn"
                                            >
                                                −
                                            </button>
                                            <span className="qty-value">{item.quantity}</span>
                                            <button
                                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                className="qty-btn"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                    <div className="cart-item-actions">
                                        <span className="cart-item-total">
                                            RM {(item.price * item.quantity).toFixed(2)}
                                        </span>
                                        <button
                                            onClick={() => removeFromCart(item.id)}
                                            className="remove-btn"
                                            aria-label="删除商品"
                                        >
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="cart-footer">
                            <div className="cart-summary">
                                <div className="summary-row">
                                    <span>小计</span>
                                    <span>RM {cartTotal.toFixed(2)}</span>
                                </div>
                                <div className="summary-row">
                                    <span>运费</span>
                                    <span>{cartTotal >= 50 ? '免费' : 'RM 5.00'}</span>
                                </div>
                                <div className="summary-row total">
                                    <span>总计</span>
                                    <span>RM {(cartTotal + (cartTotal >= 50 ? 0 : 5)).toFixed(2)}</span>
                                </div>
                            </div>

                            <Link
                                to="/checkout"
                                className="btn btn-accent checkout-btn"
                                onClick={() => setIsCartOpen(false)}
                            >
                                结账付款
                            </Link>

                            <button
                                className="continue-btn"
                                onClick={() => setIsCartOpen(false)}
                            >
                                继续购物
                            </button>
                        </div>
                    </>
                )}
            </div>
        </>
    );
}
