import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        try {
            const saved = localStorage.getItem('prince_ac_user');
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });

    const login = (email, password) => {
        const newUser = {
            email: email,
            name: email ? email.split('@')[0] : 'User'
        };
        setUser(newUser);
        try {
            localStorage.setItem('prince_ac_user', JSON.stringify(newUser));
        } catch (e) {
            console.error('LocalStorage error:', e);
        }
    };

    const register = (name, email, password) => {
        const newUser = {
            email: email,
            name: name || 'User'
        };
        setUser(newUser);
        try {
            localStorage.setItem('prince_ac_user', JSON.stringify(newUser));
        } catch (e) {
            console.error('LocalStorage error:', e);
        }
    };

    const logout = () => {
        setUser(null);
        try {
            localStorage.removeItem('prince_ac_user');
        } catch (e) {
            console.error('LocalStorage error:', e);
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
