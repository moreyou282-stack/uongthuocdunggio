import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import Card from '../components/Card';
import Button from '../components/Button';
import { CheckCircle, AlertCircle, Clock } from 'lucide-react';

const Dashboard = () => {
    const { state, logUsage } = useApp();
    const [todayMeds, setTodayMeds] = useState([]);

    useEffect(() => {
        // Flatten medications schedule for today
        // In a real app, we would check if the schedule matches today (e.g. valid days)
        // For MVP, we assume all meds are daily
        const daily = [];
        state.medications.forEach(med => {
            if (med.schedule && Array.isArray(med.schedule)) {
                med.schedule.forEach(sched => {
                    daily.push({
                        ...med,
                        scheduleTime: sched.time,
                        amount: sched.amount,
                        uniqueKey: `${med.id}-${sched.time}`
                    });
                });
            }
        });

        // Sort by time
        daily.sort((a, b) => a.scheduleTime.localeCompare(b.scheduleTime));
        setTodayMeds(daily);
    }, [state.medications]);

    const isTaken = (medId, time) => {
        // Check history for strictly TODAY and this med
        // This is a simplified check. In real app, check specific timestamp windows.
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        return state.history.some(log =>
            log.medId === medId &&
            log.status === 'TAKEN' &&
            new Date(log.timestamp) > startOfDay &&
            // Ideally we match the schedule time slot too, but for now just check if taken today? 
            // Actually we need to match the specific slot. 
            // Let's assume log includes scheduledTime or we infer it.
            // SIMPLIFICATION: usage log just appends. 
            // We will allow taking multiple times. 
            // But for UI "Checked" state, it complicates things without a specific slot ID.
            // Let's simplified: If count of logs today < count of schedules, show button?
            // Better: Just show list and let user click "Take". 
            // If taken recently (within 2 hours of schedule?), show taken.
            // Let's stick to "Click to take" and it disappears or turns green.
            false // Pending complex logic, we will handle local state "taken" for session or just basic log check
        );
    };

    // Refined "Taken" check logic for MVP:
    // We will just show the schedule. User clicks "Take". 
    // We won't hide it, but maybe show "Last taken using History"

    const getTodayLogs = (medId) => {
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        return state.history.filter(log =>
            log.medId === medId && new Date(log.timestamp) > startOfDay
        ).length;
    };

    const handleTake = (med) => {
        if (confirm(`Xác nhận uống ${med.amount} ${med.unit} ${med.name}?`)) {
            logUsage(med.id, med.amount, 'TAKEN');
        }
    };

    return (
        <div style={{ paddingBottom: '80px' }}>
            <header className="app-header" style={{ marginBottom: '20px' }}>
                <h1>Lịch uống thuốc</h1>
                <p style={{ fontSize: '0.9rem', opacity: 0.9 }}>
                    {format(new Date(), "EEEE, 'ngày' d MMMM", { locale: vi })}
                </p>
            </header>

            {state.medications.length === 0 ? (
                <div className="text-center" style={{ padding: '40px 20px', color: '#64748b' }}>
                    <p>Chưa có thuốc nào được thêm.</p>
                    <p>Vui lòng vào mục "Thuốc" để thêm.</p>
                </div>
            ) : (
                todayMeds.map((med) => {
                    const takenCount = getTodayLogs(med.id);
                    // Simple logic: if takenCount matches total scheduled times for this med, maybe mark all green?
                    // Or just simplistic: Show "Đã uống: X lần hôm nay"

                    return (
                        <Card key={med.uniqueKey} className="med-card">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{
                                    backgroundColor: 'var(--primary-light)',
                                    padding: '10px',
                                    borderRadius: '50%',
                                    color: 'var(--primary-color)'
                                }}>
                                    <Clock size={24} />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>{med.name}</div>
                                    <div style={{ color: '#64748b' }}>
                                        {med.scheduleTime} - {med.amount} {med.unit}
                                    </div>
                                    {med.totalStock <= 5 && (
                                        <div style={{ color: 'var(--warning-color)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <AlertCircle size={12} /> Sắp hết ({med.totalStock})
                                        </div>
                                    )}
                                </div>
                                <Button onClick={() => handleTake(med)} size="sm">
                                    Uống
                                </Button>
                            </div>
                        </Card>
                    );
                })
            )}

            <div style={{ padding: '0 20px' }}>
                <h3>Hôm nay đã uống</h3>
                {state.history.filter(h => new Date(h.timestamp) > new Date().setHours(0, 0, 0, 0)).map(log => {
                    const med = state.medications.find(m => m.id === log.medId);
                    return (
                        <div key={log.id} style={{
                            padding: '12px',
                            backgroundColor: '#f0fdf4',
                            borderRadius: '8px',
                            marginTop: '8px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            color: '#166534'
                        }}>
                            <span>{med?.name || 'Thuốc đã xóa'}</span>
                            <span>{format(log.timestamp, 'HH:mm')}</span>
                        </div>
                    )
                })}
            </div>
        </div>
    );
};

export default Dashboard;
