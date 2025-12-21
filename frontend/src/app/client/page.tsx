'use client';

import { useEffect, useState } from 'react';
import { adminActions, dashboardActions } from '@/lib/api';
import { motion } from 'framer-motion';
import {
    Building2, Phone, Mail, User,
    MapPin, CheckCircle2, Clock,
    TrendingUp, Activity, LogOut
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
    BarChart, Bar, XAxis, YAxis,
    CartesianGrid, Tooltip, ResponsiveContainer,
    Cell, PieChart, Pie
} from 'recharts';

export default function ClientPortal() {
    const [projects, setProjects] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const { data: projData } = await adminActions.getProjects();
                const { data: statData } = await dashboardActions.getStats();
                setProjects(projData);
                setAttendance(statData.attendance);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const logout = () => {
        localStorage.clear();
        router.push('/');
    };

    if (loading) return <div className="min-h-screen bg-black" />;

    const statusData = [
        { name: 'In Progress', value: projects.filter((p: any) => p.state === 'In Progress').length, color: '#3b82f6' },
        { name: 'Review', value: projects.filter((p: any) => p.state === 'Review').length, color: '#f59e0b' },
        { name: 'Done', value: projects.filter((p: any) => p.state === 'Done').length, color: '#10b981' },
    ].filter(d => d.value > 0);

    return (
        <div className="min-h-screen bg-[#050505] text-white">
            {/* Navigation */}
            <nav className="border-b border-white/5 bg-black/50 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Building2 className="text-blue-500 w-6 h-6" />
                        <span className="font-bold text-lg">Streamline Progress</span>
                    </div>
                    <button onClick={logout} className="p-2 text-gray-400 hover:text-white transition-all">
                        <LogOut className="w-5 h-5" />
                    </button>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Left Column: Stats & Progress */}
                    <div className="lg:col-span-2 space-y-12">
                        <div>
                            <h1 className="text-4xl font-bold mb-4 tracking-tight">Project Progress Overview</h1>
                            <p className="text-gray-400 max-w-xl text-lg">
                                Real-time updates from your sites. Track milestones and daily activities as they happen.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="glass p-8 space-y-6">
                                <h3 className="text-xl font-bold flex items-center gap-2">
                                    <Activity className="text-blue-400 w-5 h-5" /> Status Distribution
                                </h3>
                                <div className="h-[250px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={statusData}
                                                innerRadius={60}
                                                outerRadius={80}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {statusData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip contentStyle={{ backgroundColor: '#000', borderColor: '#ffffff20' }} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="flex gap-4 justify-center">
                                    {statusData.map((d) => (
                                        <div key={d.name} className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} />
                                            <span className="text-xs text-gray-400">{d.name}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="glass p-8 space-y-6">
                                <h3 className="text-xl font-bold flex items-center gap-2">
                                    <TrendingUp className="text-green-400 w-5 h-5" /> Workforce Deployment
                                </h3>
                                <div className="h-[250px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={attendance.slice(-7)}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                                            <XAxis dataKey="timestamp" hide />
                                            <YAxis hide />
                                            <Tooltip contentStyle={{ backgroundColor: '#000', borderColor: '#ffffff20' }} />
                                            <Bar dataKey="laborCount" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                                <p className="text-center text-xs text-gray-500">Total labor count per site check-in</p>
                            </div>
                        </div>

                        {/* Site Cards */}
                        <div className="space-y-6">
                            <h2 className="text-2xl font-bold px-1">Your Active Sites</h2>
                            <div className="grid grid-cols-1 gap-4">
                                {projects.map((proj: any) => (
                                    <div key={proj.id} className="glass p-6 glass-hover border-l-4 border-blue-500 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                                        <div className="flex items-center gap-6">
                                            <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-blue-500">
                                                <Building2 className="w-8 h-8" />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold mb-1">{proj.name}</h3>
                                                <div className="flex items-center gap-4 text-sm text-gray-400">
                                                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> Site Location Verified</span>
                                                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> Updated {new Date(proj.createdAt).toLocaleDateString()}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-6 w-full md:w-auto">
                                            <div className="flex-1 md:flex-initial">
                                                <div className="text-[10px] uppercase tracking-tighter text-blue-400 font-bold mb-1">State</div>
                                                <div className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest text-center ${proj.state === 'In Progress' ? 'status-in-progress' :
                                                        proj.state === 'Review' ? 'status-review' : 'status-done'
                                                    }`}>
                                                    {proj.state}
                                                </div>
                                            </div>
                                            <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center text-green-500">
                                                <CheckCircle2 className="w-6 h-6" />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Contact & Team */}
                    <div className="space-y-8">
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="glass p-8 bg-blue-600/5 border-blue-500/20 relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full translate-x-12 -translate-y-12"></div>

                            <h2 className="text-xl font-bold mb-8">Contact Streamline</h2>
                            <div className="space-y-6 relative z-10">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-400">
                                        <User className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <div className="text-xs text-gray-400 uppercase font-bold tracking-widest">Support Lead</div>
                                        <div className="font-bold">Streamline</div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-400">
                                        <Mail className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <div className="text-xs text-gray-400 uppercase font-bold tracking-widest">Email Address</div>
                                        <div className="font-bold">streamline@gmail.com</div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-400">
                                        <Phone className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <div className="text-xs text-gray-400 uppercase font-bold tracking-widest">Phone Number</div>
                                        <div className="font-bold">+91 9835111111</div>
                                    </div>
                                </div>
                            </div>

                            <button className="w-full mt-10 py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-100 transition-all flex items-center justify-center gap-2">
                                Download Latest Report
                            </button>
                        </motion.div>

                        <div className="glass p-8">
                            <h3 className="font-bold mb-4">Latest Site Proofs</h3>
                            <div className="grid grid-cols-2 gap-3">
                                {attendance.slice(-4).map((att: any) => (
                                    <div key={att.id} className="aspect-square rounded-xl bg-gray-900 overflow-hidden border border-white/5">
                                        <img src={`http://localhost:5001${att.photoUrl}`} className="w-full h-full object-cover" />
                                    </div>
                                ))}
                            </div>
                            <p className="text-xs text-gray-500 mt-4 text-center italic">Updated 5 minutes ago</p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
