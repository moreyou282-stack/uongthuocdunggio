import React from 'react';

const Input = ({ label, id, error, className = '', ...props }) => {
    return (
        <div className={`input-group ${className}`} style={{ marginBottom: '16px' }}>
            {label && (
                <label htmlFor={id} style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                    {label}
                </label>
            )}
            <input
                id={id}
                style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    outline: 'none',
                    transition: 'border-color 0.2s'
                }}
                {...props}
            />
            {error && <span style={{ color: 'var(--danger-color)', fontSize: '0.875rem' }}>{error}</span>}
        </div>
    );
};

export default Input;
