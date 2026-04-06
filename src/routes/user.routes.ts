import { Router } from 'express';
import { prisma } from '../utils/prisma';
import { authenticate, authorize, AuthRequest } from '../middlewares/auth.middleware';
import { z } from 'zod';

const router = Router();

// Only ADMIN can manage users
router.use(authenticate);
router.use(authorize(['ADMIN']));

router.get('/', async (req, res) => {
    const users = await prisma.user.findMany({ select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true }});
    res.json(users);
});

router.put('/:id/role', async (req, res) => {
    const roleSchema = z.object({ role: z.enum(['VIEWER', 'ANALYST', 'ADMIN']) });
    const { role } = roleSchema.parse(req.body);
    
    const user = await prisma.user.update({
        where: { id: req.params.id },
        data: { role }
    });
    res.json({ message: 'User role updated successfully', user: { id: user.id, role: user.role } });
});

router.put('/:id/status', async (req, res) => {
    const statusSchema = z.object({ isActive: z.boolean() });
    const { isActive } = statusSchema.parse(req.body);
    
    const user = await prisma.user.update({
        where: { id: req.params.id },
        data: { isActive }
    });
    res.json({ message: 'User status updated successfully', user: { id: user.id, isActive: user.isActive } });
});

export default router;