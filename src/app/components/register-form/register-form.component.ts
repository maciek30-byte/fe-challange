import { Component, OnInit, computed, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { CommonModule } from '@angular/common';

import { TextInputComponent } from '../shared/base-text-input/text-input.component';
import { DropdownComponent, DropdownOption } from '../shared/base-dropdown/dropdown.component';
import { FileUploadComponent } from '../shared/base-file-upload/file-upload.component';
import { ModalComponent, ModalButton } from '../shared/modal/modal.component';
import { ErrorUtils, FormError, CustomValidators } from '../../utils/error.utils';

@Component({
  selector: 'app-register-form',
  templateUrl: './register-form.component.html',
  styleUrl: './register-form.component.css',
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    TextInputComponent, 
    DropdownComponent, 
    FileUploadComponent,
    ModalComponent
  ]
})
export class RegisterFormComponent implements OnInit {
  registerForm!: FormGroup;
  
  // Form state signals
  isFormDirty = signal(false);
  showFormErrors = signal(false);
  
  // Modal state signals
  showConfirmModal = signal(false);
  showErrorModal = signal(false);
  modalTitle = signal('');
  modalMessage = signal('');
  modalButtons = signal<ModalButton[]>([]);
  
  // Dropdown options
  subscriptionOptions: DropdownOption[] = [
    { value: 'basic', label: 'Basic' },
    { value: 'advanced', label: 'Advanced' },
    { value: 'pro', label: 'Pro' }
  ];
  
  // Field names for error messages
  fieldNames = {
    firstName: 'First Name',
    lastName: 'Last Name',
    email: 'Email Address',
    subscription: 'Subscription',
    password: 'Password',
    csvFile: 'CSV File'
  };
  
  // Computed signals for error handling
  formErrors = computed(() => {
    if (!this.showFormErrors()) return [];
    return ErrorUtils.getAllFormErrors(this.registerForm, this.fieldNames);
  });
  
  hasFormErrors = computed(() => this.formErrors().length > 0);

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initializeForm();
    this.setupFormChangeTracking();
  }

  private initializeForm(): void {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      subscription: ['advanced', [Validators.required]], // Default to Advanced
      password: ['', [
        Validators.required,
        Validators.minLength(8),
        CustomValidators.passwordStrength
      ]],
      csvFile: ['', [Validators.required, CustomValidators.csvFile]]
    });
  }

  private setupFormChangeTracking(): void {
    // Track form dirty state
    this.registerForm.valueChanges.subscribe(() => {
      this.isFormDirty.set(this.registerForm.dirty);
    });
    
    // Debounced validation for real-time error display
    this.registerForm.valueChanges
      .pipe(
        debounceTime(500),
        distinctUntilChanged()
      )
      .subscribe(() => {
        if (this.registerForm.touched && !this.showFormErrors()) {
          this.showFormErrors.set(true);
        }
      });
  }

  getFieldError(fieldName: string): string {
    const control = this.registerForm.get(fieldName);
    return ErrorUtils.getFieldErrorMessage(control, this.fieldNames[fieldName as keyof typeof this.fieldNames]);
  }

  onSubmit(): void {
    this.registerForm.markAllAsTouched();
    this.showFormErrors.set(true);
    
    if (this.registerForm.valid) {
      console.log('Form submitted:', this.registerForm.value);
      // Handle successful submission
      this.showSuccessMessage();
    } else {
      this.showSubmissionErrors();
    }
  }

  onClear(): void {
    if (this.isFormDirty()) {
      this.showClearConfirmation();
    } else {
      this.clearForm();
    }
  }

  private clearForm(): void {
    this.registerForm.reset();
    this.registerForm.patchValue({ subscription: 'advanced' }); // Reset to default
    this.showFormErrors.set(false);
    this.isFormDirty.set(false);
  }

  private showClearConfirmation(): void {
    this.modalTitle.set('Confirm Clear');
    this.modalMessage.set('Are you sure you want to discard all changes? This action cannot be undone.');
    this.modalButtons.set([
      {
        text: 'Cancel',
        type: 'secondary',
        action: () => this.showConfirmModal.set(false)
      },
      {
        text: 'Clear Form',
        type: 'danger',
        action: () => {
          this.clearForm();
          this.showConfirmModal.set(false);
        }
      }
    ]);
    this.showConfirmModal.set(true);
  }

  private showSubmissionErrors(): void {
    const errors = this.formErrors();
    this.modalTitle.set('Form Validation Error');
    this.modalMessage.set(ErrorUtils.formatErrorsForModal(errors));
    this.modalButtons.set([
      {
        text: 'OK',
        type: 'primary',
        action: () => this.showErrorModal.set(false)
      }
    ]);
    this.showErrorModal.set(true);
  }

  private showSuccessMessage(): void {
    this.modalTitle.set('Registration Successful');
    this.modalMessage.set('Your registration has been submitted successfully!');
    this.modalButtons.set([
      {
        text: 'OK',
        type: 'primary',
        action: () => {
          this.showErrorModal.set(false);
          this.clearForm();
        }
      }
    ]);
    this.showErrorModal.set(true);
  }

  onCloseModal(): void {
    this.showConfirmModal.set(false);
    this.showErrorModal.set(false);
  }
}