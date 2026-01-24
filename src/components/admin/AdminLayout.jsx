import { Link, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Icons from '../../icons';
import './AdminLayout.css';

export default function AdminLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    // Check if user is admin
    if (!user || !user.isAdmin) {
        return (
            <div className="admin-auth-error">
                <div className="error-content">
                    <Icons.Store style={{ fontSize: '4rem', color: '#ef4444' }} />
                    <h2>权限不足</h2>
                    <p>只有管理员才能访问后台管理系统</p>
                    <button onClick={() => navigate('/')} className="btn btn-primary">
                        返回首页
                    </button>
                </div>
            </div>
        );
    }

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    return (
        <div className="admin-layout">
            {/* Sidebar */}
            <aside className="admin-sidebar">
                <div className="sidebar-header">
                    <Link to="/admin" className="admin-logo">
                        <div className="logo-icon">TL</div>
                        <div>
                            <div className="logo-name">Thye Loong</div>
                            <div className="logo-subtitle">管理后台</div>
                        </div>
                    </Link>
                </div>

                <nav className="sidebar-nav">
                    <Link to="/admin" className="nav-item">
                        <Icons.Home /> Dashboard
                    </Link>
                    <Link to="/admin/products" className="nav-item">
                        <Icons.ShoppingCart /> 商品管理
                    </Link>
                    <Link to="/admin/inventory" className="nav-item">
                        <Icons.Box /> 库存管理
                    </Link>
                    <Link to="/admin/vouchers" className="nav-item">
                        <Icons.Tag /> Voucher管理
                    </Link>
                    <Link to="/admin/orders" className="nav-item">
                        <Icons.Delivery /> 订单管理
                    </Link>
                    <Link to="/admin/users" className="nav-item">
                        <Icons.User /> 用户管理
                    </Link>
                    <Link to="/admin/analytics" className="nav-item">
                        <Icons.Fire /> 数据分析
                    </Link>
                    <Link to="/admin/loyalty" className="nav-item">
                        <Icons.Sparkles /> 会员积分
                    </Link>
                    <Link to="/admin/content" className="nav-item">
                        <Icons.Box /> 内容管理
                    </Link>
                    <Link to="/admin/settings" className="nav-item">
                        <Icons.Money /> 系统设置
                    </Link>
                </nav>

                <div className="sidebar-footer">
                    <Link to="/" className="back-to-site">
                        <Icons.Home style={{ fontSize: '1rem' }} /> 返回前台
                    </Link>
                </div>
            </aside>

            {/* Main Content */}
            <div className="admin-main">
                {/* Header */}
                <header className="admin-header">
                    <div className="header-left">
                        <h1 className="header-title">管理后台</h1>
                    </div>
                    <div className="header-right">
                        <div className="admin-user-info">
                            <div className="user-avatar">{user.name[0].toUpperCase()}</div>
                            <div className="user-details">
                                <div className="user-name">{user.name}</div>
                                <div className="user-role">系统管理员</div>
                            </div>
                        </div>
                        <button onClick={handleLogout} className="btn-logout">
                            退出登录
                        </button>
                    </div>
                </header>

                {/* Page Content */}
                <main className="admin-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
