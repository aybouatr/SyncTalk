import type { Request, Response, NextFunction } from 'express';

export function readUser(req: Request, res: Response, next: NextFunction) {
    const id = req.headers['x-user-id'];
    const authId = req.headers['x-auth-user-id'];
    const email = req.headers['x-user-email'];
    const role = req.headers['x-user-role'];
    const validId = (value: unknown): value is string =>
        typeof value === 'string' && /^[1-9][0-9]*$/.test(value) && Number.isSafeInteger(Number(value));
    if (!validId(id) || !validId(authId) ||
        typeof email !== 'string' || !email.trim() ||
        typeof role !== 'string' || !role.trim()) {
        return res.status(401).json({ error: 'Verified gateway identity is required' });
    }
    req.user = { id: Number(id), authId, email, role };
    next();
}
