export interface ApiResponse<T> {
    status: string;
    message: string;
    code: string | null;
    data: {
        data: T;
        total?: number;
        page?: number;
        limit?: number;
    };
    errors: null;
    meta: {
        timestamp: string;
    };
}