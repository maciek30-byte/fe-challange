import { Component, OnInit, signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CsvParsingStore, ParsingState } from '../../services/csv-parsing.store';
import { CsvRecord } from '../../workers/csv-parser.worker';

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  subscription: string;
}

@Component({
  selector: 'app-results',
  templateUrl: './results.component.html',
  styleUrl: './results.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule]
})
export class ResultsComponent implements OnInit {
  formData = signal<FormData | null>(null);
  csvData = signal<CsvRecord[]>([]);
  parsingState = signal<ParsingState>({ status: 'idle' });

  private csvParsingStore = inject(CsvParsingStore);
  private router = inject(Router);

  constructor() {}

  ngOnInit(): void {
    this.loadFormData();
    this.loadCsvData();
  }

  private loadFormData(): void {
    const storedFormData = sessionStorage.getItem('formData');
    if (storedFormData) {
      this.formData.set(JSON.parse(storedFormData));
    } else {
      // If no form data, redirect back to register
      this.router.navigate(['/register']);
    }
  }

  private loadCsvData(): void {
    const state = this.csvParsingStore.state();
    this.parsingState.set(state);
    
    if (state.status === 'completed' && state.data) {
      this.csvData.set(state.data);
    } else if (state.status === 'error') {
      console.error('CSV parsing error:', state.error);
    } else {
      // If parsing not completed, redirect back to register
      this.router.navigate(['/register']);
    }
  }

  backToForm(): void {
    // Clear stored data and go back to form
    sessionStorage.removeItem('formData');
    this.csvParsingStore.reset();
    this.router.navigate(['/register']);
  }

  getObjectKeys(obj: CsvRecord): string[] {
    return Object.keys(obj);
  }

  getRecordValue(record: CsvRecord, key: string): string | number {
    return record[key as keyof CsvRecord];
  }
}