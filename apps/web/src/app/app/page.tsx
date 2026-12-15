import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  CircleGauge,
  Radar,
  WalletCards,
} from "lucide-react";

import {
  FinanceWorkspaceEmptyError,
  loadFreeAssetMonitor,
  loadFinanceUsage,
  loadRealProviderPortfolio,
  loadRealProviderWatchlist,
} from "@/lib/finance-api";
import { authenticatedSessionToken } from "@/lib/server/identity";
import { OverviewCharts } from "@/components/overview-charts";

export const dynamic = "force-dynamic";

const unavailableValue = "—";

function percentFromBps(value?: number) {
  if (value == null) {
    return unavailableValue;
  }
  return `${(value / 100).toFixed(1)}%`;
}

function formatMove(value?: number) {
  if (value == null) {
    return unavailableValue;
  }
  const move = value / 100;
  return `${move > 0 ? "+" : ""}${move.toFixed(1)}%`;
}

function formatTimestamp(value?: string) {
  if (!value) {
    return "Awaiting provider";
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

async function loadOverviewData(authToken: string) {
  const [portfolioResult, watchlistResult, financeUsageResult] = await Promise.allSettled([
    loadRealProviderPortfolio(authToken),
    loadRealProviderWatchlist(authToken),
    loadFinanceUsage(authToken),
  ]);

  const financeUsage = financeUsageResult.status === "fulfilled" ? financeUsageResult.value.data : null;
  const watchlist = watchlistResult.status === "fulfilled" ? watchlistResult.value.data : null;
  let market: Awaited<ReturnType<typeof loadFreeAssetMonitor>> | null = null;
  if (!watchlist?.items.length) {
    try {
      market = await loadFreeAssetMonitor("equities");
    } catch {
      market = null;
    }
  }

  return {
    portfolio: portfolioResult.status === "fulfilled" ? portfolioResult.value.data : null,
    watchlist,
    portfolioEmpty: portfolioResult.status === "rejected" && portfolioResult.reason instanceof FinanceWorkspaceEmptyError,
    watchlistEmpty: watchlistResult.status === "rejected" && watchlistResult.reason instanceof FinanceWorkspaceEmptyError,
    financeUsage,
    marketDataAvailable: financeUsageResult.status === "fulfilled",
    market,
  };
}

export default async function AppOverviewPage() {
  const authToken = await authenticatedSessionToken();
  const { portfolio, portfolioEmpty, watchlist, watchlistEmpty, marketDataAvailable, market } = await loadOverviewData(authToken);
  const topHolding = portfolio ? [...portfolio.holdings].sort((left, right) => right.weightBps - left.weightBps)[0] : undefined;
  const watchlistItems = watchlist ? [...watchlist.items].sort(
    (left, right) => Math.abs(right.asset.dailyChangeBps ?? 0) - Math.abs(left.asset.dailyChangeBps ?? 0),
  ) : undefined;
  const largestMove = watchlistItems?.[0];
  const marketItems = market?.data
    .map((item) => ({
      id: `market-${item.symbol}`,
      ticker: item.symbol,
      name: item.name,
      displayPrice: item.displayValue,
      dailyChangeBps: Math.round(item.dailyChangePercent * 100),
    }))
    .sort((left, right) => Math.abs(right.dailyChangeBps) - Math.abs(left.dailyChangeBps)) ?? [];
  const movementItems = watchlistItems?.length
    ? watchlistItems.map((item) => ({
      id: item.id,
      ticker: item.asset.ticker,
      name: item.asset.name,
      displayPrice: item.asset.displayPrice,
      dailyChangeBps: item.asset.dailyChangeBps,
    }))
    : marketItems;
  const movementFocus = largestMove
    ? { ticker: largestMove.asset.ticker, dailyChangeBps: largestMove.asset.dailyChangeBps, source: "watchlist" as const }
    : marketItems[0]
      ? { ticker: marketItems[0].ticker, dailyChangeBps: marketItems[0].dailyChangeBps, source: "market" as const }
      : null;
  const summaryMetrics = [
    {
      label: "Portfolio value",
      value: portfolio?.summary.displayTotalValue ?? unavailableValue,
      detail: portfolio ? `${portfolio.summary.holdingCount} holding${portfolio.summary.holdingCount === 1 ? "" : "s"}` : "No holdings yet",
      icon: WalletCards,
      tone: "cyan",
    },
    {
      label: "Concentration",
      value: topHolding ? percentFromBps(topHolding.weightBps) : unavailableValue,
      detail: topHolding ? `${topHolding.asset.ticker} largest allocation` : portfolioEmpty ? "No holdings yet" : "Awaiting portfolio snapshot",
      icon: CircleGauge,
      tone: portfolio && portfolio.summary.reviewFlags > 0 ? "amber" : "cyan",
    },
    {
      label: movementFocus?.source === "market" ? "Market focus" : "Watchlist focus",
      value: movementFocus?.ticker ?? unavailableValue,
      detail: movementFocus
        ? `${formatMove(movementFocus.dailyChangeBps)} ${movementFocus.source === "market" ? "market move" : "watchlist move"}`
        : watchlistEmpty ? "Awaiting public market feed" : "Awaiting market feed",
      icon: Radar,
      tone: "cyan",
    },

  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 py-2">
        <div>
          <h1 className="type-display">Overview</h1>
          <p className="mt-2 text-sm text-zinc-400">
            {portfolio
              ? `${portfolio.name} · ${portfolio.dataFreshness.provider} · ${formatTimestamp(portfolio.dataFreshness.capturedAt)} · ${portfolio.dataFreshness.freshness}`
              : portfolioEmpty ? "Start with a holding to see how your portfolio is allocated."
              : marketDataAvailable ? "Portfolio snapshot unavailable" : "Portfolio service unavailable"}
          </p>
        </div>
        <Button asChild size="lg">
          <Link href={portfolioEmpty ? "/app/portfolio" : "/app/goals"}>
            {portfolioEmpty ? "Add your first holding" : "Explore a goal"} <ArrowRight />
          </Link>
        </Button>
      </header>

      {portfolio && (
        <section aria-label="Portfolio summary" className="metric-strip grid md:grid-cols-[1.4fr_1fr_1fr]">
          {summaryMetrics.map(({ label, value, detail, icon: Icon, tone }) => (
            <article key={label} className="p-5 sm:p-6">
              <h2 className="flex items-center gap-2 text-sm font-medium text-zinc-300">
                <Icon className={`size-4 ${tone === "amber" ? "text-amber-100" : "text-cyan-200"}`} />
                {label}
              </h2>
              <p className="mt-3 text-3xl font-medium tracking-tight text-white tabular-nums">{value}</p>
              <p className="mt-2 text-sm text-zinc-400">{detail}</p>
            </article>
          ))}
        </section>
      )}

      <OverviewCharts
        allocation={portfolio?.allocation ?? []}
        watchlist={movementItems}
        portfolioProvider={portfolio?.dataFreshness.provider}
        portfolioCapturedAt={portfolio?.dataFreshness.capturedAt}
        movementProvider={watchlistItems?.length ? watchlist?.dataFreshness.provider : market?.meta.providerLabel}
        movementCapturedAt={watchlistItems?.length ? watchlist?.dataFreshness.capturedAt : market?.meta.capturedAt}
        portfolioEmpty={portfolioEmpty}
        watchlistEmpty={watchlistEmpty && marketItems.length === 0}
        movementSource={watchlistItems?.length ? "watchlist" : "market"}
      />

      <footer>
        <p className="max-w-3xl text-xs leading-5 text-zinc-400">
          For research and planning only. Aperture does not execute trades or provide personalized financial advice.
        </p>
      </footer>
    </div>
  );
}
