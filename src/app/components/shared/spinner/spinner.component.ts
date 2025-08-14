import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CsvParsingStore } from '../../../services/csv-parsing.store';

@Component({
  selector: 'app-spinner',
  templateUrl: './spinner.component.html',
  styleUrl: './spinner.component.css',
  imports: [CommonModule]
})
export class SpinnerComponent {
  @Input() message = 'Processing...';
  @Input() size: 'small' | 'medium' | 'large' = 'medium';
  
  private csvParsingStore = inject(CsvParsingStore);
  
  get isVisible() {
    const status = this.csvParsingStore.state().status;
    return status === 'parsing_started' || status === 'parsing';
  }
  
  get currentMessage() {
    const status = this.csvParsingStore.state().status;
    if (status === 'parsing_started') {
      return 'Starting CSV parsing...';
    } else if (status === 'parsing') {
      return 'Parsing CSV data...';
    }
    return this.message;
  }
}