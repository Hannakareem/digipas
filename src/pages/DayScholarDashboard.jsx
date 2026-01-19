import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { QRCodeSVG } from 'qrcode.react';
import { LogOut, Calendar as CalIcon, CreditCard, CheckCircle, Info, Lock, Download } from 'lucide-react';

const DayScholarDashboard = () => {
    const { user, logout } = useAuth();
    const { settings, subscriptions, renewSubscription, generateUpiLink, passes } = useData();
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

    const expiryDate = subscriptions[user?.email];
    const isPaid = expiryDate && new Date(expiryDate) > new Date();

    // Mock Calendar logic
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const calendarDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    const downloadTicket = () => {
        const ticketElement = document.getElementById(`ticket-dayscholar`);
        if (!ticketElement) return;

        const svg = ticketElement.querySelector('svg');
        if (!svg) return;

        const svgData = new XMLSerializer().serializeToString(svg);
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();

        const padding = 40;
        const size = 300;
        canvas.width = size;
        canvas.height = size + 100;

        img.onload = () => {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, padding, padding, size - padding * 2, size - padding * 2);

            ctx.fillStyle = '#1e293b';
            ctx.font = 'bold 16px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText("Monthly Subscription", size / 2, size + 20);
            ctx.font = '14px sans-serif';
            ctx.fillText(selectedDate, size / 2, size + 45);
            ctx.fillText(user.name, size / 2, size + 70);

            const link = document.createElement('a');
            link.download = `DayScholarPass_${selectedDate}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        };

        img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
    };

    const isDatePast = (day) => {
        const d = new Date(currentYear, currentMonth, day);
        return d < new Date(today.setHours(0, 0, 0, 0));
    };

    const formatDate = (day) => {
        return `${currentYear}-${(currentMonth + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    };

    const handlePayMonthly = () => {
        setShowPaymentModal(true);
    };

    const confirmPayment = async () => {
        setLoading(true);
        setTimeout(async () => {
            await renewSubscription(user.email);
            setLoading(false);
            setShowPaymentModal(false);
        }, 2000);
    };

    return (
        <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1>Day Scholar Portal</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Monthly Pass System • {user?.route || 'Route Not Selected'}</p>
                </div>
                <button onClick={logout} className="btn btn-secondary">Logout</button>
            </div>

            {!isPaid ? (
                <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
                    <div style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', width: '100px', height: '100px', borderRadius: '25px', margin: '0 auto 2rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <CreditCard size={48} color="var(--primary)" />
                    </div>
                    <h2>Monthly Subscription Due</h2>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', maxWidth: '400px', margin: '0 auto 2rem' }}>
                        Renew your bus pass for <strong>{new Date().toLocaleString('default', { month: 'long' })}</strong> to continue using the transport service.
                    </p>
                    <div style={{ backgroundColor: 'rgba(255,255,255,0.05)', padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem', maxWidth: '300px', margin: '0 auto 2rem' }}>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Total Amount</p>
                        <p style={{ fontSize: '2rem', fontWeight: '700' }}>₹{settings.monthlyFee}</p>
                    </div>
                    <button onClick={handlePayMonthly} className="btn btn-primary" style={{ padding: '1rem 3rem' }}>
                        Pay Now via GPay
                    </button>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '2rem' }}>
                    <section>
                        <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                            <CalIcon size={24} color="var(--primary)" /> Academic Calendar
                        </h2>
                        <div className="glass-panel" style={{ padding: '1.5rem' }}>
                            <p style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)', fontSize: '0.9rem' }}>
                                <CheckCircle size={16} /> Subscription Active (Valid until end of month)
                            </p>
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(7, 1fr)',
                                gap: '8px',
                                textAlign: 'center'
                            }}>
                                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d} style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '10px' }}>{d}</div>)}
                                {calendarDays.map(day => {
                                    const dateStr = formatDate(day);
                                    const isToday = day === new Date().getDate();
                                    const isPast = isDatePast(day);

                                    return (
                                        <div
                                            key={day}
                                            onClick={() => !isPast && setSelectedDate(dateStr)}
                                            style={{
                                                padding: '12px 0',
                                                backgroundColor: selectedDate === dateStr ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                                borderRadius: '8px',
                                                cursor: isPast ? 'not-allowed' : 'pointer',
                                                fontWeight: isToday ? 'bold' : 'normal',
                                                border: isToday ? '1px solid var(--primary-glow)' : '1px solid transparent',
                                                opacity: isPast ? 0.3 : 1
                                            }}
                                        >
                                            {day}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    <aside>
                        <h2 style={{ marginBottom: '1.5rem' }}>Daily QR</h2>
                        <div style={{ marginBottom: '1.5rem' }}>
                            {new Date(selectedDate) < new Date(new Date().setHours(0, 0, 0, 0)) ? (
                                <div className="glass-panel" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
                                    <Lock size={48} color="var(--error)" style={{ marginBottom: '1rem', opacity: 0.5 }} />
                                    <p style={{ color: 'var(--error)', fontWeight: '600' }}>Pass Expired</p>
                                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>You cannot view QR codes for past dates.</p>
                                </div>
                            ) : (() => {
                                const qrId = `dayscholar-${user?.email}-${selectedDate}`;
                                const isUsedToday = passes.some(p => p.id === qrId && p.status === 'used');

                                return (
                                    <div id="ticket-dayscholar" className={`ticket ${isUsedToday ? 'is-used' : ''}`} style={{ maxWidth: '400px', margin: '0 auto' }}>
                                        <div className="ticket-info">
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                <div className={`ticket-status-badge ${isUsedToday ? 'used' : 'active'}`}>
                                                    {isUsedToday ? 'Tear-Off / Used' : 'Valid Pass'}
                                                </div>
                                                {!isUsedToday && isPaid && (
                                                    <button
                                                        onClick={downloadTicket}
                                                        style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', opacity: 0.6 }}
                                                        title="Download Ticket"
                                                    >
                                                        <Download size={18} />
                                                    </button>
                                                )}
                                            </div>
                                            <h3 style={{ fontSize: '1.2rem', marginBottom: '0.2rem' }}>Monthly Pass</h3>
                                            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Date: <strong>{selectedDate}</strong></p>
                                            <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginTop: '0.5rem' }}>Student: {user?.name}</p>
                                        </div>
                                        <div className="ticket-qr">
                                            <QRCodeSVG value={`dayscholar-${user.email}-${selectedDate}`} size={120} level="H" />
                                        </div>
                                    </div>
                                );
                            })()}
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '1rem', textAlign: 'center' }}>
                                This QR is only valid for the selected date. Automatically expires at midnight.
                            </p>
                        </div>
                        <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--glass-border)', display: 'flex', gap: '0.8rem', alignItems: 'flex-start', textAlign: 'left' }}>
                            <Info size={20} color="var(--primary)" style={{ flexShrink: 0 }} />
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                Unlike hostellers, day scholars don't need to request passes daily. Your monthly subscription covers all working days.
                            </p>
                        </div>
                    </aside>
                </div>
            )}

            {/* Mock Payment Modal */}
            {showPaymentModal && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
                    <div className="animate-fade-in" style={{ textAlign: 'center', color: 'white', maxWidth: '350px', width: '90%' }}>
                        <div style={{ background: 'white', padding: '2rem', borderRadius: '24px', marginBottom: '2rem' }}>
                            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Google_Pay_Logo_%282020%29.svg/512px-Google_Pay_Logo_%282020%29.svg.png" alt="GPay" style={{ width: '80px', marginBottom: '1.5rem' }} />

                            <div style={{ color: '#3c4043', textAlign: 'left' }}>
                                <p style={{ fontSize: '0.8rem', fontWeight: '600', opacity: 0.6 }}>Paying {settings.merchantName}</p>
                                <p style={{ fontSize: '1.8rem', fontWeight: '700', margin: '0.5rem 0' }}>₹{settings.monthlyFee}</p>
                                <p style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>Monthly Renewal: {new Date().toLocaleString('default', { month: 'long' })}</p>
                            </div>

                            {/* Mobile: Direct Deep Link */}
                            <a
                                href={generateUpiLink(settings.monthlyFee, `Monthly Bus Renewal - ${user?.email}`)}
                                onClick={() => {
                                    // Mock successful payment after clicking link
                                    setTimeout(confirmPayment, 2000);
                                }}
                                className="btn-primary"
                                style={{ display: 'block', textDecoration: 'none', border: 'none', borderRadius: '12px', padding: '12px 0', width: '100%', fontSize: '1.1rem', cursor: 'pointer', textAlign: 'center' }}
                            >
                                Pay via UPI App
                            </a>

                            {/* Desktop/Manual Hint */}
                            <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid #eee', color: '#5f6368' }}>
                                <p style={{ fontSize: '0.75rem', marginBottom: '0.5rem' }}>Or scan/pay manually to:</p>
                                <p style={{ fontSize: '0.9rem', fontWeight: '700', color: '#1a73e8', userSelect: 'all' }}>{settings.upiId}</p>
                                <button
                                    onClick={() => {
                                        navigator.clipboard.writeText(settings.upiId);
                                        alert('UPI ID copied to clipboard!');
                                    }}
                                    style={{ background: 'none', border: 'none', color: '#1a73e8', fontSize: '0.75rem', marginTop: '0.4rem', cursor: 'pointer' }}
                                >
                                    Copy UPI ID
                                </button>
                            </div>

                            <button onClick={() => setShowPaymentModal(false)} style={{ background: 'none', border: 'none', color: '#5f6368', marginTop: '1.5rem', cursor: 'pointer', fontSize: '0.9rem' }}>
                                Cancel
                            </button>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', opacity: 0.5, fontSize: '0.8rem' }}>
                            <Lock size={14} /> Official SCMS Payment Gateway
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DayScholarDashboard;
