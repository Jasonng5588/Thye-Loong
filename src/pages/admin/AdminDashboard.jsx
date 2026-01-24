import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';
import Icons from '../../icons';
import './AdminDashboard.css';

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        todaySales: 0,
        todayOrders: 0,
        totalUsers: 0,
        totalProducts: 0,
        pendingOrders: 0,
        lowStockItems: 0
    });
    const [recentOrders, setRecentOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const today = new Date().toISOString().split('T')[0];
            const tomorrow = new Date(new Date().getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];

            // 1. Fetch Today's Orders & Sales
            const { data: todayOrdersData } = await supabase
                .from('orders')
                .select('total, created_at')
                .gte('created_at', today)
                .lt('created_at', tomorrow);

            const todaySales = todayOrdersData?.reduce((sum, order) => sum + (order.total || 0), 0) || 0;
            const todayOrdersCount = todayOrdersData?.length || 0;

            // 2. Fetch Pending Orders Count
            const { count: pendingCount } = await supabase
                .from('orders')
                .select('*', { count: 'exact', head: true })
                .eq('status', 'pending');

            // 3. Fetch Total Users
            const { count: usersCount } = await supabase
                .from('profiles')
                .select('*', { count: 'exact', head: true });

            // 4. Fetch Products & Low Stock
            const { data: productsData } = await supabase
                .from('products')
                .select('id, stock');

            const totalProducts = productsData?.length || 0;
            const lowStockItems = productsData?.filter(p => p.stock <= 5).length || 0;

            setStats({
                todaySales,
                todayOrders: todayOrdersCount,
                totalUsers: usersCount || 0,
                totalProducts,
                pendingOrders: pendingCount || 0,
                lowStockItems
            });

            // 5. Fetch Recent Orders (Last 5)
            const { data: recentOrdersData } = await supabase
                .from('orders')
                .select('*, order_items(id)') // Just to check items existence if needed
                .order('created_at', { ascending: false })
                .limit(5);

            setRecentOrders(recentOrdersData || []);

        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-dashboard">
            <div className="dashboard-header">
                <div>
                    <h1>Dashboard</h1>
                    <p>欢迎回来！这是实时数据概览</p>
                </div>
                <div className="date-display">
                    {new Date().toLocaleDateString('zh-CN')}
                </div>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid">
                <div className="stat-card primary">
                    <div className="stat-icon">
                        <Icons.Money style={{ fontSize: '1.75rem' }} />
                    </div>
                    <div className="stat-info">
                        <div className="stat-label">今日销售额</div>
                        <div className="stat-value">RM {stats.todaySales.toFixed(2)}</div>
                        <div className="stat-change text-secondary">实时更新</div>
                    </div>
                </div>

                <div className="stat-card success">
                    <div className="stat-icon">
                        <Icons.Box style={{ fontSize: '1.75rem' }} />
                    </div>
                    <div className="stat-info">
                        <div className="stat-label">今日订单</div>
                        <div className="stat-value">{stats.todayOrders}</div>
                        <div className="stat-change text-secondary">今日新增</div>
                    </div>
                </div>

                <div className="stat-card info">
                    <div className="stat-icon">
                        <Icons.User style={{ fontSize: '1.75rem' }} />
                    </div>
                    <div className="stat-info">
                        <div className="stat-label">总用户数</div>
                        <div className="stat-value">{stats.totalUsers}</div>
                        <div className="stat-change positive">活跃会员</div>
                    </div>
                </div>

                <div className="stat-card warning">
                    <div className="stat-icon">
                        <Icons.ShoppingCart style={{ fontSize: '1.75rem' }} />
                    </div>
                    <div className="stat-info">
                        <div className="stat-label">库存商品</div>
                        <div className="stat-value">{stats.totalProducts}</div>
                        <div className={`stat-change ${stats.lowStockItems > 0 ? 'negative' : 'positive'}`}>
                            {stats.lowStockItems} 低库存
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="dashboard-content">
                {/* Recent Orders */}
                <div className="dashboard-card">
                    <div className="card-header">
                        <h3><Icons.Delivery style={{ marginRight: '8px', verticalAlign: 'middle' }} /> 最近订单</h3>
                        <Link to="/admin/orders" className="view-all">查看全部 →</Link>
                    </div>
                    <div className="orders-table">
                        {loading ? <p>加载中...</p> : recentOrders.length === 0 ? <p>暂无订单</p> : (
                            <table>
                                <thead>
                                    <tr>
                                        <th>订单号</th>
                                        <th>金额</th>
                                        <th>状态</th>
                                        <th>时间</th>
                                        <th>操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentOrders.map(order => (
                                        <tr key={order.id}>
                                            <td>#{order.id}</td>
                                            <td>RM {order.total.toFixed(2)}</td>
                                            <td>
                                                <span className={`status-badge ${order.status}`}>
                                                    {order.status === 'pending' && '待处理'}
                                                    {order.status === 'processing' && '处理中'}
                                                    {order.status === 'completed' && '已完成'}
                                                    {order.status === 'cancelled' && '已取消'}
                                                </span>
                                            </td>
                                            <td>{new Date(order.created_at).toLocaleString('zh-CN')}</td>
                                            <td>
                                                <Link to="/admin/orders" className="btn-action">查看</Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                {/* Quick Actions & Alerts */}
                <div className="dashboard-sidebar">
                    <div className="dashboard-card">
                        <h3><Icons.Fire style={{ marginRight: '8px', verticalAlign: 'middle', color: '#f59e0b' }} /> 快捷操作</h3>
                        <div className="quick-actions">
                            <Link to="/admin/products" className="action-btn">
                                <Icons.ShoppingCart /> 添加商品
                            </Link>
                            <Link to="/admin/vouchers" className="action-btn">
                                <Icons.Tag /> 创建Voucher
                            </Link>
                            <Link to="/admin/orders" className="action-btn">
                                <Icons.Box /> 处理订单
                            </Link>
                        </div>
                    </div>

                    <div className="dashboard-card alerts">
                        <h3><Icons.Fire style={{ marginRight: '8px', verticalAlign: 'middle', color: '#ef4444' }} /> 系统提醒</h3>
                        <div className="alert-list">
                            {stats.lowStockItems > 0 && (
                                <div className="alert-item warning">
                                    <Icons.Box />
                                    <div>
                                        <div className="alert-title">{stats.lowStockItems}个商品库存不足</div>
                                        <div className="alert-text">需要及时补货</div>
                                    </div>
                                </div>
                            )}
                            {stats.pendingOrders > 0 ? (
                                <div className="alert-item info">
                                    <Icons.Delivery />
                                    <div>
                                        <div className="alert-title">{stats.pendingOrders}个待处理订单</div>
                                        <div className="alert-text">请尽快处理</div>
                                    </div>
                                </div>
                            ) : (
                                <div className="alert-item success">
                                    <Icons.Check />
                                    <div>
                                        <div className="alert-title">所有订单已处理</div>
                                        <div className="alert-text">目前没有待处理事项</div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
