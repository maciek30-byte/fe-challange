import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegisterFormHeader } from './register-form-header';

describe('RegisterFormHeader', () => {
  let component: RegisterFormHeader;
  let fixture: ComponentFixture<RegisterFormHeader>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterFormHeader]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegisterFormHeader);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
