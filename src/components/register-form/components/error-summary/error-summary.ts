import {Component, input} from '@angular/core';
import {FormError} from '../../../../utils/error.utils';

@Component({
  selector: 'app-error-summary',
  imports: [],
  templateUrl: './error-summary.html',
  styleUrl: './error-summary.css'
})
export class ErrorSummary {
  hasErrors = input.required<boolean>()
  formErrors = input.required<FormError[]>()
}
