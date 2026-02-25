import { useState, useCallback } from 'react';
import { Snapshot } from '../types';

export type ConfirmType = 'single' | 'all' | 'import' | 'error' | 'snapshot_restore' | 'snapshot_delete';

export interface ConfirmDialogState {
    isOpen: boolean;
    type: ConfirmType;
    taskId?: string;
    errorMessage?: string;
    snapshot?: Snapshot;
    importTasks?: any[];
    importSettings?: any;
}

export const useConfirmDialog = () => {
    const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState>({
        isOpen: false,
        type: 'single'
    });

    const openConfirm = useCallback((type: ConfirmType, options?: Partial<Omit<ConfirmDialogState, 'isOpen' | 'type'>>) => {
        setConfirmDialog({
            isOpen: true,
            type,
            ...options
        });
    }, []);

    const closeConfirm = useCallback(() => {
        setConfirmDialog(prev => ({ ...prev, isOpen: false }));
    }, []);

    return {
        confirmDialog,
        openConfirm,
        closeConfirm
    };
};
