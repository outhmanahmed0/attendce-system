import { writable, derived } from 'svelte/store';

// Constants
export const WORK_START_TIME = '09:00';
export const LATE_THRESHOLD = '09:15';

function createAttendanceStore() {
    const { subscribe, set, update } = writable({
        status: 'NOT_CHECKED_IN', // NOT_CHECKED_IN, ON_TIME, LATE, CHECKED_OUT
        checkInTime: null,
        latePenaltyPaid: false,
        locationVerified: false,
        logs: []
    });

    return {
        subscribe,
        checkIn: (timestamp, isLate) => update(s => {
            const status = isLate ? 'LATE' : 'ON_TIME';
            return {
                ...s,
                status,
                checkInTime: timestamp,
                logs: [...s.logs, { type: 'CHECK_IN', time: timestamp, status }]
            };
        }),
        markPaid: () => update(s => ({ ...s, latePenaltyPaid: true })),
        verifyLocation: (isValid) => update(s => ({ ...s, locationVerified: isValid })),
        reset: () => set({
            status: 'NOT_CHECKED_IN',
            checkInTime: null,
            latePenaltyPaid: false,
            locationVerified: false,
            logs: []
        })
    };
}

export const attendance = createAttendanceStore();
