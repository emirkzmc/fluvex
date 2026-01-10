export const generateJoinCode = (): string => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

export const validateJoinCodeFormat = (code: string): boolean => {
    const regex = /^[A-Z0-9]{6}$/;
    return regex.test(code.toUpperCase());
};

export const normalizeJoinCode = (code: string): string => {
    return code.trim().toUpperCase();
};
