import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Clock, BarChart3 } from 'lucide-react';

interface CourseCardProps {
    id: string;
    title: string;
    category: string;
    duration: string | null;
    lessons: number;
    level: 'Beginner' | 'Intermediate' | 'Advanced';
    progress?: number;
    thumbnail?: string;
    className?: string;
    onClick?: () => void;
}

const levelColors = {
    Beginner: 'glow-badge-green',
    Intermediate: 'glow-badge-blue',
    Advanced: 'glow-badge-warning',
};

const CourseCard: React.FC<CourseCardProps> = ({
    title,
    category,
    duration,
    lessons,
    level,
    progress,
    className = '',
    onClick,
}) => {
    return (
        <motion.div
            className={`glass-card overflow-hidden group cursor-pointer ${className}`}
            onClick={onClick}
            whileHover={{ scale: 1.02, y: -3 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        >
            {/* Thumbnail placeholder */}
            <div className="h-36 bg-gradient-to-br from-lt-secondary to-lt-primary relative overflow-hidden">
                <div className="absolute inset-0 bg-grid opacity-30" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-lt-green/10 border border-lt-green/20 flex items-center justify-center group-hover:shadow-glow transition-all duration-300">
                        <BookOpen size={24} className="text-lt-green" />
                    </div>
                </div>
                <div className="absolute top-3 right-3">
                    <span className={`glow-badge ${levelColors[level]}`}>{level}</span>
                </div>
            </div>

            <div className="p-5">
                <p className="text-xs text-lt-green font-heading font-semibold uppercase tracking-wider mb-1">{category}</p>
                <h4 className="font-heading text-sm font-bold text-lt-text mb-3 line-clamp-2">{title}</h4>

                <div className="flex items-center gap-4 text-xs text-lt-text-muted mb-3">
                    <span className="flex items-center gap-1">
                        <Clock size={12} />
                        {duration || '—'}
                    </span>
                    <span className="flex items-center gap-1">
                        <BarChart3 size={12} />
                        {lessons} lessons
                    </span>
                </div>

                {progress !== undefined && (
                    <div>
                        <div className="flex justify-between text-xs mb-1">
                            <span className="text-lt-text-secondary">Progress</span>
                            <span className="text-lt-green font-heading font-bold">{progress}%</span>
                        </div>
                        <div className="xp-bar-track">
                            <div className="xp-bar-fill" style={{ width: `${progress}%` }} />
                        </div>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default CourseCard;
