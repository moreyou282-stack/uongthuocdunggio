import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Pill, History } from 'lucide-react';

const Navbar = () => {
    const navStyle = {
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'white',
        boxShadow: '0 -2px 10px rgba(0,0,0,0.05)',
        display: 'flex',
        justifyContent: 'space-around',
        padding: '12px 0',
        zIndex: 1000
    };

    const linkStyle = ({ isActive }) => ({
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textDecoration: 'none',
        color: isActive ? 'var(--primary-color)' : 'var(--text-secondary)',
        fontSize: '0.8rem',
        gap: '4px'
    });

    return (
        <nav style={navStyle}>
            <NavLink to="/" style={linkStyle}>
                <Home size={24} />
                <span>Trang chủ</span>
            </NavLink>
            <NavLink to="/manage" style={linkStyle}>
                <Pill size={24} />
                <span>Thuốc</span>
            </NavLink>
            <NavLink to="/history" style={linkStyle}>
                <History size={24} />
                <span>Lịch sử</span>
            </NavLink>
        </nav>
    );
};

export default Navbar;
