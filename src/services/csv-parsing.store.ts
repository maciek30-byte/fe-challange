import { Injectable, signal, DestroyRef, inject } from '@angular/core';
import { CsvRecord, WorkerResponse } from '../workers/csv-parser.worker';

export interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  subscription: string;
}

export interface ParsingState {
  status: 'idle' | 'parsing_started' | 'parsing' | 'completed' | 'error';
  data?: CsvRecord[];
  formData?: FormData;
  error?: string;
}

//@TODO Should be consider if we need it in whole app scope, maybe local component scope will be better fit if requirements are final

@Injectable({
  providedIn: 'root'
})
export class CsvParsingStore {
  private worker?: Worker;
  private _state = signal<ParsingState>({ status: 'idle' });

  readonly state = this._state.asReadonly();

  private destroyRef = inject(DestroyRef);

  constructor() {
    this.initializeWorker();

    this.destroyRef.onDestroy(() => {
      if (this.worker) {
        this.worker.terminate();
      }
    });
  }

  private initializeWorker(): void {
    if (typeof Worker !== 'undefined') {
      this.worker = new Worker(new URL('../workers/csv-parser.worker', import.meta.url));
      this.worker.addEventListener('message', this.handleWorkerMessage.bind(this));
      this.worker.addEventListener('error', this.handleWorkerError.bind(this));
    }
  }

  private handleWorkerMessage(event: MessageEvent<WorkerResponse>): void {
    const data = event.data;
    const currentState = this._state();

    switch (data.type) {
      case 'PARSING_STARTED':
        this._state.set({
          status: 'parsing_started',
          data: undefined,
          formData: currentState.formData,
          error: undefined
        });
        break;

      case 'PARSING':
        this._state.set({
          status: 'parsing',
          data: undefined,
          formData: currentState.formData,
          error: undefined
        });
        break;

      case 'PARSING_COMPLETED':
        this._state.set({
          status: 'completed',
          data: data.data,
          formData: currentState.formData,
          error: undefined
        });
        break;

      case 'PARSING_ERROR':
        this._state.set({
          status: 'error',
          data: undefined,
          formData: currentState.formData,
          error: data.error
        });
        break;
    }
  }

  private handleWorkerError(_error: ErrorEvent): void {
    const currentState = this._state();
    this._state.set({
      status: 'error',
      data: undefined,
      formData: currentState.formData,
      error: 'Web Worker error occurred'
    });
  }

  submitFormData(formData: FormData, file: File, demoMode: boolean = false): void {
    if (!this.worker) {
      this._state.set({
        status: 'error',
        data: undefined,
        formData: undefined,
        error: 'Web Worker not available'
      });
      return;
    }

    this._state.set({ 
      status: 'idle',
      formData: formData
    });

    const reader = new FileReader();

    reader.onload = (event) => {
      const csvContent = event.target?.result as string;
      if (csvContent) {
        this.worker!.postMessage({
          type: 'PARSE_CSV',
          data: csvContent,
          demoMode: demoMode
        });
      } else {
        this._state.set({
          status: 'error',
          data: undefined,
          formData: formData,
          error: 'Failed to read file content'
        });
      }
    };

    reader.onerror = () => {
      this._state.set({
        status: 'error',
        data: undefined,
        formData: formData,
        error: 'Error reading file'
      });
    };

    reader.readAsText(file);
  }
  reset(): void {
    this._state.set({ status: 'idle' });
  }
}
