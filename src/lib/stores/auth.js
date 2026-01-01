import { writable } from 'svelte/store';

function createAuthStore() {
    const { subscribe, set, update } = writable({
        isAuthenticated: false,
        userId: null,
        token: null,
        loading: false,
        error: null
    });

    return {
        subscribe,
        loginStart: () => update(s => ({ ...s, loading: true, error: null })),
        loginSuccess: (userId, token) => set({
            isAuthenticated: true,
            userId,
            token,
            loading: false,
            error: null
        }),
        loginFailure: (error) => update(s => ({
            ...s,
            loading: false,
            error,
            isAuthenticated: false
        })),
        logout: () => set({
            isAuthenticated: false,
            userId: null,
            token: null,
            loading: false,
            error: null
        })
    };
}

export const auth = createAuthStore();
