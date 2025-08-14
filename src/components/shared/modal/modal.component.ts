import { Component, input, output, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ModalButton {
  text: string;
  type: 'primary' | 'secondary' | 'danger';
  action: () => void;
}

@Component({
  selector: 'app-modal',
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule]
})
export class ModalComponent {
  isOpen = input(false);
  title = input('');
  message = input('');
  buttons = input<ModalButton[]>([]);
  @Input() type: 'info' | 'warning' | 'error' | 'confirm' = 'info';
  
  closeModal = output<void>();

  onBackdropClick(): void {
    this.closeModal.emit();
  }

  onButtonClick(button: ModalButton): void {
    button.action();
    this.closeModal.emit();
  }

  getIcon(): string {
    switch (this.type) {
      case 'warning':
        return '⚠️';
      case 'error':
        return '❌';
      case 'confirm':
        return '❓';
      default:
        return 'ℹ️';
    }
  }
}