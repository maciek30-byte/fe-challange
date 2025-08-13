import { Component, EventEmitter, Input, Output } from '@angular/core';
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
  imports: [CommonModule]
})
export class ModalComponent {
  @Input() isOpen = false;
  @Input() title = '';
  @Input() message = '';
  @Input() buttons: ModalButton[] = [];
  @Input() type: 'info' | 'warning' | 'error' | 'confirm' = 'info';
  
  @Output() closeModal = new EventEmitter<void>();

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