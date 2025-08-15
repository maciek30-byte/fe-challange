import {DropdownOption} from '../shared/base-dropdown/dropdown.component';

export const FIELD_NAMES = {
  firstName: 'First Name',
  lastName: 'Last Name',
  email: 'Email Address',
  subscription: 'Subscription',
  password: 'Password',
  csvFile: 'CSV File'
};

export const SUBSCRIPTION_OPTIONS: DropdownOption[] = [
  { value: 'basic', label: 'Basic' },
  { value: 'advanced', label: 'Advanced' },
  { value: 'pro', label: 'Pro' }
];
