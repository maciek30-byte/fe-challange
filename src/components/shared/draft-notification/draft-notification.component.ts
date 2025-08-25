import { Component, input, output, ChangeDetectionStrategy, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-draft-notification',
  templateUrl: './draft-notification.component.html',
  styleUrl: './draft-notification.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule]
})
export class DraftNotificationComponent {
  @Input() title: string = 'Data restored';
  @Input() subtitle?: string;
  isVisible = input<boolean>(false);
  
  dismiss = output<void>();

  onDismiss(): void {
    this.dismiss.emit();
  }
}