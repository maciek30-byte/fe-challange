import {FormControl} from '@angular/forms';
import {DropdownOption} from '../shared/base-dropdown/dropdown.component';

type SubscriptionType = 'basic' | 'advanced' | 'pro'

export interface RegisterFormValue {
  firstName: string;
  lastName: string;
  email: string;
  subscription: SubscriptionType
  password: string;
  csvFile: File | null;
}

export interface RegisterFormControls {
  firstName: FormControl<string>;
  lastName: FormControl<string>;
  email: FormControl<string>;
  subscription: FormControl<RegisterFormValue['subscription']>;
  password: FormControl<string>;
  csvFile: FormControl<File | null>
}

export const SUBSCRIPTION_OPTIONS: DropdownOption[] = [
  { value: 'basic', label: 'Basic' },
  { value: 'advanced', label: 'Advanced' },
  { value: 'pro', label: 'Pro' }
];
