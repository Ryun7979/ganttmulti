import { useEffect, useCallback } from 'react';
import { Task, AppSettings } from '../types';

interface UseAssigneeColorsProps {
    tasks: Task[];
    settings: AppSettings;
    setAppSettings: (settings: AppSettings) => void;
}

export const useAssigneeColors = ({ tasks, settings, setAppSettings }: UseAssigneeColorsProps) => {
    useEffect(() => {
        const colorMap = { ...(settings.assigneeColorMap || {}) };
        let hasChanges = false;

        // Get all unique assignees currently in tasks
        const currentAssignees = Array.from(new Set(tasks.map(t => t.assignee || '')));

        currentAssignees.forEach(name => {
            if (colorMap[name] === undefined) {
                // Find next available color index
                // Simple logic: pick (number of known assignees) % 20
                const knownCount = Object.keys(colorMap).length;
                const nextIndex = knownCount % 20;

                colorMap[name] = nextIndex;
                hasChanges = true;
            }
        });

        if (hasChanges) {
            setAppSettings({ ...settings, assigneeColorMap: colorMap });
        }
    }, [tasks, settings, setAppSettings]);
};
