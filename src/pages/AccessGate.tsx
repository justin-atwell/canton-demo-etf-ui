import { useState, useRef, useEffect } from 'react';
import { Lock, ArrowRight } from 'lucide-react';

interface Props {
  error: boolean;
  onSubmit: (code: string) => void;
}

export default function AccessGate({ error, onSubmit }: Props) {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = () => {
    if (value.trim()) onSubmit(value);
  };

  return (
    <div className="min-h-screen bg-canton-dark flex flex-col items-center justify-center px-6 relative overflow-hidden">

      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(to right, #e2e8f0 1px, transparent 1px),
            linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)
          `,
          backgroundSize: '48px 48px',
        }}
      />

      {/* Radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-canton-accent/5 blur-[120px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-sm">

        {/* Icon */}
        <div className="flex justify-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-canton-card border border-canton-border flex items-center justify-center">
            <Lock size={22} className="text-canton-accent" />
          </div>
        </div>

        {/* Heading */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-px h-6 bg-gradient-to-b from-transparent to-canton-accent/60" />
            <span className="text-canton-accent text-xs font-mono uppercase tracking-[0.25em]">
              Canton Network · DevNet
            </span>
            <div className="w-px h-6 bg-gradient-to-b from-transparent to-canton-accent/60" />
          </div>
          <h1 className="text-canton-text text-2xl font-bold tracking-tight mb-2">
            Canton ETF Platform
          </h1>
          <p className="text-canton-muted text-sm leading-relaxed">
            Private demo — enter access code to continue
          </p>
        </div>

        {/* Input */}
        <div className="space-y-3">
          <div className={`flex items-center gap-3 bg-canton-card border rounded-xl px-4 py-3 transition-colors ${
            error
              ? 'border-canton-red/60 bg-canton-red/5'
              : 'border-canton-border focus-within:border-canton-accent/50'
          }`}>
            <input
              ref={inputRef}
              type="password"
              value={value}
              onChange={e => { setValue(e.target.value); }}
              onKeyDown={e => { if (e.key === 'Enter') handleSubmit(); }}
              placeholder="Access code"
              className="flex-1 bg-transparent text-canton-text text-sm placeholder:text-canton-muted outline-none font-mono"
              autoComplete="off"
              spellCheck={false}
            />
            <button
              onClick={handleSubmit}
              disabled={!value.trim()}
              className="text-canton-muted hover:text-canton-accent transition-colors disabled:opacity-30"
            >
              <ArrowRight size={16} />
            </button>
          </div>

          {error && (
            <p className="text-canton-red text-xs text-center font-mono">
              Invalid access code
            </p>
          )}
        </div>

        {/* Footer */}
        <p className="text-canton-muted text-xs text-center font-mono mt-10 opacity-40">
          LDAP-as-first-class-ledger-objects · Canton Network
        </p>

      </div>
    </div>
  );
}