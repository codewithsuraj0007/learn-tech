import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BookOpen,
    Clock,
    BarChart3,
    Search,
    Filter,
    Play,
    FileText,
    Code2,
    FlaskConical,
    Inbox,
    Loader2,
    ChevronRight
} from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import GlowBadge from '../components/ui/GlowBadge';
import SkeuButton from '../components/ui/SkeuButton';
import { useAuth } from '../context/AuthProvider';
import { insforge } from '../lib/insforge';

/* ── Types ── */
interface Course {
    id: string;
    title: string;
    description: string | null;
    category: string;
    duration: string | null;
    lessons: number;
    level: 'Beginner' | 'Intermediate' | 'Advanced';
    tags: string[];
}

interface Enrollment {
    id: string;
    course_title: string;
    progress: number;
}

const TAB_ITEMS = [
    { key: 'overview', label: 'Overview', icon: BookOpen },
    { key: 'lessons', label: 'Lessons', icon: Play },
    { key: 'practice', label: 'Practice', icon: Code2 },
    { key: 'projects', label: 'Projects', icon: FlaskConical },
    { key: 'quiz', label: 'Quiz', icon: FileText },
] as const;

type TabKey = typeof TAB_ITEMS[number]['key'];

const CATEGORIES = [
    'All',
    'Programming',
    'Web Development',
    'DSA',
    'AI/ML',
    'Database',
    'Core CS',
    'Software Eng',
    'Cyber Security',
    'DevOps',
    'Cloud',
    'Design',
    'Math',
    'Emerging Tech'
];

/* ── Skeleton ── */
const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
    <div className={`animate-pulse bg-white/[0.04] rounded-lt-md ${className}`} />
);

const levelColors: Record<string, string> = {
    Beginner: 'green',
    Intermediate: 'blue',
    Advanced: 'warning',
};

