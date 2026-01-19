import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { db, isFirebaseConfigured } from '../firebase';
import {
    collection,
    onSnapshot,
    doc,
    setDoc,
    updateDoc,
    addDoc,
    deleteDoc,
    query,
    where
} from 'firebase/firestore';

const DataContext = createContext(null);

export const useData = () => useContext(DataContext);

export const DataProvider = ({ children }) => {
    const { user } = useAuth();
    const [passes, setPasses] = useState([]);
    const [settings, setSettings] = useState({
        monthlyFee: 1500,
        holidays: [],
        dailyFee: 50,
        upiId: 'scms@paytm',
        merchantName: 'SCMS Institute',
        routeFees: {}
    });
    const [subscriptions, setSubscriptions] = useState({});
    const [users, setUsers] = useState([]);

    // 1. Initial Load from LocalStorage (Always do this as baseline)
    useEffect(() => {
        const localSettings = localStorage.getItem('digipass_settings');
        if (localSettings) setSettings(JSON.parse(localSettings));

        const localPasses = localStorage.getItem('digipass_passes');
        if (localPasses) setPasses(JSON.parse(localPasses));

        const localSubs = localStorage.getItem('digipass_subscriptions');
        if (localSubs) setSubscriptions(JSON.parse(localSubs));

        const localUsers = localStorage.getItem('digipass_users');
        if (localUsers) setUsers(JSON.parse(localUsers));
    }, []);

    // 2. Real-time Sync with Firestore (Only if configured)
    useEffect(() => {
        if (!isFirebaseConfigured) return;

        console.log("Firebase connected. Syncing data...");

        const unsubscribeSettings = onSnapshot(doc(db, "config", "settings"), (doc) => {
            if (doc.exists()) {
                const data = doc.data();
                setSettings(data);
                localStorage.setItem('digipass_settings', JSON.stringify(data));
            }
        });

        const unsubscribePasses = onSnapshot(collection(db, "passes"), (snapshot) => {
            const passList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setPasses(passList);
            localStorage.setItem('digipass_passes', JSON.stringify(passList));
        });

        const unsubscribeUsers = onSnapshot(collection(db, "users"), (snapshot) => {
            const userList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setUsers(userList);
            localStorage.setItem('digipass_users', JSON.stringify(userList));
        });

        const unsubscribeSubs = onSnapshot(collection(db, "subscriptions"), (snapshot) => {
            const subsMap = {};
            snapshot.docs.forEach(doc => {
                subsMap[doc.id] = doc.data().expiryDate;
            });
            setSubscriptions(subsMap);
            localStorage.setItem('digipass_subscriptions', JSON.stringify(subsMap));
        });

        return () => {
            unsubscribeSettings();
            unsubscribePasses();
            unsubscribeUsers();
            unsubscribeSubs();
        };
    }, []);

    // Helper to persist if offline
    const persistOffline = (key, data) => {
        if (!isFirebaseConfigured) {
            localStorage.setItem(key, JSON.stringify(data));
        }
    };

    // Actions
    const addToCart = async (passData) => {
        const newPass = {
            ...passData,
            userId: user.email,
            status: 'saved',
            createdAt: new Date().toISOString()
        };
        if (isFirebaseConfigured) {
            await addDoc(collection(db, "passes"), newPass);
        } else {
            const updated = [...passes, { ...newPass, id: Date.now().toString() }];
            setPasses(updated);
            persistOffline('digipass_passes', updated);
        }
    };

    const removeFromCart = async (passId) => {
        if (isFirebaseConfigured) {
            await deleteDoc(doc(db, "passes", passId));
        } else {
            const updated = passes.filter(p => p.id !== passId);
            setPasses(updated);
            persistOffline('digipass_passes', updated);
        }
    };

    const purchasePass = async (passId) => {
        const pass = passes.find(p => p.id === passId);
        const routeId = pass?.route?.split(':')[0];
        const fee = settings.routeFees[routeId] || settings.dailyFee;

        if (isFirebaseConfigured) {
            await updateDoc(doc(db, "passes", passId), {
                status: 'active',
                isPaid: true,
                amount: fee,
                purchasedAt: new Date().toISOString()
            });
        } else {
            const updated = passes.map(p => p.id === passId ? { ...p, status: 'active', isPaid: true, amount: fee, purchasedAt: new Date().toISOString() } : p);
            setPasses(updated);
            persistOffline('digipass_passes', updated);
        }
    };

    const markAsUsed = async (passId) => {
        if (isFirebaseConfigured) {
            await updateDoc(doc(db, "passes", passId), {
                status: 'used',
                usedAt: new Date().toISOString()
            });
        } else {
            const updated = passes.map(p => p.id === passId ? { ...p, status: 'used', usedAt: new Date().toISOString() } : p);
            setPasses(updated);
            persistOffline('digipass_passes', updated);
        }
    };

    const returnToCart = async (passId) => {
        const pass = passes.find(p => p.id === passId);
        if (isFirebaseConfigured) {
            await updateDoc(doc(db, "passes", passId), {
                status: 'saved',
                isPaid: !!pass?.isPaid,
                returnedAt: new Date().toISOString()
            });
        } else {
            const updated = passes.map(p => p.id === passId ? { ...p, status: 'saved', isPaid: !!p.isPaid, returnedAt: new Date().toISOString() } : p);
            setPasses(updated);
            persistOffline('digipass_passes', updated);
        }
    };

    const reschedulePass = async (passId, newDate) => {
        if (isFirebaseConfigured) {
            await updateDoc(doc(db, "passes", passId), {
                status: 'active',
                date: newDate,
                rescheduledAt: new Date().toISOString()
            });
        } else {
            const updated = passes.map(p => p.id === passId ? { ...p, status: 'active', date: newDate } : p);
            setPasses(updated);
            persistOffline('digipass_passes', updated);
        }
    };

    const createInstantPass = async (passData) => {
        const routeId = passData.route?.split(':')[0];
        const fee = settings.routeFees[routeId] || settings.dailyFee;

        const newPass = {
            ...passData,
            userId: user.email,
            status: 'active',
            isPaid: true,
            amount: fee,
            createdAt: new Date().toISOString(),
            purchasedAt: new Date().toISOString()
        };
        if (isFirebaseConfigured) {
            const docRef = await addDoc(collection(db, "passes"), newPass);
            return { ...newPass, id: docRef.id };
        } else {
            const passWithId = { ...newPass, id: Date.now().toString() };
            const updated = [...passes, passWithId];
            setPasses(updated);
            persistOffline('digipass_passes', updated);
            return passWithId;
        }
    };

    const validatePass = async (qrContent) => {
        if (qrContent.startsWith('dayscholar-')) {
            const parts = qrContent.split('-');
            const email = parts[1];
            const date = parts[2];
            const today = new Date().toISOString().split('T')[0];
            if (date !== today) return { valid: false, message: `Pass valid for ${date}, not today` };

            const expiryDate = subscriptions[email];
            if (!expiryDate || new Date(expiryDate) < new Date()) return { valid: false, message: 'Monthly subscription expired' };

            const alreadyUsed = passes.find(p => p.id === qrContent && p.status === 'used');
            if (alreadyUsed) return { valid: false, message: 'Already scanned today' };

            const student = users.find(u => u.email === email);
            const usageEntry = {
                id: qrContent,
                userId: email,
                studentName: student?.name || 'Day Scholar',
                date: date,
                status: 'used',
                type: 'dayscholar',
                usedAt: new Date().toISOString(),
                route: student?.route || 'Monthly Subscription'
            };
            if (isFirebaseConfigured) {
                await addDoc(collection(db, "passes"), usageEntry);
            } else {
                const updated = [...passes, usageEntry];
                setPasses(updated);
                persistOffline('digipass_passes', updated);
            }
            return { valid: true, pass: usageEntry };
        }

        const pass = passes.find(p => p.id === qrContent);
        if (!pass) return { valid: false, message: 'Pass not found' };
        if (pass.status === 'used') return { valid: false, message: 'Pass already used' };
        if (pass.status !== 'active') return { valid: false, message: 'Pass not active' };

        const student = users.find(u => u.email === pass.userId);
        const enrichedPass = { ...pass, studentName: student?.name || 'Hosteller Student' };

        if (isFirebaseConfigured) {
            await updateDoc(doc(db, "passes", pass.id), { status: 'used', usedAt: new Date().toISOString() });
        } else {
            const updated = passes.map(p => p.id === pass.id ? { ...p, status: 'used', usedAt: new Date().toISOString() } : p);
            setPasses(updated);
            persistOffline('digipass_passes', updated);
        }
        return { valid: true, pass: enrichedPass };
    };

    const updateSettings = async (newSettings) => {
        if (isFirebaseConfigured) {
            await setDoc(doc(db, "config", "settings"), { ...settings, ...newSettings });
        } else {
            const updated = { ...settings, ...newSettings };
            setSettings(updated);
            persistOffline('digipass_settings', updated);
        }
    };

    const addHoliday = async (date) => {
        if (!settings.holidays.includes(date)) {
            const newHolidays = [...settings.holidays, date];
            await updateSettings({ holidays: newHolidays });
        }
    };

    const removeHoliday = async (date) => {
        const newHolidays = settings.holidays.filter(h => h !== date);
        await updateSettings({ holidays: newHolidays });
    };

    const renewSubscription = async (email) => {
        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        if (isFirebaseConfigured) {
            await setDoc(doc(db, "subscriptions", email), { expiryDate: nextMonth.toISOString() });
        } else {
            const updated = { ...subscriptions, [email]: nextMonth.toISOString() };
            setSubscriptions(updated);
            persistOffline('digipass_subscriptions', updated);
        }
    };

    const getUserPasses = () => user ? passes.filter(p => p.userId === user.email) : [];

    const refreshUsers = async () => {
        if (!isFirebaseConfigured) {
            const localUsers = localStorage.getItem('digipass_users');
            if (localUsers) setUsers(JSON.parse(localUsers));
        }
    };

    return (
        <DataContext.Provider value={{
            passes, settings, addToCart, purchasePass, createInstantPass, validatePass,
            updateSettings, getUserPasses, removeFromCart, addHoliday, removeHoliday,
            users, refreshUsers, subscriptions, renewSubscription, returnToCart, reschedulePass,
            generateUpiLink: (amount, note) => `upi://pay?pa=${settings.upiId}&pn=${encodeURIComponent(settings.merchantName)}&am=${amount}&cu=INR&tn=${encodeURIComponent(note)}`
        }}>
            {children}
        </DataContext.Provider>
    );
};
