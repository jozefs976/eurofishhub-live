import React from 'react';
import { RefreshCw, ShieldAlert, Trash2 } from 'lucide-react';
import { clearAppCachePreservingDiary } from '../utils/securityUtils';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  clearing: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '', clearing: false };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      errorMessage: error?.message || 'Neočekivana greška u prikazu aplikacije.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('[EuroFishHub ErrorBoundary]', error);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleClearCacheAndReload = async () => {
    this.setState({ clearing: true });
    try {
      await clearAppCachePreservingDiary();
    } finally {
      window.location.reload();
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#F7F8F5] p-6">
        <div className="w-full max-w-md rounded-2xl border border-[#DDE3DA] bg-white p-6 shadow-sm space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF2EC] text-[#134E3A]">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-lg font-bold text-[#141E19]">
              EuroFishHub — Bezbedan oporavak
            </h1>
            <p className="text-xs leading-relaxed text-[#47554E]">
              Došlo je do privremene greške u prikazu ekrana. Tvoj dnevnik ulova, troškovi i
              sačuvana mesta su potpuno bezbedni.
            </p>
          </div>
          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-4 text-sm font-bold text-white hover:bg-[#0F3F2F]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Ponovo učitaj aplikaciju
            </button>
            <button
              type="button"
              disabled={this.state.clearing}
              onClick={this.handleClearCacheAndReload}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-4 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC] disabled:opacity-60"
            >
              <Trash2 className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
              {this.state.clearing
                ? 'Čistim keš...'
                : 'Očisti keš i osveži (čuva dnevnik)'}
            </button>
          </div>
        </div>
      </div>
    );
  }
}
