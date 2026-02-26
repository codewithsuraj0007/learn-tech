import React, { useState } from 'react';
import type { LucideIcon } from 'lucide-react';

interface NeonInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    icon?: LucideIcon;
    error?: string;
}

const NeonInput: React.FC<NeonInputProps> = ({
    label,
    icon: Icon,
    error,
    className = '',
    id,
    ...props
}) => {
    const [focused, setFocused] = useState(false);
    const inputId = id || `neon-input-${label?.toLowerCase().replace(/\s+/g, '-')}`;

    return (
        <div className="w-full">
            {label && (
                <label
                    htmlFor={inputId}
                    className={`block text-xs font-semibold uppercase tracking-wider mb-2 transition-colors duration-200 ${focused ? 'text-lt-green' : 'text-lt-text-secondary'
                        }`}
                    style={{ fontFamily: 'var(--font-heading)' }}
                >
                    {label}
                </label>
            )}
            <div className="neon-input-wrapper">
                {Icon && (
                    <Icon size={16} className="neon-input-icon" />
                )}
                <input
                    id={inputId}
                    className={`neon-input ${!Icon ? '!pl-4' : ''} ${error ? '!border-lt-danger' : ''} ${className}`}
                    onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
                    onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
                    {...props}
                />
            </div>
            {error && (
                <p className="text-lt-danger text-xs mt-1 font-medium">{error}</p>
            )}
        </div>
    );
};

export default NeonInput;