const Courses: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [courses, setCourses] = useState<Course[]>([]);
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterLevel, setFilterLevel] = useState<string>('All');
    const [filterCategory, setFilterCategory] = useState<string>('All');
    const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
    const [activeTab, setActiveTab] = useState<TabKey>('overview');
    const [enrolling, setEnrolling] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [coursesRes, enrollRes] = await Promise.allSettled([
                    insforge.database.from('courses').select('*').order('created_at', { ascending: false }),
                    user
                        ? insforge.database.from('course_enrollments').select('id,title,progress').eq('user_id', user.id)
                        : Promise.resolve({ data: [], error: null }),
                ]);

                if (coursesRes.status === 'fulfilled' && coursesRes.value.data) {
                    setCourses(coursesRes.value.data as Course[]);
                }
                if (enrollRes.status === 'fulfilled' && enrollRes.value.data) {
                    setEnrollments((enrollRes.value.data as unknown as Enrollment[]) || []);
                }
            } catch (err) {
                console.error('[Courses] Fetch error:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user]);

    const getEnrollment = (courseTitle: string) =>
        enrollments.find((e) => e.course_title === courseTitle);

    const handleEnroll = async (course: Course) => {
        if (!user || enrolling) return;
        setEnrolling(true);
        try {
            const { error } = await insforge.database.from('course_enrollments').insert([{
                user_id: user.id,
                title: course.title,
                category: course.category,
                duration: course.duration,
                lessons: course.lessons,
                level: course.level,
                progress: 0,
            }]);
            if (!error) {
                setEnrollments((prev) => [...prev, { id: crypto.randomUUID(), course_title: course.title, progress: 0 }]);
            }
        } catch (err) {
            console.error('[Courses] Enroll error:', err);
        } finally {
            setEnrolling(false);
        }
    };

    const filtered = courses.filter((c) => {
        const matchesSearch = c.title.toLowerCase().includes(search.toLowerCase()) ||
            c.category.toLowerCase().includes(search.toLowerCase());
        const matchesLevel = filterLevel === 'All' || c.level === filterLevel;
        const matchesCategory = filterCategory === 'All' || c.category === filterCategory;
        return matchesSearch && matchesLevel && matchesCategory;
    });

    return (
        <div className="space-y-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <h1 className="text-2xl font-heading font-bold mb-1">
                    Course <span className="text-lt-green">Library</span>
                </h1>
                <p className="text-sm text-lt-text-secondary">Browse structured learning paths and track your progress</p>
            </motion.div>

            {/* Filters */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="flex flex-col gap-4"
            >
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-lt-text-muted" />
                        <input
                            type="text"
                            placeholder="Search courses..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 text-sm bg-white/[0.03] border border-white/[0.06] rounded-lt-md text-lt-text placeholder:text-lt-text-muted focus:outline-none focus:border-lt-green/30 focus:shadow-glow transition-all duration-200 font-code"
                        />
                    </div>
                    <div className="flex gap-2 shrink-0">
                        {['All', 'Beginner', 'Intermediate', 'Advanced'].map((level) => (
                            <button
                                key={level}
                                onClick={() => setFilterLevel(level)}
                                className={`px-4 py-2 text-xs font-heading font-semibold rounded-lt-md border transition-all duration-200 ${filterLevel === level
                                    ? 'bg-lt-green/10 border-lt-green/30 text-lt-green'
                                    : 'bg-white/[0.03] border-white/[0.06] text-lt-text-muted hover:text-lt-text hover:border-white/10'
                                    }`}
                            >
                                {level}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Categories Horizontal Scroll */}
                <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                    {CATEGORIES.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setFilterCategory(cat)}
                            className={`px-4 py-1.5 text-[11px] font-heading font-bold rounded-full border whitespace-nowrap transition-all duration-200 ${filterCategory === cat
                                ? 'bg-lt-blue/10 border-lt-blue/30 text-lt-blue shadow-[0_0_15px_rgba(0,163,255,0.1)]'
                                : 'bg-white/[0.02] border-white/[0.04] text-lt-text-muted hover:text-lt-text hover:border-white/10'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </motion.div>

            {/* Course Grid or Detail View */}
            <AnimatePresence mode="wait">
                {selectedCourse ? (
                    /* ── Course Detail View ── */
                    <motion.div
                        key="detail"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                    >
                        <button
                            onClick={() => { setSelectedCourse(null); setActiveTab('overview'); }}
                            className="text-sm text-lt-text-muted hover:text-lt-green transition-colors mb-4 font-heading flex items-center gap-1"
                        >
                            <ArrowLeft size={14} /> Back to courses
                        </button>

                        <GlassCard className="!p-0 overflow-hidden" hoverGlow={false}>
                            {/* Course Header */}
                            <div className="p-6 border-b border-white/[0.06]">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <GlowBadge variant={levelColors[selectedCourse.level] as 'green' | 'blue' | 'warning'}>
                                                {selectedCourse.level}
                                            </GlowBadge>
                                            <span className="text-xs text-lt-green font-heading">{selectedCourse.category}</span>
                                        </div>
                                        <h2 className="text-xl font-heading font-bold">{selectedCourse.title}</h2>
                                        <p className="text-sm text-lt-text-secondary mt-1">{selectedCourse.description || 'No description available.'}</p>
                                    </div>
                                    <div className="flex items-center gap-3 flex-shrink-0">
                                        <div className="text-center">
                                            <p className="text-lg font-heading font-bold">{selectedCourse.lessons}</p>
                                            <p className="text-xs text-lt-text-muted">Lessons</p>
                                        </div>
                                        <div className="w-px h-10 bg-white/[0.06]" />
                                        <div className="text-center">
                                            <p className="text-lg font-heading font-bold">{selectedCourse.duration || '—'}</p>
                                            <p className="text-xs text-lt-text-muted">Duration</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Progress / Enroll */}
                                {(() => {
                                    const enr = getEnrollment(selectedCourse.title);
                                    if (!enr) return (
                                        <SkeuButton
                                            variant="primary"
                                            size="md"
                                            className="mt-4"
                                            onClick={() => handleEnroll(selectedCourse)}
                                            disabled={enrolling}
                                            icon={enrolling ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
                                        >
                                            {enrolling ? 'Enrolling...' : 'Enroll Now'}
                                        </SkeuButton>
                                    );
                                    return (
                                        <div className="mt-4 space-y-4">
                                            <div className="max-w-md">
                                                <div className="flex justify-between text-xs mb-1">
                                                    <span className="text-lt-text-secondary">Overall Progress</span>
                                                    <span className="text-lt-green font-heading font-bold">{enr.progress}%</span>
                                                </div>
                                                <div className="xp-bar-track h-2">
                                                    <div className="xp-bar-fill" style={{ width: `${enr.progress}%` }} />
                                                </div>
                                            </div>
                                            <SkeuButton
                                                variant="primary"
                                                size="md"
                                                className="w-full sm:w-auto"
                                                onClick={() => navigate(`/dashboard/course/${selectedCourse.id}`)}
                                                icon={<Play size={14} />}
                                            >
                                                {enr.progress > 0 ? 'Resume Learning' : 'Start Learning'}
                                            </SkeuButton>
                                        </div>
                                    );
                                })()}
                            </div>

                            {/* Tabs */}
                            <div className="flex border-b border-white/[0.06] overflow-x-auto custom-scrollbar">
                                {TAB_ITEMS.map((tab) => (
                                    <button
                                        key={tab.key}
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`flex items-center gap-2 px-5 py-3.5 text-xs font-heading font-semibold whitespace-nowrap transition-all duration-200 border-b-2 ${activeTab === tab.key
                                            ? 'text-lt-green border-lt-green bg-lt-green/5'
                                            : 'text-lt-text-muted border-transparent hover:text-lt-text hover:bg-white/[0.02]'
                                            }`}
                                    >
                                        <tab.icon size={14} />
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            {/* Tab Content */}
                            <div className="p-6 min-h-[300px]">
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={activeTab}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        {activeTab === 'overview' && (
                                            <div className="space-y-4">
                                                <h3 className="font-heading text-sm font-bold">About This Course</h3>
                                                <p className="text-sm text-lt-text-secondary leading-relaxed">
                                                    {selectedCourse.description || 'A comprehensive course covering all fundamental and advanced topics. Structured learning with hands-on projects and real-world applications.'}
                                                </p>
                                                {selectedCourse.tags && selectedCourse.tags.length > 0 && (
                                                    <div className="flex flex-wrap gap-2 mt-3">
                                                        {selectedCourse.tags.map((tag) => (
                                                            <span key={tag} className="px-3 py-1 text-xs font-code bg-white/[0.03] border border-white/[0.06] rounded-full text-lt-text-muted">
                                                                {tag}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                        {activeTab === 'lessons' && (
                                            <div className="space-y-3">
                                                <h3 className="font-heading text-sm font-bold mb-3">Course Curriculum</h3>
                                                <div className="flex flex-col items-center justify-center py-10 text-center bg-white/[0.02] border border-dashed border-white/10 rounded-lt-lg">
                                                    <Play size={32} className="text-lt-text-muted mb-3 opacity-20" />
                                                    <p className="text-sm font-medium mb-1">Structured by Smart Engine</p>
                                                    <p className="text-xs text-lt-text-muted max-w-xs">
                                                        Enroll to access the full 4-phase structured curriculum.
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                        {(activeTab === 'practice' || activeTab === 'projects' || activeTab === 'quiz') && (
                                            <div className="flex flex-col items-center justify-center py-16 text-center">
                                                <div className="w-12 h-12 rounded-lt-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-3 text-lt-text-muted">
                                                    {activeTab === 'practice' ? <Code2 size={20} /> : activeTab === 'projects' ? <FlaskConical size={20} /> : <FileText size={20} />}
                                                </div>
                                                <p className="text-sm font-medium mb-1">{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} activities</p>
                                                <p className="text-xs text-lt-text-muted max-w-xs">
                                                    {activeTab === 'practice' ? 'Practice exercises will appear here as you progress through lessons.' :
                                                        activeTab === 'projects' ? 'Hands-on projects will unlock as you complete course modules.' :
                                                            'Quizzes will be available after completing lesson sections.'}
                                                </p>
                                            </div>
                                        )}
                                    </motion.div>
                                </AnimatePresence>
                            </div>
                        </GlassCard>
                    </motion.div>
                ) : (
                    /* ── Course Grid ── */
                    <motion.div
                        key="grid"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        {loading ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                                {Array.from({ length: 6 }).map((_, i) => (
                                    <GlassCard key={i} className="!p-0 overflow-hidden">
                                        <Skeleton className="w-full h-36 rounded-none" />
                                        <div className="p-5 space-y-3">
                                            <Skeleton className="w-16 h-4" />
                                            <Skeleton className="w-full h-5" />
                                            <Skeleton className="w-3/4 h-3" />
                                        </div>
                                    </GlassCard>
                                ))}
                            </div>
                        ) : filtered.length === 0 ? (
                            <GlassCard className="!p-0" hoverGlow={false}>
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <div className="w-12 h-12 rounded-lt-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-3 text-lt-text-muted">
                                        <Inbox size={20} />
                                    </div>
                                    <p className="text-sm font-medium mb-1">{courses.length === 0 ? 'No courses available' : 'No courses match your filter'}</p>
                                    <p className="text-xs text-lt-text-muted max-w-xs">
                                        {courses.length === 0 ? 'Courses will appear here once they are published by administrators.' : 'Try adjusting your search or filter criteria.'}
                                    </p>
                                </div>
                            </GlassCard>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                                {filtered.map((course, i) => {
                                    const enrollment = getEnrollment(course.title);
                                    return (
                                        <motion.div
                                            key={course.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.4, delay: i * 0.05 }}
                                            onClick={() => setSelectedCourse(course)}
                                            className="cursor-pointer"
                                        >
                                            <GlassCard className="!p-0 overflow-hidden group">
                                                <div className="h-36 bg-gradient-to-br from-lt-secondary to-lt-primary relative overflow-hidden">
                                                    <div className="absolute inset-0 bg-grid opacity-30" />
                                                    <div className="absolute inset-0 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                                                        <div className="w-14 h-14 rounded-full bg-lt-green/10 border border-lt-green/20 flex items-center justify-center group-hover:shadow-glow transition-all duration-300">
                                                            <BookOpen size={24} className="text-lt-green" />
                                                        </div>
                                                    </div>
                                                    <div className="absolute top-3 right-3">
                                                        <GlowBadge variant={levelColors[course.level] as 'green' | 'blue' | 'warning'}>
                                                            {course.level}
                                                        </GlowBadge>
                                                    </div>
                                                    {enrollment && (
                                                        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-black/30">
                                                            <div className="h-full bg-lt-green" style={{ width: `${enrollment.progress}%` }} />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="p-5">
                                                    <p className="text-xs text-lt-green font-heading font-semibold uppercase tracking-wider mb-1">{course.category}</p>
                                                    <h4 className="font-heading text-sm font-bold text-lt-text mb-3 line-clamp-2 h-10">{course.title}</h4>
                                                    <div className="flex items-center gap-4 text-xs text-lt-text-muted">
                                                        <span className="flex items-center gap-1"><Clock size={12} />{course.duration || '—'}</span>
                                                        <span className="flex items-center gap-1"><BarChart3 size={12} />{course.lessons} lessons</span>
                                                    </div>
                                                </div>
                                            </GlassCard>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const ArrowLeft: React.FC<{ size: number }> = ({ size }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></svg>
);

export default Courses;
