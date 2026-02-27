import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Code2,
    BrainCircuit,
    FileText,
    Award,
    Trophy,
    Layers,
    ChevronRight,
    Zap,
    ArrowRight,
    Sparkles,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import FeatureCard from '../components/ui/FeatureCard';
import CourseCard from '../components/ui/CourseCard';
import LeaderboardRow from '../components/ui/LeaderboardRow';
import SkeuButton from '../components/ui/SkeuButton';
import GlassCard from '../components/ui/GlassCard';

/* ── Data ── */
const features = [
    { icon: Code2, title: 'Coding Challenges', desc: 'LeetCode-style problems with real-time evaluation, test cases, and difficulty tracking.', tag: 'Core' },
    { icon: BrainCircuit, title: 'AI Doubt Assistant', desc: 'Get instant explanations powered by AI. Ask anything, learn structured concepts.', tag: 'AI' },
    { icon: FileText, title: 'Resume Builder', desc: 'Generate ATS-friendly resumes from your skill profile and achievements.', tag: 'Pro' },
    { icon: Award, title: 'Certificate System', desc: 'Earn verifiable certificates on course completion with QR-code validation.', tag: 'ERP' },
    { icon: Trophy, title: 'Leaderboard & XP', desc: 'Compete globally. Track XP, streak, and climb the engineering skill ladder.', tag: 'Social' },
    { icon: Layers, title: 'Structured Courses', desc: 'Module-based learning paths covering DSA, System Design, Web Dev, and more.', tag: 'Learn' },
];

const courses = [
    { id: 'dsa-mastery', title: 'Data Structures & Algorithms Mastery', category: 'DSA', duration: '40h', lessons: 120, level: 'Advanced' as const, progress: 65 },
    { id: 'system-design', title: 'System Design for Engineers', category: 'Architecture', duration: '25h', lessons: 48, level: 'Advanced' as const },
    { id: 'fullstack-web', title: 'Full-Stack Web Development', category: 'Web Dev', duration: '60h', lessons: 200, level: 'Intermediate' as const, progress: 30 },
    { id: 'javascript-fundamentals', title: 'JavaScript Fundamentals', category: 'Frontend', duration: '15h', lessons: 60, level: 'Beginner' as const },
];

const topRankers = [
    { rank: 1, name: 'Arjun Sharma', xp: 14200, level: 'Grandmaster' },
    { rank: 2, name: 'Priya Patel', xp: 12850, level: 'Master' },
    { rank: 3, name: 'Rahul Dev', xp: 11400, level: 'Master' },
    { rank: 4, name: 'Sneha Gupta', xp: 9800, level: 'Expert' },
    { rank: 5, name: 'Vikram Singh', xp: 8900, level: 'Expert' },
];

const ease = [0.25, 0.46, 0.45, 0.94] as const;

