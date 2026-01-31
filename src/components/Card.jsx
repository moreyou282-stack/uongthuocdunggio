import React from 'react';

const Card = ({ children, title, action, className = '' }) => {
    return (
        <div className={`card ${className}`}>
            {(title || action) && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    {title && <h3 style={{ fontSize: '1.25rem', fontWeight: '600' }}>{title}</h3>}
                    {action && <div>{action}</div>}
                </div>
            )}
            {children}
        </div>
    );
};

export default Card;
