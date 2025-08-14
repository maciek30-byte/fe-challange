import { Injectable, signal } from '@angular/core';
import { CsvRecord } from '../workers/csv-parser.worker';

export interface ParsingState {
  status: 'idle' | 'parsing_started' | 'parsing' | 'completed' | 'error';
  data?: CsvRecord[];
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CsvParsingStore {
  private worker?: Worker;
  private _state = signal<ParsingState>({ status: 'idle' });

  readonly state = this._state.asReadonly();

  constructor() {
    this.initializeWorker();
  }

  private initializeWorker(): void {
    if (typeof Worker !== 'undefined') {
      this.worker = new Worker(new URL('../workers/csv-parser.worker', import.meta.url));
      this.worker.addEventListener('message', this.handleWorkerMessage.bind(this));
      this.worker.addEventListener('error', this.handleWorkerError.bind(this));
    }
  }

  private handleWorkerMessage(event: MessageEvent): void {
    const { type, data, error } = event.data;

    switch (type) {
      case 'PARSING_STARTED':
        this._state.set({
          status: 'parsing_started',
          data: undefined,
          error: undefined
        });
        break;

      case 'PARSING':
        this._state.set({
          status: 'parsing',
          data: undefined,
          error: undefined
        });
        break;
      
      case 'PARSING_COMPLETED':
        this._state.set({
          status: 'completed',
          data: data,
          error: undefined
        });
        break;
      
      case 'PARSING_ERROR':
        this._state.set({
          status: 'error',
          data: undefined,
          error: error
        });
        break;
    }
  }

  private handleWorkerError(error: ErrorEvent): void {
    this._state.set({
      status: 'error',
      data: undefined,
      error: 'Web Worker error occurred'
    });
  }

  parseCSV(csvContent: string, demoMode: boolean = false): void {
    if (!this.worker) {
      this._state.set({
        status: 'error',
        data: undefined,
        error: 'Web Worker not available'
      });
      return;
    }

    this.worker.postMessage({
      type: 'PARSE_CSV',
      data: csvContent,
      demoMode: demoMode
    });
  }

  reset(): void {
    this._state.set({ status: 'idle' });
  }

  ngOnDestroy(): void {
    if (this.worker) {
      this.worker.terminate();
    }
  }
}