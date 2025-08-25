import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcessingMessage } from './processing-message';

describe('ProcessingMessage', () => {
  let component: ProcessingMessage;
  let fixture: ComponentFixture<ProcessingMessage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProcessingMessage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProcessingMessage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
