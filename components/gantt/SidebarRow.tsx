import React from 'react';
import { GripVertical, Copy, Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import { Task, TaskOrGroup, AppSettings, ColorSet } from '../../types';
import { calculateWorkdays, parseDate, getPaletteColor } from '../../utils';

interface SidebarRowProps {
    item: TaskOrGroup;
    index: number;
    settings: AppSettings;
    groupBy: string;
    isDraggedItem: boolean;
    isSelected: boolean;
    onToggleGroup: (id: string) => void;
    onDragStart: (e: React.DragEvent, index: number) => void;
    onDragOver: (e: React.DragEvent, index: number) => void;
    onDragEnd: () => void;
    onToggleSelection: (id: string, multi: boolean, range: boolean) => void;
    onEditTask: (task: Task) => void;
    onDuplicateTask: (id: string) => void;
    onDeleteRequest: (id: string) => void;
}

export const SidebarRow = React.memo(({
    item, index, settings, groupBy,
    isDraggedItem, isSelected,
    onToggleGroup, onDragStart, onDragOver, onDragEnd,
    onToggleSelection, onEditTask, onDuplicateTask, onDeleteRequest
}: SidebarRowProps) => {

    // --- Render Group Header ---
    if ('type' in item && item.type === 'group') {
        return (
            <div
                className="h-8 bg-gray-50 border-b border-gray-200 flex items-center px-4 font-bold text-gray-600 text-xs sticky top-10 z-20 cursor-pointer hover:bg-gray-100 transition-colors select-none"
                onClick={() => onToggleGroup(item.id)}
            >
                {item.isCollapsed ? (
                    <ChevronRight size={14} className="mr-1 text-gray-400" />
                ) : (
                    <ChevronDown size={14} className="mr-1 text-gray-400" />
                )}
                {item.title}
            </div>
        );
    }

    // --- Render Task Item ---
    const task = item as Task;
    const isCompleted = task.progress === 100;
    const isMilestone = task.type === 'milestone';

    const assigneeColorIndex = settings.assigneeColorMap?.[task.assignee || ''] ?? 0;
    const assigneeColor = getPaletteColor(assigneeColorIndex, settings.assigneePalette);

    return (
        <div
            draggable={groupBy === 'default'}
            onDragStart={(e) => onDragStart(e, index)}
            onDragOver={(e) => onDragOver(e, index)}
            onDragEnd={onDragEnd}
            className={`flex items-center px-2 border-b border-gray-100 transition-all duration-200 group relative
        ${isDraggedItem
                    ? 'bg-blue-50 border-2 border-dashed border-blue-400 opacity-60 shadow-inner' // Active Drag Item (Placeholder)
                    : isCompleted
                        ? 'bg-gray-100'
                        : isSelected
                            ? 'bg-blue-100/50 hover:bg-blue-100' // Selected
                            : 'hover:bg-blue-50/50 hover:shadow-sm' // Normal Item
                }
        ${groupBy === 'assignee' && !isCompleted ? 'hover:bg-gray-50' : ''}
      `}
            style={{ height: `${settings.rowHeight || 32}px` }}
            onClick={(e) => {
                e.stopPropagation();
                onToggleSelection(task.id, e.ctrlKey || e.metaKey, e.shiftKey);
            }}
            onDoubleClick={() => onEditTask(task)}
        >
            <div className={`w-8 flex items-center justify-center transition-colors 
        ${groupBy === 'default'
                    ? isDraggedItem ? 'text-blue-500 cursor-grabbing' : 'text-gray-300 cursor-grab group-hover:text-blue-400'
                    : 'cursor-default opacity-20'
                }
      `}>
                <GripVertical size={16} />
            </div>
            <div className="flex-1 min-w-0 pr-2 cursor-pointer" title="ダブルクリックして編集">
                <p
                    className={`text-sm leading-tight font-medium truncate transition-colors ${isCompleted ? 'text-gray-400 line-through' : 'text-gray-900'}`}
                    style={isMilestone && !isCompleted ? { color: assigneeColor.bar } : {}}
                >
                    {task.name}
                </p>
                <p className={`text-[10px] leading-tight truncate ${isCompleted ? 'text-gray-400' : 'text-gray-500'}`}>
                    {isMilestone ? task.endDate : `${task.startDate} - ${task.endDate}`}
                </p>
            </div>
            <div className={`w-12 text-right text-xs truncate ${isCompleted ? 'text-gray-400' : 'text-gray-600'}`}>
                {isMilestone ? 'M' : calculateWorkdays(parseDate(task.startDate), parseDate(task.endDate), settings, task.startTime, task.endTime)}
            </div>
            <div className={`w-20 text-right text-xs truncate mr-2 cursor-pointer ${isCompleted ? 'text-gray-400' : (groupBy === 'assignee' ? 'font-bold text-blue-700' : 'text-gray-600')}`}>{task.assignee}</div>
            <div className="flex items-center opacity-0 group-hover:opacity-100 transition-all gap-1">
                <button onClick={(e) => { e.stopPropagation(); onDuplicateTask(task.id); }} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded" title="複製"><Copy size={14} /></button>
                <button onClick={(e) => { e.stopPropagation(); onDeleteRequest(task.id); }} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded" title="削除"><Trash2 size={14} /></button>
            </div>
        </div>
    );
});

SidebarRow.displayName = 'SidebarRow';
