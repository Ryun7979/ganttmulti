import { useState, useCallback } from 'react';
import { Task, Snapshot } from '../types';
import { generateId } from '../utils';

const SNAPSHOT_STORAGE_KEY = 'ganttmalti-snapshots-v1';

export const useSnapshots = () => {
    const [snapshots, setSnapshots] = useState<Snapshot[]>(() => {
        if (typeof window !== 'undefined') {
            try {
                const saved = localStorage.getItem(SNAPSHOT_STORAGE_KEY);
                if (saved) return JSON.parse(saved);
            } catch (e) {
                console.error('Failed to load snapshots:', e);
            }
        }
        return [];
    });

    const handleCreateSnapshot = useCallback((name: string, tasks: Task[]) => {
        const newSnapshot: Snapshot = {
            id: generateId(),
            name,
            timestamp: Date.now(),
            tasks: structuredClone(tasks)
        };
        const updated = [newSnapshot, ...snapshots];
        setSnapshots(updated);
        localStorage.setItem(SNAPSHOT_STORAGE_KEY, JSON.stringify(updated));
    }, [snapshots]);

    const handleDeleteSnapshot = useCallback((id: string) => {
        const updated = snapshots.filter(s => s.id !== id);
        setSnapshots(updated);
        localStorage.setItem(SNAPSHOT_STORAGE_KEY, JSON.stringify(updated));
    }, [snapshots]);

    return {
        snapshots,
        handleCreateSnapshot,
        handleDeleteSnapshot
    };
};
