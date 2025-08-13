import { Component, Input, forwardRef, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-file-upload',
  templateUrl: './file-upload.component.html',
  styleUrl: './file-upload.component.css',
  imports: [CommonModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FileUploadComponent),
      multi: true
    }
  ]
})
export class FileUploadComponent implements ControlValueAccessor {
  @Input() label = '';
  @Input() accept = '.csv';
  @Input() errorMessage = '';

  selectedFile = signal<File | null>(null);
  isDragOver = signal(false);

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
    this.selectedFile.set(file);
    this.onChange(file);
    this.onTouched();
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