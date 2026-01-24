import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import Icons from '../../icons';
import '../admin/AdminProductManagement.css';

export default function AdminContentManagement() {
    const [content, setContent] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState('banner'); // 'banner' or 'notice'

    // Form Data
    const [formData, setFormData] = useState({
        title: '',
        image_url: '',
        content: '',
        link_url: '',
        type: 'banner'
    });

    useEffect(() => {
        fetchContent();
    }, []);

    const fetchContent = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('content')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setContent(data || []);
        } catch (error) {
            console.error('Fetch error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddClick = (type) => {
        setModalType(type);
        setFormData({
            title: '',
            image_url: '',
            content: '',
            link_url: '',
            type: type
        });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const { error } = await supabase
                .from('content')
                .insert([formData]);

            if (error) throw error;

            alert('发布成功！');
            setShowModal(false);
            fetchContent();
        } catch (error) {
            alert('发布失败: ' + error.message);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('确定要删除吗？')) return;
        try {
            const { error } = await supabase.from('content').delete().eq('id', id);
            if (error) throw error;
            fetchContent();
        } catch (error) {
            alert('删除失败');
        }
    };

    const banners = content.filter(c => c.type === 'banner');
    const notices = content.filter(c => c.type === 'notice');

    return (
        <div className="admin-page">
            <div className="page-header">
                <div>
                    <h1>内容管理</h1>
                    <p>管理首页轮播图、公告及促销信息</p>
                </div>
            </div>

            <div className="content-grid" style={{ display: 'grid', gap: '2rem' }}>

                {/* Banners Section */}
                <div className="content-section" style={{ background: 'white', padding: '1.5rem', borderRadius: '8px' }}>
                    <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                        <h3>🖼️ 首页轮播图 (Banners)</h3>
                        <button className="btn btn-primary" onClick={() => handleAddClick('banner')}>+ 添加 Banner</button>
                    </div>

                    <div className="banners-list" style={{ display: 'grid', gap: '1rem' }}>
                        {banners.length === 0 ? <p className="text-gray-500">暂无 Banner</p> : (
                            banners.map(banner => (
                                <div key={banner.id} style={{ display: 'flex', gap: '1rem', border: '1px solid #e2e8f0', padding: '1rem', borderRadius: '8px' }}>
                                    <img src={banner.image_url} alt={banner.title} style={{ width: '150px', height: '80px', objectFit: 'cover', borderRadius: '4px', background: '#f1f5f9' }} />
                                    <div style={{ flex: 1 }}>
                                        <h4 style={{ margin: '0 0 0.5rem 0' }}>{banner.title}</h4>
                                        <p style={{ margin: 0, fontSize: '0.875rem', color: '#64748b' }}>链接: {banner.link_url || '无'}</p>
                                    </div>
                                    <button className="btn-delete" onClick={() => handleDelete(banner.id)}>删除</button>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Notices Section */}
                <div className="content-section" style={{ background: 'white', padding: '1.5rem', borderRadius: '8px' }}>
                    <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                        <h3>📢 系统公告</h3>
                        <button className="btn btn-primary" onClick={() => handleAddClick('notice')}>+ 发布公告</button>
                    </div>

                    <div className="notices-list">
                        {notices.length === 0 ? <p className="text-gray-500">暂无公告</p> : (
                            notices.map(notice => (
                                <div key={notice.id} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', padding: '1rem 0' }}>
                                    <div>
                                        <div style={{ fontWeight: '600' }}>{notice.title}</div>
                                        <div style={{ color: '#64748b', fontSize: '0.9rem' }}>{notice.content}</div>
                                    </div>
                                    <button className="btn-delete" onClick={() => handleDelete(notice.id)}>删除</button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{modalType === 'banner' ? '添加 Banner' : '发布公告'}</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>标题</label>
                                <input
                                    className="input"
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    placeholder={modalType === 'banner' ? "例如：新春大促销" : "公告标题"}
                                    required
                                />
                            </div>

                            {modalType === 'banner' && (
                                <>
                                    <div className="form-group">
                                        <label>图片 URL</label>
                                        <input
                                            className="input"
                                            value={formData.image_url}
                                            onChange={e => setFormData({ ...formData, image_url: e.target.value })}
                                            placeholder="https://example.com/banner.jpg"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>跳转链接 (可选)</label>
                                        <input
                                            className="input"
                                            value={formData.link_url}
                                            onChange={e => setFormData({ ...formData, link_url: e.target.value })}
                                            placeholder="/products/soda"
                                        />
                                    </div>
                                </>
                            )}

                            {modalType === 'notice' && (
                                <div className="form-group">
                                    <label>公告内容</label>
                                    <textarea
                                        className="input"
                                        value={formData.content}
                                        onChange={e => setFormData({ ...formData, content: e.target.value })}
                                        rows="4"
                                        required
                                    />
                                </div>
                            )}

                            <div className="modal-actions">
                                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>取消</button>
                                <button type="submit" className="btn btn-primary">发布</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
