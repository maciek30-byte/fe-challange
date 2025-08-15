import { TestBed } from '@angular/core/testing';
import { CsvParsingStore, FormData } from './csv-parsing.store';

describe('CsvParsingStore', () => {
  let store: CsvParsingStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CsvParsingStore]
    });

    store = TestBed.inject(CsvParsingStore);
  });

  describe('submitFormData', () => {
    it('should store form data in state when submitting with valid worker', () => {
      const mockFile = new File(['test'], 'test.csv', { type: 'text/csv' });
      const formData: FormData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        subscription: 'advanced'
      };

      store.submitFormData(formData, mockFile);

      const state = store.state();
      expect(state.formData).toEqual(formData);
    });
  });

  describe('reset', () => {
    it('should reset state to idle', () => {
      store.reset();

      const state = store.state();
      expect(state.status).toBe('idle');
      expect(state.formData).toBeUndefined();
      expect(state.data).toBeUndefined();
      expect(state.error).toBeUndefined();
    });
  });
});