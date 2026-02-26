import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser]     = useState(null);
    const [token, setToken]   = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        try {
            const savedToken = localStorage.getItem('token');
            const savedUser  = localStorage.getItem('user');

            if (savedToken && savedUser) {
                setToken(savedToken);
                setUser(JSON.parse(savedUser));
            }
        } catch (e) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
        } finally {
            // Important : loading passe à false dans tous les cas
            setLoading(false);
        }
    }, []);

    const login = (tokenRecu, userRecu) => {
        localStorage.setItem('token', tokenRecu);
        localStorage.setItem('user', JSON.stringify(userRecu));
        setToken(tokenRecu);
        setUser(userRecu);
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}