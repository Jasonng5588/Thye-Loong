import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import Icons from '../../icons';
import '../admin/AdminProductManagement.css';

export default function AdminVoucherManagement() {
    const [vouchers, setVouchers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        code: '',
        type: 'fixed', // fixed or percentage
        value: '',
        min_purchase: 0,
        max_discount: '', // only for percentage
        valid_from: new Date().toISOString().slice(0, 16),
        valid_to: '',
        usage_limit: 100,
        status: 'active'
    });

    useEffect(() => {
        fetchVouchers();
    }, []);

    const fetchVouchers = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('vouchers')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setVouchers(data || []);
        } catch (error) {
            console.error('Error fetching vouchers:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const voucherData = {
                ...formData,
                value: parseFloat(formData.value),
                min_purchase: parseFloat(formData.min_purchase) || 0,
                max_discount: formData.max_discount ? parseFloat(formData.max_discount) : null,
                usage_limit: parseInt(formData.usage_limit) || 0,
                code: formData.code.toUpperCase(),
                valid_from: formData.valid_from || null,
                valid_to: formData.valid_to || null // Fix: Send null instead of empty string
            };

            const { error } = await supabase
                .from('vouchers')
                .insert([voucherData]);

            if (error) throw error;

            alert('Voucher 创建成功！');
            setShowModal(false);
            fetchVouchers();
            setFormData({
                code: '', type: 'fixed', value: '', min_purchase: 0,
                max_discount: '', valid_from: new Date().toISOString().slice(0, 16),
                valid_to: '', usage_limit: 100, status: 'active'
            });
        } catch (error) {
            alert('创建失败: ' + error.message);
        }
    };

    const toggleStatus = async (id, currentStatus) => {
        const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
        try {
            await supabase.from('vouchers').update({ status: newStatus }).eq('id', id);
            fetchVouchers();
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="admin-page">
            <div className="page-header">
                <div>
                    <h1>优惠券管理</h1>
                    <p>设置促销规则、有效期及使用限制</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    + 创建 Voucher
                </button>
            </div>

            <div className="page-content">
                {loading ? (
                    <div className="loading-state">加载中...</div>
                ) : vouchers.length === 0 ? (
                    <div className="empty-state">
                        <Icons.Tag style={{ fontSize: '3rem', color: '#94a3b8' }} />
                        <h3>暂无优惠券</h3>
                        <p>创建您的第一个促销活动吧</p>
                    </div>
                ) : (
                    <div className="products-table-container">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>代码</th>
                                    <th>类型/面值</th>
                                    <th>规则</th>
                                    <th>有效期</th>
                                    <th>使用情况</th>
                                    <th>状态</th>
                                    <th>操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                {vouchers.map(v => (
                                    <tr key={v.id}>
                                        <td>
                                            <span className="voucher-code">{v.code}</span>
                                        </td>
                                        <td>
                                            <div className="voucher-value">
                                                {v.type === 'fixed' ? 'RM ' : ''}{v.value}{v.type === 'percentage' ? '%' : ''}
                                            </div>
                                            <div className="text-secondary small">
                                                {v.type === 'percentage' && v.max_discount ? `最高扣减 RM${v.max_discount}` : '无上限'}
                                            </div>
                                        </td>
                                        <td>
                                            <div className="small">最低消费: RM {v.min_purchase}</div>
                                        </td>
                                        <td>
                                            <div className="small">
                                                从: {new Date(v.valid_from).toLocaleDateString()}<br />
                                                至: {v.valid_to ? new Date(v.valid_to).toLocaleDateString() : '永久有效'}
                                            </div>
                                        </td>
                                        <td>
                                            <div className="usage-bar-container">
                                                <div className="usage-text">{v.used_count} / {v.usage_limit}</div>
                                                <div className="usage-progress">
                                                    <div className="bar" style={{ width: `${(v.used_count / v.usage_limit) * 100}%` }}></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`status-badge ${v.status === 'active' ? 'completed' : 'cancelled'}`}>
                                                {v.status === 'active' ? '进行中' : '已失效'}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                className={`btn-toggle ${v.status}`}
                                                onClick={() => toggleStatus(v.id, v.status)}
                                            >
                                                {v.status === 'active' ? '停止' : '激活'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Create Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>创建新优惠券</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleSubmit} className="product-form">
                            <div className="form-group">
                                <label>优惠码 (CODE) *</label>
                                <input
                                    type="text"
                                    value={formData.code}
                                    onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                                    placeholder="例如: CNY2024"
                                    required
                                />
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>类型</label>
                                    <select
                                        value={formData.type}
                                        onChange={e => setFormData({ ...formData, type: e.target.value })}
                                    >
                                        <option value="fixed">直减金额 (RM)</option>
                                        <option value="percentage">折扣百分比 (%)</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>面值 *</label>
                                    <input
                                        type="number"
                                        value={formData.value}
                                        onChange={e => setFormData({ ...formData, value: e.target.value })}
                                        placeholder={formData.type === 'fixed' ? '例如: 10' : '例如: 20 (即8折)'}
                                        required
                                    />
                                </div>
                            </div>

                            {formData.type === 'percentage' && (
                                <div className="form-group">
                                    <label>最高抵扣金额 (可选)</label>
                                    <input
                                        type="number"
                                        value={formData.max_discount}
                                        onChange={e => setFormData({ ...formData, max_discount: e.target.value })}
                                        placeholder="例如: 50"
                                    />
                                </div>
                            )}

                            <div className="form-group">
                                <label>最低消费门槛 (RM)</label>
                                <input
                                    type="number"
                                    value={formData.min_purchase}
                                    onChange={e => setFormData({ ...formData, min_purchase: e.target.value })}
                                    placeholder="0 表示无门槛"
                                />
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>生效时间</label>
                                    <input
                                        type="datetime-local"
                                        value={formData.valid_from}
                                        onChange={e => setFormData({ ...formData, valid_from: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>过期时间 (可选)</label>
                                    <input
                                        type="datetime-local"
                                        value={formData.valid_to}
                                        onChange={e => setFormData({ ...formData, valid_to: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>总发行数量</label>
                                <input
                                    type="number"
                                    value={formData.usage_limit}
                                    onChange={e => setFormData({ ...formData, usage_limit: e.target.value })}
                                />
                            </div>

                            <div className="modal-actions">
                                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>取消</button>
                                <button type="submit" className="btn btn-primary">创建</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
