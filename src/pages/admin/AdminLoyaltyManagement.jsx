import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import Icons from '../../icons';
import '../admin/AdminProductManagement.css';
import '../admin/AdminInventory.css'; // Reuse log styles

export default function AdminLoyaltyManagement() {
    const [users, setUsers] = useState([]);
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [adjustment, setAdjustment] = useState({
        amount: 10,
        type: 'earn', // earn (add), redeem (subtract)
        description: '管理员手动调整'
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch users with points
            const { data: userData } = await supabase
                .from('profiles')
                .select('*')
                .order('points', { ascending: false });
            setUsers(userData || []);

            // Fetch recent logs
            const { data: logData } = await supabase
                .from('point_logs')
                .select('*, profiles(name)')
                .order('created_at', { ascending: false })
                .limit(50);
            setLogs(logData || []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAdjustPoints = async (e) => {
        e.preventDefault();
        if (!selectedUser) return;

        const amount = parseInt(adjustment.amount);
        const finalAmount = adjustment.type === 'earn' ? amount : -amount;

        try {
            // 1. Log the transaction
            const { error: logError } = await supabase.from('point_logs').insert([{
                user_id: selectedUser.id,
                amount: finalAmount,
                type: 'adjust',
                description: adjustment.description
            }]);
            if (logError) throw logError;

            // 2. Update user profile
            const newPoints = (selectedUser.points || 0) + finalAmount;
            if (newPoints < 0) {
                alert('积分不足，无法扣减');
                return;
            }

            const { error: profileError } = await supabase
                .from('profiles')
                .update({ points: newPoints })
                .eq('id', selectedUser.id);
            if (profileError) throw profileError;

            alert('积分调整成功！');
            setShowModal(false);
            fetchData();
        } catch (error) {
            alert('操作失败: ' + error.message);
        }
    };

    const openAdjustModal = (user) => {
        setSelectedUser(user);
        setShowModal(true);
    };

    const getTierBadge = (tier) => {
        const colors = {
            bronze: { bg: '#fdba74', color: '#7c2d12' },
            silver: { bg: '#e2e8f0', color: '#475569' },
            gold: { bg: '#fcd34d', color: '#92400e' },
            platinum: { bg: '#e5e7eb', color: '#1f2937' },
        };
        const style = colors[tier || 'bronze'];
        return (
            <span style={{
                background: style.bg, color: style.color,
                padding: '2px 8px', borderRadius: '4px',
                fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase'
            }}>
                {tier || 'Bronze'}
            </span>
        );
    };

    return (
        <div className="admin-page">
            <div className="page-header">
                <div>
                    <h1>会员积分管理 (Loyalty)</h1>
                    <p>管理用户积分、等级及变动记录</p>
                </div>
            </div>

            <div className="inventory-layout" style={{ gridTemplateColumns: '1fr 350px' }}>
                {/* Users List */}
                <div className="page-content main-panel">
                    <h3>👥 会员列表</h3>
                    {loading ? <p>加载中...</p> : (
                        <div className="products-table-container">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>用户</th>
                                        <th>等级</th>
                                        <th>当前积分</th>
                                        <th>累计消费</th>
                                        <th>操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map(user => (
                                        <tr key={user.id}>
                                            <td>
                                                <div style={{ fontWeight: '600' }}>{user.name || '未命名'}</div>
                                                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{user.phone}</div>
                                            </td>
                                            <td>{getTierBadge(user.membership_tier)}</td>
                                            <td><strong style={{ color: '#0ea5e9' }}>{user.points || 0}</strong></td>
                                            <td>RM {user.total_spent || 0}</td>
                                            <td>
                                                <button
                                                    className="btn-action-sm"
                                                    onClick={() => openAdjustModal(user)}
                                                >
                                                    调整积分
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Logs Sidebar */}
                <div className="side-panel">
                    <h3>📜 积分变动记录</h3>
                    <div className="logs-list">
                        {logs.length === 0 ? <p className="no-logs">暂无记录</p> : logs.map(log => (
                            <div key={log.id} className="log-item">
                                <div className={`log-icon ${log.amount > 0 ? 'in' : 'out'}`}>
                                    {log.amount > 0 ? '+' : '-'}
                                </div>
                                <div className="log-details">
                                    <div className="log-title">
                                        {log.profiles?.name || '用户'}
                                        <span className={`log-change ${log.amount > 0 ? 'in' : 'out'}`}>
                                            {log.amount > 0 ? '+' : ''}{log.amount}
                                        </span>
                                    </div>
                                    <div className="log-meta">
                                        {log.description} • {new Date(log.created_at).toLocaleDateString()}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Adjustment Modal */}
            {showModal && selectedUser && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" style={{ maxWidth: '500px' }} onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>调整积分: {selectedUser.name}</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleAdjustPoints} className="product-form">
                            <div className="current-stock-display">
                                当前积分: <strong>{selectedUser.points || 0}</strong>
                            </div>

                            <div className="form-group">
                                <label>操作类型</label>
                                <div className="radio-group-segmented">
                                    <label className={adjustment.type === 'earn' ? 'active in' : ''}>
                                        <input
                                            type="radio"
                                            checked={adjustment.type === 'earn'}
                                            onChange={() => setAdjustment({ ...adjustment, type: 'earn' })}
                                        />
                                        🎁 奖励积分 (增加)
                                    </label>
                                    <label className={adjustment.type === 'redeem' ? 'active out' : ''}>
                                        <input
                                            type="radio"
                                            checked={adjustment.type === 'redeem'}
                                            onChange={() => setAdjustment({ ...adjustment, type: 'redeem' })}
                                        />
                                        🔻 扣除积分 (减少)
                                    </label>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>积分数量</label>
                                <input
                                    type="number"
                                    value={adjustment.amount}
                                    onChange={e => setAdjustment({ ...adjustment, amount: e.target.value })}
                                    className="input"
                                    min="1"
                                />
                            </div>

                            <div className="form-group">
                                <label>备注/原因</label>
                                <input
                                    type="text"
                                    value={adjustment.description}
                                    onChange={e => setAdjustment({ ...adjustment, description: e.target.value })}
                                    className="input"
                                    placeholder="例如: 参与活动赠送"
                                />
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
