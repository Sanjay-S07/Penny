const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const { optionalAuth } = require('../middleware/auth');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 30 });

const buildFilter = (req) => {
  if (req.userId) return { userId: req.userId };
  if (req.guestId) return { guestId: req.guestId };
  return null;
};

// GET /expenses
router.get('/', optionalAuth, async (req, res) => {
  try {
    const filter = buildFilter(req);
    if (!filter) return res.json([]);

    const cacheKey = `expenses_${JSON.stringify(filter)}_${JSON.stringify(req.query)}`;
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);

    const { startDate, endDate, category, limit = 100, skip = 0 } = req.query;
    const query = { ...filter };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    if (category && category !== 'all') query.category = category;

    const expenses = await Expense.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .lean();

    cache.set(cacheKey, expenses);
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /expenses/summary
router.get('/summary', optionalAuth, async (req, res) => {
  try {
    const filter = buildFilter(req);
    if (!filter) return res.json({ today: 0, week: 0, month: 0, byCategory: {} });

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(todayStart);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [todayData, weekData, monthData] = await Promise.all([
      Expense.aggregate([
        { $match: { ...filter, date: { $gte: todayStart } } },
        { $group: { _id: '$category', total: { $sum: '$amount' } } }
      ]),
      Expense.aggregate([
        { $match: { ...filter, date: { $gte: weekStart } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Expense.aggregate([
        { $match: { ...filter, date: { $gte: monthStart } } },
        { $group: { _id: '$category', total: { $sum: '$amount' } } }
      ]),
    ]);

    const byCategory = {};
    todayData.forEach(d => { byCategory[d._id] = d.total; });

    res.json({
      today: todayData.reduce((sum, d) => sum + d.total, 0),
      week: weekData[0]?.total || 0,
      month: monthData.reduce((sum, d) => sum + d.total, 0),
      byCategory,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /expenses
router.post('/', optionalAuth, async (req, res) => {
  try {
    const { amount, category, note, date, isRecurring } = req.body;

    if (!amount || isNaN(amount) || amount <= 0) {
      return res.status(400).json({ error: 'Valid amount is required' });
    }

    const expense = new Expense({
      amount: parseFloat(amount),
      category: category || 'other',
      note: note || '',
      date: date ? new Date(date) : new Date(),
      isRecurring: !!isRecurring,
      userId: req.userId || null,
      guestId: req.guestId || null,
    });

    await expense.save();
    cache.flushAll();
    res.status(201).json(expense);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /expenses/:id  (EDIT)
router.patch('/:id', optionalAuth, async (req, res) => {
  try {
    const filter = buildFilter(req);
    if (!filter) return res.status(403).json({ error: 'Not authorized' });

    const { amount, category, note, isRecurring } = req.body;
    const updates = {};
    if (amount !== undefined) updates.amount = parseFloat(amount);
    if (category !== undefined) updates.category = category;
    if (note !== undefined) updates.note = note;
    if (isRecurring !== undefined) updates.isRecurring = isRecurring;

    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, ...filter },
      { $set: updates },
      { new: true }
    );

    if (!expense) return res.status(404).json({ error: 'Expense not found' });

    cache.flushAll();
    res.json(expense);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /expenses/:id
router.delete('/:id', optionalAuth, async (req, res) => {
  try {
    const filter = buildFilter(req);
    if (!filter) return res.status(403).json({ error: 'Not authorized' });

    const expense = await Expense.findOneAndDelete({ _id: req.params.id, ...filter });
    if (!expense) return res.status(404).json({ error: 'Expense not found' });

    cache.flushAll();
    res.json({ message: 'Deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /expenses/export/csv
router.get('/export/csv', optionalAuth, async (req, res) => {
  try {
    const filter = buildFilter(req);
    if (!filter) return res.status(400).json({ error: 'No identity found' });

    const expenses = await Expense.find(filter).sort({ date: -1 }).lean();

    const headers = 'Date,Amount,Category,Note,Recurring\n';
    const rows = expenses.map(e =>
      `${new Date(e.date).toLocaleDateString()},${e.amount},${e.category},"${(e.note || '').replace(/"/g, '""')}",${e.isRecurring ? 'Yes' : 'No'}`
    ).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="expenses.csv"');
    res.send(headers + rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
