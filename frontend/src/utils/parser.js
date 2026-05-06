const CATEGORY_KEYWORDS = {
  food: ['food', 'lunch', 'dinner', 'breakfast', 'eat', 'restaurant', 'cafe', 'coffee', 'pizza', 'burger', 'groceries', 'grocery', 'snack', 'drink', 'tea', 'meal', 'swiggy', 'zomato'],
  transport: ['transport', 'uber', 'ola', 'taxi', 'cab', 'bus', 'train', 'metro', 'fuel', 'petrol', 'diesel', 'auto', 'rickshaw', 'flight', 'travel'],
  shopping: ['shopping', 'clothes', 'shoes', 'amazon', 'flipkart', 'shop', 'purchase', 'buy', 'shirt', 'dress', 'jeans', 'accessory', 'gadget'],
  entertainment: ['entertainment', 'movie', 'netflix', 'spotify', 'game', 'cinema', 'show', 'ticket', 'concert', 'subscription', 'youtube', 'prime'],
  health: ['health', 'medicine', 'doctor', 'pharmacy', 'hospital', 'gym', 'fitness', 'medical', 'clinic', 'tablet', 'pill'],
  utilities: ['utilities', 'electricity', 'water', 'internet', 'wifi', 'phone', 'bill', 'rent', 'recharge', 'mobile', 'gas'],
};

export const parseSmartInput = (input) => {
  const raw = input.trim();
  if (!raw) return null;

  const amountMatch = raw.match(/\d+(\.\d{1,2})?/);
  if (!amountMatch) return null;

  const amount = parseFloat(amountMatch[0]);
  const rest = raw.replace(amountMatch[0], '').trim();
  const lowerRest = rest.toLowerCase();

  let category = 'other';
  let highestScore = 0;

  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    const score = keywords.reduce((s, kw) => s + (lowerRest.includes(kw) ? 1 : 0), 0);
    if (score > highestScore) {
      highestScore = score;
      category = cat;
    }
  }

  const note = rest.replace(/^(food|transport|shopping|entertainment|health|utilities|other)\s*/i, '').trim();
  return { amount, category, note: note || rest };
};

// Parse UPI SMS messages
export const parseUpiSms = (sms) => {
  const lines = sms.split('\n').filter(l => l.trim());
  const results = [];

  for (const line of lines) {
    // Common UPI SMS patterns
    const patterns = [
      // "Rs.250.00 debited from a/c XX1234 to VPA merchant@upi on 05-05-26"
      /(?:Rs\.?|INR|₹)\s*(\d+(?:\.\d{1,2})?)\s*(?:debited|paid|sent|transferred)/i,
      // "Paid Rs 500 to merchant"
      /(?:paid|sent|debited)\s+(?:Rs\.?|INR|₹)?\s*(\d+(?:\.\d{1,2})?)/i,
      // "Your a/c XXXX debited for Rs.1000"
      /debited\s+for\s+(?:Rs\.?|INR|₹)\s*(\d+(?:\.\d{1,2})?)/i,
    ];

    let amount = null;
    for (const pattern of patterns) {
      const m = line.match(pattern);
      if (m) { amount = parseFloat(m[1]); break; }
    }

    if (!amount) continue;

    // Extract merchant/note
    const merchantMatch = line.match(/(?:to|at|@)\s+([A-Za-z0-9\s@.]+?)(?:\s+on|\s+for|\s*$)/i);
    const note = merchantMatch ? merchantMatch[1].trim() : '';

    // Try to detect date
    const dateMatch = line.match(/(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})/);
    const date = dateMatch ? new Date(dateMatch[1]) : new Date();

    // Auto-detect category from merchant name
    const parsed = parseSmartInput(`${amount} ${note}`);
    results.push({
      amount,
      note,
      category: parsed?.category || 'other',
      date: isNaN(date.getTime()) ? new Date() : date,
    });
  }
  return results;
};

export const DEFAULT_CATEGORIES = [
  { id: 'food', label: 'Food', emoji: '🍜', color: '#FCD34D' },
  { id: 'transport', label: 'Transport', emoji: '🚌', color: '#60A5FA' },
  { id: 'shopping', label: 'Shopping', emoji: '🛍️', color: '#F472B6' },
  { id: 'entertainment', label: 'Fun', emoji: '🎬', color: '#A78BFA' },
  { id: 'health', label: 'Health', emoji: '💊', color: '#34D399' },
  { id: 'utilities', label: 'Bills', emoji: '⚡', color: '#FB923C' },
  { id: 'other', label: 'Other', emoji: '💸', color: '#9CA3AF' },
];

export const getCategories = () => {
  try {
    const custom = JSON.parse(localStorage.getItem('customCategories') || '[]');
    return [...DEFAULT_CATEGORIES, ...custom];
  } catch { return DEFAULT_CATEGORIES; }
};

// Keep CATEGORIES as a dynamic getter for backward compat
export let CATEGORIES = getCategories();

export const refreshCategories = () => {
  CATEGORIES = getCategories();
  return CATEGORIES;
};

export const getCategoryMeta = (id) => {
  const cats = getCategories();
  return cats.find(c => c.id === id) || cats[cats.length - 1];
};

export const formatCurrency = (amount, currency = '₹') =>
  `${currency}${Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
