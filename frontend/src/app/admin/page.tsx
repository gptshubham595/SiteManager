'use client';

import { useEffect, useState } from 'react';
import { adminActions, dashboardActions } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus, Users, Briefcase, CheckCircle2,
    Clock, AlertCircle, LayoutDashboard,
    Menu, X, LogOut, Search, TrendingUp
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, AreaChart, Area
} from 'recharts';

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState('overview');
    const [projects, setProjects] = useState([]);
    const [users, setUsers] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // Form states
    const [showProjModal, setShowProjModal] = useState(false);
    const [projName, setProjName] = useState('');
    const [projClient, setProjClient] = useState('');

    const [showUserModal, setShowUserModal] = useState(false);
    const [newUserName, setNewUserName] = useState('');
    const [newUserRole, setNewUserRole] = useState('laborer');

    const router = useRouter();

    const fetchData = async () => {
        try {
            const { data: projData } = await adminActions.getProjects();
            const { data: userData } = await adminActions.getUsers();
            const { data: statData } = await dashboardActions.getStats();
            setProjects(projData);
            setUsers(userData);
            setAttendance(statData.attendance);
            setStats(statData.summary);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCreateProject = async (e: React.FormEvent) => {
        e.preventDefault();
        await adminActions.createProject({ name: projName, clientName: projClient });
        setProjName('');
        setProjClient('');
        setShowProjModal(false);
        fetchData();
    };

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        const username = newUserName.toLowerCase().replace(/\s/g, '');
        await adminActions.createUser({
            name: newUserName,
            username,
            password: 'password123',
            role: newUserRole
        });
        setNewUserName('');
        setShowUserModal(false);
        fetchData();
    };

    const updateState = async (id: string, state: string) => {
        await adminActions.updateProjectState(id, state);
        fetchData();
    };

    const logout = () => {
        localStorage.clear();
        router.push('/');
    };

    if (loading) return (
        <div className="min-h-screen bg-black flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#050505] text-white flex">
            {/* Sidebar */}
            <aside className="w-64 border-r border-white/10 p-6 hidden md:block">
                <div className="flex items-center gap-3 mb-12">
                    <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                        <LayoutDashboard className="w-6 h-6" />
                    </div>
                    <span className="font-bold text-xl tracking-tight">Streamline</span>
                </div>

                <nav className="space-y-2">
                    {[
                        { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
                        { id: 'projects', icon: Briefcase, label: 'Projects' },
                        { id: 'users', icon: Users, label: 'Team' },
                    ].map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === item.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-gray-400 hover:bg-white/5 hover:text-white'
                                }`}
                        >
                            <item.icon className="w-5 h-5" />
                            <span className="font-medium">{item.label}</span>
                        </button>
                    ))}
                </nav>

                <div className="absolute bottom-8 left-6 right-6">
                    <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-all">
                        <LogOut className="w-5 h-5" />
                        <span className="font-medium">Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto p-8">
                <header className="flex justify-between items-center mb-12">
                    <div>
                        <h1 className="text-3xl font-bold mb-1">Welcome back, Admin</h1>
                        <p className="text-gray-400">Here's what's happening across your sites today.</p>
                    </div>

                    <div className="flex gap-4">
                        <button onClick={() => setShowProjModal(true)} className="btn-primary flex items-center gap-2">
                            <Plus className="w-5 h-5" /> New Project
                        </button>
                    </div>
                </header>

                {activeTab === 'overview' && (
                    <div className="space-y-8">
                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {[
                                { label: 'Total Projects', value: stats?.totalProjects || 0, icon: Briefcase, color: 'text-blue-400' },
                                { label: 'Active Laborers', value: stats?.activeLabor || 0, icon: Users, color: 'text-green-400' },
                                { label: 'Live Sites', value: projects.filter((p: any) => p.state === 'In Progress').length, icon: TrendingUp, color: 'text-yellow-400' },
                            ].map((stat, i) => (
                                <div key={i} className="glass p-6 glass-hover">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className={`p-3 rounded-xl bg-white/5 ${stat.color}`}>
                                            <stat.icon className="w-6 h-6" />
                                        </div>
                                    </div>
                                    <div className="text-3xl font-bold mb-1">{stat.value}</div>
                                    <div className="text-gray-400 text-sm font-medium">{stat.label}</div>
                                </div>
                            ))}
                        </div>

                        {/* Charts Section */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="glass p-8 h-[400px]">
                                <h3 className="text-xl font-bold mb-6">Labor Attendance Trend</h3>
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={attendance}>
                                        <defs>
                                            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                                        <XAxis dataKey="timestamp" stroke="#ffffff40" tickFormatter={(t) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} />
                                        <YAxis stroke="#ffffff40" />
                                        <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', borderColor: '#ffffff20', color: '#fff' }} />
                                        <Area type="monotone" dataKey="laborCount" stroke="#3b82f6" fillOpacity={1} fill="url(#colorValue)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="glass p-8">
                                <h3 className="text-xl font-bold mb-6">Recent Site Entries</h3>
                                <div className="space-y-4">
                                    {attendance.length === 0 ? <p className="text-gray-500 italic">No attendance records yet.</p> :
                                        attendance.slice(-5).reverse().map((att: any) => (
                                            <div key={att.id} className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10">
                                                <div className="w-12 h-12 rounded-lg bg-cover bg-center" style={{ backgroundImage: `url(http://localhost:5001${att.photoUrl})` }}></div>
                                                <div className="flex-1">
                                                    <div className="font-bold">{att.userName}</div>
                                                    <div className="text-xs text-gray-400">{att.projectName} • {new Date(att.timestamp).toLocaleTimeString()}</div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-blue-400 font-bold">{att.laborCount}</div>
                                                    <div className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Labor On Site</div>
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'projects' && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {projects.map((proj: any) => (
                                <div key={proj.id} className="glass p-6 flex flex-col justify-between">
                                    <div>
                                        <div className="flex justify-between items-start mb-4">
                                            <h3 className="text-xl font-bold">{proj.name}</h3>
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${proj.state === 'In Progress' ? 'status-in-progress' :
                                                    proj.state === 'Review' ? 'status-review' : 'status-done'
                                                }`}>
                                                {proj.state}
                                            </span>
                                        </div>
                                        <p className="text-gray-400 text-sm mb-6">Client: {proj.clientName || 'N/A'}</p>
                                    </div>

                                    <div className="flex gap-2">
                                        <select
                                            value={proj.state}
                                            onChange={(e) => updateState(proj.id, e.target.value)}
                                            className="flex-1 bg-white/5 border border-white/10 rounded-lg p-2 text-sm focus:outline-none"
                                        >
                                            <option value="In Progress">In Progress</option>
                                            <option value="Review">Review</option>
                                            <option value="Done">Done</option>
                                        </select>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'users' && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center bg-white/5 p-6 rounded-2xl border border-white/10">
                            <div className="flex items-center gap-3">
                                <Users className="text-blue-400 w-6 h-6" />
                                <h3 className="text-lg font-bold">Team Members</h3>
                            </div>
                            <button onClick={() => setShowUserModal(true)} className="btn-primary flex items-center gap-2">
                                <Plus className="w-5 h-5" /> Add Member
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {users.map((user: any) => (
                                <div key={user.id} className="glass p-6 flex items-center gap-4">
                                    <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center font-bold text-blue-400">
                                        {user.name.charAt(0)}
                                    </div>
                                    <div>
                                        <div className="font-bold">{user.name}</div>
                                        <div className="text-xs text-blue-400 uppercase font-bold">{user.role}</div>
                                        <div className="text-xs text-gray-500">ID: {user.username}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </main>

            {/* Modals */}
            <AnimatePresence>
                {showProjModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowProjModal(false)} className="absolute inset-0 bg-black/80 backdrop-blur-md" />
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="glass w-full max-w-md p-8 relative z-10 shadow-2xl">
                            <h2 className="text-2xl font-bold mb-6">Create New Project</h2>
                            <form onSubmit={handleCreateProject} className="space-y-4">
                                <div>
                                    <label className="text-sm text-gray-400">Project Name</label>
                                    <input type="text" value={projName} onChange={(e) => setProjName(e.target.value)} required className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none" placeholder="e.g. JPMC Site A" />
                                </div>
                                <div>
                                    <label className="text-sm text-gray-400">Client Name</label>
                                    <input type="text" value={projClient} onChange={(e) => setProjClient(e.target.value)} required className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none" placeholder="e.g. J.P. Morgan" />
                                </div>
                                <button type="submit" className="w-full btn-primary py-3 mt-4">Create Site</button>
                            </form>
                        </motion.div>
                    </div>
                )}

                {showUserModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowUserModal(false)} className="absolute inset-0 bg-black/80 backdrop-blur-md" />
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="glass w-full max-w-md p-8 relative z-10 shadow-2xl">
                            <h2 className="text-2xl font-bold mb-6">Add Team Member</h2>
                            <form onSubmit={handleCreateUser} className="space-y-4">
                                <div>
                                    <label className="text-sm text-gray-400">Full Name</label>
                                    <input type="text" value={newUserName} onChange={(e) => setNewUserName(e.target.value)} required className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none" placeholder="e.g. John Doe" />
                                </div>
                                <div>
                                    <label className="text-sm text-gray-400">Role</label>
                                    <select value={newUserRole} onChange={(e) => setNewUserRole(e.target.value)} className="w-full bg-black border border-white/10 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none">
                                        <option value="laborer">Site Engineer (Laborer)</option>
                                        <option value="client">Client</option>
                                    </select>
                                </div>
                                <div className="p-4 bg-blue-500/10 rounded-xl border border-blue-500/20 text-xs text-blue-300">
                                    Credentials will be auto-generated based on the name. Initial password will be <strong>password123</strong>.
                                </div>
                                <button type="submit" className="w-full btn-primary py-3 mt-4">Register User</button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
