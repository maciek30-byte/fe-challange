import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ResultsDisplayComponent } from '../../components/results-display/results-display.component';

@Component({
  selector: 'app-results-page',
  templateUrl: './results.component.page.html',
  styleUrl: './results.component.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ResultsDisplayComponent]
})
export class ResultsComponentPage {
  // This page component wraps the ResultsDisplayComponent
  // following the consistent pages pattern
}
