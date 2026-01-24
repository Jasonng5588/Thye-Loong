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

            // Add Escape key listener
            const handleEsc = (e) => {
                if (e.key === 'Escape') handleClose();
            };
            window.addEventListener('keydown', handleEsc);
            return () => window.removeEventListener('keydown', handleEsc);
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
                    {displayError && (
                        <div className="form-error">
                            {displayError.includes('rate limit') ? '请稍后再试 (尝试次数过多)' : displayError}
                        </div>
                    )}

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

                    <button
                        type="submit"
                        className="btn btn-primary submit-btn"
                        disabled={loading}
                        style={{ opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
                    >
                        {loading ? (
                            <span className="loading-spinner">
                                <svg className="animate-spin" viewBox="0 0 24 24" fill="none" width="16" height="16">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                处理中...
                            </span>
                        ) : (
                            isRegister ? '立即注册' : '登录'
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
