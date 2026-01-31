import React from 'react';
import { useApp } from '../context/AppContext';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

const HistoryLog = () => {
    const { state } = useApp();

    // Sort logs by newest first
    const sortedLogs = [...state.history].sort((a, b) => b.timestamp - a.timestamp);

    return (
        <div style={{ padding: '20px', paddingBottom: '80px' }}>
            <h2>Lịch sử uống thuốc</h2>
            <div style={{ marginTop: '20px' }}>
                {sortedLogs.length === 0 ? (
                    <p style={{ color: '#94a3b8', textAlign: 'center' }}>Chưa có lịch sử.</p>
                ) : (
                    sortedLogs.map(log => {
                        const med = state.medications.find(m => m.id === log.medId);

                        return (
                            <div key={log.id} style={{
                                background: 'white',
                                padding: '16px',
                                marginBottom: '12px',
                                borderRadius: '12px',
                                borderLeft: '4px solid var(--success-color)',
                                boxShadow: 'var(--shadow-sm)'
                            }}>
                                <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                                    {med ? med.name : 'Thuốc cũ/đã xóa'}
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.9rem' }}>
                                    <span>{format(log.timestamp, "dd/MM/yyyy", { locale: vi })}</span>
                                    <span>{format(log.timestamp, "HH:mm")}</span>
                                </div>
                                <div style={{ marginTop: '4px', fontSize: '0.9rem' }}>
                                    Đã uống: <b>{log.amount}</b>
                                </div>
                            </div>
                        )
                    })
                )}
            </div>
        </div>
    );
}

export default HistoryLog;
