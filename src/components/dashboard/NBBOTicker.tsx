import { useEffect, useState } from 'react';
import { getLatestQuotes, type NBBOQuoteResponse } from '../../api/nbbo';

interface Quote {
  symbol: string;
  bid: number;
  ask: number;
  time: string;
  change: number;
}

const AUTH_HEADER = 'Bearer dev-MarketMaker';

export default function NBBOTicker() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let previous: Record<string, { bid: number; ask: number }> = {};

    const fetchQuotes = async () => {
      try {

        const raw = await getLatestQuotes(AUTH_HEADER);

        // dedupe to latest quote per symbol
        const latestBySymbol = raw.reduce((acc, q) => {
          if (!acc[q.symbol] || q.timestamp > acc[q.symbol].timestamp) {
            acc[q.symbol] = q;
          }
          return acc;
        }, {} as Record<string, NBBOQuoteResponse>);

        const deduped = Object.values(latestBySymbol);

        setQuotes(deduped.map(q => {
          const prev = previous[q.symbol];
          const change = prev ? q.bid - prev.bid : 0;
          return {
            symbol: q.symbol,
            bid: q.bid,
            ask: q.ask,
            time: q.timestamp,
            change,
          };
        }));

        previous = Object.fromEntries(raw.map(q => [q.symbol, { bid: q.bid, ask: q.ask }]));
        setError(null);
      } catch (e) {
        setError('Unable to reach ledger');
      }
    };

    fetchQuotes();
    const interval = setInterval(fetchQuotes, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-canton-card border border-canton-border rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-canton-text font-semibold">Live NBBO</h2>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-canton-accent rounded-full animate-pulse" />
          <span className="text-canton-muted text-xs">Polygon.io • On-chain</span>
        </div>
      </div>

      {error && (
        <p className="text-canton-red text-xs mb-2">{error}</p>
      )}

      <div className="space-y-2">
        {quotes.length === 0 && !error && (
          <p className="text-canton-muted text-xs">Waiting for quotes...</p>
        )}
        {quotes.map(quote => (
          <div key={quote.symbol}
            className="flex items-center justify-between py-2 border-b border-canton-border last:border-0">
            <span className="text-canton-text font-medium text-sm w-16">{quote.symbol}</span>
            <div className="flex items-center gap-6">
              <div className="text-right">
                <p className="text-canton-muted text-xs">Bid</p>
                <p className="text-canton-text text-sm font-mono">${quote.bid.toFixed(2)}</p>
              </div>
              <div className="text-right">
                <p className="text-canton-muted text-xs">Ask</p>
                <p className="text-canton-text text-sm font-mono">${quote.ask.toFixed(2)}</p>
              </div>
              <div className="w-16 text-right">
                <p className={`text-sm font-mono ${quote.change >= 0 ? 'text-canton-green' : 'text-canton-red'}`}>
                  {quote.change >= 0 ? '+' : ''}{quote.change.toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}