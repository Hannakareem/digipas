import React, { createContext, useContext, useState, useEffect } from 'react';
import { db, isFirebaseConfigured } from '../firebase';
import {
    collection,
    getDocs,
    addDoc,
    query,
    where,
    limit
} from 'firebase/firestore';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Load active session from localStorage
    useEffect(() => {
        const storedUser = localStorage.getItem('busPass_currentUser');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        // Simple Firestore-based login
        if (isFirebaseConfigured) {
            try {
                const q = query(collection(db, "users"), where("email", "==", email), where("password", "==", password), limit(1));
                const querySnapshot = await getDocs(q);
                if (!querySnapshot.empty) {
                    const foundUser = { ...querySnapshot.docs[0].data(), id: querySnapshot.docs[0].id };
                    setUser(foundUser);
                    localStorage.setItem('busPass_currentUser', JSON.stringify(foundUser));
                    return { success: true };
                }
            } catch (error) {
                console.error("Firebase login failed:", error);
            }
        }

        // Local Fallback / Backdoors
        const localUsers = JSON.parse(localStorage.getItem('digipass_users') || '[]');
        const localMatch = localUsers.find(u => u.email === email && u.password === password);

        if (localMatch) {
            setUser(localMatch);
            localStorage.setItem('busPass_currentUser', JSON.stringify(localMatch));
            return { success: true };
        }

        // Hardcoded Backdoors
        if (email === 'admin@college.edu' && password === 'admin123') {
            const adminUser = { name: 'Admin', email, role: 'admin' };
            setUser(adminUser);
            localStorage.setItem('busPass_currentUser', JSON.stringify(adminUser));
            return { success: true };
        }
        if (email === 'watchman@college.edu' && password === 'secure123') {
            const watchmanUser = { name: 'Gate Keeper', email, role: 'watchman' };
            setUser(watchmanUser);
            localStorage.setItem('busPass_currentUser', JSON.stringify(watchmanUser));
            return { success: true };
        }

        return { success: false, message: 'Invalid credentials or Firebase not configured' };
    };

    const signup = async (userData) => {
        const newUser = { ...userData, createdAt: new Date().toISOString() };

        if (isFirebaseConfigured) {
            try {
                const q = query(collection(db, "users"), where("email", "==", userData.email));
                const querySnapshot = await getDocs(q);
                if (!querySnapshot.empty) return { success: false, message: 'Email already exists' };

                const docRef = await addDoc(collection(db, "users"), newUser);
                const userWithId = { ...newUser, id: docRef.id };
                setUser(userWithId);
                localStorage.setItem('busPass_currentUser', JSON.stringify(userWithId));
                return { success: true };
            } catch (error) {
                console.error("Firebase signup failed:", error);
            }
        }

        // Local Fallback
        const localUsers = JSON.parse(localStorage.getItem('digipass_users') || '[]');
        if (localUsers.find(u => u.email === userData.email)) return { success: false, message: 'Email already exists' };

        const userWithId = { ...newUser, id: Date.now().toString() };
        localUsers.push(userWithId);
        localStorage.setItem('digipass_users', JSON.stringify(localUsers));
        setUser(userWithId);
        localStorage.setItem('busPass_currentUser', JSON.stringify(userWithId));
        return { success: true };
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('busPass_currentUser');
    };

    return (
        <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
