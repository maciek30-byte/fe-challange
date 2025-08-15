import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RegisterFormComponent } from './register-form.component';
import { CsvParsingStore } from '../../services/csv-parsing.store';
import { FormPersistenceService } from '../../services/form-persistence.service';

describe('RegisterFormComponent - CSV Store Integration', () => {
  let component: RegisterFormComponent;
  let fixture: ComponentFixture<RegisterFormComponent>;
  let mockCsvParsingStore: jasmine.SpyObj<CsvParsingStore>;
  let mockPersistenceService: jasmine.SpyObj<FormPersistenceService>;

  beforeEach(async () => {
    const csvStoreSpy = jasmine.createSpyObj('CsvParsingStore', ['submitFormData', 'state', 'reset']);
    csvStoreSpy.state.and.returnValue({ status: 'idle' });

    const persistenceServiceSpy = jasmine.createSpyObj('FormPersistenceService', [
      'loadFormData', 'clearFormData', 'shouldAutoSave', 'saveFormData', 'getFormPatchData', 'getDraftAge'
    ]);
    persistenceServiceSpy.loadFormData.and.returnValue(null);
    persistenceServiceSpy.shouldAutoSave.and.returnValue(false);

    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [RegisterFormComponent, ReactiveFormsModule],
      providers: [
        { provide: CsvParsingStore, useValue: csvStoreSpy },
        { provide: FormPersistenceService, useValue: persistenceServiceSpy },
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterFormComponent);
    component = fixture.componentInstance;
    mockCsvParsingStore = TestBed.inject(CsvParsingStore) as jasmine.SpyObj<CsvParsingStore>;
    mockPersistenceService = TestBed.inject(FormPersistenceService) as jasmine.SpyObj<FormPersistenceService>;
    
    fixture.detectChanges();
  });

  describe('onSubmit', () => {
    beforeEach(() => {
      component.registerForm.patchValue({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        subscription: 'advanced',
        password: 'ValidPass123!',
        csvFile: new File(['test'], 'test.csv', { type: 'text/csv' })
      });
      component.registerForm.markAsDirty();
      component.registerForm.updateValueAndValidity();
    });

    it('should submit form data to CSV parsing store when form is valid', () => {
      component.onSubmit();

      expect(mockCsvParsingStore.submitFormData).toHaveBeenCalledWith(
        {
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
          subscription: 'advanced'
        },
        jasmine.any(File),
        false
      );
    });

    it('should clear form data from persistence service after submission', () => {
      component.onSubmit();

      expect(mockPersistenceService.clearFormData).toHaveBeenCalled();
    });

    it('should not submit when CSV file validation fails', () => {
      const invalidFile = new File(['test'], 'test.txt', { type: 'text/plain' });
      component.registerForm.patchValue({
        csvFile: invalidFile
      });
      component.registerForm.updateValueAndValidity();

      component.onSubmit();

      expect(mockCsvParsingStore.submitFormData).not.toHaveBeenCalled();
    });
  });
});