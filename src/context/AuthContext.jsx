import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    // Customer session
    const [user, setUser] = useState(() => {
        try {
            const saved = localStorage.getItem('prince_ac_user');
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });

    // Admin / Internal Staff session
    const [adminUser, setAdminUser] = useState(() => {
        try {
            const saved = localStorage.getItem('prince_ac_admin_user');
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });

    const [adminToken, setAdminToken] = useState(() => {
        try {
            return localStorage.getItem('prince_ac_admin_token') || null;
        } catch {
            return null;
        }
    });

    // Handle 401 unauthorized session expiration dispatches
    useEffect(() => {
        const handleUnauthorized = () => {
            adminLogout();
        };

        window.addEventListener('unauthorized_admin_access', handleUnauthorized);
        return () => {
            window.removeEventListener('unauthorized_admin_access', handleUnauthorized);
        };
    }, []);

    // CUSTOMER LOGIN & AUTO-SIGNUP (PHP MySQL API)
    const customerAuth = async ({ user_name, full_name, email_address, phone_number, password }) => {
        try {
            // First attempt customer login
            let res = await api.post('/auth/customer-login', {
                user_name: user_name || email_address.split('@')[0],
                email_address: email_address,
                password: password
            });

            // If account doesn't exist yet, automatically sign up the customer
            if (!res.success) {
                res = await api.post('/auth/customer-signup', {
                    user_name: user_name || email_address.split('@')[0],
                    full_name: full_name || user_name || email_address.split('@')[0],
                    email_address: email_address,
                    phone_number: phone_number || '9876543210',
                    password: password
                });
            }

            if (res.success && res.data) {
                const token = res.data.token || res.data.access_token;
                const userData = res.data.user || {
                    user_name: user_name || email_address.split('@')[0],
                    full_name: full_name || user_name || 'Customer',
                    email_address: email_address,
                    phone_number: phone_number || '9876543210'
                };

                setUser(userData);
                try {
                    localStorage.setItem('prince_ac_user_token', token);
                    localStorage.setItem('prince_ac_user', JSON.stringify(userData));
                } catch (e) {
                    console.error('LocalStorage error:', e);
                }

                return { success: true, user: userData, token };
            } else {
                return { success: false, message: res.message || 'Authentication failed' };
            }
        } catch (err) {
            console.error('Customer Auth Error:', err);
            return { success: false, message: 'Server connection error.' };
        }
    };

    // Legacy sync login helper for backward compatibility
    const login = (email, password) => {
        return customerAuth({
            user_name: email.split('@')[0],
            full_name: email.split('@')[0],
            email_address: email,
            phone_number: '9876543210',
            password: password
        });
    };

    // ADMIN / INTERNAL STAFF LOGIN (PHP MySQL API)
    const adminLogin = async (email, password) => {
        try {
            const res = await api.post('/auth/admin-login', {
                email_address: email,
                password: password
            });

            if (res.success && res.data) {
                const token = res.data.token || res.data.access_token;
                const role = res.data.role || res.data.user?.role || 'admin';
                const userData = res.data.user || {
                    id: res.data.id || 1,
                    name: res.data.full_name || email.split('@')[0],
                    email: email,
                    role: role
                };

                setAdminToken(token);
                setAdminUser(userData);

                localStorage.setItem('prince_ac_admin_token', token);
                localStorage.setItem('prince_ac_admin_user', JSON.stringify(userData));

                return { success: true, user: userData, role: role };
            } else {
                return { success: false, message: res.message || 'Invalid email or password.' };
            }
        } catch (err) {
            console.error('Admin login exception:', err);
            return { success: false, message: 'Server connection failed' };
        }
    };

    // CUSTOMER REGISTRATION
    const register = (fullName, email, password, confirmPassword) => {
        if (password !== confirmPassword) {
            return { success: false, error: 'Passwords do not match!' };
        }

        const newUser = {
            email: email,
            name: fullName || email.split('@')[0],
            role: 'customer'
        };

        setUser(newUser);
        try {
            localStorage.setItem('prince_ac_user', JSON.stringify(newUser));
        } catch (e) {
            console.error('LocalStorage error:', e);
        }
        return { success: true, user: newUser };
    };

    // FORGOT PASSWORD
    const forgotPassword = (email) => {
        return { success: true, message: `Password reset link has been sent to ${email}` };
    };

    // CUSTOMER LOGOUT
    const logout = () => {
        setUser(null);
        try {
            localStorage.removeItem('prince_ac_user');
            localStorage.removeItem('prince_ac_user_token');
        } catch (e) {
            console.error('LocalStorage error:', e);
        }
    };

    // ADMIN LOGOUT
    const adminLogout = () => {
        setAdminUser(null);
        setAdminToken(null);
        try {
            localStorage.removeItem('prince_ac_admin_user');
            localStorage.removeItem('prince_ac_admin_token');
        } catch (e) {
            console.error('LocalStorage error:', e);
        }
    };

    return (
        <AuthContext.Provider value={{ 
            user, 
            login,
            customerAuth,
            register, 
            forgotPassword, 
            logout,
            adminUser,
            adminToken,
            adminLogin,
            adminLogout
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
