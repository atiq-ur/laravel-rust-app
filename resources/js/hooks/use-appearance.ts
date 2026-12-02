import { useCallback, useEffect, useState } from 'react';

export type Appearance = 'light' | 'dark' | 'system';

const storageKey = 'appearance';

function prefersDark() {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function storedAppearance(): Appearance {
    if (typeof window === 'undefined') {
        return 'system';
    }

    return (localStorage.getItem(storageKey) as Appearance | null) ?? 'system';
}

function applyAppearance(appearance: Appearance) {
    const dark = appearance === 'dark' || (appearance === 'system' && prefersDark());

    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
}

export function initializeAppearance() {
    if (typeof window === 'undefined') {
        return;
    }

    applyAppearance(storedAppearance());

    window
        .matchMedia('(prefers-color-scheme: dark)')
        .addEventListener('change', () => applyAppearance(storedAppearance()));
}

export function useAppearance() {
    const [appearance, setAppearance] = useState<Appearance>('system');

    useEffect(() => setAppearance(storedAppearance()), []);

    const updateAppearance = useCallback((value: Appearance) => {
        localStorage.setItem(storageKey, value);
        setAppearance(value);
        applyAppearance(value);
    }, []);

    return { appearance, updateAppearance } as const;
}
