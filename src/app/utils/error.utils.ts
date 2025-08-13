import { AbstractControl, ValidationErrors, FormGroup } from '@angular/forms';

export interface FormError {
  field: string;
  message: string;
}

export class ErrorUtils {
  static getFieldErrorMessage(control: AbstractControl | null, fieldName: string): string {
    if (!control || !control.errors || !control.touched) {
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
      
      if (control && control.errors && control.touched) {
        const errorMessage = this.getFieldErrorMessage(control, fieldName);
        if (errorMessage) {
          errors.push({ field: key, message: errorMessage });
        }
      }
    });
    
    return errors;
  }

  static formatErrorsForModal(errors: FormError[]): string {
    if (errors.length === 0) return '';
    
    if (errors.length === 1) {
      return errors[0].message;
    }
    
    return `Please fix the following errors:\n${errors.map(error => `• ${error.message}`).join('\n')}`;
  }
}

// Custom validators
export class CustomValidators {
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
    
    // At least one letter and one special character
    const hasLetter = /[a-zA-Z]/.test(value);
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value);
    
    if (!hasLetter || !hasSpecialChar) {
      return { pattern: true };
    }
    
    return null;
  }
}