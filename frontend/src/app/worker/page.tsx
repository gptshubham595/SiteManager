'use client';

import { useEffect, useState, useRef } from 'react';
import { laborerActions, adminActions } from '@/lib/api';
import { motion } from 'framer-motion';
import { Camera, Users, Send, CheckCircle, LogOut, HardHat, Building2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function WorkerPortal() {
    const [projects, setProjects] = useState([]);
    const [selectedProjectId, setSelectedProjectId] = useState('');
    const [laborCount, setLaborCount] = useState('');
    const [workDone, setWorkDone] = useState('');
    const [photo, setPhoto] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();

    useEffect(() => {
        adminActions.getProjects().then(res => setProjects(res.data));
    }, []);

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setPhoto(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedProjectId || !photo || !laborCount) {
            alert('Please select project, upload photo and enter labor count');
            return;
        }

        setLoading(true);
        try {
            const project = (projects as any).find((p: any) => p.id === selectedProjectId);
            const formData = new FormData();
            formData.append('projectId', selectedProjectId);
            formData.append('projectName', project.name);
            formData.append('laborCount', laborCount);
            formData.append('photo', photo);

            await laborerActions.submitAttendance(formData);

            if (workDone) {
                await laborerActions.submitUpdate({
                    projectId: selectedProjectId,
                    workDone
                });
            }

            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
            setLaborCount('');
            setWorkDone('');
            setPhoto(null);
            setPreview(null);
        } catch (err) {
            console.error(err);
            alert('Submission failed');
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        localStorage.clear();
        router.push('/');
    };

    return (
        <div className="min-h-screen bg-[#050505] text-white p-4">
            <header className="flex justify-between items-center mb-8 bg-white/5 p-4 rounded-2xl border border-white/10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                        <HardHat className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="font-bold text-lg">Site Check-In</h1>
                        <p className="text-[10px] text-blue-400 uppercase tracking-widest font-bold">Field Engineer</p>
                    </div>
                </div>
                <button onClick={logout} className="p-2 text-gray-400 hover:text-white transition-all">
                    <LogOut className="w-5 h-5" />
                </button>
            </header>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 max-w-md mx-auto">
                <div className="glass p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Select Project Site</label>
                            <select
                                value={selectedProjectId}
                                onChange={(e) => setSelectedProjectId(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white appearance-none outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">Choose a site...</option>
                                {projects.map((p: any) => (
                                    <option key={p.id} value={p.id} className="bg-black">{p.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Site Photo Proof</label>
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className={`relative h-48 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all ${preview ? 'border-blue-500/50' : 'border-white/10 hover:border-white/20'
                                    }`}
                            >
                                {preview ? (
                                    <img src={preview} className="absolute inset-0 w-full h-full object-cover rounded-2xl" />
                                ) : (
                                    <>
                                        <Camera className="w-12 h-12 text-gray-500 mb-2" />
                                        <p className="text-sm text-gray-500">Tap to capture or upload</p>
                                    </>
                                )}
                                <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Total Laborers Present</label>
                            <div className="relative">
                                <Users className="absolute left-4 top-4 w-5 h-5 text-gray-500" />
                                <input
                                    type="number"
                                    value={laborCount}
                                    onChange={(e) => setLaborCount(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 pl-12 text-white outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Count on site"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Work Status Update (Optional)</label>
                            <textarea
                                value={workDone}
                                onChange={(e) => setWorkDone(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
                                placeholder="What was completed today?"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading || success}
                            className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-3 transition-all ${success ? 'bg-green-600 text-white' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30'
                                }`}
                        >
                            {loading ? (
                                <div className="flex items-center gap-2">
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    Submitting...
                                </div>
                            ) : success ? (
                                <>
                                    <CheckCircle className="w-6 h-6" />
                                    Successfully Submitted
                                </>
                            ) : (
                                <>
                                    <Send className="w-5 h-5" />
                                    Submit Daily Log
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <div className="text-center pb-8">
                    <p className="text-gray-500 text-xs">Stay safe on site. All logs are GPS timestamped.</p>
                </div>
            </motion.div>
        </div>
    );
}
