import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import '../admin/AdminProductManagement.css';

export default function AdminSettings() {
    const [settings, setSettings] = useState({
        shop_name: '',
        contact_phone: '',
        free_shipping_threshold: '',
        maintenance_mode: 'false'
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase.from('system_settings').select('*');

            if (error) throw error;

            // Transform array to object
            const settingsObj = {};
            data.forEach(item => {
                settingsObj[item.key] = item.value;
            });

            setSettings(prev => ({ ...prev, ...settingsObj }));
        } catch (error) {
            console.error('Error fetching settings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);

            // Update each setting one by one (Upsert logic)
            const updates = Object.entries(settings).map(([key, value]) => ({
                key,
                value: String(value),
                updated_at: new Date()
            }));

            const { error } = await supabase
                .from('system_settings')
                .upsert(updates, { onConflict: 'key' });

            if (error) throw error;

            alert('系统设置已保存！');
        } catch (error) {
            console.error('Save error:', error);
            alert('保存失败: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (key, value) => {
        setSettings(prev => ({ ...prev, [key]: value }));
    };

    if (loading) return <div className="admin-page"><p>加载设置中...</p></div>;

    return (
        <div className="admin-page">
            <div className="page-header">
                <div>
                    <h1>系统设置</h1>
                    <p>配置网站全局参数</p>
                </div>
            </div>

            <div className="settings-container" style={{ maxWidth: '800px', background: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <div className="form-group">
                    <label>店铺名称</label>
                    <input
                        type="text"
                        value={settings.shop_name}
                        onChange={(e) => handleChange('shop_name', e.target.value)}
                        className="input"
                    />
                </div>
                <div className="form-group">
                    <label>联系电话</label>
                    <input
                        type="text"
                        value={settings.contact_phone}
                        onChange={(e) => handleChange('contact_phone', e.target.value)}
                        className="input"
                    />
                </div>
                <div className="form-group">
                    <label>免运费门槛 (RM)</label>
                    <input
                        type="number"
                        value={settings.free_shipping_threshold}
                        onChange={(e) => handleChange('free_shipping_threshold', e.target.value)}
                        className="input"
                    />
                </div>
                <div className="form-group">
                    <label>系统维护模式</label>
                    <div style={{ marginTop: '0.5rem' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={settings.maintenance_mode === 'true'}
                                onChange={(e) => handleChange('maintenance_mode', e.target.checked ? 'true' : 'false')}
                                style={{ width: '18px', height: '18px' }}
                            />
                            <span>开启维护模式 (前台将不可访问)</span>
                        </label>
                    </div>
                </div>

                <div style={{ marginTop: '2rem', borderTop: '1px solid #e2e8f0', paddingTop: '1.5rem' }}>
                    <button
                        className="btn btn-primary"
                        onClick={handleSave}
                        disabled={saving}
                        style={{ minWidth: '120px' }}
                    >
                        {saving ? '保存中...' : '保存设置'}
                    </button>
                </div>
            </div>
        </div>
    );
}
