import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { LogOut, Scan, CheckCircle, AlertCircle, Keyboard } from 'lucide-react';

const WatchmanDashboard = () => {
    const { logout } = useAuth();
    const { validatePass } = useData();
    const [result, setResult] = useState(null); // { success: bool, message: string, pass: obj }
    const [scanning, setScanning] = useState(true);

    const handleScan = async (qrData) => {
        if (qrData && scanning) {
            setScanning(false);
            const validation = await validatePass(qrData.text || qrData);
            setResult(validation);
        }
    };

    const resetScanner = () => {
        setResult(null);
        setScanning(true);
    };

    return (
        <div className="animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1>Gate Keeper Portal</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Scan Student Bus Pass QR</p>
                </div>
                <button onClick={logout} className="btn btn-secondary"><LogOut size={18} /></button>
            </div>

            <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
                {scanning ? (
                    <div>
                        <div style={{ backgroundColor: 'rgba(255,255,255,0.05)', padding: '2rem', borderRadius: '12px', marginBottom: '2rem', border: '2px dashed var(--glass-border)' }}>
                            <Scan size={48} color="var(--primary)" style={{ marginBottom: '1rem', opacity: 0.5 }} />
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Scan pass QR code or enter ID manually</p>
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <div style={{ position: 'relative' }}>
                                <Keyboard size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <input
                                    id="manual-qr-input"
                                    type="text"
                                    placeholder="Enter Pass ID"
                                    style={{ paddingLeft: '40px' }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleScan(e.target.value);
                                    }}
                                />
                            </div>
                        </div>

                        <button
                            onClick={() => {
                                const input = document.getElementById('manual-qr-input');
                                if (input.value) handleScan(input.value);
                            }}
                            className="btn btn-primary"
                            style={{ width: '100%' }}
                        >
                            Verify Pass
                        </button>
                    </div>
                ) : (
                    <div className="animate-fade-in">
                        {result?.valid ? (
                            <div style={{ padding: '2rem' }}>
                                <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', width: '80px', height: '80px', borderRadius: '50%', margin: '0 auto 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--success)' }}>
                                    <CheckCircle size={48} color="var(--success)" />
                                </div>
                                <h2 style={{ color: 'var(--success)', marginBottom: '1rem' }}>Pass Valid!</h2>
                                <div style={{ textAlign: 'left', backgroundColor: 'rgba(255,255,255,0.05)', padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem' }}>
                                    <p style={{ marginBottom: '0.5rem' }}><strong>Student:</strong> {result.pass.studentName || 'Hosteller Student'}</p>
                                    <p style={{ marginBottom: '0.5rem' }}><strong>Route:</strong> {result.pass.route}</p>
                                    <p><strong>Date:</strong> {result.pass.date}</p>
                                </div>
                                <button onClick={resetScanner} className="btn btn-primary" style={{ width: '100%' }}>Scan Next</button>
                            </div>
                        ) : (
                            <div style={{ padding: '2rem' }}>
                                <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', width: '80px', height: '80px', borderRadius: '50%', margin: '0 auto 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--error)' }}>
                                    <AlertCircle size={48} color="var(--error)" />
                                </div>
                                <h2 style={{ color: 'var(--error)', marginBottom: '1rem' }}>Invalid Pass</h2>
                                <p style={{ marginBottom: '2rem', color: 'var(--text-muted)' }}>{result?.message || 'The QR code scanned is not a valid bus pass.'}</p>
                                <button onClick={resetScanner} className="btn btn-primary" style={{ width: '100%' }}>Try Again</button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div style={{ marginTop: '2rem', textAlign: 'center' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Tip: If camera doesn't load, ensure permissions are granted and you are on <strong>HTTPS</strong> or <strong>localhost</strong>.</p>
            </div>
        </div>
    );
};

export default WatchmanDashboard;
