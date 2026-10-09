import type { Request, Response, NextFunction } from 'express'

export function readUser(req: Request, res: Response, next: NextFunction) {
    const id = req.headers['x-user-id']
    if (typeof id !== 'string' || !id) {
        return res.status(401).json({ error: 'Unauthorized' })
    }
    req.user = { id }
    next()
}