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
  selector: 'app-results-display',
  templateUrl: './results-display.component.html',
  styleUrl: './results-display.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule]
})
export class ResultsDisplayComponent implements OnInit {
  formData = signal<FormData | null>(null);
  csvData = signal<CsvRecord[]>([]);
  parsingState = signal<ParsingState>({ status: 'idle' });

  private csvParsingStore = inject(CsvParsingStore);
  private router = inject(Router);


  ngOnInit(): void {
    this.loadFormData();
    this.loadCsvData();
  }

  private loadFormData(): void {
    const storedFormData = sessionStorage.getItem('formData');
    if (storedFormData) {
      this.formData.set(JSON.parse(storedFormData));
    } else {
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
      this.router.navigate(['/register']);
    }
  }

  backToForm(): void {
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

//@TODO ADD UNIT TEST
//@TODO MOVE MOVE FROM SESSION SOTRE FORM DATA TO PAR
