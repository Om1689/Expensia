import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className = '', label, error, ...props }, ref) => {
        const id = props.id || props.name;
        return (
            <div className={`flex-col ${className}`}>
                {label && (
                    <label htmlFor={id} className="custom-input-label">
                        {label}
                    </label>
                )}
                <input
                    ref={ref}
                    id={id}
                    className={`custom-input ${error ? 'border-danger' : ''}`}
                    {...props}
                />
                {error && <p className="mt-2 text-sm text-danger">{error}</p>}
            </div>
        );
    }
);

Input.displayName = 'Input';
