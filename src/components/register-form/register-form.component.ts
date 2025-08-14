import {ChangeDetectionStrategy, Component, computed, effect, inject, OnInit, signal} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Router} from '@angular/router';
import {debounceTime, distinctUntilChanged} from 'rxjs/operators';
import {CommonModule} from '@angular/common';

import {TextInputComponent} from '../shared/base-text-input/text-input.component';
import {DropdownComponent, DropdownOption} from '../shared/base-dropdown/dropdown.component';
import {CsvFileUploadComponent} from '../shared/csv-file-upload/csv-file-upload.component';
import {ModalButton, ModalComponent} from '../shared/modal/modal.component';
import { ErrorUtils} from '../../utils/error.utils';
import {CsvParsingStore} from '../../services/csv-parsing.store';
import {FormPersistenceService} from '../../services/form-persistence.service';
import {RegisterFormValidators} from './register-form-validators/register-form-validators';

@Component({
  selector: 'app-register-form',
  templateUrl: './register-form.component.html',
  styleUrl: './register-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TextInputComponent,
    DropdownComponent,
    CsvFileUploadComponent,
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
  isProcessingCsv = signal(false); // Track CSV parsing status
  isDemoMode = signal(false); // Toggle for demo delay mode

  // Services - inject first
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private csvParsingStore = inject(CsvParsingStore);
  private persistenceService = inject(FormPersistenceService);

  // Draft persistence signals
  hasDraft = this.persistenceService.hasDraft;
  showDraftNotification = signal(false);
  draftAge = signal<string | null>(null);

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

  constructor() {
    // Reactive effect for CSV parsing state - no polling needed!
    effect(() => {
      const state = this.csvParsingStore.state();

      switch (state.status) {
        case 'completed':
          if (state.data) {
            console.log('CSV parsing completed, navigating to results...');
            this.isProcessingCsv.set(false);
            this.router.navigate(['/results']);
          }
          break;
        case 'error':
          console.error('CSV parsing error:', state.error);
          this.isProcessingCsv.set(false);
          // Could show user-friendly error message here
          break;
      }
    });
  }

  ngOnInit(): void {
    this.initializeForm();
    this.recoverDraftData();
    this.setupFormChangeTracking();
    this.setupAutoSave();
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
        RegisterFormValidators.passwordStrength
      ]],
      csvFile: ['', [Validators.required]] // CSV file is required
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

  private recoverDraftData(): void {
    const savedData = this.persistenceService.loadFormData();
    if (savedData) {
      const patchData = this.persistenceService.getFormPatchData(savedData);
      this.registerForm.patchValue(patchData);

      // Show notification about recovered draft
      this.draftAge.set(this.persistenceService.getDraftAge());
      this.showDraftNotification.set(true);

      // Auto-hide notification after 5 seconds
      setTimeout(() => {
        this.showDraftNotification.set(false);
      }, 5000);
    }
  }

  private setupAutoSave(): void {
    // Auto-save form data with debounce to avoid excessive saves
    this.registerForm.valueChanges
      .pipe(
        debounceTime(2000), // Wait 2 seconds after user stops typing
        distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b))
      )
      .subscribe(formData => {
        if (this.persistenceService.shouldAutoSave(formData)) {
          // Don't save the CSV file - only text fields
          const dataToSave = {
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            subscription: formData.subscription,
            password: formData.password
          };
          this.persistenceService.saveFormData(dataToSave);
        }
      });
  }

  dismissDraftNotification(): void {
    this.showDraftNotification.set(false);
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
      const csvFile = formData.csvFile as File;

      console.log('Form submitted:', formData);
      console.log('Starting CSV parsing...');

      // Store form data for later use
      sessionStorage.setItem('formData', JSON.stringify({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        subscription: formData.subscription
      }));

      // Clear persisted draft since form is successfully submitted
      this.persistenceService.clearFormData();

      // Start CSV parsing with WebWorker - store handles file reading
      if (csvFile) {
        this.isProcessingCsv.set(true);
        this.csvParsingStore.parseFile(csvFile, this.isDemoMode());
        // Effect will automatically handle state changes - no polling needed!
      }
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

    // Clear persisted draft
    this.persistenceService.clearFormData();
    this.showDraftNotification.set(false);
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

  toggleDemoMode(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.isDemoMode.set(target.checked);
  }
}
