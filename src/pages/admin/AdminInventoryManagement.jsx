import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import Icons from '../../icons';
import '../admin/AdminProductManagement.css'; // Reuse basic admin styles
import './AdminInventory.css'; // Specific styles

export default function AdminInventoryManagement() {
    const { user } = useAuth();
    const [inventoryData, setInventoryData] = useState([]);
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [adjustment, setAdjustment] = useState({
        type: 'in', // 'in' or 'out'
        quantity: 1,
        reason: 'purchase' // purchase, return, damage, correction, other
    });

    useEffect(() => {
        fetchInventory();
        fetchLogs();
    }, []);

    const fetchInventory = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('products')
                .select('id, name, image_url, stock, category')
                .order('stock', { ascending: true }); // Low stock first

            if (error) throw error;
            setInventoryData(data || []);
        } catch (error) {
            console.error('Error fetching inventory:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchLogs = async () => {
        try {
            const { data, error } = await supabase
                .from('inventory_logs')
                .select(`
                    id, 
                    type, 
                    quantity, 
                    reason, 
                    created_at,
                    product:products(name),
                    operator_id
                `)
                .order('created_at', { ascending: false })
                .limit(50); // Last 50 logs

            if (error) throw error;
            setLogs(data || []);
        } catch (error) {
            console.error('Error fetching logs:', error);
        }
    };

    const handleStockAdjustment = async (e) => {
        e.preventDefault();
        if (!selectedProduct) return;

        const qty = parseInt(adjustment.quantity);
        if (qty <= 0) {
            alert('数量必须大于0');
            return;
        }

        try {
            // 1. Calculate new stock
            const currentStock = selectedProduct.stock;
            const change = adjustment.type === 'in' ? qty : -qty;
            const newStock = currentStock + change;

            if (newStock < 0) {
                alert('库存不足以扣减！');
                return;
            }

            // 2. Insert Log
            const { error: logError } = await supabase
                .from('inventory_logs')
                .insert([{
                    product_id: selectedProduct.id,
                    type: adjustment.type,
                    quantity: qty,
                    reason: adjustment.reason,
                    operator_id: user.id
                }]);

            if (logError) throw logError;

            // 3. Update Product Stock
            const { error: productError } = await supabase
                .from('products')
                .update({ stock: newStock })
                .eq('id', selectedProduct.id);

            if (productError) throw productError;

            alert('库存调整成功！');
            setShowModal(false);
            fetchInventory();
            fetchLogs();

            // Reset form
            setAdjustment({ type: 'in', quantity: 1, reason: 'purchase' });
        } catch (error) {
            console.error('Error adjusting stock:', error);
            alert('调整失败: ' + error.message);
        }
    };

    const openAdjustModal = (product) => {
        setSelectedProduct(product);
        setShowModal(true);
    };

    return (
        <div className="admin-page">
            <div className="page-header">
                <div>
                    <h1>库存智能管理</h1>
                    <p>监控库存水平，处理出入库，追踪库存变动历史</p>
                </div>
                <div className="inventory-stats">
                    <div className="inv-stat warning">
                        <span className="label">低库存预警</span>
                        <span className="value">{inventoryData.filter(i => i.stock <= 5).length}</span>
                    </div>
                    <div className="inv-stat info">
                        <span className="label">总SKU数量</span>
                        <span className="value">{inventoryData.length}</span>
                    </div>
                </div>
            </div>

            <div className="inventory-layout">
                {/* Main Inventory List */}
                <div className="page-content main-panel">
                    <h3>📦 实时库存列表</h3>
                    {loading ? (
                        <div className="loading-state">加载中...</div>
                    ) : (
                        <div className="products-table-container">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>商品</th>
                                        <th>当前库存</th>
                                        <th>状态</th>
                                        <th>操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {inventoryData.map(item => (
                                        <tr key={item.id}>
                                            <td className="product-cell">
                                                <img
                                                    src={item.image_url || 'https://via.placeholder.com/40'}
                                                    alt={item.name}
                                                    className="product-mini-thumb"
                                                />
                                                <div>
                                                    <div className="p-name">{item.name}</div>
                                                    <div className="p-cat">{item.category}</div>
                                                </div>
                                            </td>
                                            <td>
                                                <span className="stock-number">{item.stock}</span>
                                            </td>
                                            <td>
                                                {item.stock === 0 ? (
                                                    <span className="badge badge-out">缺货</span>
                                                ) : item.stock <= 5 ? (
                                                    <span className="badge badge-low">紧张</span>
                                                ) : (
                                                    <span className="badge badge-ok">充足</span>
                                                )}
                                            </td>
                                            <td>
                                                <button
                                                    className="btn-action-sm"
                                                    onClick={() => openAdjustModal(item)}
                                                >
                                                    调整库存
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Sidebar: Recent Logs */}
                <div className="side-panel">
                    <h3>📋 最近变动记录</h3>
                    <div className="logs-list">
                        {logs.length === 0 ? (
                            <p className="no-logs">暂无变动记录</p>
                        ) : logs.map(log => (
                            <div key={log.id} className="log-item">
                                <div className={`log-icon ${log.type}`}>
                                    {log.type === 'in' ? '+' : '-'}
                                </div>
                                <div className="log-details">
                                    <div className="log-title">
                                        {log.product?.name}
                                        <span className={`log-change ${log.type}`}>
                                            {log.type === 'in' ? '+' : '-'}{log.quantity}
                                        </span>
                                    </div>
                                    <div className="log-meta">
                                        {log.reason === 'purchase' && '采购入库'}
                                        {log.reason === 'return' && '退货入库'}
                                        {log.reason === 'damage' && '损耗/过期'}
                                        {log.reason === 'correction' && '盘点盘亏'}
                                        {log.reason === 'sale' && '销售出库'}
                                        {log.reason === 'other' && '其他调整'}
                                        {' • '}
                                        {new Date(log.created_at).toLocaleString('zh-CN', {
                                            month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit'
                                        })}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Adjustment Modal */}
            {showModal && selectedProduct && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content inventory-modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>库存调整: {selectedProduct.name}</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleStockAdjustment}>
                            <div className="current-stock-display">
                                当前库存: <strong>{selectedProduct.stock}</strong>
                            </div>

                            <div className="form-group">
                                <label>操作类型</label>
                                <div className="radio-group-segmented">
                                    <label className={adjustment.type === 'in' ? 'active in' : ''}>
                                        <input
                                            type="radio"
                                            checked={adjustment.type === 'in'}
                                            onChange={() => setAdjustment({ ...adjustment, type: 'in', reason: 'purchase' })}
                                        />
                                        📥 入库 (增加)
                                    </label>
                                    <label className={adjustment.type === 'out' ? 'active out' : ''}>
                                        <input
                                            type="radio"
                                            checked={adjustment.type === 'out'}
                                            onChange={() => setAdjustment({ ...adjustment, type: 'out', reason: 'damage' })}
                                        />
                                        📤 出库 (减少)
                                    </label>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>数量</label>
                                <input
                                    type="number"
                                    min="1"
                                    className="input-lg"
                                    value={adjustment.quantity}
                                    onChange={e => setAdjustment({ ...adjustment, quantity: e.target.value })}
                                />
                            </div>

                            <div className="form-group">
                                <label>调整原因</label>
                                <select
                                    value={adjustment.reason}
                                    onChange={e => setAdjustment({ ...adjustment, reason: e.target.value })}
                                >
                                    {adjustment.type === 'in' ? (
                                        <>
                                            <option value="purchase">🛒 采购补货</option>
                                            <option value="return">↩️ 客户退货</option>
                                            <option value="other">📝 其他入库</option>
                                        </>
                                    ) : (
                                        <>
                                            <option value="damage">💔 损坏/过期</option>
                                            <option value="correction">📊 盘点盘亏</option>
                                            <option value="other">📝 其他出库</option>
                                        </>
                                    )}
                                </select>
                            </div>

                            <div className="modal-actions">
                                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>取消</button>
                                <button type="submit" className="btn btn-primary">确认调整</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
