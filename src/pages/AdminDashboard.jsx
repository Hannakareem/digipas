import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Settings, DollarSign, Calendar, Save, Trash2, Plus, Users, Download, FileText, Search, UserCheck, UserX, MapPin, Ticket } from 'lucide-react';
import { BUS_ROUTES } from '../data/routes';

const AdminDashboard = () => {
    const { logout } = useAuth();
    const { settings, updateSettings, passes, addHoliday, removeHoliday, subscriptions, users } = useData();
    const [activeTab, setActiveTab] = useState('overview'); // overview, hostellers, dayscholars, settings
    const [newHoliday, setNewHoliday] = useState('');
    const [localSettings, setLocalSettings] = useState(settings);
    const [isSaved, setIsSaved] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [showOnlyDues, setShowOnlyDues] = useState(false);

    const handleSave = async () => {
        await updateSettings(localSettings);
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 3000);
    };

    const calculateDue = (user) => {
        if (user.role === 'dayscholar') {
            const expiry = subscriptions[user.email];
            if (!expiry || new Date(expiry) < new Date()) {
                return settings.monthlyFee;
            }
        }
        return 0;
    };

    const calculateTotalRevenue = () => {
        let total = 0;
        // Sum from individual passes (Hostellers)
        passes.filter(p => p.status !== 'saved' && p.type !== 'dayscholar' && p.isPaid).forEach(p => {
            total += (p.amount || settings.dailyFee);
        });
        // Sum from Day Scholar subscriptions
        Object.values(subscriptions).forEach(exp => {
            // Count all current active subscriptions
            if (new Date(exp) > new Date()) total += settings.monthlyFee;
        });
        return total;
    };

    const getDailyActivity = () => {
        const last7Days = [...Array(7)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            return d.toISOString().split('T')[0];
        }).reverse();

        return last7Days.map(date => ({
            date,
            count: passes.filter(p => p.createdAt?.startsWith(date) || p.usedAt?.startsWith(date)).length
        }));
    };

    const stats = {
        totalRevenue: calculateTotalRevenue(),
        activeHostellers: users.filter(u => u.role === 'hosteller').length,
        activeDayScholars: users.filter(u => u.role === 'dayscholar').length,
        dailyTrend: getDailyActivity()
    };

    const exportToCSV = (role) => {
        const studentList = role ? users.filter(u => u.role === role) : users;
        const headers = ["Name", "Email", "Role", "Semester", "Route", "Dues (₹)"];
        const rows = studentList.map(u => [u.name, u.email, u.role, u.semester, u.route, calculateDue(u)]);
        const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `DigiPass_Students_${role || 'All'}.csv`;
        link.click();
    };

    const handlePrint = () => window.print();

    return (
        <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1>Transport Administration</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Configure fees, holidays, and monitor usage</p>
                </div>
                <button onClick={logout} className="btn btn-secondary">Logout</button>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem' }}>
                {['overview', 'hostellers', 'dayscholars', 'routes', 'settings'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        style={{
                            background: 'none', border: 'none',
                            color: activeTab === tab ? 'var(--primary)' : 'var(--text-muted)',
                            fontWeight: activeTab === tab ? '700' : '500',
                            cursor: 'pointer', padding: '0.5rem 1rem',
                            textTransform: 'capitalize'
                        }}
                    >
                        {tab === 'dayscholars' ? 'Day Scholars' : tab}
                    </button>
                ))}
            </div>

            <div className="tab-content">
                {activeTab === 'overview' && (
                    <div className="animate-fade-in">
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                            <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ padding: '1rem', borderRadius: '12px', background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e' }}>
                                    <DollarSign size={24} />
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Revenue</p>
                                    <h3 style={{ fontSize: '1.5rem' }}>₹{stats.totalRevenue}</h3>
                                </div>
                            </div>
                            <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ padding: '1rem', borderRadius: '12px', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)' }}>
                                    <Users size={24} />
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Active Students</p>
                                    <h3 style={{ fontSize: '1.5rem' }}>{stats.activeHostellers + stats.activeDayScholars}</h3>
                                </div>
                            </div>
                            <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ padding: '1rem', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
                                    <Ticket size={24} />
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Passes Used</p>
                                    <h3 style={{ fontSize: '1.5rem' }}>{passes.filter(p => p.status === 'used').length}</h3>
                                </div>
                            </div>
                        </div>

                        <div className="glass-panel" style={{ padding: '2rem' }}>
                            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem' }}>Usage Trend (Last 7 Days)</h3>
                            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: '150px', gap: '1rem' }}>
                                {stats.dailyTrend.map((day, idx) => {
                                    const maxCount = Math.max(...stats.dailyTrend.map(d => d.count), 1);
                                    const height = (day.count / maxCount) * 100;
                                    return (
                                        <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                                            <div
                                                style={{
                                                    width: '100%',
                                                    height: `${height}%`,
                                                    background: 'linear-gradient(to top, var(--primary), var(--secondary))',
                                                    borderRadius: '4px 4px 0 0',
                                                    minHeight: '4px'
                                                }}
                                                title={`${day.count} passes`}
                                            />
                                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', transform: 'rotate(-45deg)' }}>
                                                {day.date.split('-').slice(1).join('/')}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}

                {(activeTab === 'hostellers' || activeTab === 'dayscholars') && (
                    <div className="glass-panel animate-fade-in" style={{ padding: '2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                <h2 style={{ textTransform: 'capitalize' }}>{activeTab} List</h2>
                                <div style={{ position: 'relative' }}>
                                    <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                    <input
                                        type="text"
                                        placeholder="Search students..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        style={{ paddingLeft: '34px', width: '250px' }}
                                    />
                                </div>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', cursor: 'pointer', color: showOnlyDues ? 'var(--error)' : 'var(--text-muted)' }}>
                                    <input type="checkbox" checked={showOnlyDues} onChange={(e) => setShowOnlyDues(e.target.checked)} />
                                    Show Dues Only
                                </label>
                            </div>
                            <div style={{ display: 'flex', gap: '0.8rem' }}>
                                <button onClick={() => exportToCSV(activeTab.slice(0, -1))} className="btn btn-secondary"><Download size={18} /> Excel</button>
                                <button onClick={handlePrint} className="btn btn-secondary"><FileText size={18} /> PDF</button>
                            </div>
                        </div>

                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid var(--glass-border)', color: 'var(--text-muted)', textAlign: 'left' }}>
                                    <th style={{ padding: '1rem' }}>Student Name</th>
                                    <th style={{ padding: '1rem' }}>Email</th>
                                    <th style={{ padding: '1rem' }}>Route</th>
                                    <th style={{ padding: '1rem' }}>Semester</th>
                                    <th style={{ padding: '1rem' }}>Dues</th>
                                    <th style={{ padding: '1rem' }}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users
                                    .filter(u => u.role === activeTab.slice(0, -1))
                                    .filter(u => u.name?.toLowerCase().includes(searchTerm.toLowerCase()) || u.email?.toLowerCase().includes(searchTerm.toLowerCase()))
                                    .filter(u => !showOnlyDues || calculateDue(u) > 0)
                                    .map(u => {
                                        const due = calculateDue(u);
                                        return (
                                            <tr key={u.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                                                <td style={{ padding: '1rem', fontWeight: '600' }}>{u.name}</td>
                                                <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{u.email}</td>
                                                <td style={{ padding: '1rem' }}>{u.route || 'N/A'}</td>
                                                <td style={{ padding: '1rem' }}>Sem {u.semester}</td>
                                                <td style={{ padding: '1rem', color: due > 0 ? 'var(--error)' : 'var(--success)', fontWeight: '700' }}>₹{due}</td>
                                                <td style={{ padding: '1rem' }}>
                                                    {due > 0 ? (
                                                        <span style={{ color: 'var(--error)', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem' }}><UserX size={14} /> Pending</span>
                                                    ) : (
                                                        <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem' }}><UserCheck size={14} /> Clear</span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'routes' && (
                    <div className="glass-panel animate-fade-in" style={{ padding: '2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                                <MapPin size={22} color="var(--primary)" /> Route-Specific Pricing
                            </h2>
                            <button onClick={handleSave} className="btn btn-primary"><Save size={18} /> Save Fees</button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
                            {BUS_ROUTES.map(route => (
                                <div key={route.id} style={{ padding: '1.2rem', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>BUS {route.id}</span>
                                        <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>{route.location}</span>
                                    </div>
                                    <div style={{ position: 'relative', width: '100px' }}>
                                        <span style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '0.8rem' }}>₹</span>
                                        <input
                                            type="number"
                                            value={localSettings.routeFees?.[route.id] || route.fee}
                                            onChange={(e) => {
                                                const newFees = { ...localSettings.routeFees, [route.id]: parseInt(e.target.value) };
                                                setLocalSettings({ ...localSettings, routeFees: newFees });
                                            }}
                                            style={{ paddingLeft: '20px', fontSize: '0.9rem' }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'settings' && (
                    <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>
                        <section className="glass-panel" style={{ padding: '2rem' }}>
                            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '2rem' }}>
                                <Settings size={22} color="var(--primary)" /> System Configuration
                            </h2>
                            <div style={{ display: 'grid', gap: '2rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <h4>Default Daily Fee</h4>
                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Base rate for hosteller one-time passes</p>
                                    </div>
                                    <input type="number" value={localSettings.dailyFee} onChange={(e) => setLocalSettings({ ...localSettings, dailyFee: parseInt(e.target.value) })} style={{ width: '120px' }} />
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <h4>Monthly Subscription</h4>
                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Rate for day scholar monthly unlimited</p>
                                    </div>
                                    <input type="number" value={localSettings.monthlyFee} onChange={(e) => setLocalSettings({ ...localSettings, monthlyFee: parseInt(e.target.value) })} style={{ width: '120px' }} />
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <h4>Merchant UPI ID</h4>
                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Fees will be sent to this VPA</p>
                                    </div>
                                    <input type="text" value={localSettings.upiId} onChange={(e) => setLocalSettings({ ...localSettings, upiId: e.target.value })} style={{ width: '200px' }} />
                                </div>
                            </div>
                            <div style={{ marginTop: '3rem', borderTop: '1px solid var(--glass-border)', paddingTop: '2rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                                {isSaved && <span style={{ color: 'var(--success)', alignSelf: 'center' }}>Saved!</span>}
                                <button onClick={handleSave} className="btn btn-primary"><Save size={18} /> Update Settings</button>
                            </div>
                        </section>

                        <aside>
                            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                                    <Calendar size={20} color="var(--secondary)" /> Holidays
                                </h3>
                                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
                                    <input type="date" value={newHoliday} onChange={(e) => setNewHoliday(e.target.value)} style={{ flex: 1 }} />
                                    <button onClick={() => { if (newHoliday) { addHoliday(newHoliday); setNewHoliday(''); } }} className="btn btn-primary"><Plus size={18} /></button>
                                </div>
                                <div style={{ display: 'grid', gap: '0.8rem' }}>
                                    {settings.holidays.map(h => (
                                        <div key={h} style={{ padding: '0.8rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontSize: '0.9rem' }}>{new Date(h).toLocaleDateString()}</span>
                                            <Trash2 size={16} color="var(--error)" style={{ cursor: 'pointer' }} onClick={() => removeHoliday(h)} />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </aside>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
