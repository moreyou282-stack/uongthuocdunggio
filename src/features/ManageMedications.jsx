import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import Button from '../components/Button';
import Input from '../components/Input';
import Card from '../components/Card';
import { Plus, Trash2 } from 'lucide-react';

const ManageMedications = () => {
    const { state, addDisease, addMedication, activeCycle, activeMeds } = useApp();
    const [showAddMed, setShowAddMed] = useState(false);

    // Form State
    const [medName, setMedName] = useState('');
    const [unit, setUnit] = useState('viên');
    const [stock, setStock] = useState(30);
    const [diseaseId, setDiseaseId] = useState('');
    const [time1, setTime1] = useState('08:00');

    const [newDisease, setNewDisease] = useState('');
    const [showAddDisease, setShowAddDisease] = useState(false);

    const handleAddDisease = (e) => {
        e.preventDefault();
        if (newDisease) {
            addDisease(newDisease);
            setNewDisease('');
            setShowAddDisease(false);
        }
    }

    const handleAddMed = (e) => {
        e.preventDefault();
        if (!activeCycle) {
            alert("Vui lòng bắt đầu đợt điều trị ở Trang chủ trước!");
            return;
        }
        if (!medName) return;

        const schedule = [{ time: time1, amount: 1 }]; // Simplified for MVP

        addMedication({
            name: medName,
            diseaseId,
            unit,
            totalStock: Number(stock),
            schedule
        });

        setMedName('');
        setShowAddMed(false);
    }

    if (!activeCycle) {
        return (
            <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
                <h2 style={{ marginBottom: '20px' }}>Quản lý thuốc</h2>
                <p>Bạn chưa có đợt điều trị nào.</p>
                <p>Vui lòng quay lại <b>Trang chủ</b> để bắt đầu đợt điều trị mới.</p>
            </div>
        )
    }

    return (
        <div style={{ padding: '20px', paddingBottom: '80px' }}>
            <h2 style={{ marginBottom: '20px' }}>Quản lý thuốc</h2>
            <p style={{ color: 'var(--primary-color)', fontWeight: 'bold', marginBottom: '16px' }}>
                {activeCycle.name}
            </p>

            {/* Disease Section */}
            <div style={{ marginBottom: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <h3>Bệnh lý</h3>
                    <Button variant="outline" onClick={() => setShowAddDisease(!showAddDisease)} style={{ padding: '8px' }}>
                        <Plus size={16} />
                    </Button>
                </div>

                {showAddDisease && (
                    <form onSubmit={handleAddDisease} style={{ marginBottom: '16px', display: 'flex', gap: '8px' }}>
                        <Input
                            placeholder="Tên bệnh (VD: Cao huyết áp)"
                            value={newDisease}
                            onChange={e => setNewDisease(e.target.value)}
                            style={{ marginBottom: 0 }}
                        />
                        <Button type="submit">Lưu</Button>
                    </form>
                )}

                <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px' }}>
                    {state.diseases.length === 0 && <span style={{ color: '#94a3b8' }}>Chưa có bệnh lý nào</span>}
                    {state.diseases.map(d => (
                        <span key={d.id} style={{
                            background: 'white',
                            padding: '6px 12px',
                            borderRadius: '20px',
                            border: '1px solid #cbd5e1',
                            whiteSpace: 'nowrap'
                        }}>
                            {d.name}
                        </span>
                    ))}
                </div>
            </div>

            {/* Medication List */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h3>Danh sách thuốc</h3>
                <Button onClick={() => setShowAddMed(!showAddMed)}>
                    <Plus size={16} style={{ marginRight: '8px' }} /> Thêm thuốc
                </Button>
            </div>

            {showAddMed && (
                <Card className="form-card">
                    <form onSubmit={handleAddMed}>
                        <Input label="Tên thuốc" value={medName} onChange={e => setMedName(e.target.value)} placeholder="VD: Panadol" required />

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                            <Input label="Số lượng tồn" type="number" value={stock} onChange={e => setStock(e.target.value)} />
                            <Input label="Đơn vị" value={unit} onChange={e => setUnit(e.target.value)} />
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Giờ uống (Mẫu)</label>
                            <input
                                type="time"
                                value={time1}
                                onChange={e => setTime1(e.target.value)}
                                style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                            />
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Thuộc bệnh</label>
                            <select
                                value={diseaseId}
                                onChange={e => setDiseaseId(e.target.value)}
                                style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                            >
                                <option value="">-- Không chọn --</option>
                                {state.diseases.map(d => (
                                    <option key={d.id} value={d.id}>{d.name}</option>
                                ))}
                            </select>
                        </div>

                        <div style={{ display: 'flex', gap: '12px' }}>
                            <Button type="submit" style={{ flex: 1 }}>Lưu thuốc</Button>
                            <Button type="button" variant="outline" onClick={() => setShowAddMed(false)}>Hủy</Button>
                        </div>
                    </form>
                </Card>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {activeMeds.length === 0 && <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>Chưa có thuốc trong đợt này.</span>}
                {activeMeds.map(med => (
                    <Card key={med.id}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <div>
                                <h4 style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>{med.name}</h4>
                                <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                                    Còn lại: <span style={{ fontWeight: 'bold', color: med.totalStock < 5 ? 'red' : 'inherit' }}>{med.totalStock}</span> {med.unit}
                                </p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                {med.schedule.map((s, i) => (
                                    <div key={i} style={{ background: '#f1f5f9', padding: '2px 8px', borderRadius: '4px', fontSize: '0.85rem', marginBottom: '4px' }}>
                                        {s.time}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
}

export default ManageMedications;
