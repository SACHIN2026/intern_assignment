import { Router, Request } from 'express';
import { prisma } from '../utils/prisma';
import { authenticate, authorize, AuthRequest } from '../middlewares/auth.middleware';
import { recordSchema } from '../validations/record.validation';

const router = Router();

router.use(authenticate);

// Analysts and Admins can view records
router.get('/', authorize(['ANALYST', 'ADMIN']), async (req: AuthRequest, res) => {
    const { type, category, startDate, endDate, page = '1', limit = '10' } = req.query;

    const where: any = {};
    if (type) where.type = type as string; 
    if (category) where.category = category as string;
    if (startDate || endDate) {
        where.date = {};
        if (startDate) where.date.gte = new Date(startDate as string);
        if (endDate) where.date.lte = new Date(endDate as string);
    }

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);

    const records = await prisma.record.findMany({
        where,
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
        orderBy: { date: 'desc' },
        include: {
            user: { select: { name: true, email: true } }
        }
    });

    const total = await prisma.record.count({ where });

    res.json({
        data: records,
        meta: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) }
    });
});

router.get('/:id', authorize(['ANALYST', 'ADMIN']), async (req, res) => {
    const record = await prisma.record.findUnique({
        where: { id: req.params.id },
        include: { user: { select: { name: true, email: true } } }
    });
    if (!record) return res.status(404).json({ message: 'Record not found' });
    res.json(record);
});

// Admin only routes for mutating records
router.post('/', authorize(['ADMIN']), async (req: AuthRequest, res) => {
    const data = recordSchema.parse(req.body);
    const record = await prisma.record.create({
        data: {
            ...data,
            date: new Date(data.date),
            userId: req.user.id
        }
    });
    res.status(201).json(record);
});

router.put('/:id', authorize(['ADMIN']), async (req, res) => {
    const data = recordSchema.partial().parse(req.body);
    const updateData: any = { ...data };
    if (data.date) updateData.date = new Date(data.date);
    
    const record = await prisma.record.update({
        where: { id: req.params.id },
        data: updateData
    });
    res.json(record);
});

router.delete('/:id', authorize(['ADMIN']), async (req, res) => {
    await prisma.record.delete({ where: { id: req.params.id } });
    res.json({ message: 'Record deleted successfully' });
});

export default router;