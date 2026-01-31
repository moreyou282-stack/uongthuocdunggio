import { createContext, useContext, useReducer, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const AppContext = createContext();

const initialState = {
    diseases: [],
    medications: [],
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

    const addDisease = (name) => {
        dispatch({ type: 'ADD_DISEASE', payload: { id: uuidv4(), name } });
    };

    const addMedication = (medication) => {
        dispatch({ type: 'ADD_MEDICATION', payload: { ...medication, id: uuidv4() } });
    };

    const logUsage = (medId, amount, status = 'TAKEN') => {
        dispatch({ type: 'LOG_USAGE', payload: { medId, amount, status, timestamp: Date.now() } });
    };

    const refillMedication = (id, amount) => {
        dispatch({ type: 'REFILL_MEDICATION', payload: { id, amount } });
    };

    return (
        <AppContext.Provider value={{ state, addDisease, addMedication, logUsage, refillMedication }}>
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    return useContext(AppContext);
}
