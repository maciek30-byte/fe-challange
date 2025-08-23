import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegisterFormErrorSummary } from './register-form-error-summary';

describe('RegisterFormErrorSummary', () => {
  let component: RegisterFormErrorSummary;
  let fixture: ComponentFixture<RegisterFormErrorSummary>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterFormErrorSummary]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegisterFormErrorSummary);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
