import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, getCategoryMeta } from '../utils/parser';

const StatCard = ({ label, value, accent, loading, sub }) => (
  <div className="card p-4 flex flex-col gap-1">
    <span className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">{label}</span>
    {loading ? (
      <div className="skeleton h-7 w-24 mt-1" />
    ) : (
      <>
        <span className={`text-2xl font-display font-semibold tracking-tight ${accent || ''}`}>
          {formatCurrency(value)}
        </span>
        {sub && <span className="text-[10px] text-[var(--text-muted)]">{sub}</span>}
      </>
    )}
  </div>
);

export default function Dashboard() {
  const { summary, loading, dailyLimit, limitWarning, limitPercent, monthlyLimit, monthlyLimitPercent, savingsGoal, walletBalances, getInsights } = useApp();
  const [showInsights, setShowInsights] = useState(false);
  const insights = getInsights();

  const topCategories = Object.entries(summary.byCategory)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  const monthChangeColor = insights.monthChange > 0 ? 'text-red-400' : 'text-green-400';
  const monthChangeSign = insights.monthChange > 0 ? '+' : '';

  // Savings progress
  const totalSaved = savingsGoal
    ? Math.max(0, (savingsGoal.targetAmount || 0) - summary.month)
    : 0;
  const savingsPct = savingsGoal ? Math.min((totalSaved / savingsGoal.targetAmount) * 100, 100) : 0;

  return (
    <div className="space-y-4 animate-slide-up">
      {/* Limit warning banner */}
      {limitWarning && (
        <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-2xl px-4 py-3 flex items-center gap-3 animate-scale-in">
          <span className="text-lg">⚠️</span>
          <div>
            <p className="text-sm font-semibold text-red-600 dark:text-red-400">Daily limit exceeded</p>
            <p className="text-xs text-red-500/80 dark:text-red-400/70">
              Spent {formatCurrency(summary.today)} of {formatCurrency(dailyLimit)} limit
            </p>
          </div>
        </div>
      )}

      {/* Daily budget progress */}
      {dailyLimit && !limitWarning && (
        <div className="card px-4 py-3">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-medium text-[var(--text-muted)]">Today's budget</span>
            <span className="text-xs font-mono text-[var(--text-muted)]">
              {formatCurrency(summary.today)} / {formatCurrency(dailyLimit)}
            </span>
          </div>
          <div className="h-1.5 bg-black/5 dark:bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${limitPercent}%`,
                background: limitPercent > 80
                  ? 'linear-gradient(90deg, #FBBF24, #F87171)'
                  : 'linear-gradient(90deg, #4ADE80, #34D399)',
              }}
            />
          </div>
        </div>
      )}

      {/* Monthly budget progress */}
      {monthlyLimit && (
        <div className="card px-4 py-3">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-medium text-[var(--text-muted)]">Monthly budget</span>
            <span className="text-xs font-mono text-[var(--text-muted)]">
              {formatCurrency(summary.month)} / {formatCurrency(monthlyLimit)}
            </span>
          </div>
          <div className="h-1.5 bg-black/5 dark:bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${monthlyLimitPercent}%`,
                background: monthlyLimitPercent > 80
                  ? 'linear-gradient(90deg, #FBBF24, #F87171)'
                  : 'linear-gradient(90deg, #818CF8, #A78BFA)',
              }}
            />
          </div>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2.5">
        <StatCard label="Today" value={summary.today} loading={loading} accent="text-[var(--text)]" />
        <StatCard label="This week" value={summary.week} loading={loading} />
        <StatCard
          label="This month"
          value={summary.month}
          loading={loading}
          sub={insights.monthChange != null ? `${monthChangeSign}${insights.monthChange?.toFixed(0)}% vs last month` : null}
        />
      </div>

      {/* Insights strip */}
      {!loading && (insights.avgDaily > 0 || insights.biggestDay) && (
        <button
          onClick={() => setShowInsights(s => !s)}
          className="w-full card px-4 py-3 flex items-center justify-between text-left hover:bg-black/2 dark:hover:bg-white/2 transition-colors"
        >
          <div className="flex items-center gap-2">
            <span>📊</span>
            <span className="text-sm font-medium">Insights</span>
          </div>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
            className={`text-[var(--text-muted)] transition-transform ${showInsights ? 'rotate-180' : ''}`}>
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>
      )}

      {showInsights && (
        <div className="card p-4 space-y-3 animate-slide-up">
          {insights.monthChange != null && (
            <div className="flex items-start gap-3">
              <span className="text-lg">📅</span>
              <div>
                <p className="text-sm font-medium">Month comparison</p>
                <p className="text-xs text-[var(--text-muted)]">
                  You spent <span className={monthChangeColor}>{monthChangeSign}{insights.monthChange?.toFixed(0)}%</span> {insights.monthChange > 0 ? 'more' : 'less'} this month than last
                </p>
              </div>
            </div>
          )}
          {insights.biggestDay && (
            <div className="flex items-start gap-3">
              <span className="text-lg">🔥</span>
              <div>
                <p className="text-sm font-medium">Biggest spend day</p>
                <p className="text-xs text-[var(--text-muted)]">
                  {insights.biggestDay[0]} — {formatCurrency(insights.biggestDay[1])}
                </p>
              </div>
            </div>
          )}
          {insights.avgDaily > 0 && (
            <div className="flex items-start gap-3">
              <span className="text-lg">📈</span>
              <div>
                <p className="text-sm font-medium">30-day daily average</p>
                <p className="text-xs text-[var(--text-muted)]">{formatCurrency(insights.avgDaily)} per day</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Savings goal */}
      {savingsGoal && (
        <div className="card px-4 py-3">
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
              <span>🎯</span>
              <span className="text-sm font-medium">{savingsGoal.name || 'Savings Goal'}</span>
            </div>
            <span className="text-xs font-mono text-[var(--text-muted)]">
              {formatCurrency(Math.max(0, savingsGoal.targetAmount - summary.month))} saved
            </span>
          </div>
          <div className="h-1.5 bg-black/5 dark:bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${savingsPct}%`,
                background: 'linear-gradient(90deg, #FBBF24, #F59E0B)',
              }}
            />
          </div>
          <p className="text-[10px] text-[var(--text-muted)] mt-1.5">
            Target: {formatCurrency(savingsGoal.targetAmount)} · {savingsPct.toFixed(0)}% reached
          </p>
        </div>
      )}

      {/* Wallet balances */}
      {(walletBalances.cash > 0 || walletBalances.upi > 0 || walletBalances.card > 0) && (
        <div className="card p-4">
          <p className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide mb-3">Wallet</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { key: 'cash', label: 'Cash', emoji: '💵' },
              { key: 'upi', label: 'UPI', emoji: '📱' },
              { key: 'card', label: 'Card', emoji: '💳' },
            ].map(({ key, label, emoji }) => (
              <div key={key} className="text-center">
                <div className="text-lg mb-0.5">{emoji}</div>
                <div className="text-sm font-semibold">{formatCurrency(walletBalances[key])}</div>
                <div className="text-[10px] text-[var(--text-muted)]">{label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category breakdown */}
      {topCategories.length > 0 && (
        <div className="card p-4">
          <p className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide mb-3">Today by category</p>
          <div className="space-y-2.5">
            {topCategories.map(([cat, amount]) => {
              const meta = getCategoryMeta(cat);
              const pct = summary.today > 0 ? (amount / summary.today) * 100 : 0;
              return (
                <div key={cat} className="flex items-center gap-3">
                  <span className="text-base w-6 text-center">{meta.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium capitalize">{meta.label}</span>
                      <span className="text-sm font-mono text-[var(--text-muted)]">{formatCurrency(amount)}</span>
                    </div>
                    <div className="h-1 bg-black/5 dark:bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: meta.color }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
