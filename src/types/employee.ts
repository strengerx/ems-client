export interface Employee {
    _id: string;
    departmentId?: string | null;
    name: string;
    email: string;
    role: string;
    active: boolean;
    lastActive: string | number | Date | "-";
    updatedAt: string | number | Date | "-";
}

