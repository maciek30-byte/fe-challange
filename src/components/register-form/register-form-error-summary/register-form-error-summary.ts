import {Component, input} from '@angular/core';
import {FormError} from '../../../utils/error.utils';

@Component({
  selector: 'app-register-form-error-summary',
  imports: [],
  templateUrl: './register-form-error-summary.html',
  styleUrl: './register-form-error-summary.css'
})
export class RegisterFormErrorSummary {
  hasErrors = input.required<boolean>()
  formErrors = input.required<FormError[]>()
}
