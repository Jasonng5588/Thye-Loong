import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './LoginModal.css';

export default function LoginModal() {
    const { isLoginModalOpen, setIsLoginModalOpen, login, register, loading, authError, clearError } = useAuth();
    const [isRegister, setIsRegister] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
    });
    const [localError, setLocalError] = useState('');

    // Clear errors when modal opens/closes or mode changes
    useEffect(() => {
        if (isLoginModalOpen) {
            setLocalError('');
            clearError && clearError();
        }
    }, [isLoginModalOpen, isRegister]);

    if (!isLoginModalOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLocalError('');

        if (isRegister) {
            if (!formData.name || !formData.email || !formData.password) {
                setLocalError('请填写所有字段');
                return;
            }
            if (formData.password.length < 6) {
                setLocalError('密码至少需要6个字符');
                return;
            }
            await register(formData.name, formData.email, formData.password);
        } else {
            if (!formData.email || !formData.password) {
                setLocalError('请填写邮箱和密码');
                return;
            }
            await login(formData.email, formData.password);
        }
    };

    const handleClose = () => {
        setIsLoginModalOpen(false);
        setFormData({ name: '', email: '', password: '' });
        setLocalError('');
        clearError && clearError();
        setIsRegister(false);
    };

    const displayError = localError || authError;

    return (
        <>
            <div className="modal-overlay" onClick={handleClose} />
            <div className="login-modal">
                <button className="modal-close" onClick={handleClose} disabled={loading}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                </button>

                <div className="modal-header">
                    <div className="modal-logo">
                        <div className="logo-icon">TL</div>
                    </div>
                    <h2>{isRegister ? '创建账户' : '欢迎回来'}</h2>
                    <p>{isRegister ? '加入 Thye Loong 会员' : '登录您的 Thye Loong 账户'}</p>
                </div>

                <form onSubmit={handleSubmit} className="login-form">
                    {displayError && <div className="form-error">{displayError}</div>}

                    {isRegister && (
                        <div className="form-group">
                            <label>姓名</label>
                            <input
                                type="text"
                                className="input"
                                placeholder="请输入您的姓名"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                disabled={loading}
                            />
                        </div>
                    )}

                    <div className="form-group">
                        <label>邮箱</label>
                        <input
                            type="email"
                            className="input"
                            placeholder="请输入您的邮箱"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            disabled={loading}
                        />
                    </div>

                    <div className="form-group">
                        <label>密码</label>
                        <input
                            type="password"
                            className="input"
                            placeholder="请输入密码"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            disabled={loading}
                        />
                    </div>

                    <button type="submit" className="btn btn-primary submit-btn" disabled={loading}>
                        {loading ? (
                            <span className="loading-spinner">加载中...</span>
                        ) : (
                            isRegister ? '注册' : '登录'
                        )}
                    </button>
                </form>

                <div className="modal-footer">
                    <p>
                        {isRegister ? '已有账户？' : '还没有账户？'}
                        <button
                            type="button"
                            className="switch-btn"
                            onClick={() => {
                                setIsRegister(!isRegister);
                                setLocalError('');
                                clearError && clearError();
                            }}
                            disabled={loading}
                        >
                            {isRegister ? '立即登录' : '立即注册'}
                        </button>
                    </p>
                </div>
            </div>
        </>
    );
}
