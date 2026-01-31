import { createContext, useContext, useReducer, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const AppContext = createContext();

const initialState = {
    diseases: [],
    medications: [],
    treatmentCycles: [],
    history: []
};

function appReducer(state, action) {
    switch (action.type) {
        case 'LOAD_DATA':
            return { ...state, ...action.payload };
        case 'ADD_DISEASE':
            return { ...state, diseases: [...state.diseases, action.payload] };
        case 'ADD_MEDICATION':
            return { ...state, medications: [...state.medications, action.payload] };
        case 'LOG_USAGE':
            // Deduct stock and add log
            const { medId, amount, status, timestamp } = action.payload;

            const updatedMeds = state.medications.map(med => {
                if (med.id === medId && status === 'TAKEN') {
                    return { ...med, totalStock: Math.max(0, med.totalStock - amount) };
                }
                return med;
            });

            const newLog = { id: uuidv4(), medId, amount, status, timestamp };

            return {
                ...state,
                medications: updatedMeds,
                history: [...state.history, newLog]
            };
        case 'START_TREATMENT':
            return {
                ...state,
                treatmentCycles: [
                    ...state.treatmentCycles,
                    {
                        id: uuidv4(),
                        name: action.payload.name,
                        startDate: Date.now(),
                        status: 'ACTIVE'
                    }
                ]
            };
        case 'END_TREATMENT':
            return {
                ...state,
                treatmentCycles: state.treatmentCycles.map(cycle =>
                    cycle.status === 'ACTIVE'
                        ? { ...cycle, status: 'COMPLETED', endDate: Date.now() }
                        : cycle
                )
            };
        case 'REFILL_MEDICATION':
            return {
                ...state,
                medications: state.medications.map(med =>
                    med.id === action.payload.id
                        ? { ...med, totalStock: med.totalStock + action.payload.amount }
                        : med
                )
            };
        default:
            return state;
    }
}

export function AppProvider({ children }) {
    const [state, dispatch] = useReducer(appReducer, initialState);

    // Load initial data from localStorage
    useEffect(() => {
        const savedData = localStorage.getItem('medcare_data');
        if (savedData) {
            try {
                dispatch({ type: 'LOAD_DATA', payload: JSON.parse(savedData) });
            } catch (e) {
                console.error("Failed to load data", e);
            }
        }
    }, []);

    // Save data on change
    useEffect(() => {
        if (state !== initialState) {
            localStorage.setItem('medcare_data', JSON.stringify(state));
        }
    }, [state]);

    // Selectors
    const activeCycle = state.treatmentCycles?.find(c => c.status === 'ACTIVE');
    const activeMeds = state.medications.filter(m => m.cycleId === activeCycle?.id);

    const addDisease = (name) => {
        dispatch({ type: 'ADD_DISEASE', payload: { id: uuidv4(), name } });
    };

    const addMedication = (medication) => {
        if (!activeCycle) {
            alert("Vui lòng bắt đầu đợt điều trị trước khi thêm thuốc!");
            return;
        }
        dispatch({ type: 'ADD_MEDICATION', payload: { ...medication, id: uuidv4(), cycleId: activeCycle.id } });
    };

    const startTreatment = (name) => {
        if (activeCycle) {
            alert("Đang có đợt điều trị hoạt động!");
            return;
        }
        dispatch({ type: 'START_TREATMENT', payload: { name } });
    }

    const endTreatment = () => {
        if (confirm("Bạn có chắc muốn kết thúc đợt điều trị này?")) {
            dispatch({ type: 'END_TREATMENT' });
        }
    }

    const logUsage = (medId, amount, status = 'TAKEN') => {
        dispatch({ type: 'LOG_USAGE', payload: { medId, amount, status, timestamp: Date.now() } });
    };

    const refillMedication = (id, amount) => {
        dispatch({ type: 'REFILL_MEDICATION', payload: { id, amount } });
    };

    return (
        <AppContext.Provider value={{
            state,
            activeCycle,
            activeMeds,
            addDisease,
            addMedication,
            logUsage,
            refillMedication,
            startTreatment,
            endTreatment
        }}>
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    return useContext(AppContext);
}
