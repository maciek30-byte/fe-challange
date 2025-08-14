import { Component, input, inject, Input, ChangeDetectionStrategy, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CsvParsingStore } from '../../../services/csv-parsing.store';

@Component({
  selector: 'app-spinner',
  templateUrl: './spinner.component.html',
  styleUrl: './spinner.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule]
})
export class SpinnerComponent {
  message = input('Processing...');
  @Input() size: 'small' | 'medium' | 'large' = 'medium';
  
  private csvParsingStore = inject(CsvParsingStore);
  
  isVisible = computed(() => {
    const status = this.csvParsingStore.state().status;
    return status === 'parsing_started' || status === 'parsing';
  });
  
  currentMessage = computed(() => {
    const status = this.csvParsingStore.state().status;
    if (status === 'parsing_started') {
      return 'Starting CSV parsing...';
    } else if (status === 'parsing') {
      return 'Parsing CSV data...';
    }
    return this.message();
  });
}