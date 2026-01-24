import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import Icons from '../../icons';
import '../admin/AdminProductManagement.css';

export default function AdminOrderManagement() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchOrders();
    }, [filter]);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            let query = supabase
                .from('orders')
                .select('*, order_items(*)')  // Fetch related items
                .order('created_at', { ascending: false });

            if (filter !== 'all') {
                query = query.eq('status', filter);
            }

            const { data, error } = await query;
            if (error) throw error;
            setOrders(data || []);
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateOrderStatus = async (orderId, newStatus) => {
        try {
            const { error } = await supabase
                .from('orders')
                .update({ status: newStatus })
                .eq('id', orderId);

            if (error) throw error;
            alert('订单状态已更新！');
            fetchOrders();
        } catch (error) {
            console.error('Error updating order:', error);
            alert('更新失败：' + error.message);
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            pending: { text: '待处理', class: 'pending' },
            processing: { text: '处理中', class: 'processing' },
            completed: { text: '已完成', class: 'completed' },
            cancelled: { text: '已取消', class: 'cancelled' }
        };
        return badges[status] || badges.pending;
    };

    return (
        <div className="admin-page">
            <div className="page-header">
                <div>
                    <h1>订单管理</h1>
                    <p>查看和管理所有订单</p>
                </div>
                <div className="filter-tabs">
                    <button
                        className={filter === 'all' ? 'active' : ''}
                        onClick={() => setFilter('all')}
                    >
                        全部
                    </button>
                    <button
                        className={filter === 'pending' ? 'active' : ''}
                        onClick={() => setFilter('pending')}
                    >
                        待处理
                    </button>
                    <button
                        className={filter === 'processing' ? 'active' : ''}
                        onClick={() => setFilter('processing')}
                    >
                        处理中
                    </button>
                    <button
                        className={filter === 'completed' ? 'active' : ''}
                        onClick={() => setFilter('completed')}
                    >
                        已完成
                    </button>
                </div>
            </div>

            <div className="page-content">
                {loading ? (
                    <div className="loading-state">加载中...</div>
                ) : orders.length === 0 ? (
                    <div className="empty-state">
                        <Icons.Box style={{ fontSize: '3rem', color: '#94a3b8' }} />
                        <h3>暂无订单</h3>
                        <p>还没有任何订单</p>
                    </div>
                ) : (
                    <div className="products-table-container">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>订单号</th>
                                    <th>客户</th>
                                    <th>总金额</th>
                                    <th>商品数量</th>
                                    <th>付款方式</th>
                                    <th>状态</th>
                                    <th>创建时间</th>
                                    <th>操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map(order => {
                                    // Handle JSONB shipping_address if it's already an object (Supabase converts it)
                                    const shippingName = order.shipping_address?.name || '未知';
                                    const itemsCount = order.order_items?.length || 0;
                                    const statusBadge = getStatusBadge(order.status);

                                    return (
                                        <tr key={order.id}>
                                            <td><strong>#{order.id}</strong></td>
                                            <td>{shippingName}</td>
                                            <td><strong>RM {order.total.toFixed(2)}</strong></td>
                                            <td>{itemsCount} 件</td>
                                            <td>
                                                {order.payment_method === 'cod' && '货到付款'}
                                                {order.payment_method === 'online' && '网上银行'}
                                                {order.payment_method === 'ewallet' && '电子钱包'}
                                            </td>
                                            <td>
                                                <span className={`status-badge ${statusBadge.class}`}>
                                                    {statusBadge.text}
                                                </span>
                                            </td>
                                            <td>{new Date(order.created_at).toLocaleString('zh-CN')}</td>
                                            <td>
                                                <div className="action-buttons">
                                                    {order.status === 'pending' && (
                                                        <button
                                                            className="btn-edit"
                                                            onClick={() => updateOrderStatus(order.id, 'processing')}
                                                        >
                                                            处理
                                                        </button>
                                                    )}
                                                    {order.status === 'processing' && (
                                                        <button
                                                            className="btn-edit"
                                                            onClick={() => updateOrderStatus(order.id, 'completed')}
                                                        >
                                                            完成
                                                        </button>
                                                    )}
                                                    {order.status !== 'cancelled' && order.status !== 'completed' && (
                                                        <button
                                                            className="btn-delete"
                                                            onClick={() => updateOrderStatus(order.id, 'cancelled')}
                                                        >
                                                            取消
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
