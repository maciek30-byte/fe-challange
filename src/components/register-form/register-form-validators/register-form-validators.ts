import {AbstractControl, ValidationErrors} from '@angular/forms';

export class RegisterFormValidators {
  static csvFile(control: AbstractControl): ValidationErrors | null {
    const file = control.value as File;

    if (!file) return null;

    const validTypes = ['text/csv', 'application/csv'];
    const validExtension = file.name.toLowerCase().endsWith('.csv');

    if (!validTypes.includes(file.type) && !validExtension) {
      return { invalidFileType: true };
    }

    return null;
  }

  static passwordStrength(control: AbstractControl): ValidationErrors | null {
    const value = control.value;

    if (!value) return null;

    const hasLetter = /[a-zA-Z]/.test(value);
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value);

    if (!hasLetter || !hasSpecialChar) {
      return { pattern: true };
    }

    return null;
  }
}
