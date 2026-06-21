const Transaction = require('../models/Transaction');

// @desc Create transaction
// @route POST /api/transactions
exports.createTransaction = async (req, res, next) => {
  try {
    const { type, amount, category, description, date } = req.body;
    const transaction = await Transaction.create({ type, amount, category, description, date });
    res.status(201).json(transaction);
  } catch (err) {
    next(err);
  }
};

// @desc Get all transactions (supports ?type=&category=&from=&to=)
// @route GET /api/transactions
exports.getTransactions = async (req, res, next) => {
  try {
    const { type, category, from, to } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (category) filter.category = category;
    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to) filter.date.$lte = new Date(to);
    }
    const transactions = await Transaction.find(filter).sort({ date: -1 });
    res.json(transactions);
  } catch (err) {
    next(err);
  }
};

// @desc Get single transaction
// @route GET /api/transactions/:id
exports.getTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    res.json(transaction);
  } catch (err) {
    next(err);
  }
};

// @desc Update transaction
// @route PUT /api/transactions/:id
exports.updateTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    res.json(transaction);
  } catch (err) {
    next(err);
  }
};

// @desc Delete transaction
// @route DELETE /api/transactions/:id
exports.deleteTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findByIdAndDelete(req.params.id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    res.json({ message: 'Transaction deleted' });
  } catch (err) {
    next(err);
  }
};

// @desc Monthly summary (income, expense, balance per month for a given year)
// @route GET /api/transactions/summary/monthly?year=2026
exports.getMonthlySummary = async (req, res, next) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const start = new Date(`${year}-01-01`);
    const end = new Date(`${year + 1}-01-01`);

    const summary = await Transaction.aggregate([
      { $match: { date: { $gte: start, $lt: end } } },
      {
        $group: {
          _id: { month: { $month: '$date' }, type: '$type' },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.month': 1 } },
    ]);

    const months = Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      income: 0,
      expense: 0,
      balance: 0,
    }));

    summary.forEach(({ _id, total }) => {
      const m = months[_id.month - 1];
      if (_id.type === 'income') m.income = total;
      else m.expense = total;
      m.balance = m.income - m.expense;
    });

    res.json({ year, months });
  } catch (err) {
    next(err);
  }
};

// @desc Yearly summary (income, expense, balance per year)
// @route GET /api/transactions/summary/yearly
exports.getYearlySummary = async (req, res, next) => {
  try {
    const summary = await Transaction.aggregate([
      {
        $group: {
          _id: { year: { $year: '$date' }, type: '$type' },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.year': 1 } },
    ]);

    const yearMap = {};
    summary.forEach(({ _id, total }) => {
      if (!yearMap[_id.year]) yearMap[_id.year] = { year: _id.year, income: 0, expense: 0, balance: 0 };
      if (_id.type === 'income') yearMap[_id.year].income = total;
      else yearMap[_id.year].expense = total;
      yearMap[_id.year].balance = yearMap[_id.year].income - yearMap[_id.year].expense;
    });

    res.json(Object.values(yearMap));
  } catch (err) {
    next(err);
  }
};

// @desc Category breakdown (for pie/bar charts)
// @route GET /api/transactions/summary/categories?type=expense
exports.getCategoryBreakdown = async (req, res, next) => {
  try {
    const { type = 'expense' } = req.query;
    const breakdown = await Transaction.aggregate([
      { $match: { type } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
    ]);
    res.json(breakdown.map((b) => ({ category: b._id, total: b.total })));
  } catch (err) {
    next(err);
  }
};
