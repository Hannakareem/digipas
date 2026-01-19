import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { QRCodeSVG } from 'qrcode.react';
import { LogOut, Plus, ShoppingCart, CreditCard, Ticket, Clock, CheckCircle, X, Trash2, MapPin, Download, Lock } from 'lucide-react';
import { BUS_ROUTES } from '../data/routes';

const HostellerDashboard = () => {
    const { user, logout } = useAuth();
    const { getUserPasses, createInstantPass, addToCart, purchasePass, settings, removeFromCart, generateUpiLink, returnToCart, reschedulePass } = useData();
    const [showPassModal, setShowPassModal] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [selectedPassForPayment, setSelectedPassForPayment] = useState(null);
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        route: '', // Must be selected per pass
        semester: user?.semester || '1'
    });
    const [rescheduleData, setRescheduleData] = useState({ id: null, date: todayStr });
    const [showRescheduleModal, setShowRescheduleModal] = useState(false);

    const myPasses = getUserPasses();
    const todayStr = new Date().toISOString().split('T')[0];

    // Show active passes OR passes used today (for the tear-off animation)
    const activePasses = myPasses.filter(p => p.status === 'active' || (p.status === 'used' && p.date === todayStr));
    const cartPasses = myPasses.filter(p => p.status === 'saved');
    const usedPasses = myPasses.filter(p => p.status === 'used' && p.date !== todayStr);

    const handleRemoveFromCart = async (id) => {
        await removeFromCart(id);
    };

    const getRouteFee = (routeStr) => {
        if (!routeStr) return settings.dailyFee;
        const routeId = routeStr.split(':')[0];
        const route = BUS_ROUTES.find(r => r.id === parseInt(routeId));
        return settings.routeFees?.[routeId] || route?.fee || settings.dailyFee;
    };

    const handleCreatePass = async (e, instant = false) => { // Made async
        if (e) e.preventDefault();
        if (instant) {
            setSelectedPassForPayment({ ...formData, id: 'temp-' + Date.now(), isTemp: true }); // Added isTemp flag
            setShowPaymentModal(true);
        } else {
            await addToCart(formData); // Await addToCart
            setShowPassModal(false);
        }
    };

    const downloadTicket = (passId) => {
        const ticketElement = document.getElementById(`ticket-${passId}`);
        if (!ticketElement) return;

        // Simplest way: Download the QR code itself
        const svg = ticketElement.querySelector('svg');
        if (!svg) return;

        const svgData = new XMLSerializer().serializeToString(svg);
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();

        // Add padding and background for the downloaded image
        const padding = 40;
        const size = 300;
        canvas.width = size;
        canvas.height = size + 100; // Extra room for text

        img.onload = () => {
            // Draw background
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Draw QR
            ctx.drawImage(img, padding, padding, size - padding * 2, size - padding * 2);

            // Draw Label
            const pass = myPasses.find(p => p.id === passId);
            ctx.fillStyle = '#1e293b';
            ctx.font = 'bold 16px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(pass.route, size / 2, size + 20);
            ctx.font = '14px sans-serif';
            ctx.fillText(pass.date, size / 2, size + 45);
            ctx.fillText(user.name, size / 2, size + 70);

            const link = document.createElement('a');
            link.download = `BusPass_${pass.date}_${pass.id.slice(-4)}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        };

        img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
    };

    const confirmPayment = async () => {
        setLoading(true);
        try {
            if (selectedPassForPayment.isTemp) {
                // It was an instant pass request
                await createInstantPass({
                    route: selectedPassForPayment.route,
                    date: selectedPassForPayment.date,
                    semester: user.semester
                });
            } else {
                // It was from the cart
                await purchasePass(selectedPassForPayment.id);
            }
        } catch (err) {
            console.error("Payment confirmation failed:", err);
        } finally {
            setLoading(false);
            setShowPaymentModal(false);
            setSelectedPassForPayment(null);
            setShowPassModal(false); // Close the new pass modal too
        }
    };

    const handleReschedule = async () => {
        setLoading(true);
        await reschedulePass(rescheduleData.id, rescheduleData.date);
        setLoading(false);
        setShowRescheduleModal(false);
    };

    return (
        <div className="animate-fade-in">
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.8rem' }}>Hello, {user?.name}</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Hosteller Portal • {user?.email}</p>
                </div>
                <button onClick={logout} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
                    <LogOut size={18} /> Logout
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>

                {/* Main Section: My Active Passes */}
                <section>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Ticket size={24} color="var(--primary)" /> Active Passes
                        </h2>
                        <button onClick={() => setShowPassModal(true)} className="btn btn-primary">
                            <Plus size={20} /> New Pass
                        </button>
                    </div>

                    {activePasses.length === 0 ? (
                        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                            <Ticket size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                            <p>You don't have any active passes for today.</p>
                            <button onClick={() => setShowPassModal(true)} style={{ color: 'var(--primary)', background: 'none', fontWeight: '600', marginTop: '1rem' }}>
                                Create one now
                            </button>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gap: '1.5rem' }}>
                            {activePasses.map(pass => (
                                <div key={pass.id} id={`ticket-${pass.id}`} className={`ticket ${pass.status === 'used' ? 'is-used' : ''}`} style={{ marginBottom: '1rem' }}>
                                    <div className="ticket-info">
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <div className={`ticket-status-badge ${pass.status === 'used' ? 'used' : 'active'}`}>
                                                {pass.status === 'used' ? 'Tear-Off / Used' : 'Active Pass'}
                                            </div>
                                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                                {pass.status === 'active' && (
                                                    <>
                                                        <button
                                                            onClick={() => returnToCart(pass.id)}
                                                            className="btn-secondary"
                                                            style={{ padding: '0.3rem 0.6rem', fontSize: '0.7rem', border: '1px solid var(--glass-border)' }}
                                                            title="Move back to cart"
                                                        >
                                                            <ShoppingCart size={14} /> Move to Cart
                                                        </button>
                                                        <button
                                                            onClick={() => downloadTicket(pass.id)}
                                                            style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', opacity: 0.6 }}
                                                            title="Download Ticket"
                                                        >
                                                            <Download size={18} />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                        <h3 style={{ fontSize: '1.2rem', marginBottom: '0.2rem' }}>{pass.route}</h3>
                                        <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Valid for: <strong>{pass.date}</strong></p>
                                        <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginTop: '0.5rem' }}>Student: {user?.name} | Sem: {pass.semester}</p>
                                    </div>
                                    <div className="ticket-qr">
                                        <QRCodeSVG value={pass.id} size={100} level="H" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Sidebar: Cart & History */}
                <aside style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                    {/* Cart Section */}
                    <div className="glass-panel" style={{ padding: '1.5rem' }}>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '1.1rem' }}>
                            <ShoppingCart size={20} color="var(--secondary)" /> Saved for Later
                        </h3>
                        {cartPasses.length === 0 ? (
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Your cart is empty.</p>
                        ) : (
                            <div style={{ display: 'grid', gap: '1rem' }}>
                                {cartPasses.map(pass => {
                                    const fee = getRouteFee(pass.route);
                                    return (
                                        <div key={pass.id} style={{ borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.8rem' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                <p style={{ fontWeight: '600', fontSize: '0.9rem' }}>{pass.route}</p>
                                                {pass.isPaid && <span style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', padding: '2px 6px', borderRadius: '4px', fontSize: '0.65rem', fontWeight: '800' }}>PAID</span>}
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.3rem' }}>
                                                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{pass.date}</span>
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button onClick={() => removeFromCart(pass.id)} style={{ background: 'none', border: 'none', color: 'var(--error)', cursor: 'pointer', padding: '4px' }}>
                                                        <Trash2 size={16} />
                                                    </button>
                                                    {pass.isPaid ? (
                                                        <button onClick={() => { setRescheduleData({ id: pass.id, date: pass.date }); setShowRescheduleModal(true); }} className="btn btn-secondary" style={{ padding: '4px 12px', fontSize: '0.75rem', borderColor: 'var(--primary)', color: 'var(--primary)' }}>
                                                            Reschedule
                                                        </button>
                                                    ) : (
                                                        <button onClick={() => { setSelectedPassForPayment(pass); setShowPaymentModal(true); }} className="btn btn-primary" style={{ padding: '4px 12px', fontSize: '0.75rem' }}>
                                                            Pay ₹{fee}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* History */}
                    <div className="glass-panel" style={{ padding: '1.5rem', opacity: 0.8 }}>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '1.1rem' }}>
                            <Clock size={20} color="var(--text-muted)" /> History
                        </h3>
                        {usedPasses.length === 0 ? (
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No previous passes.</p>
                        ) : (
                            <div style={{ display: 'grid', gap: '0.8rem' }}>
                                {usedPasses.slice(0, 3).map(pass => (
                                    <div key={pass.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontSize: '0.85rem' }}>{pass.date}</span>
                                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Used</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </aside>
            </div>

            {/* New Pass Modal */}
            {showPassModal && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, backdropFilter: 'blur(4px)' }}>
                    <div className="glass-panel animate-fade-in" style={{ padding: '2rem', width: '90%', maxWidth: '400px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                            <h2>New Bus Pass</h2>
                            <button onClick={() => setShowPassModal(false)} style={{ background: 'none', color: 'var(--text-muted)' }}><X /></button>
                        </div>
                        <form onSubmit={(e) => e.preventDefault()}>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.4rem', color: 'var(--text-muted)' }}>Date of Journey</label>
                                <input type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} required />
                            </div>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.4rem', color: 'var(--text-muted)' }}>Select Route</label>
                                <div style={{ position: 'relative' }}>
                                    <MapPin size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                    <select
                                        value={formData.route}
                                        onChange={(e) => setFormData({ ...formData, route: e.target.value })}
                                        style={{ paddingLeft: '34px' }}
                                        required
                                    >
                                        <option value="">Select bus route...</option>
                                        {BUS_ROUTES.map(r => (
                                            <option key={r.id} value={`${r.id}: ${r.location}`}>
                                                Bus {r.id} - {r.location} ({r.time})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                <button type="button" onClick={() => handleCreatePass(null, false)} className="btn btn-secondary" style={{ flex: 1, padding: '0.8rem' }}>Save to Cart</button>
                                <button type="button" onClick={() => handleCreatePass(null, true)} className="btn btn-primary" style={{ flex: 1.5, padding: '0.8rem' }}>Pay ₹{getRouteFee(formData.route)}</button>
                            </div>
                        </form>
                    </div>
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
                                <p style={{ fontSize: '1.8rem', fontWeight: '700', margin: '0.5rem 0' }}>₹{getRouteFee(selectedPassForPayment?.route)}</p>
                                <p style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>Bus Pass: {selectedPassForPayment?.date}</p>
                            </div>

                            {/* Mobile: Direct Deep Link */}
                            <a
                                href={generateUpiLink(getRouteFee(selectedPassForPayment?.route), `Bus Pass ${selectedPassForPayment?.date}`)}
                                onClick={() => {
                                    // Start a shorter mock delay for redirection
                                    setTimeout(confirmPayment, 3000);
                                }}
                                className="btn-primary"
                                style={{ display: 'block', textDecoration: 'none', border: 'none', borderRadius: '12px', padding: '12px 0', width: '100%', fontSize: '1.1rem', cursor: 'pointer', textAlign: 'center' }}
                            >
                                Pay via UPI App
                            </a>

                            <button
                                onClick={confirmPayment}
                                className="btn-secondary"
                                style={{ width: '100%', marginTop: '1rem', padding: '10px', fontSize: '0.9rem', color: '#1a73e8', border: '1px solid #e0e0e0' }}
                            >
                                {loading ? 'Processing...' : 'Done! Mark as Paid'}
                            </button>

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
            {/* Reschedule Modal */}
            {showRescheduleModal && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, backdropFilter: 'blur(4px)' }}>
                    <div className="glass-panel animate-fade-in" style={{ padding: '2rem', width: '90%', maxWidth: '400px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                            <div>
                                <h2 style={{ fontSize: '1.2rem' }}>Reschedule Pass</h2>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Choose a new date for your paid pass.</p>
                            </div>
                            <button onClick={() => setShowRescheduleModal(false)} style={{ background: 'none', color: 'var(--text-muted)' }}><X /></button>
                        </div>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.4rem', color: 'var(--text-muted)' }}>New Date</label>
                            <input type="date" value={rescheduleData.date} onChange={(e) => setRescheduleData({ ...rescheduleData, date: e.target.value })} required />
                        </div>
                        <button
                            onClick={handleReschedule}
                            className="btn btn-primary"
                            style={{ width: '100%', padding: '0.8rem' }}
                            disabled={loading}
                        >
                            {loading ? 'Rescheduling...' : 'Update & Activate'}
                        </button>
                    </div>
                </div>
            )}
        </div >
    );
};

export default HostellerDashboard;
