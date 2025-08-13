import { Component, Input, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { CommonModule } from '@angular/common';

export interface DropdownOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-dropdown',
  templateUrl: './dropdown.component.html',
  styleUrl: './dropdown.component.css',
  imports: [CommonModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DropdownComponent),
      multi: true
    }
  ]
})
export class DropdownComponent implements ControlValueAccessor {
  @Input() label = '';
  @Input() placeholder = 'Select an option';
  @Input() options: DropdownOption[] = [];
  @Input() errorMessage = '';
  disabled = input(false);

  value = signal('');
  isOpen = false;

  private onChange = (value: string) => {};
  private onTouched = () => {};

  writeValue(value: string): void {
    this.value.set(value || '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(): void {
    // Note: disabled state is now handled by the disabled signal
  }

  toggleDropdown(): void {
    if (!this.disabled()) {
      this.isOpen = !this.isOpen;
      if (this.isOpen) {
        this.onTouched();
      }
    }
  }

  selectOption(option: DropdownOption): void {
    this.value.set(option.value);
    this.onChange(this.value());
    this.isOpen = false;
  }

  closeDropdown(): void {
    this.isOpen = false;
  }

  getSelectedLabel(): string {
    const selectedOption = this.options.find(option => option.value === this.value());
    return selectedOption ? selectedOption.label : this.placeholder;
  }

  trackByValue(index: number, option: DropdownOption): string {
    return option.value;
  }
}
