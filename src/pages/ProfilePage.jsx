import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import Icons from '../icons';
import './ProfilePage.css';

export default function ProfilePage() {
    const { user: authUser, logout } = useAuth();
    const [user, setUser] = useState(authUser);
    const [orders, setOrders] = useState([]);
    const [activeTab, setActiveTab] = useState('profile');

    useEffect(() => {
        if (authUser) {
            fetchLatestProfile();
            fetchUserOrders();
        }
    }, [authUser]);

    const fetchUserOrders = async () => {
        try {
            const { data, error } = await supabase
                .from('orders')
                .select('*, order_items(*)')
                .eq('user_id', authUser.id)
                .order('created_at', { ascending: false });

            if (data) setOrders(data);
        } catch (error) {
            console.error('Error fetching orders:', error);
        }
    };

    const fetchLatestProfile = async () => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', authUser.id)
                .single();

            if (data) {
                // Merge auth info (email) with profile info
                setUser({ ...authUser, ...data });
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
        }
    };

    const handleLogout = async () => {
        await logout();
        window.location.href = '/';
    };

    if (!user) {
        return (
            <div className="profile-page">
                <div className="container">
                    <div className="not-logged-in">
                        <Icons.User style={{ fontSize: '4rem', color: '#94a3b8' }} />
                        <h2>请先登录</h2>
                        <p>登录后可以查看个人信息和订单</p>
                        <Link to="/" className="btn btn-primary">返回首页</Link>
                    </div>
                </div>
            </div>
        );
    }

    const getTierColor = (tier) => {
        switch (tier) {
            case 'platinum': return 'linear-gradient(135deg, #e5e7eb 0%, #9ca3af 100%)';
            case 'gold': return 'linear-gradient(135deg, #fcd34d 0%, #d97706 100%)';
            case 'silver': return 'linear-gradient(135deg, #e5e7eb 0%, #9ca3af 100%)'; // adjust color
            default: return 'linear-gradient(135deg, #fdba74 0%, #c2410c 100%)'; // Bronze
        }
    }

    return (
        <div className="profile-page">
            <div className="container">
                <div className="profile-layout">
                    {/* Sidebar */}
                    <aside className="profile-sidebar">
                        <div className="user-card">
                            <div className="user-avatar-lg">
                                {user.name ? user.name[0].toUpperCase() : 'U'}
                            </div>
                            <h2 className="user-display-name">{user.name}</h2>
                            <p className="user-email">{user.email}</p>

                            {/* Loyalty Card */}
                            <div className="loyalty-badge" style={{
                                background: getTierColor(user.membership_tier || 'bronze'),
                                marginTop: '1rem',
                                padding: '0.75rem',
                                borderRadius: '8px',
                                color: 'white',
                                textAlign: 'center'
                            }}>
                                <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>会员等级</div>
                                <div style={{ fontSize: '1.1rem', fontWeight: 'bold', textTransform: 'uppercase' }}>
                                    {user.membership_tier || 'Bronze'} Member
                                </div>
                                <div style={{ marginTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.3)', paddingTop: '0.5rem' }}>
                                    <div style={{ fontSize: '0.8rem' }}>可用积分</div>
                                    <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{user.points || 0} PTS</div>
                                </div>
                            </div>

                            {user.isAdmin && (
                                <Link to="/admin" className="btn btn-primary btn-block admin-btn">
                                    <Icons.Store style={{ marginRight: '8px' }} />
                                    后台管理
                                </Link>
                            )}
                        </div>
                        <nav className="profile-nav">
                            <button
                                className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
                                onClick={() => setActiveTab('profile')}
                            >
                                <Icons.User /> 个人信息
                            </button>
                            <button
                                className={`nav-item ${activeTab === 'orders' ? 'active' : ''}`}
                                onClick={() => setActiveTab('orders')}
                            >
                                <Icons.Box /> 我的订单
                            </button>
                            <button
                                className={`nav-item ${activeTab === 'favorites' ? 'active' : ''}`}
                                onClick={() => setActiveTab('favorites')}
                            >
                                <Icons.Heart /> 我的收藏
                            </button>
                            {user.isAdmin && (
                                <Link to="/admin" className="nav-item admin-link">
                                    <Icons.Store /> 后台管理
                                </Link>
                            )}
                            <button className="nav-item logout-item" onClick={handleLogout}>
                                <Icons.MapMarker /> 退出登录
                            </button>
                        </nav>
                    </aside>

                    {/* Main Content */}
                    <main className="profile-main">
                        {activeTab === 'profile' && (
                            <div className="profile-content">
                                <h2>个人信息</h2>
                                <div className="info-grid">
                                    <div className="info-item">
                                        <label>姓名</label>
                                        <div className="info-value">{user.name}</div>
                                    </div>
                                    <div className="info-item">
                                        <label>邮箱</label>
                                        <div className="info-value">{user.email}</div>
                                    </div>
                                    <div className="info-item">
                                        <label>电话</label>
                                        <div className="info-value">{user.phone || '未设置'}</div>
                                    </div>
                                    <div className="info-item">
                                        <label>会员等级</label>
                                        <div className="info-value">
                                            <span className="member-badge">普通会员</span>
                                        </div>
                                    </div>
                                </div>
                                <button className="btn btn-primary" style={{ marginTop: '2rem' }}>
                                    编辑资料
                                </button>
                            </div>
                        )}

                        {activeTab === 'orders' && (
                            <div className="profile-content">
                                <h2>我的订单</h2>
                                {orders.length === 0 ? (
                                    <div className="empty-state">
                                        <Icons.Box style={{ fontSize: '4rem', color: '#94a3b8' }} />
                                        <p>暂无订单记录</p>
                                        <Link to="/products" className="btn btn-primary">去购物</Link>
                                    </div>
                                ) : (
                                    <div className="orders-list">
                                        {orders.map(order => (
                                            <div key={order.id} className="order-card" style={{
                                                border: '1px solid #e2e8f0',
                                                borderRadius: '8px',
                                                padding: '1.5rem',
                                                marginBottom: '1rem',
                                                background: 'white'
                                            }}>
                                                <div className="order-header" style={{
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    borderBottom: '1px solid #f1f5f9',
                                                    paddingBottom: '1rem',
                                                    marginBottom: '1rem'
                                                }}>
                                                    <div>
                                                        <div style={{ fontWeight: 'bold' }}>订单号: #{order.id}</div>
                                                        <div style={{ fontSize: '0.875rem', color: '#64748b' }}>
                                                            {new Date(order.created_at).toLocaleString('zh-CN')}
                                                        </div>
                                                    </div>
                                                    <div style={{ textAlign: 'right' }}>
                                                        <span className={`status-badge ${order.status}`} style={{
                                                            padding: '0.25rem 0.75rem',
                                                            borderRadius: '999px',
                                                            fontSize: '0.875rem',
                                                            fontWeight: '600',
                                                            background: order.status === 'completed' ? '#dcfce7' : '#f1f5f9',
                                                            color: order.status === 'completed' ? '#166534' : '#475569'
                                                        }}>
                                                            {order.status === 'pending' && '待处理'}
                                                            {order.status === 'processing' && '处理中'}
                                                            {order.status === 'completed' && '已完成'}
                                                            {order.status === 'cancelled' && '已取消'}
                                                        </span>
                                                        <div style={{ marginTop: '0.5rem', fontWeight: 'bold' }}>
                                                            RM {order.total.toFixed(2)}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="order-items">
                                                    {order.order_items?.map(item => (
                                                        <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                            <span>{item.product_name} x {item.quantity}</span>
                                                            <span>RM {item.price.toFixed(2)}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'favorites' && (
                            <div className="profile-content">
                                <h2>我的收藏</h2>
                                <div className="empty-state">
                                    <Icons.Heart style={{ fontSize: '4rem', color: '#94a3b8' }} />
                                    <p>暂无收藏商品</p>
                                    <Link to="/products" className="btn btn-primary">去逛逛</Link>
                                </div>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}
