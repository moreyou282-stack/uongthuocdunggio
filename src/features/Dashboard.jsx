import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import Card from '../components/Card';
import Button from '../components/Button';
import { CheckCircle, AlertCircle, Clock } from 'lucide-react';

const Dashboard = () => {
    const { state, activeCycle, activeMeds, logUsage, startTreatment, endTreatment } = useApp();
    const [todayMeds, setTodayMeds] = useState([]);

    useEffect(() => {
        if (!activeCycle) {
            setTodayMeds([]);
            return;
        }

        // Flatten medications schedule for today
        const daily = [];
        activeMeds.forEach(med => {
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
    }, [activeMeds, activeCycle]);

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
                {activeCycle && (
                    <div style={{ marginTop: '10px' }}>
                        <span style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.2)', padding: '4px 8px', borderRadius: '4px' }}>
                            {activeCycle.name}
                        </span>
                        <button
                            onClick={endTreatment}
                            style={{
                                background: 'transparent',
                                border: '1px solid rgba(255,255,255,0.5)',
                                color: 'white',
                                marginLeft: '10px',
                                padding: '2px 8px',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '0.8rem'
                            }}
                        >
                            Kết thúc
                        </button>
                    </div>
                )}
            </header>

            {!activeCycle ? (
                <div className="text-center" style={{ padding: '40px 20px' }}>
                    <Card>
                        <h3>Bắt đầu đợt điều trị mới</h3>
                        <p style={{ color: '#64748b', margin: '16px 0' }}>
                            Bạn chưa có đợt điều trị nào đang hoạt động. Hãy bắt đầu để tạo lịch uống thuốc mới.
                        </p>
                        <Button onClick={() => {
                            const name = prompt("Nhập tên đợt điều trị (VD: Đơn thuốc BV Chợ Rẫy):", `Đợt ${format(new Date(), "MM/yyyy")}`);
                            if (name) startTreatment(name);
                        }}>
                            + Bắt đầu ngay
                        </Button>
                    </Card>

                    {state.treatmentCycles && state.treatmentCycles.length > 0 && (
                        <div style={{ marginTop: '32px' }}>
                            <h3 style={{ textAlign: 'left', marginBottom: '12px' }}>Lịch sử đợt cũ</h3>
                            {state.treatmentCycles.filter(c => c.status === 'COMPLETED').map(c => (
                                <div key={c.id} style={{
                                    textAlign: 'left',
                                    background: 'white',
                                    padding: '12px',
                                    borderRadius: '8px',
                                    marginBottom: '8px',
                                    color: '#64748b',
                                    border: '1px solid #e2e8f0'
                                }}>
                                    <div style={{ fontWeight: 'bold' }}>{c.name}</div>
                                    <div style={{ fontSize: '0.85rem' }}>
                                        {format(c.startDate, "dd/MM/yyyy")} - {c.endDate ? format(c.endDate, "dd/MM/yyyy") : '...'}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ) : activeMeds.length === 0 ? (
                <div className="text-center" style={{ padding: '40px 20px', color: '#64748b' }}>
                    <p>Chưa có thuốc nào trong đợt này.</p>
                    <p>Vui lòng vào mục "Thuốc" để thêm.</p>
                </div>
            ) : (
                todayMeds.map((med) => {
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

            {activeCycle && (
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
            )}
        </div>
    );
};

export default Dashboard;
