import { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isUsingSupabase } from '../lib/supabaseClient';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem('thyeloong-user');
        return saved ? JSON.parse(saved) : null;
    });
    const [loading, setLoading] = useState(false);
    const [authError, setAuthError] = useState(null);
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

    useEffect(() => {
        if (user) {
            localStorage.setItem('thyeloong-user', JSON.stringify(user));
        } else {
            localStorage.removeItem('thyeloong-user');
        }
    }, [user]);

    // Listen for auth state changes when using Supabase
    useEffect(() => {
        if (!isUsingSupabase || !supabase) return;

        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, session) => {
                if (session?.user) {
                    setUser({
                        id: session.user.id,
                        name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
                        email: session.user.email,
                        phone: session.user.user_metadata?.phone || '',
                    });
                } else if (event === 'SIGNED_OUT') {
                    setUser(null);
                }
            }
        );

        // Check for existing session
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session?.user) {
                setUser({
                    id: session.user.id,
                    name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
                    email: session.user.email,
                    phone: session.user.user_metadata?.phone || '',
                });
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    const login = async (email, password) => {
        setLoading(true);
        setAuthError(null);

        try {
            if (isUsingSupabase && supabase) {
                const { data, error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });

                if (error) {
                    // Handle specific Supabase errors
                    if (error.message.includes('Invalid login credentials')) {
                        setAuthError('邮箱或密码错误');
                    } else if (error.message.includes('Email not confirmed')) {
                        setAuthError('请先验证您的邮箱');
                    } else {
                        setAuthError(error.message || '登录失败，请重试');
                    }
                    setLoading(false);
                    return false;
                }

                if (data.user) {
                    setIsLoginModalOpen(false);
                    setLoading(false);
                    return true;
                }
            } else {
                // Mock login for development without Supabase
                const mockUser = {
                    id: Date.now().toString(),
                    name: email.split('@')[0],
                    email,
                    phone: '+60 12-345 6789',
                };
                setUser(mockUser);
                setIsLoginModalOpen(false);
                setLoading(false);
                return true;
            }
        } catch (err) {
            console.error('Login error:', err);
            setAuthError('网络错误，请检查您的连接');
            setLoading(false);
            return false;
        }

        setLoading(false);
        return false;
    };

    const register = async (name, email, password) => {
        setLoading(true);
        setAuthError(null);

        try {
            if (isUsingSupabase && supabase) {
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            name: name,
                        },
                    },
                });

                if (error) {
                    // Handle specific Supabase errors
                    if (error.message.includes('already registered')) {
                        setAuthError('该邮箱已被注册');
                    } else if (error.message.includes('Password')) {
                        setAuthError('密码至少需要6个字符');
                    } else {
                        setAuthError(error.message || '注册失败，请重试');
                    }
                    setLoading(false);
                    return false;
                }

                if (data.user) {
                    // Check if email confirmation is required
                    if (data.user.identities && data.user.identities.length === 0) {
                        setAuthError('该邮箱已被注册');
                        setLoading(false);
                        return false;
                    }

                    // Auto-login after registration (if email confirmation is disabled)
                    setUser({
                        id: data.user.id,
                        name: name,
                        email: data.user.email,
                        phone: '',
                    });
                    setIsLoginModalOpen(false);
                    setLoading(false);
                    return true;
                }
            } else {
                // Mock registration for development without Supabase
                const mockUser = {
                    id: Date.now().toString(),
                    name,
                    email,
                    phone: '',
                };
                setUser(mockUser);
                setIsLoginModalOpen(false);
                setLoading(false);
                return true;
            }
        } catch (err) {
            console.error('Registration error:', err);
            setAuthError('网络错误，请检查您的连接');
            setLoading(false);
            return false;
        }

        setLoading(false);
        return false;
    };

    const logout = async () => {
        setLoading(true);
        try {
            if (isUsingSupabase && supabase) {
                await supabase.auth.signOut();
            }
            setUser(null);
        } catch (err) {
            console.error('Logout error:', err);
        }
        setLoading(false);
    };

    const updateProfile = (updates) => {
        setUser(prev => ({ ...prev, ...updates }));
    };

    const clearError = () => {
        setAuthError(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isLoggedIn: !!user,
                isLoginModalOpen,
                setIsLoginModalOpen,
                login,
                register,
                logout,
                updateProfile,
                loading,
                authError,
                clearError,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
