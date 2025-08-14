import { Component, Input, forwardRef, signal, inject } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { CsvParsingStore } from '../../../services/csv-parsing.store';

@Component({
  selector: 'app-file-upload',
  templateUrl: './csv-file-upload.component.html',
  styleUrl: './csv-file-upload.component.css',
  imports: [CommonModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CsvFileUploadComponent),
      multi: true
    }
  ]
})
export class CsvFileUploadComponent implements ControlValueAccessor {
  @Input() label = '';
  @Input() accept = '.csv';
  @Input() errorMessage = '';
  @Input() maxSizeInMB = 10;

  selectedFile = signal<File | null>(null);
  isDragOver = signal(false);
  validationError = signal<string>('');

  private csvParsingStore = inject(CsvParsingStore);
  private onChange = (file: File | null) => {};
  private onTouched = () => {};

  writeValue(file: File | null): void {
    this.selectedFile.set(file);
  }

  registerOnChange(fn: (file: File | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(): void {
    // No disabled state for file upload
  }

  onFileSelect(event: Event): void {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0] || null;
    this.updateFile(file);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(true);
  }

  onDragLeave(): void {
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(false);
    const file = event.dataTransfer?.files[0] || null;
    this.updateFile(file);
  }

  removeFile(): void {
    this.updateFile(null);
  }

  private updateFile(file: File | null): void {
    this.validationError.set('');
    
    if (file) {
      const validationResult = this.validateFile(file);
      if (validationResult) {
        this.validationError.set(validationResult);
        this.selectedFile.set(null);
        this.onChange(null);
        this.onTouched();
        return;
      }
    }
    
    this.selectedFile.set(file);
    this.onChange(file);
    this.onTouched();
  }

  private validateFile(file: File): string | null {
    // Check file extension
    if (!file.name.toLowerCase().endsWith('.csv')) {
      return 'Please select a valid CSV file (.csv extension required)';
    }

    // Check file size
    const maxSizeInBytes = this.maxSizeInMB * 1024 * 1024;
    if (file.size > maxSizeInBytes) {
      return `File size too large. Maximum allowed size is ${this.maxSizeInMB}MB`;
    }

    // Check if file is empty
    if (file.size === 0) {
      return 'File is empty. Please select a valid CSV file';
    }

    return null;
  }

  processFile(): void {
    const file = this.selectedFile();
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const csvContent = e.target?.result as string;
      this.csvParsingStore.parseCSV(csvContent);
    };
    reader.readAsText(file);
  }

  getFileName(): string {
    const file = this.selectedFile();
    return file ? file.name : '';
  }

  getFileSize(): string {
    const file = this.selectedFile();
    if (!file) return '';

    const size = file.size;
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }
}
