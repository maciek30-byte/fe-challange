import { AbstractControl, ValidationErrors, FormGroup } from '@angular/forms';

export interface FormError {
  field: string;
  message: string;
}

export class ErrorUtils {
  static getFieldErrorMessage(control: AbstractControl | null, fieldName: string): string {
    if (!control || !control.errors || !control.dirty) {
      return '';
    }

    const errors = control.errors;

    if (errors['required']) {
      return `${fieldName} is required.`;
    }

    if (errors['email']) {
      return 'Please enter a valid email address.';
    }

    if (errors['minlength']) {
      const requiredLength = errors['minlength'].requiredLength;
      return `${fieldName} must be at least ${requiredLength} characters long.`;
    }

    if (errors['pattern']) {
      if (fieldName.toLowerCase().includes('password')) {
        return 'Password must contain at least one letter and one special character.';
      }
      return `${fieldName} format is invalid.`;
    }

    if (errors['invalidFileType']) {
      return 'Only CSV files are allowed.';
    }

    return `${fieldName} is invalid.`;
  }

  static getAllFormErrors(form: FormGroup, fieldNames: { [key: string]: string }): FormError[] {
    const errors: FormError[] = [];

    if (!form) return errors;

    Object.keys(form.controls).forEach(key => {
      const control = form.get(key);
      const fieldName = fieldNames[key] || key;

      if (control && control.errors && control.dirty) {
        const errorMessage = this.getFieldErrorMessage(control, fieldName);
        if (errorMessage) {
          errors.push({ field: key, message: errorMessage });
        }
      }
    });

    return errors;
  }
}
