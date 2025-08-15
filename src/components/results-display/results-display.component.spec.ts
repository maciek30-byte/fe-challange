import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ResultsDisplayComponent } from './results-display.component';
import { CsvParsingStore, FormData, ParsingState } from '../../services/csv-parsing.store';

describe('ResultsDisplayComponent - CSV Store Integration', () => {
  let component: ResultsDisplayComponent;
  let fixture: ComponentFixture<ResultsDisplayComponent>;
  let mockCsvParsingStore: jasmine.SpyObj<CsvParsingStore>;
  let mockRouter: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    const csvStoreSpy = jasmine.createSpyObj('CsvParsingStore', ['state', 'reset']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [ResultsDisplayComponent],
      providers: [
        { provide: CsvParsingStore, useValue: csvStoreSpy },
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ResultsDisplayComponent);
    component = fixture.componentInstance;
    mockCsvParsingStore = TestBed.inject(CsvParsingStore) as jasmine.SpyObj<CsvParsingStore>;
    mockRouter = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  describe('loadData', () => {
    it('should load form data and CSV data from store when parsing is completed', () => {
      const formData: FormData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        subscription: 'advanced'
      };

      const csvData = [
        { Name: 'John', Surname: 'Doe', Age: 30, City: 'NYC', Address: '123 Main St' }
      ];

      const state: ParsingState = {
        status: 'completed',
        formData: formData,
        data: csvData
      };

      mockCsvParsingStore.state.and.returnValue(state);

      component.ngOnInit();

      expect(component.formData()).toEqual(formData);
      expect(component.csvData()).toEqual(csvData);
    });

    it('should navigate to register when no form data is available', () => {
      const state: ParsingState = {
        status: 'idle'
      };

      mockCsvParsingStore.state.and.returnValue(state);

      component.ngOnInit();

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/register']);
    });
  });

  describe('backToForm', () => {
    it('should reset CSV store and navigate to register', () => {
      component.backToForm();

      expect(mockCsvParsingStore.reset).toHaveBeenCalled();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/register']);
    });
  });
});