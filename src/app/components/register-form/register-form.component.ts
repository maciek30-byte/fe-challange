import { Component, OnInit, computed, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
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
  showFieldErrors = signal(false); // For individual field errors (debounce)
  showFormLevelErrors = signal(false); // For form summary errors (submit only)
  currentlyTypingField = signal<string | null>(null); // Track which field user is currently typing in
  
  // Modal state signals (only for clear confirmation)
  showConfirmModal = signal(false);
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
    if (!this.showFormLevelErrors()) return []; // Only show on submit
    return ErrorUtils.getAllFormErrors(this.registerForm, this.fieldNames);
  });
  
  hasFormErrors = computed(() => this.formErrors().length > 0);
  
  // Computed signal to check if form can navigate (no errors when submitted)
  canNavigate = computed(() => {
    if (!this.registerForm) return false;
    return this.registerForm.valid;
  });

  constructor(
    private fb: FormBuilder,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.setupFormChangeTracking();
  }

  private initializeForm(): void {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(3)]],
      lastName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      subscription: ['advanced', [Validators.required]], // Default to Advanced
      password: ['', [
        Validators.required,
        Validators.minLength(8),
        CustomValidators.passwordStrength
      ]],
      csvFile: [''] // Temporarily no validation for CSV file
    });
  }

  private setupFormChangeTracking(): void {
    // Track form dirty state
    this.registerForm.valueChanges.subscribe(() => {
      this.isFormDirty.set(this.registerForm.dirty);
    });
    
    // Set up individual field change tracking
    Object.keys(this.registerForm.controls).forEach(fieldName => {
      const control = this.registerForm.get(fieldName);
      if (control) {
        control.valueChanges.subscribe(() => {
          // User started typing in this field
          this.currentlyTypingField.set(fieldName);
        });
        
        control.valueChanges
          .pipe(
            debounceTime(800),
            distinctUntilChanged()
          )
          .subscribe(() => {
            // User stopped typing in this field
            this.currentlyTypingField.set(null);
            this.showFieldErrors.set(true);
          });
      }
    });
  }

  getFieldError(fieldName: string): string {
    // Don't show errors if user is currently typing in this specific field
    if (this.currentlyTypingField() === fieldName) return '';
    
    // Only show errors after debounce validation has been triggered
    if (!this.showFieldErrors()) return '';
    
    const control = this.registerForm.get(fieldName);
    return ErrorUtils.getFieldErrorMessage(control, this.fieldNames[fieldName as keyof typeof this.fieldNames]);
  }

  onSubmit(): void {
    // Mark all fields as dirty so they get validated
    this.markAllFieldsAsDirty();
    
    // Clear currently typing state and show all errors on submit
    this.currentlyTypingField.set(null);
    this.showFormLevelErrors.set(true);
    this.showFieldErrors.set(true);
    
    if (this.registerForm.valid) {
      const formData = this.registerForm.value;
      console.log('Form submitted:', formData);
      
      // Navigate to summary page with form data
      this.router.navigate(['/summary'], {
        queryParams: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          subscription: formData.subscription
        }
      });
    } else {
      console.log('Form has errors - check the error summary above');
    }
  }

  private markAllFieldsAsDirty(): void {
    Object.keys(this.registerForm.controls).forEach(key => {
      this.registerForm.get(key)?.markAsDirty();
    });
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
    this.showFieldErrors.set(false);
    this.showFormLevelErrors.set(false);
    this.currentlyTypingField.set(null);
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

  // Removed modal error methods - using only error array now

  onCloseModal(): void {
    this.showConfirmModal.set(false);
  }
}