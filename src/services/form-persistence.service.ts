import { Injectable, signal } from '@angular/core';

export interface PersistedFormData {
  firstName?: string;
  lastName?: string;
  email?: string;
  subscription?: string;
  password?: string;
  timestamp: number;
}

@Injectable({
  providedIn: 'root'
})
export class FormPersistenceService {
  private readonly STORAGE_KEY = 'airo_register_form_draft';
  private readonly MAX_AGE_HOURS = 24; // Auto-expire after 24 hours

  hasDraft = signal<boolean>(false);

  constructor() {
    this.checkForExistingDraft();
  }

  saveFormData(formData: Partial<PersistedFormData>): void {
    try {
      const dataToSave: PersistedFormData = {
        ...formData,
        timestamp: Date.now()
      };

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(dataToSave));
      this.hasDraft.set(true);
    } catch (error) {
      console.warn('Failed to save form data to localStorage:', error);
    }
  }


  loadFormData(): PersistedFormData | null {
    try {
      const savedData = localStorage.getItem(this.STORAGE_KEY);
      if (!savedData) {
        return null;
      }

      const parsedData: PersistedFormData = JSON.parse(savedData);

      if (this.isDataExpired(parsedData.timestamp)) {
        this.clearFormData();
        return null;
      }

      return parsedData;
    } catch (error) {
      console.warn('Failed to load form data from localStorage:', error);
      this.clearFormData();
      return null;
    }
  }

  clearFormData(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
      this.hasDraft.set(false);
    } catch (error) {
      console.warn('Failed to clear form data from localStorage:', error);
    }
  }

  shouldAutoSave(formData: any): boolean {
    // Only auto-save if there's meaningful data
    const hasData = formData.firstName?.trim() ||
                   formData.lastName?.trim() ||
                   formData.email?.trim() ||
                   formData.password?.trim();

    return !!hasData;
  }

  getFormPatchData(savedData: PersistedFormData): any {
    const patchData: any = {};

    if (savedData.firstName) patchData.firstName = savedData.firstName;
    if (savedData.lastName) patchData.lastName = savedData.lastName;
    if (savedData.email) patchData.email = savedData.email;
    if (savedData.subscription) patchData.subscription = savedData.subscription;
    if (savedData.password) patchData.password = savedData.password;

    return patchData;
  }

  private isDataExpired(timestamp: number): boolean {
    const maxAge = this.MAX_AGE_HOURS * 60 * 60 * 1000; // Convert to milliseconds
    return Date.now() - timestamp > maxAge;
  }

  private checkForExistingDraft(): void {
    const savedData = this.loadFormData();
    this.hasDraft.set(!!savedData);
  }

  getDraftAge(): string | null {
    const savedData = this.loadFormData();
    if (!savedData) return null;

    const ageMs = Date.now() - savedData.timestamp;
    const ageMinutes = Math.floor(ageMs / (1000 * 60));
    const ageHours = Math.floor(ageMinutes / 60);

    if (ageHours > 0) {
      return `${ageHours} hour${ageHours > 1 ? 's' : ''} ago`;
    } else if (ageMinutes > 0) {
      return `${ageMinutes} minute${ageMinutes > 1 ? 's' : ''} ago`;
    } else {
      return 'Just now';
    }
  }
}

//@TODO get rid of this magic numbers, add meaningfully constants
