import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Plus, Edit, Trash2, Cpu, BarChart2, Briefcase, Trophy, Globe, Loader2, CheckCircle, AlertCircle, Sparkles, RefreshCw } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import SkeuButton from '../components/ui/SkeuButton';
import GlowBadge from '../components/ui/GlowBadge';
import { insforge } from '../lib/insforge';

const AdminContentStudio: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'challenges' | 'internships' | 'hackathons' | 'automation'>('challenges');
    const [loading, setLoading] = useState(true);
    const [automationRunning, setAutomationRunning] = useState(false);
    const [challenges, setChallenges] = useState<any[]>([]);
    const [internships, setInternships] = useState<any[]>([]);
    const [hackathons, setHackathons] = useState<any[]>([]);

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            if (activeTab === 'challenges') {
                const { data } = await insforge.database.from('challenges').select('*').order('created_at', { ascending: false });
                setChallenges(data || []);
            } else if (activeTab === 'internships') {
                const { data } = await insforge.database.from('internships').select('*');
                setInternships(data || []);
            } else if (activeTab === 'hackathons') {
                const { data } = await insforge.database.from('hackathons').select('*');
                setHackathons(data || []);
            }
        } catch (err) {
            console.error('Data fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    const runAutomation = async () => {
        setAutomationRunning(true);
        try {
            const { data, error } = await insforge.functions.invoke('lvee-automation-engine');
            if (error) throw error;
            alert('Automation engine completed successfully! New challenges generated.');
            fetchData();
        } catch (err) {
            alert('Automation error: ' + (err instanceof Error ? err.message : 'Unknown error'));
        } finally {
            setAutomationRunning(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-heading font-bold mb-1 flex items-center gap-2">
                        Admin <span className="text-lt-green">Content Studio</span>
                        <Settings size={18} className="text-lt-text-muted" />
                    </h1>
                    <p className="text-sm text-lt-text-secondary">Orchestrate the ecosystem, manage content, and control AI automation.</p>
                </div>
                <div className="flex gap-2">
                    <SkeuButton variant="ghost" icon={<RefreshCw size={14} />} onClick={fetchData}>Refresh</SkeuButton>
                    <SkeuButton variant="primary" icon={<Plus size={14} />}>New Content</SkeuButton>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex p-1 bg-white/[0.03] border border-white/[0.06] rounded-lt-xl w-fit">
                {(['challenges', 'internships', 'hackathons', 'automation'] as const).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 rounded-lt-lg text-xs font-heading font-bold uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-lt-green text-black shadow-glow' : 'text-lt-text-muted hover:text-lt-text'}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-6"
                >
                    {activeTab === 'automation' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <GlassCard className="!p-8 border-lt-green/20">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-12 h-12 rounded-lt-xl bg-lt-green/5 border border-lt-green/20 flex items-center justify-center text-lt-green">
                                        <Cpu size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-heading font-bold">LVEE Automation Engine</h3>
                                        <p className="text-xs text-lt-text-muted uppercase tracking-widest font-bold">Core Orchestrator</p>
                                    </div>
                                </div>
                                <p className="text-sm text-lt-text-secondary mb-8">
                                    Triggers the AI agent to analyze industry trends, job market gaps, and user performance to generate:
                                    <ul className="mt-4 space-y-2 list-disc list-inside text-xs">
                                        <li>High-demand coding challenges</li>
                                        <li>Weekly hackathon themes</li>
                                        <li>Virtual internship roadmaps</li>
                                    </ul>
                                </p>
                                <SkeuButton variant="primary" size="lg" onClick={runAutomation} disabled={automationRunning} icon={automationRunning ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}>
                                    {automationRunning ? 'Processing Engine...' : 'Run Global Automation'}
                                </SkeuButton>
                            </GlassCard>

                            <GlassCard>
                                <h3 className="text-sm font-heading font-bold mb-4 uppercase tracking-widest">Automation Logs</h3>
                                <div className="space-y-3 font-code text-[10px] text-lt-text-secondary">
                                    <div className="flex gap-2">
                                        <span className="text-lt-green">[SUCCESS]</span>
                                        <span>Challenge gen completed: 15 items added.</span>
                                    </div>
                                    <div className="flex gap-2">
                                        <span className="text-lt-blue">[INFO]</span>
                                        <span>AI model: deepseek-chat v3</span>
                                    </div>
                                    <div className="flex gap-2 text-lt-text-muted">
                                        <span>[LOG]</span>
                                        <span>Synced 1.2M user readiness scores.</span>
                                    </div>
                                </div>
                            </GlassCard>
                        </div>
                    ) : (
                        <GlassCard className="!p-0 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                                            <th className="text-left px-5 py-3 text-xs text-lt-text-muted font-heading uppercase tracking-widest">Item</th>
                                            <th className="text-left px-5 py-3 text-xs text-lt-text-muted font-heading uppercase tracking-widest">Metadata</th>
                                            <th className="text-left px-5 py-3 text-xs text-lt-text-muted font-heading uppercase tracking-widest">Status</th>
                                            <th className="text-right px-5 py-3 text-xs text-lt-text-muted font-heading uppercase tracking-widest">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/[0.04]">
                                        {loading ? (
                                            [1, 2, 3].map(i => (
                                                <tr key={i} className="animate-pulse">
                                                    <td colSpan={4} className="px-5 py-4"><div className="h-4 bg-white/5 rounded w-1/2" /></td>
                                                </tr>
                                            ))
                                        ) : (activeTab === 'challenges' ? challenges : activeTab === 'internships' ? internships : hackathons).length === 0 ? (
                                            <tr>
                                                <td colSpan={4} className="px-5 py-12 text-center text-lt-text-muted italic">No content found for this category.</td>
                                            </tr>
                                        ) : (activeTab === 'challenges' ? challenges : activeTab === 'internships' ? internships : hackathons).map((item: any) => (
                                            <tr key={item.id} className="hover:bg-white/[0.01] transition-colors">
                                                <td className="px-5 py-4">
                                                    <p className="font-bold">{item.title}</p>
                                                    <p className="text-[10px] text-lt-text-muted truncate max-w-[200px]">{item.description || item.overview}</p>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="flex flex-wrap gap-1">
                                                        <GlowBadge variant="blue" className="!px-1.5 !py-0.5 !text-[9px]">{item.difficulty || item.certification_level}</GlowBadge>
                                                        {item.category && <GlowBadge variant="blue" className="!px-1.5 !py-0.5 !text-[9px]">{item.category}</GlowBadge>}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span className="text-[10px] uppercase font-bold text-lt-green flex items-center gap-1.5">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-lt-green" />
                                                        Active
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <button className="p-2 text-lt-text-muted hover:text-lt-blue transition-colors"><Edit size={14} /></button>
                                                        <button className="p-2 text-lt-text-muted hover:text-lt-danger transition-colors"><Trash2 size={14} /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </GlassCard>
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};

export default AdminContentStudio;