const Landing: React.FC = () => {
    return (
        <div className="min-h-screen bg-lt-primary">
            <Navbar />

            {/* ═══════════ HERO SECTION ═══════════ */}
            <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
                <div className="absolute inset-0 bg-grid opacity-40" />
                <div className="absolute inset-0 bg-radial-glow" />
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-lt-green/5 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-lt-blue/5 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1.5s' }} />

                <div className="relative max-w-7xl mx-auto px-6">
                    <div className="max-w-3xl mx-auto text-center">
                        {/* Badge */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, ease }}
                            className="flex justify-center mb-6"
                        >
                            <div className="glow-badge glow-badge-green flex items-center gap-1.5 px-4 py-1.5">
                                <Sparkles size={12} />
                                <span>Phase 0.1 — Frontend Foundation</span>
                            </div>
                        </motion.div>

                        {/* Headline */}
                        <motion.h1
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.1, ease }}
                            className="text-4xl md:text-6xl lg:text-7xl font-heading font-bold leading-[1.1] mb-6"
                        >
                            <span className="text-lt-text">Build Skills Like</span>
                            <br />
                            <span className="text-lt-green animate-text-glow">Engineering Systems</span>
                        </motion.h1>

                        {/* Subline */}
                        <motion.p
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.2, ease }}
                            className="text-lg md:text-xl text-lt-text-secondary max-w-2xl mx-auto mb-8 leading-relaxed"
                        >
                            The ERP platform for developers. Master coding challenges, earn certificates, climb leaderboards — all in one structured system.
                        </motion.p>

                        {/* CTAs */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.3, ease }}
                            className="flex flex-wrap justify-center gap-4"
                        >
                            <Link to="/register">
                                <SkeuButton variant="primary" size="lg" icon={<Zap size={18} />}>
                                    Start Engineering
                                </SkeuButton>
                            </Link>
                            <a href="#features">
                                <SkeuButton variant="outline" size="lg" icon={<ChevronRight size={18} />}>
                                    Explore Platform
                                </SkeuButton>
                            </a>
                        </motion.div>

                        {/* Stats */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.4, ease }}
                            className="flex justify-center gap-8 md:gap-12 mt-14"
                        >
                            {[
                                { value: '500+', label: 'Challenges' },
                                { value: '50+', label: 'Courses' },
                                { value: '10K+', label: 'Engineers' },
                            ].map((stat) => (
                                <div key={stat.label} className="text-center">
                                    <p className="text-2xl md:text-3xl font-heading font-bold text-lt-green">{stat.value}</p>
                                    <p className="text-xs text-lt-text-muted uppercase tracking-wider mt-1">{stat.label}</p>
                                </div>
                            ))}
                        </motion.div>
                    </div>

                    {/* Hero glass terminal card */}
                    <motion.div
                        initial={{ opacity: 0, y: 60 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6, duration: 0.8, ease }}
                        className="mt-16 max-w-4xl mx-auto"
                    >
                        <GlassCard className="!p-0 overflow-hidden" hoverGlow={false}>
                            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.06]">
                                <div className="w-3 h-3 rounded-full bg-red-500/70" />
                                <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                                <div className="w-3 h-3 rounded-full bg-green-500/70" />
                                <span className="ml-3 text-xs text-lt-text-muted font-code">learn-tec — console</span>
                            </div>
                            <div className="p-6 font-code text-sm leading-relaxed">
                                <p><span className="text-lt-green">$</span> <span className="text-lt-text-secondary">learn-tec init --module=skill-erp</span></p>
                                <p className="text-lt-text-muted mt-1">✓ Loading modules: challenges, courses, certificates...</p>
                                <p className="text-lt-text-muted">✓ Connecting to AI backend...</p>
                                <p className="text-lt-text-muted">✓ Initializing leaderboard engine...</p>
                                <p className="mt-2"><span className="text-lt-green">✓</span> <span className="text-lt-green font-semibold">LearnTech ERP ready.</span> <span className="text-lt-text-muted">Start building skills ▸</span></p>
                            </div>
                        </GlassCard>
                    </motion.div>
                </div>
            </section>

            {/* ═══════════ FEATURES SECTION ═══════════ */}
            <section id="features" className="py-20 md:py-28 relative">
                <div className="absolute inset-0 bg-dots opacity-30" />
                <div className="relative max-w-7xl mx-auto px-6">
                    <div className="text-center mb-14">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-100px' }}
                            transition={{ duration: 0.5 }}
                            className="flex justify-center mb-4"
                        >
                            <span className="glow-badge glow-badge-blue">Core Modules</span>
                        </motion.div>
                        <motion.h2
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-100px' }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="text-3xl md:text-4xl font-heading font-bold mb-4"
                        >
                            Everything You Need to <span className="text-lt-green">Level Up</span>
                        </motion.h2>
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-100px' }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="text-lt-text-secondary max-w-xl mx-auto"
                        >
                            Six integrated modules designed to transform how you learn, practice, and prove your engineering skills.
                        </motion.p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {features.map((f, i) => (
                            <motion.div
                                key={f.title}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: '-50px' }}
                                transition={{ duration: 0.5, delay: i * 0.08 }}
                            >
                                <FeatureCard
                                    icon={f.icon}
                                    title={f.title}
                                    description={f.desc}
                                    tag={f.tag}
                                />
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ═══════════ COURSES SECTION ═══════════ */}
            <section id="courses" className="py-20 md:py-28 relative">
                <div className="relative max-w-7xl mx-auto px-6">
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
                        <div>
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5 }}
                                className="mb-3"
                            >
                                <span className="glow-badge glow-badge-green">Course Library</span>
                            </motion.div>
                            <motion.h2
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: 0.1 }}
                                className="text-3xl md:text-4xl font-heading font-bold mb-2"
                            >
                                Structured <span className="text-lt-green">Learning Paths</span>
                            </motion.h2>
                            <motion.p
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: 0.2 }}
                                className="text-lt-text-secondary max-w-lg"
                            >
                                Module-based courses built for real engineering skill development.
                            </motion.p>
                        </div>
                        <motion.div
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                        >
                            <SkeuButton variant="outline" size="sm" icon={<ArrowRight size={14} />}>
                                View All Courses
                            </SkeuButton>
                        </motion.div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {courses.map((c, i) => (
                            <motion.div
                                key={c.title}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: '-50px' }}
                                transition={{ duration: 0.5, delay: i * 0.08 }}
                            >
                                <CourseCard {...c} />
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ═══════════ RANKINGS SECTION ═══════════ */}
            <section id="rankings" className="py-20 md:py-28 relative">
                <div className="absolute inset-0 bg-dots opacity-20" />
                <div className="relative max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
                        {/* Left - info */}
                        <div>
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5 }}
                                className="mb-3"
                            >
                                <span className="glow-badge glow-badge-warning">Competitive</span>
                            </motion.div>
                            <motion.h2
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: 0.1 }}
                                className="text-3xl md:text-4xl font-heading font-bold mb-4"
                            >
                                Top <span className="text-lt-green">Engineers</span>
                            </motion.h2>
                            <motion.p
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: 0.2 }}
                                className="text-lt-text-secondary mb-8 max-w-md"
                            >
                                Compete with engineers worldwide. Your XP, streak, and challenge completions determine your rank.
                            </motion.p>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: 0.3 }}
                                className="grid grid-cols-3 gap-4"
                            >
                                {[
                                    { label: 'Active Users', value: '2.4K' },
                                    { label: 'Challenges Solved', value: '89K' },
                                    { label: 'Certs Issued', value: '1.2K' },
                                ].map((stat) => (
                                    <GlassCard key={stat.label} className="!p-4 text-center" hoverGlow={false}>
                                        <p className="text-xl font-heading font-bold text-lt-green">{stat.value}</p>
                                        <p className="text-[0.65rem] text-lt-text-muted uppercase tracking-wider mt-1">{stat.label}</p>
                                    </GlassCard>
                                ))}
                            </motion.div>
                        </div>

                        {/* Right - leaderboard */}
                        <motion.div
                            initial={{ opacity: 0, x: 40 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                        >
                            <GlassCard className="!p-0 overflow-hidden" hoverGlow={false}>
                                <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
                                    <h3 className="font-heading text-sm font-bold flex items-center gap-2">
                                        <Trophy size={16} className="text-lt-warning" />
                                        Global Leaderboard
                                    </h3>
                                    <span className="text-xs text-lt-text-muted">This Week</span>
                                </div>
                                <div className="p-2">
                                    {topRankers.map((r) => (
                                        <LeaderboardRow key={r.rank} {...r} />
                                    ))}
                                </div>
                            </GlassCard>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* ═══════════ CTA SECTION ═══════════ */}
            <section className="py-20 md:py-28 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-lt-green/5 to-transparent" />
                <div className="relative max-w-3xl mx-auto px-6 text-center">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="text-3xl md:text-5xl font-heading font-bold mb-5"
                    >
                        Ready to <span className="text-lt-green">Engineer</span> Your Future?
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="text-lg text-lt-text-secondary mb-8 max-w-xl mx-auto"
                    >
                        Join thousands of developers building structured skills on LearnTech.
                    </motion.p>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                    >
                        <Link to="/register">
                            <SkeuButton variant="primary" size="lg" icon={<Zap size={18} />}>
                                Start Free — No Credit Card
                            </SkeuButton>
                        </Link>
                    </motion.div>
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default Landing;
