import { Router } from 'express';
import { prisma } from '../utils/prisma';
import { authenticate, AuthRequest } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

// Viewers, Analysts, and Admins can all access dashboard analytics
router.get('/summary', async (req: AuthRequest, res) => {
    // Calculate total income, expense, and net balance
    const incomeAgg = await prisma.record.aggregate({
        _sum: { amount: true },
        where: { type: 'INCOME' }
    });
    
    const expenseAgg = await prisma.record.aggregate({
        _sum: { amount: true },
        where: { type: 'EXPENSE' }
    });

    const totalIncome = incomeAgg._sum.amount || 0;
    const totalExpense = expenseAgg._sum.amount || 0;
    const netBalance = totalIncome - totalExpense;

    // Category-wise totals
    const categoryTotalsRaw = await prisma.record.groupBy({
        by: ['category', 'type'],
        _sum: { amount: true }
    });

    const categoryTotals = categoryTotalsRaw.map(c => ({
        category: c.category,
        type: c.type,
        total: c._sum.amount || 0
    }));

    // Recent activity (Last 5 records)
    const recentActivity = await prisma.record.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: { id: true, amount: true, type: true, category: true, date: true }
    });

    // Send complete summary payload
    res.json({
        overview: {
            totalIncome,
            totalExpense,
            netBalance
        },
        categoryTotals,
        recentActivity
    });
});

export default router;