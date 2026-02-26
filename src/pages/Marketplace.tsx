import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Building2, MapPin, Globe, Filter, Search, ArrowRight, BadgeCheck, Sparkles } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import SkeuButton from '../components/ui/SkeuButton';
import { insforge } from '../lib/insforge';
import { useAuth } from '../context/AuthProvider';

interface Job {
    id: string;
    title: string;
    company: {
        name: string;
        logo_url: string;
        verified: boolean;
    };
    type: 'internship' | 'full-time' | 'contract';
    location: string;
    salary_range: string;
    description: string;
    requirements: string[];
    matching_score?: number;
}

const Marketplace: React.FC = () => {
    const { user } = useAuth();
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        const fetchJobs = async () => {
            setLoading(true);
            try {
                const { data, error } = await insforge.database
                    .from('jobs')
                    .select(`
                        *,
                        company:companies(name, logo_url, verified)
                    `)
                    .order('created_at', { ascending: false });

                if (data) setJobs(data as any);
            } catch (err) {
                console.error('Failed to fetch jobs:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchJobs();
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-heading font-bold mb-1 flex items-center gap-2">
                        Career <span className="text-lt-green">Marketplace</span>
                        <div className="px-2 py-0.5 rounded bg-lt-green/10 border border-lt-green/20 text-[10px] text-lt-green uppercase tracking-wider font-bold">
                            Engine 1
                        </div>
                    </h1>
                    <div className="flex items-center gap-4 text-sm text-lt-text-secondary">
                        <p>Premium internships and early-career opportunities.</p>
                        <span className="text-white/10">|</span>
                        <a href="/dashboard/internship-simulator" className="text-lt-warning hover:text-lt-warning/80 underline underline-offset-4 decoration-lt-warning/30 font-bold flex items-center gap-1">
                            <Sparkles size={12} />
                            Try Virtual Experience
                        </a>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-lt-text-muted" />
                        <input
                            type="text"
                            placeholder="Search jobs..."
                            className="pl-9 pr-4 py-2 text-sm bg-white/[0.03] border border-white/[0.06] rounded-lt-md text-lt-text placeholder:text-lt-text-muted focus:outline-none focus:border-lt-green/30 transition-all font-code"
                        />
                    </div>
                </div>
            </div>

            {/* Stats / Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                    { label: 'Active Postings', value: jobs.length, icon: Briefcase, color: 'text-lt-blue' },
                    { label: 'Partner Companies', value: '12', icon: Building2, color: 'text-lt-green' },
                    { label: 'My Applications', value: '0', icon: BadgeCheck, color: 'text-lt-purple' },
                ].map((stat, i) => (
                    <GlassCard key={i} className="flex items-center gap-4 py-4">
                        <div className={`w-10 h-10 rounded-lt-md bg-white/[0.03] border border-white/[0.06] flex items-center justify-center ${stat.color}`}>
                            <stat.icon size={20} />
                        </div>
                        <div>
                            <p className="text-[10px] text-lt-text-muted uppercase tracking-wider font-bold">{stat.label}</p>
                            <p className="text-xl font-heading font-bold">{stat.value}</p>
                        </div>
                    </GlassCard>
                ))}
            </div>

            {/* Job List */}
            <div className="space-y-4">
                {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                        <GlassCard key={i} className="h-32 animate-pulse">
                            <div className="w-full h-full" />
                        </GlassCard>
                    ))
                ) : jobs.length === 0 ? (
                    <GlassCard className="text-center py-12">
                        <div className="w-16 h-16 rounded-full bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mx-auto mb-4">
                            <Briefcase size={24} className="text-lt-text-muted" />
                        </div>
                        <h3 className="text-lg font-heading font-bold mb-2">No jobs found</h3>
                        <p className="text-sm text-lt-text-secondary mb-6">Partner companies are currently preparing invitations. Check back soon!</p>
                        <SkeuButton variant="ghost">Complete your profile to get noticed</SkeuButton>
                    </GlassCard>
                ) : (
                    jobs.map((job) => (
                        <motion.div
                            key={job.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <GlassCard className="hover:border-lt-green/20 transition-all duration-300 group">
                                <div className="flex flex-col md:flex-row gap-6 p-1">
                                    <div className="w-14 h-14 rounded-lt-md bg-white/[0.03] border border-white/[0.06] flex items-center justify-center overflow-hidden shrink-0">
                                        {job.company.logo_url ? (
                                            <img src={job.company.logo_url} alt={job.company.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <Building2 size={24} className="text-lt-text-muted" />
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-start justify-between mb-1">
                                            <div>
                                                <h3 className="text-lg font-heading font-bold group-hover:text-lt-green transition-colors">{job.title}</h3>
                                                <div className="flex items-center gap-2 text-sm text-lt-text-secondary">
                                                    <span>{job.company.name}</span>
                                                    {job.company.verified && <BadgeCheck size={14} className="text-lt-green" />}
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-code text-lt-green">{job.salary_range}</p>
                                                <p className="text-[10px] text-lt-text-muted uppercase tracking-tighter">{job.type}</p>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-4 mt-4">
                                            <div className="flex items-center gap-1.5 text-xs text-lt-text-muted">
                                                <MapPin size={12} />
                                                <span>{job.location}</span>
                                            </div>
                                            <div className="flex items-center gap-2 ml-auto">
                                                {job.requirements.slice(0, 3).map((req, i) => (
                                                    <span key={i} className="px-2 py-0.5 rounded bg-white/[0.03] border border-white/[0.06] text-[10px] text-lt-text-secondary font-code">
                                                        {req}
                                                    </span>
                                                ))}
                                                <SkeuButton size="sm" variant="primary" icon={<ArrowRight size={14} />}>
                                                    Apply
                                                </SkeuButton>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </GlassCard>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Marketplace;
