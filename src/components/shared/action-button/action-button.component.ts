import { Component, input, output, ChangeDetectionStrategy, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ButtonType = 'primary' | 'secondary' | 'danger';
export type ButtonElement = 'button' | 'submit';

@Component({
  selector: 'app-action-button',
  templateUrl: './action-button.component.html',
  styleUrl: './action-button.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule]
})
export class ActionButtonComponent {
  disabled = input<boolean>(false);
  @Input() type: ButtonType = 'primary';
  @Input() buttonType: ButtonElement = 'button';
  @Input() showSpinner: boolean = false;
  @Input() loadingText: string = 'Loading...';
  @Input() buttonLabel: string = 'Button';

  buttonClick = output<void>();

  onClick(): void {
    if (!this.disabled()) {
      this.buttonClick.emit();
    }
  }
}
