export interface TaskItem {
    name: string;
    assignedToId: string;
    assignedTo: string;
    priority: string;
    reminderNumDays: number;
    dueDate: Date | null;
    description: string;
    status: string;
    taskType: string;
    projectId: string;
    isDefault: boolean;
    id: number | null;
    notificationDate: Date | null;
    userName: string;
    taskTypeId: number;
}