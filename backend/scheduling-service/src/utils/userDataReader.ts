import type { Request, Response, NextFunction } from 'express'

export function readUser(req: Request, res: Response, next: NextFunction) {
    const id = req.headers['x-user-id']
    if (typeof id !== 'string' || !id) {
        return res.status(401).json({ error: 'Unauthorized' })
    }
    const studentId = Number(id);
    if (!/^[1-9][0-9]*$/.test(id) || !Number.isSafeInteger(studentId)) {
        return res.status(401).json({ error: 'Invalid student ID' });
    }
    req.user = { id: studentId }
    next()
}