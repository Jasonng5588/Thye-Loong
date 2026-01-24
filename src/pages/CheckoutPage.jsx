import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import Icons from '../icons';
import './CheckoutPage.css';

export default function CheckoutPage() {
    const navigate = useNavigate();
    const { cartItems, cartTotal, clearCart } = useCart();
    const { user, isLoggedIn, setIsLoginModalOpen } = useAuth();

    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        address: '',
        city: '',
        postcode: '',
        note: '',
        paymentMethod: 'cod',
    });
    const [orderPlaced, setOrderPlaced] = useState(false);
    const [orderId, setOrderId] = useState('');

    const shippingFee = cartTotal >= 50 ? 0 : 5;
    const total = cartTotal + shippingFee;

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (step === 1) {
            setStep(2);
        } else if (step === 2) {
            try {
                const newOrderId = 'TL' + Date.now().toString().slice(-8);

                // 1. Create Order
                const { error: orderError } = await supabase
                    .from('orders')
                    .insert([{
                        id: newOrderId,
                        user_id: user?.id,
                        total: total,
                        status: 'pending',
                        shipping_address: {
                            name: formData.name,
                            phone: formData.phone,
                            address: formData.address,
                            city: formData.city,
                            postcode: formData.postcode
                        },
                        payment_method: formData.paymentMethod
                    }]);

                if (orderError) throw orderError;

                // 2. Create Order Items
                const orderItems = cartItems.map(item => ({
                    order_id: newOrderId,
                    product_id: item.id,
                    product_name: item.name,
                    price: item.price,
                    quantity: item.quantity
                }));

                const { error: itemsError } = await supabase
                    .from('order_items')
                    .insert(orderItems);

                if (itemsError) throw itemsError;

                // Success
                setOrderId(newOrderId);
                setOrderPlaced(true);
                clearCart();

            } catch (error) {
                console.error('Order error:', error);
                alert('下单失败: ' + error.message);
            }
        }
    };

    if (cartItems.length === 0 && !orderPlaced) {
        return (
            <div className="checkout-empty">
                <div className="container">
                    <div className="empty-content">
                        <div className="empty-icon"><Icons.ShoppingCart style={{ fontSize: '4rem', color: '#94a3b8' }} /></div>
                        <h2>购物车是空的</h2>
                        <p>请先添加商品到购物车</p>
                        <Link to="/products" className="btn btn-primary">
                            浏览商品
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    if (orderPlaced) {
        return (
            <div className="order-success">
                <div className="container">
                    <div className="success-content">
                        <div className="success-icon">✓</div>
                        <h1>订单已提交！</h1>
                        <p className="order-id">订单号: <strong>{orderId}</strong></p>
                        <p className="success-message">
                            感谢您的购买！我们将尽快处理您的订单并安排配送。
                        </p>
                        <div className="success-actions">
                            <Link to="/" className="btn btn-primary">
                                返回首页
                            </Link>
                            <Link to="/products" className="btn btn-outline">
                                继续购物
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="checkout-page">
            <div className="container">
                <h1 className="checkout-title"><Icons.ShoppingCart style={{ marginRight: '10px', verticalAlign: 'middle' }} /> 结账</h1>

                {/* Progress Steps */}
                <div className="checkout-steps">
                    <div className={`step ${step >= 1 ? 'active' : ''}`}>
                        <span className="step-number">1</span>
                        <span className="step-label">配送信息</span>
                    </div>
                    <div className="step-line" />
                    <div className={`step ${step >= 2 ? 'active' : ''}`}>
                        <span className="step-number">2</span>
                        <span className="step-label">确认付款</span>
                    </div>
                </div>

                <div className="checkout-layout">
                    {/* Form */}
                    <div className="checkout-form-container">
                        <form onSubmit={handleSubmit}>
                            {step === 1 && (
                                <div className="form-section">
                                    <h2><Icons.Box style={{ marginRight: '10px', verticalAlign: 'middle' }} /> 配送信息</h2>

                                    {!isLoggedIn && (
                                        <div className="login-prompt">
                                            <p>已有账户？</p>
                                            <button
                                                type="button"
                                                className="btn btn-outline"
                                                onClick={() => setIsLoginModalOpen(true)}
                                            >
                                                登录
                                            </button>
                                        </div>
                                    )}

                                    <div className="form-grid">
                                        <div className="form-group">
                                            <label>收件人姓名 *</label>
                                            <input
                                                type="text"
                                                name="name"
                                                className="input"
                                                placeholder="请输入姓名"
                                                value={formData.name}
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>手机号码 *</label>
                                            <input
                                                type="tel"
                                                name="phone"
                                                className="input"
                                                placeholder="+60 12-345 6789"
                                                value={formData.phone}
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label>电子邮箱 *</label>
                                        <input
                                            type="email"
                                            name="email"
                                            className="input"
                                            placeholder="email@example.com"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>详细地址 *</label>
                                        <input
                                            type="text"
                                            name="address"
                                            className="input"
                                            placeholder="街道、门牌号、公寓等"
                                            value={formData.address}
                                            onChange={handleInputChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-grid">
                                        <div className="form-group">
                                            <label>城市 *</label>
                                            <input
                                                type="text"
                                                name="city"
                                                className="input"
                                                placeholder="例如：Kuala Lumpur"
                                                value={formData.city}
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>邮政编码 *</label>
                                            <input
                                                type="text"
                                                name="postcode"
                                                className="input"
                                                placeholder="例如：50000"
                                                value={formData.postcode}
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label>备注 (可选)</label>
                                        <textarea
                                            name="note"
                                            className="input"
                                            rows="3"
                                            placeholder="配送说明或其他备注..."
                                            value={formData.note}
                                            onChange={handleInputChange}
                                        />
                                    </div>

                                    <button type="submit" className="btn btn-primary submit-btn">
                                        继续付款
                                    </button>
                                </div>
                            )}

                            {step === 2 && (
                                <div className="form-section">
                                    <h2><Icons.CreditCard style={{ marginRight: '10px', verticalAlign: 'middle' }} /> 付款方式</h2>

                                    <div className="payment-methods">
                                        <label className={`payment-option ${formData.paymentMethod === 'cod' ? 'selected' : ''}`}>
                                            <input
                                                type="radio"
                                                name="paymentMethod"
                                                value="cod"
                                                checked={formData.paymentMethod === 'cod'}
                                                onChange={handleInputChange}
                                            />
                                            <div className="payment-content">
                                                <span className="payment-icon">💵</span>
                                                <div>
                                                    <span className="payment-name">货到付款</span>
                                                    <span className="payment-desc">收货时现金支付</span>
                                                </div>
                                            </div>
                                        </label>

                                        <label className={`payment-option ${formData.paymentMethod === 'online' ? 'selected' : ''}`}>
                                            <input
                                                type="radio"
                                                name="paymentMethod"
                                                value="online"
                                                checked={formData.paymentMethod === 'online'}
                                                onChange={handleInputChange}
                                            />
                                            <div className="payment-content">
                                                <span className="payment-icon">🏦</span>
                                                <div>
                                                    <span className="payment-name">网上银行转账</span>
                                                    <span className="payment-desc">FPX / Online Banking</span>
                                                </div>
                                            </div>
                                        </label>

                                        <label className={`payment-option ${formData.paymentMethod === 'ewallet' ? 'selected' : ''}`}>
                                            <input
                                                type="radio"
                                                name="paymentMethod"
                                                value="ewallet"
                                                checked={formData.paymentMethod === 'ewallet'}
                                                onChange={handleInputChange}
                                            />
                                            <div className="payment-content">
                                                <span className="payment-icon"><Icons.Mobile style={{ fontSize: '1.5rem' }} /></span>
                                                <div>
                                                    <span className="payment-name">电子钱包</span>
                                                    <span className="payment-desc">Touch n Go / GrabPay / Boost</span>
                                                </div>
                                            </div>
                                        </label>
                                    </div>

                                    <div className="shipping-summary">
                                        <h3><Icons.MapMarker style={{ marginRight: '8px', verticalAlign: 'middle' }} /> 配送地址</h3>
                                        <p>
                                            <strong>{formData.name}</strong><br />
                                            {formData.phone}<br />
                                            {formData.address}<br />
                                            {formData.postcode} {formData.city}
                                        </p>
                                        <button
                                            type="button"
                                            className="edit-btn"
                                            onClick={() => setStep(1)}
                                        >
                                            修改
                                        </button>
                                    </div>

                                    <div className="step-actions">
                                        <button
                                            type="button"
                                            className="btn btn-outline"
                                            onClick={() => setStep(1)}
                                        >
                                            返回
                                        </button>
                                        <button type="submit" className="btn btn-accent submit-btn">
                                            确认下单
                                        </button>
                                    </div>
                                </div>
                            )}
                        </form>
                    </div>

                    {/* Order Summary */}
                    <div className="order-summary">
                        <h2>订单摘要</h2>

                        <div className="summary-items">
                            {cartItems.map(item => (
                                <div key={item.id} className="summary-item">
                                    <img src={item.image} alt={item.name} />
                                    <div className="item-info">
                                        <span className="item-name">{item.name}</span>
                                        <span className="item-qty">x{item.quantity}</span>
                                    </div>
                                    <span className="item-price">
                                        RM {(item.price * item.quantity).toFixed(2)}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="summary-totals">
                            <div className="summary-row">
                                <span>小计</span>
                                <span>RM {cartTotal.toFixed(2)}</span>
                            </div>
                            <div className="summary-row">
                                <span>运费</span>
                                <span>{shippingFee === 0 ? '免费' : `RM ${shippingFee.toFixed(2)}`}</span>
                            </div>
                            {shippingFee > 0 && (
                                <div className="free-shipping-hint">
                                    再买 RM {(50 - cartTotal).toFixed(2)} 即可免费送货
                                </div>
                            )}
                            <div className="summary-row total">
                                <span>总计</span>
                                <span>RM {total.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
