import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Play,
    CheckCircle2,
    ChevronRight,
    ChevronDown,
    Clock,
    ArrowLeft,
    Share2,
    MoreVertical,
    Layout,
    MessageSquare,
    FileText
} from 'lucide-react';
import { useCourseContent, CourseUnit } from '../hooks/useCourseContent';
import { checkCertificateEligibility } from '../utils/courseRules';
import { useAuth } from '../context/AuthProvider';
import { useNotification } from '../context/NotificationContext';
import GlassCard from '../components/ui/GlassCard';
import SkeuButton from '../components/ui/SkeuButton';
import GlowBadge from '../components/ui/GlowBadge';

const CoursePlayer: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { notify } = useNotification();
    const { course, units, loading, error, updateProgress } = useCourseContent(id);

    const [currentUnit, setCurrentUnit] = useState<CourseUnit | null>(null);
    const [expandedPhases, setExpandedPhases] = useState<Record<string, boolean>>({
        Beginner: true,
        Intermediate: false,
        Advanced: false,
        Projects: false
    });

    useEffect(() => {
        if (units.length > 0 && !currentUnit) {
            // Find the first uncompleted unit or default to first
            const firstUncompleted = units.find(u => !u.is_completed) || units[0];
            setCurrentUnit(firstUncompleted);

            // Auto-expand the phase of the current unit
            setExpandedPhases(prev => ({
                ...prev,
                [firstUncompleted.phase]: true
            }));
        }
    }, [units, currentUnit]);

    const togglePhase = (phase: string) => {
        setExpandedPhases(prev => ({ ...prev, [phase]: !prev[phase] }));
    };

    const onVideoEnd = async () => {
        if (currentUnit && user) {
            await updateProgress(currentUnit.id, currentUnit.duration_seconds || 600, true);

            // Check for certificate eligibility after marking unit as complete
            const result = await checkCertificateEligibility(id!, user.id);
            if (result.eligible && result.issued) {
                notify.success(`Congratulations! You've earned your certificate for ${course?.title}. Check your dashboard to view it.`, 10000);
            }
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-lt-green/20 border-t-lt-green rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-lt-text-secondary font-heading">Loading Masterclass...</p>
                </div>
            </div>
        );
    }

    if (error || !course) {
        return (
            <div className="p-8 text-center">
                <GlassCard className="max-w-md mx-auto p-10">
                    <h2 className="text-xl font-bold mb-2">Course not found</h2>
                    <p className="text-sm text-lt-text-secondary mb-6">The course you're looking for might have been moved or deleted.</p>
                    <SkeuButton variant="primary" onClick={() => navigate('/dashboard/courses')}>
                        Back to Courses
                    </SkeuButton>
                </GlassCard>
            </div>
        );
    }

    const phases = ['Beginner', 'Intermediate', 'Advanced', 'Projects'] as const;

    return (
        <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-120px)] overflow-hidden">
            {/* ── Main Player Area (Left) ── */}
            <div className="flex-1 flex flex-col min-w-0 overflow-y-auto pr-2 custom-scrollbar">
                {/* Breadcrumbs */}
                <div className="flex items-center gap-2 text-xs text-lt-text-muted mb-4 font-heading">
                    <Link to="/dashboard/courses" className="hover:text-lt-green transition-colors">Courses</Link>
                    <ChevronRight size={12} />
                    <span className="text-lt-text truncate max-w-[200px]">{course.title}</span>
                </div>

                {/* Video Player Container */}
                <div className="aspect-video w-full rounded-lt-lg overflow-hidden bg-black border border-white/[0.06] shadow-2xl relative group">
                    {currentUnit ? (
                        <iframe
                            src={`https://www.youtube.com/embed/${currentUnit.video_id}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1&origin=${window.location.origin}`}
                            title={currentUnit.title}
                            className="absolute inset-0 w-full h-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                            onEnded={onVideoEnd}
                        />
                    ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-lt-text-muted">
                            Select a lesson to start learning
                        </div>
                    )}
                </div>

                {/* Video Fallback & External Link */}
                <div className="flex justify-end mt-2">
                    {currentUnit && (
                        <a
                            href={`https://www.youtube.com/watch?v=${currentUnit.video_id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] text-lt-text-muted hover:text-lt-green flex items-center gap-1 transition-colors"
                        >
                            <Share2 size={10} />
                            Watch on YouTube
                        </a>
                    )}
                </div>

                {/* Lesson Info */}
                <div className="mt-6 space-y-4">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <GlowBadge variant={currentUnit?.phase === 'Projects' ? 'warning' : 'green'}>
                                    {currentUnit?.phase || 'Theory'}
                                </GlowBadge>
                                <span className="text-xs text-lt-text-muted font-code">Unit {currentUnit?.position || 0}</span>
                            </div>
                            <h1 className="text-xl font-heading font-bold">{currentUnit?.title || 'Welcome back'}</h1>
                        </div>
                        <div className="flex gap-2">
                            <SkeuButton variant="ghost" size="sm" icon={<Share2 size={14} />}>{""}</SkeuButton>
                            <SkeuButton variant="ghost" size="sm" icon={<MoreVertical size={14} />}>{""}</SkeuButton>
                        </div>
                    </div>

                    <div className="flex items-center gap-6 border-b border-white/[0.06] pb-1 overflow-x-auto">
                        {['Overview', 'Resources', 'Notes', 'Community'].map((tab) => (
                            <button
                                key={tab}
                                className="px-2 py-3 text-sm font-heading font-semibold text-lt-text-muted hover:text-lt-green transition-all relative group"
                            >
                                {tab}
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-lt-green scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
                            </button>
                        ))}
                    </div>

                    <div className="text-sm text-lt-text-secondary leading-relaxed max-w-3xl">
                        {currentUnit?.description || 'No description available for this lesson.'}
                    </div>
                </div>
            </div>

            {/* ── Curriculum Sidebar (Right) ── */}
            <div className="w-full lg:w-80 flex flex-col h-full bg-lt-secondary/30 rounded-lt-lg border border-white/[0.06] overflow-hidden">
                <div className="p-4 border-b border-white/[0.06] bg-white/[0.02]">
                    <h3 className="font-heading font-bold text-sm mb-1 uppercase tracking-wider">Curriculum</h3>
                    <div className="flex items-center gap-2 text-xs text-lt-text-muted">
                        <Layout size={12} />
                        <span>{units.filter(u => u.is_completed).length} / {units.length} Lessons</span>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
                    {phases.map((phase) => {
                        const phaseUnits = units.filter(u => u.phase === phase);
                        if (phaseUnits.length === 0) return null;

                        const isExpanded = expandedPhases[phase];
                        const completedInPhase = phaseUnits.filter(u => u.is_completed).length;

                        return (
                            <div key={phase} className="space-y-1">
                                <button
                                    onClick={() => togglePhase(phase)}
                                    className={`w-full flex items-center justify-between p-3 rounded-lt-md transition-all ${isExpanded ? 'bg-white/[0.05] border border-white/[0.08]' : 'hover:bg-white/[0.03]'
                                        }`}
                                >
                                    <div className="flex items-center gap-2">
                                        {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                        <span className="text-xs font-heading font-bold">{phase}</span>
                                        <span className="text-[10px] bg-white/[0.05] px-1.5 py-0.5 rounded text-lt-text-muted font-code">
                                            {completedInPhase}/{phaseUnits.length}
                                        </span>
                                    </div>
                                </button>

                                <AnimatePresence>
                                    {isExpanded && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="overflow-hidden space-y-1 pl-4"
                                        >
                                            {phaseUnits.map((unit) => (
                                                <button
                                                    key={unit.id}
                                                    onClick={() => setCurrentUnit(unit)}
                                                    className={`w-full flex items-start gap-3 p-2.5 rounded-lt-md text-left transition-all group ${currentUnit?.id === unit.id
                                                        ? 'bg-lt-green/10 border border-lt-green/20'
                                                        : 'hover:bg-white/[0.02]'
                                                        }`}
                                                >
                                                    <div className="mt-0.5 relative flex-shrink-0">
                                                        {unit.is_completed ? (
                                                            <CheckCircle2 size={16} className="text-lt-green" />
                                                        ) : (
                                                            <div className={`w-4 h-4 rounded-full border ${currentUnit?.id === unit.id ? 'border-lt-green' : 'border-white/20'
                                                                } flex items-center justify-center`}>
                                                                <div className={`w-1.5 h-1.5 rounded-full ${currentUnit?.id === unit.id ? 'bg-lt-green' : 'transparent'
                                                                    }`} />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className={`text-xs font-medium line-clamp-2 ${currentUnit?.id === unit.id ? 'text-lt-green' : 'text-lt-text'
                                                            }`}>
                                                            {unit.title}
                                                        </p>
                                                        <div className="flex items-center gap-2 mt-1 text-[10px] text-lt-text-muted">
                                                            <span className="flex items-center gap-0.5 text-lt-blue">
                                                                <Clock size={10} /> {Math.floor(unit.duration_seconds / 60)}m
                                                            </span>
                                                        </div>
                                                    </div>
                                                </button>
                                            ))}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        );
                    })}
                </div>

                {/* Action Bar */}
                <div className="p-4 border-t border-white/[0.06] bg-white/[0.02] flex gap-2">
                    <SkeuButton variant="ghost" size="sm" className="flex-1" icon={<MessageSquare size={12} />}>Discussions</SkeuButton>
                    <SkeuButton variant="ghost" size="sm" className="flex-1" icon={<FileText size={12} />}>Notes</SkeuButton>
                </div>
            </div>
        </div>
    );
};

export default CoursePlayer;
