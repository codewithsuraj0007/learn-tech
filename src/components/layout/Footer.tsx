import React from 'react';
import { Terminal, Github } from 'lucide-react';

const Footer: React.FC = () => {
    return (
        <footer className="border-t border-white/[0.06] bg-lt-secondary/50">
            <div className="max-w-7xl mx-auto px-6 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Brand */}
                    <div className="md:col-span-1">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-8 h-8 rounded-lg bg-lt-green/10 border border-lt-green/30 flex items-center justify-center">
                                <Terminal size={16} className="text-lt-green" />
                            </div>
                            <span className="font-heading text-sm font-bold">
                                Learn<span className="text-lt-green">Tec</span>
                            </span>
                        </div>
                        <p className="text-sm text-lt-text-muted leading-relaxed">
                            Structured Skill ERP for Engineers. Master coding through challenges, AI assistance, and professional certification.
                        </p>
                    </div>

                    {/* Platform */}
                    <div>
                        <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-lt-text-secondary mb-4">Platform</h4>
                        <ul className="space-y-2.5">
                            {['Coding Challenges', 'Course Library', 'AI Assistant', 'Leaderboard'].map((item) => (
                                <li key={item}>
                                    <a href="#" className="text-sm text-lt-text-muted hover:text-lt-green transition-colors duration-200">
                                        {item}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Resources */}
                    <div>
                        <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-lt-text-secondary mb-4">Resources</h4>
                        <ul className="space-y-2.5">
                            {['Documentation', 'API Reference', 'Community', 'Blog'].map((item) => (
                                <li key={item}>
                                    <a href="#" className="text-sm text-lt-text-muted hover:text-lt-green transition-colors duration-200">
                                        {item}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Company */}
                    <div>
                        <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-lt-text-secondary mb-4">Company</h4>
                        <ul className="space-y-2.5">
                            {['About', 'Careers', 'Privacy Policy', 'Terms of Service'].map((item) => (
                                <li key={item}>
                                    <a href="#" className="text-sm text-lt-text-muted hover:text-lt-green transition-colors duration-200">
                                        {item}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Bottom bar */}
                <div className="mt-10 pt-6 border-t border-white/[0.04] flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-xs text-lt-text-muted">
                        © 2026 LearnTech. Built for engineers, by engineers.
                    </p>
                    <div className="flex items-center gap-4">
                        <a href="#" className="text-lt-text-muted hover:text-lt-green transition-colors">
                            <Github size={16} />
                        </a>
                        <a href="#" className="text-lt-text-muted hover:text-lt-green transition-colors">
                            <Terminal size={16} />
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
