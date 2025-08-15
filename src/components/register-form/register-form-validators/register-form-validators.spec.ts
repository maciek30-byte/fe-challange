import { FormControl } from '@angular/forms';
import { RegisterFormValidators } from './register-form-validators';

describe('RegisterFormValidators', () => {
  describe('csvFile', () => {
    it('should return null for valid CSV file with correct MIME type', () => {
      const file = new File(['test'], 'test.csv', { type: 'text/csv' });
      const control = new FormControl(file);
      const result = RegisterFormValidators.csvFile(control);
      
      expect(result).toBeNull();
    });

    it('should return null for valid CSV file with .csv extension', () => {
      const file = new File(['test'], 'test.csv', { type: 'application/octet-stream' });
      const control = new FormControl(file);
      const result = RegisterFormValidators.csvFile(control);
      
      expect(result).toBeNull();
    });

    it('should return error for invalid file type', () => {
      const file = new File(['test'], 'test.txt', { type: 'text/plain' });
      const control = new FormControl(file);
      const result = RegisterFormValidators.csvFile(control);
      
      expect(result).toEqual({ invalidFileType: true });
    });

    it('should return null for null value', () => {
      const control = new FormControl(null);
      const result = RegisterFormValidators.csvFile(control);
      
      expect(result).toBeNull();
    });
  });

  describe('passwordStrength', () => {
    it('should return null for valid password with letter and special character', () => {
      const control = new FormControl('ValidPass123!');
      const result = RegisterFormValidators.passwordStrength(control);
      
      expect(result).toBeNull();
    });

    it('should return error for password without special character', () => {
      const control = new FormControl('ValidPass123');
      const result = RegisterFormValidators.passwordStrength(control);
      
      expect(result).toEqual({ pattern: true });
    });

    it('should return error for password without letter', () => {
      const control = new FormControl('123456!@#');
      const result = RegisterFormValidators.passwordStrength(control);
      
      expect(result).toEqual({ pattern: true });
    });

    it('should return null for null value', () => {
      const control = new FormControl(null);
      const result = RegisterFormValidators.passwordStrength(control);
      
      expect(result).toBeNull();
    });
  });
});