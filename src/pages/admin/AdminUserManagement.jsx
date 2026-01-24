import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import Icons from '../../icons';
import '../admin/AdminProductManagement.css';
import '../admin/AdminInventory.css'; // Reuse modal styles

export default function AdminUserManagement() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({ name: '', phone: '', email: '' });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setUsers(data || []);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (user) => {
        setEditingUser(user);
        setFormData({
            name: user.name || '',
            phone: user.phone || '',
            email: user.email || ''
        });
        setShowModal(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            const { error } = await supabase
                .from('profiles')
                .update({
                    name: formData.name,
                    phone: formData.phone
                    // Email usually shouldn't be changed by admin directly in profiles without auth update, 
                    // but for display profile we allow it.
                })
                .eq('id', editingUser.id);

            if (error) throw error;

            alert('用户信息更新成功！');
            setShowModal(false);
            fetchUsers();
        } catch (error) {
            alert('更新失败: ' + error.message);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('确定要删除此用户吗？这不会删除登录账号，只会清除资料。')) return;

        try {
            const { error } = await supabase.from('profiles').delete().eq('id', id);
            if (error) throw error;
            fetchUsers();
        } catch (error) {
            alert('删除失败: ' + error.message);
        }
    };

    return (
        <div className="admin-page">
            <div className="page-header">
                <div>
                    <h1>用户管理</h1>
                    <p>查看、编辑和管理注册会员信息</p>
                </div>
            </div>

            <div className="page-content">
                {loading ? (
                    <div className="loading-state">加载中...</div>
                ) : users.length === 0 ? (
                    <div className="empty-state">
                        <Icons.User style={{ fontSize: '3rem', color: '#94a3b8' }} />
                        <h3>暂无用户</h3>
                    </div>
                ) : (
                    <div className="products-table-container">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>用户</th>
                                    <th>联系方式</th>
                                    <th>注册时间</th>
                                    <th>操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(user => (
                                    <tr key={user.id}>
                                        <td>
                                            <div style={{ fontWeight: '600', color: '#1e293b' }}>
                                                {user.name || '未命名用户'}
                                            </div>
                                            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                                                {user.email || '无邮箱'}
                                            </div>
                                        </td>
                                        <td>{user.phone || '未设置'}</td>
                                        <td>{new Date(user.created_at).toLocaleString('zh-CN')}</td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button
                                                    className="btn-action-sm"
                                                    style={{ color: '#0ea5e9', borderColor: '#e0f2fe', background: '#f0f9ff' }}
                                                    onClick={() => handleEdit(user)}
                                                >
                                                    编辑
                                                </button>
                                                <button
                                                    className="btn-action-sm"
                                                    style={{ color: '#ef4444', borderColor: '#fee2e2', background: '#fef2f2' }}
                                                    onClick={() => handleDelete(user.id)}
                                                >
                                                    删除
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Edit Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>编辑用户资料</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleSave} className="product-form">
                            <div className="form-group">
                                <label>邮箱 (不可修改)</label>
                                <input
                                    type="text"
                                    value={formData.email}
                                    className="input"
                                    disabled
                                    style={{ background: '#f1f5f9' }}
                                />
                            </div>

                            <div className="form-group">
                                <label>姓名</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="input"
                                    placeholder="输入真实姓名"
                                />
                            </div>

                            <div className="form-group">
                                <label>联系电话</label>
                                <input
                                    type="text"
                                    value={formData.phone}
                                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                    className="input"
                                    placeholder="+60 ..."
                                />
                            </div>

                            <div className="modal-actions">
                                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>取消</button>
                                <button type="submit" className="btn btn-primary">保存更改</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
