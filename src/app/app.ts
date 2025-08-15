import {Component, signal, ChangeDetectionStrategy} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {SpinnerComponent} from '../components/shared/spinner/spinner.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SpinnerComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App {
  protected readonly title = signal('Airo-interview');
}
