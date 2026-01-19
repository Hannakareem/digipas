import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { User, Mail, Lock, GraduationCap, MapPin } from 'lucide-react';
import { BUS_ROUTES } from '../data/routes';

const Signup = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'hosteller',
        semester: '1',
        route: '' // Default to empty, will be selected conditionally
    });
    const [error, setError] = useState('');
    const { signup } = useAuth();
    const { refreshUsers } = useData();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const result = await signup(formData);
        if (result.success) {
            await refreshUsers();
            navigate(formData.role === 'hosteller' ? '/hosteller' : '/dayscholar');
        } else {
            setError(result.message);
        }
    };

    // No longer using static routes array here

    return (
        <div className="page-container" style={{ justifyContent: 'center', alignItems: 'center' }}>
            <div className="glass-panel animate-fade-in" style={{ padding: '2.5rem', width: '100%', maxWidth: '450px' }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <h1>Create Account</h1>
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Join the Smart Bus Pass system</p>
                </div>

                {error && (
                    <div style={{
                        backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--error)',
                        padding: '1rem', borderRadius: '8px', color: 'var(--error)', marginBottom: '1.5rem',
                        fontSize: '0.9rem', textAlign: 'center'
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Full Name</label>
                            <div style={{ position: 'relative' }}>
                                <User size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <input name="name" placeholder="John Doe" style={{ paddingLeft: '34px', fontSize: '0.9rem' }} value={formData.name} onChange={handleChange} required />
                            </div>
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Email</label>
                            <div style={{ position: 'relative' }}>
                                <Mail size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <input name="email" type="email" placeholder="john@edu" style={{ paddingLeft: '34px', fontSize: '0.9rem' }} value={formData.email} onChange={handleChange} required />
                            </div>
                        </div>
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Password</label>
                        <div style={{ position: 'relative' }}>
                            <Lock size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input name="password" type="password" placeholder="••••••••" style={{ paddingLeft: '34px', fontSize: '0.9rem' }} value={formData.password} onChange={handleChange} required />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>I am a...</label>
                            <select name="role" value={formData.role} onChange={handleChange} style={{ fontSize: '1rem' }}>
                                <option value="hosteller">Hosteller</option>
                                <option value="dayscholar">Day Scholar</option>
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Semester</label>
                            <div style={{ position: 'relative' }}>
                                <GraduationCap size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <select name="semester" value={formData.semester} onChange={handleChange} style={{ paddingLeft: '34px' }}>
                                    {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s}>Sem {s}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>

                    {formData.role === 'dayscholar' && (
                        <div className="animate-fade-in" style={{ marginBottom: '2rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Primary Bus Route</label>
                            <div style={{ position: 'relative' }}>
                                <MapPin size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <select
                                    name="route"
                                    value={formData.route}
                                    onChange={handleChange}
                                    style={{ paddingLeft: '34px' }}
                                    required={formData.role === 'dayscholar'}
                                >
                                    <option value="">Select your route...</option>
                                    {BUS_ROUTES.map(r => (
                                        <option key={r.id} value={`${r.id}: ${r.location}`}>
                                            Bus {r.id} - {r.location} ({r.time})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    )}

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem' }}>
                        Create Account
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.9rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Already have an account? </span>
                    <Link to="/login" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: '600' }}>Log In</Link>
                </div>
            </div>
        </div>
    );
};

export default Signup;
