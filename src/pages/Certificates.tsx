import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, Download, ExternalLink, Calendar, Shield, Inbox, CheckCircle2, Hash } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import GlowBadge from '../components/ui/GlowBadge';
import SkeuButton from '../components/ui/SkeuButton';
import { useAuth } from '../context/AuthProvider';
import { insforge } from '../lib/insforge';

/* ── Types ── */
interface Certificate {
    id: string;
    user_id: string;
    title: string;
    issued_at: string;
    certificate_id: string;
    course_name: string;
    level: string;
}

/* ── Skeleton ── */
const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
    <div className={`animate-pulse bg-white/[0.04] rounded-lt-md ${className}`} />
);

const Certificates: React.FC = () => {
    const { user } = useAuth();
    const [certs, setCerts] = useState<Certificate[]>([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState<Certificate | null>(null);

    useEffect(() => {
        if (!user) return;

        const fetchCerts = async () => {
            setLoading(true);
            try {
                const { data, error } = await insforge.database
                    .from('certificates')
                    .select('*')
                    .eq('user_id', user.id)
                    .order('issued_at', { ascending: false });

                if (!error && data) {
                    setCerts(data as Certificate[]);
                }
            } catch (err) {
                console.error('[Certificates] Fetch error:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchCerts();
    }, [user]);

    const formatDate = (iso: string) =>
        new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    return (
        <div className="space-y-6">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                <h1 className="text-2xl font-heading font-bold mb-1">
                    My <span className="text-lt-green">Certificates</span>
                </h1>
                <p className="text-sm text-lt-text-secondary">Download and verify your earned certificates</p>
            </motion.div>

            {/* Stats */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-4"
            >
                <GlassCard className="!p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lt-md bg-lt-green/10 border border-lt-green/30 flex items-center justify-center text-lt-green">
                            <Award size={18} />
                        </div>
                        <div>
                            <p className="text-xl font-heading font-bold">{certs.length}</p>
                            <p className="text-xs text-lt-text-muted">Total Earned</p>
                        </div>
                    </div>
                </GlassCard>
                <GlassCard className="!p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lt-md bg-lt-blue/10 border border-lt-blue/30 flex items-center justify-center text-lt-blue">
                            <Shield size={18} />
                        </div>
                        <div>
                            <p className="text-xl font-heading font-bold">{certs.filter(c => c.level === 'Advanced').length}</p>
                            <p className="text-xs text-lt-text-muted">Advanced Level</p>
                        </div>
                    </div>
                </GlassCard>
                <GlassCard className="!p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lt-md bg-lt-warning/10 border border-lt-warning/30 flex items-center justify-center text-lt-warning">
                            <CheckCircle2 size={18} />
                        </div>
                        <div>
                            <p className="text-xl font-heading font-bold">{certs.length > 0 ? '100%' : '0%'}</p>
                            <p className="text-xs text-lt-text-muted">Verified</p>
                        </div>
                    </div>
                </GlassCard>
            </motion.div>

            <AnimatePresence mode="wait">
                {selected ? (
                    /* ── Certificate Detail / Template View ── */
                    <motion.div
                        key="detail"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.3 }}
                    >
                        <button
                            onClick={() => setSelected(null)}
                            className="text-sm text-lt-text-muted hover:text-lt-green transition-colors font-heading mb-4"
                        >
                            ← Back to certificates
                        </button>

                        {/* Certificate Template */}
                        <div className="relative mx-auto max-w-2xl">
                            <div className="absolute -inset-1 bg-gradient-to-r from-lt-green/20 via-lt-blue/10 to-lt-green/20 rounded-xl blur-lg opacity-60" />
                            <GlassCard className="!p-0 relative overflow-hidden" hoverGlow={false}>
                                {/* Decorative border */}
                                <div className="absolute inset-2 border-2 border-dashed border-lt-green/10 rounded-lg pointer-events-none" />

                                <div className="p-10 text-center space-y-6">
                                    {/* Logo */}
                                    <div className="flex justify-center">
                                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-lt-green to-emerald-400 flex items-center justify-center shadow-glow">
                                            <Award size={32} className="text-black" />
                                        </div>
                                    </div>

                                    {/* Title */}
                                    <div>
                                        <p className="text-xs font-heading tracking-[0.3em] uppercase text-lt-text-muted">Certificate of Completion</p>
                                        <h2 className="text-2xl font-heading font-bold mt-2 text-lt-green">{selected.title}</h2>
                                    </div>

                                    {/* Divider */}
                                    <div className="flex items-center justify-center gap-4">
                                        <div className="h-px w-16 bg-gradient-to-r from-transparent to-lt-green/30" />
                                        <div className="w-2 h-2 rounded-full bg-lt-green/30" />
                                        <div className="h-px w-16 bg-gradient-to-l from-transparent to-lt-green/30" />
                                    </div>

                                    {/* Recipient */}
                                    <div>
                                        <p className="text-xs text-lt-text-muted mb-1">This certifies that</p>
                                        <p className="text-lg font-heading font-bold">{user?.profile?.name || user?.email || 'Learner'}</p>
                                    </div>

                                    <p className="text-sm text-lt-text-secondary max-w-md mx-auto">
                                        has successfully completed the <span className="text-lt-green font-semibold">{selected.course_name}</span> course
                                        and demonstrated proficiency at the <span className="font-semibold">{selected.level}</span> level.
                                    </p>

                                    {/* Meta */}
                                    <div className="flex justify-center gap-8 pt-4">
                                        <div>
                                            <p className="text-xs text-lt-text-muted flex items-center gap-1 justify-center"><Calendar size={10} /> Date Issued</p>
                                            <p className="text-sm font-heading font-bold mt-1">{formatDate(selected.issued_at)}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-lt-text-muted flex items-center gap-1 justify-center"><Hash size={10} /> Certificate ID</p>
                                            <p className="text-sm font-code mt-1">{selected.certificate_id}</p>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex justify-center gap-3 pt-4">
                                        <SkeuButton variant="primary" size="md" icon={<Download size={14} />}>
                                            Download PDF
                                        </SkeuButton>
                                        <SkeuButton variant="outline" size="md" icon={<ExternalLink size={14} />}>
                                            Verify URL
                                        </SkeuButton>
                                    </div>
                                </div>
                            </GlassCard>
                        </div>
                    </motion.div>
                ) : (
                    /* ── Certificate Grid ── */
                    <motion.div
                        key="grid"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        {loading ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                                {Array.from({ length: 3 }).map((_, i) => (
                                    <GlassCard key={i} className="!p-5">
                                        <Skeleton className="w-12 h-12 rounded-full mb-4" />
                                        <Skeleton className="w-full h-5 mb-2" />
                                        <Skeleton className="w-3/4 h-4 mb-3" />
                                        <Skeleton className="w-1/2 h-3" />
                                    </GlassCard>
                                ))}
                            </div>
                        ) : certs.length === 0 ? (
                            <GlassCard className="!p-0" hoverGlow={false}>
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <div className="w-12 h-12 rounded-lt-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-3 text-lt-text-muted">
                                        <Inbox size={20} />
                                    </div>
                                    <p className="text-sm font-medium mb-1">No certificates earned yet</p>
                                    <p className="text-xs text-lt-text-muted max-w-xs">Complete courses and challenges to earn verifiable certificates.</p>
                                </div>
                            </GlassCard>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                                {certs.map((cert, i) => (
                                    <motion.div
                                        key={cert.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.06 }}
                                        onClick={() => setSelected(cert)}
                                        className="cursor-pointer"
                                    >
                                        <GlassCard className="!p-5 group hover:border-lt-green/20 transition-all">
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-lt-green/15 to-lt-blue/10 border border-lt-green/20 flex items-center justify-center group-hover:shadow-glow transition-all">
                                                    <Award size={18} className="text-lt-green" />
                                                </div>
                                                <GlowBadge variant="green">{cert.level}</GlowBadge>
                                            </div>
                                            <h4 className="text-sm font-heading font-bold mb-1 group-hover:text-lt-green transition-colors">
                                                {cert.title}
                                            </h4>
                                            <p className="text-xs text-lt-text-muted mb-3">{cert.course_name}</p>
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs text-lt-text-muted flex items-center gap-1">
                                                    <Calendar size={10} /> {formatDate(cert.issued_at)}
                                                </span>
                                                <span className="text-xs font-code text-lt-text-muted">
                                                    {cert.certificate_id.slice(0, 8)}...
                                                </span>
                                            </div>
                                        </GlassCard>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Certificates;
