import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService, User } from '../services/authService';

// User interface is now imported from authService

interface AuthContextType {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (phone: string) => Promise<any>;
    verifyOtp: (otp: string) => Promise<any>;
    updateProfile: (details: { name?: string; email?: string; phone?: string; avatar?: string }) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [currentPhone, setCurrentPhone] = useState<string>('');
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadAuthState();
    }, []);

    const loadAuthState = async () => {
        try {
            const savedUser = await AsyncStorage.getItem('user');
            const savedToken = await AsyncStorage.getItem('token');
            if (savedUser && savedToken) {
                setUser(JSON.parse(savedUser));
                setToken(savedToken);
                setIsAuthenticated(true);
            }
        } catch (error) {
            console.error('Failed to load auth state', error);
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (phone: string) => {
        try {
            setCurrentPhone(phone);
            const response = await authService.sendOtp(phone);
            console.log('[DEBUG] OTP Response Received:', response);
            if (!response.success) {
                throw new Error(response.message || 'Failed to send OTP');
            }
            return response;
        } catch (error: any) {
            console.error('Login failed', error);
            throw error;
        }
    };

    const verifyOtp = async (otp: string) => {
        try {
            const response = await authService.verifyOtp(currentPhone, otp);
            console.log('[DEBUG] Verify OTP Response:', response);
            if (response.success) {
                const userWithPhone = { ...response.user, phone: response.user.phone || currentPhone };
                setUser(userWithPhone);
                setToken(response.token);
                setIsAuthenticated(true);
                await AsyncStorage.setItem('user', JSON.stringify(userWithPhone));
                await AsyncStorage.setItem('token', response.token);
                return response;
            } else {
                throw new Error(response.message || 'OTP verification failed');
            }
        } catch (error: any) {
            console.error('Verification failed', error);
            throw error;
        }
    };

    const updateProfile = async (details: { name?: string; email?: string; phone?: string; avatar?: string }) => {
        try {
            if (!token) throw new Error('Authentication token not found');
            console.log('[DEBUG] updateProfile payload:', details);
            const response = await authService.updateProfile(token, details);
            console.log('[DEBUG] updateProfile Response:', response);
            if (response.success) {
                // Merge only non-null values from response.user and handle avatar_url
                const apiUserEntries = Object.entries(response.user).filter(([_, v]) => v !== null && v !== undefined);
                let updatedUser = user ? { ...user, ...Object.fromEntries(apiUserEntries) } : response.user;

                // Ensure avatar_url from response is saved into the user object
                if (response.avatar_url) {
                    updatedUser = { ...updatedUser, avatar_url: response.avatar_url };
                }

                setUser(updatedUser);
                await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
            } else {
                throw new Error(response.message || 'Failed to update profile');
            }
        } catch (error: any) {
            console.error('[AuthContext] Profile update failed:', error.message || error);
            throw error;
        }
    };

    const logout = async () => {
        await AsyncStorage.removeItem('user');
        await AsyncStorage.removeItem('token');
        setUser(null);
        setToken(null);
        setIsAuthenticated(false);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isAuthenticated,
                isLoading,
                login,
                verifyOtp,
                updateProfile,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
