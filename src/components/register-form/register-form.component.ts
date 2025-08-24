import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  Injector,
  OnInit,
  signal
} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Router} from '@angular/router';
import { takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {CommonModule} from '@angular/common';
import {TextInputComponent} from '../shared/base-text-input/text-input.component';
import {DropdownComponent} from '../shared/base-dropdown/dropdown.component';
import {CsvFileUploadComponent} from '../shared/csv-file-upload/csv-file-upload.component';
import {ModalButton, ModalComponent} from '../shared/modal/modal.component';
import {ErrorUtils} from '../../utils/error.utils';
import {CsvParsingStore} from '../../services/csv-parsing.store';
import {FormPersistenceService} from '../../services/form-persistence.service';
import {RegisterFormValidators} from './validators/register-form-validators';
import {RegisterFormControls} from './register-form.model';
import {FIELD_NAMES, SUBSCRIPTION_OPTIONS} from './const';
import {debounceTime, distinctUntilChanged, timer} from 'rxjs';
import {ErrorSummary} from './components/error-summary/error-summary';
import {Header} from './components/header/header';
import {ProcessingMessage} from './components/processing-message/processing-message';
import {ActionButtonComponent} from '../shared/action-button/action-button.component';
import {DraftNotificationComponent} from '../shared/draft-notification/draft-notification.component';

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
    ModalComponent,
    ErrorSummary,
    Header,
    ProcessingMessage,
    ActionButtonComponent,
    DraftNotificationComponent
  ]
})
export class RegisterFormComponent implements OnInit {
  registerForm!: FormGroup<RegisterFormControls>;
  isFormDirty = signal(false);
  showFieldErrors = signal(false);
  showFormLevelErrors = signal(false);
  currentlyTypingField = signal<string | null>(null);
  isProcessingCsv = signal(false);
  isDemoMode = signal(false);

  private formBuilder = inject(FormBuilder);
  private router = inject(Router);
  private csvParsingStore = inject(CsvParsingStore);
  private persistenceService = inject(FormPersistenceService);
  private injector = inject(Injector);
  private destroyRef = inject(DestroyRef);

  showDraftNotification = signal(false);
  draftAge = signal<string | null>(null);

  showConfirmModal = signal(false);
  modalTitle = signal('');
  modalMessage = signal('');
  modalButtons = signal<ModalButton[]>([]);
  readonly fieldNames = FIELD_NAMES;
  readonly dropDownOptions = SUBSCRIPTION_OPTIONS;

  formErrors = computed(() => {
    if (!this.showFormLevelErrors()) return [];
    return ErrorUtils.getAllFormErrors(this.registerForm, this.fieldNames);
  });

  hasFormErrors = computed(() => this.formErrors().length > 0);

  ngOnInit(): void {
    this.initializeForm();
    this.recoverDraftData();
    this.setupFormChangeTracking();
    this.setupAutoSave();
  }

  private initializeForm(): void {
    this.registerForm = this.formBuilder.group<RegisterFormControls>({
      firstName: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(3)]),
      lastName: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(3)]),
      email: this.formBuilder.nonNullable.control('', [Validators.required, Validators.email]),
      subscription: this.formBuilder.nonNullable.control('advanced', [Validators.required]),
      password: this.formBuilder.nonNullable.control('', [
        Validators.required,
        Validators.minLength(8),
        RegisterFormValidators.passwordStrength
      ]),
      csvFile: this.formBuilder.control<File | null>(null, [Validators.required, RegisterFormValidators.csvFile])
    });
  }

  private setupFormChangeTracking(): void {
    this.registerForm.valueChanges
      .pipe(debounceTime(800), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.isFormDirty.set(this.registerForm.dirty);
        this.currentlyTypingField.set(null);
        this.showFieldErrors.set(true);
      });

    Object.entries(this.registerForm.controls).forEach(([name, control]) => {
      control.valueChanges
        .pipe(distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
        .subscribe(() => this.currentlyTypingField.set(name));
    });
  }

  private recoverDraftData(): void {
    const savedData = this.persistenceService.loadFormData();
    if (savedData && this.persistenceService.shouldAutoSave(savedData)) {
      const patchData = this.persistenceService.getFormPatchData(savedData);
      this.registerForm.patchValue(patchData);
      this.draftAge.set(this.persistenceService.getDraftAge());
      this.showDraftNotification.set(true);

      timer(5000)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(() => this.showDraftNotification.set(false));
    }
  }

  private setupAutoSave(): void {
    this.registerForm.valueChanges
      .pipe(
        debounceTime(2000),
        distinctUntilChanged((prev, curr) =>
          prev.firstName === curr.firstName &&
          prev.lastName === curr.lastName &&
          prev.email === curr.email &&
          prev.subscription === curr.subscription &&
          prev.password === curr.password
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(formData => {
        if (this.persistenceService.shouldAutoSave(formData)) {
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
    if (this.currentlyTypingField() === fieldName) return '';
    if (!this.showFieldErrors()) return '';
    const control = this.registerForm.get(fieldName);
    return ErrorUtils.getFieldErrorMessage(control, this.fieldNames[fieldName as keyof typeof this.fieldNames]);
  }

  onSubmit(): void {
    this.markAllFieldsAsDirty();
    this.currentlyTypingField.set(null);
    this.showFormLevelErrors.set(true);
    this.showFieldErrors.set(true);

    if (this.registerForm.valid) {
      const formData = this.registerForm.value;
      const csvFile = this.registerForm.controls.csvFile.value as File | null;

      this.persistenceService.clearFormData();

      if (csvFile) {
        this.isProcessingCsv.set(true);
        this.csvParsingStore.submitFormData({
          firstName: formData.firstName!,
          lastName: formData.lastName!,
          email: formData.email!,
          subscription: formData.subscription!
        }, csvFile, this.isDemoMode());
      }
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
    this.registerForm.reset({ subscription: 'advanced' });
    this.showFieldErrors.set(false);
    this.showFormLevelErrors.set(false);
    this.currentlyTypingField.set(null);
    this.isFormDirty.set(false);
    this.persistenceService.clearFormData();
    this.showDraftNotification.set(false);
  }

  private showClearConfirmation(): void {
    this.modalTitle.set('Confirm Clear');
    this.modalMessage.set('Are you sure you want to discard all changes? This action cannot be undone.');
    this.modalButtons.set(this.CLEAR_CONFIRM_MODAL_BUTTONS);
    this.showConfirmModal.set(true);
  }

  onCloseModal(): void {
    this.showConfirmModal.set(false);
  }

  toggleDemoMode(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.isDemoMode.set(target.checked);
  }

  private csvParserEffect = effect(
    () => {
      const state = this.csvParsingStore.state();
      switch (state.status) {
        case 'completed':
          if (state.data) {
            this.isProcessingCsv.set(false);
            this.router.navigate(['/results']);
          }
          break;
        case 'error':
          this.isProcessingCsv.set(false);
          this.router.navigate(['/results']);
          break;
      }
    },
    { injector: this.injector }
  );

  private readonly CLEAR_CONFIRM_MODAL_BUTTONS: ModalButton[] = [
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
  ];
}
