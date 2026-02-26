import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import SkeuButton from '../ui/SkeuButton';

const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'Courses', href: '#courses' },
    { label: 'Rankings', href: '#rankings' },
];

const Navbar: React.FC = () => {
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const location = useLocation();
    const isLanding = location.pathname === '/';

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    return (
        <motion.nav
            initial={{ y: -80 }}
            animate={{ y: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 30 }}
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled
                ? 'glass-panel !rounded-none border-x-0 border-t-0 shadow-lg'
                : 'bg-transparent'
                }`}
        >
            <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                {/* Logo */}
                <Link to="/" className="flex items-center gap-2.5 group">
                    <img src="/favicon.svg" alt="LearnTech" className="w-9 h-9 group-hover:drop-shadow-[0_0_8px_rgba(0,255,136,0.4)] transition-all duration-300" />
                    <div>
                        <span className="font-heading text-base font-bold text-lt-text tracking-tight">
                            Learn<span className="text-lt-green">Tech</span>
                        </span>
                        <span className="block text-[0.55rem] text-lt-text-muted font-heading tracking-[0.15em] uppercase -mt-0.5">
                            Skill ERP
                        </span>
                    </div>
                </Link>

                {/* Desktop Nav */}
                {isLanding && (
                    <div className="hidden md:flex items-center gap-1">
                        {navLinks.map((link) => (
                            <a
                                key={link.label}
                                href={link.href}
                                className="px-4 py-2 text-sm font-medium text-lt-text-secondary hover:text-lt-green transition-colors duration-200 rounded-lt-md hover:bg-white/[0.03]"
                            >
                                {link.label}
                            </a>
                        ))}
                    </div>
                )}

                {/* Auth buttons */}
                <div className="hidden md:flex items-center gap-3">
                    <Link to="/login">
                        <SkeuButton variant="ghost" size="sm">Log In</SkeuButton>
                    </Link>
                    <Link to="/register">
                        <SkeuButton variant="primary" size="sm">Get Started</SkeuButton>
                    </Link>
                </div>

                {/* Mobile menu button */}
                <button
                    onClick={() => setMobileOpen(!mobileOpen)}
                    className="md:hidden p-2 text-lt-text-secondary hover:text-lt-green transition-colors"
                >
                    {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
            </div>

            {/* Mobile menu */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="md:hidden glass-panel !rounded-t-none border-t-0 mx-0 overflow-hidden"
                    >
                        <div className="px-6 py-4 space-y-2">
                            {isLanding && navLinks.map((link) => (
                                <a
                                    key={link.label}
                                    href={link.href}
                                    onClick={() => setMobileOpen(false)}
                                    className="block px-4 py-2.5 text-sm text-lt-text-secondary hover:text-lt-green rounded-lt-md hover:bg-white/[0.03] transition-colors"
                                >
                                    {link.label}
                                </a>
                            ))}
                            <div className="flex gap-3 pt-2">
                                <Link to="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                                    <SkeuButton variant="ghost" size="sm" className="w-full">Log In</SkeuButton>
                                </Link>
                                <Link to="/register" className="flex-1" onClick={() => setMobileOpen(false)}>
                                    <SkeuButton variant="primary" size="sm" className="w-full">Get Started</SkeuButton>
                                </Link>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.nav>
    );
};

export default Navbar;
