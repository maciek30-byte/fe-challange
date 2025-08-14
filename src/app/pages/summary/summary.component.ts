import { Component, OnInit, signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  subscription: string;
  csvFile?: File;
}

interface CsvRecord {
  name: string;
  surname: string;
  age: number;
  city: string;
  address: string;
}

@Component({
  selector: 'app-summary',
  templateUrl: './summary.component.html',
  styleUrl: './summary.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule]
})
export class SummaryComponent implements OnInit {
  formData = signal<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    subscription: ''
  });
  
  csvData = signal<CsvRecord[]>([]);
  
  subscriptionLabels: { [key: string]: string } = {
    'basic': 'Basic Plan',
    'advanced': 'Advanced Plan',
    'pro': 'Pro Plan'
  };

  private route = inject(ActivatedRoute);
  private router = inject(Router);

  constructor() {}

  ngOnInit(): void {
    this.loadFormData();
    this.loadMockCsvData();
  }

  private loadFormData(): void {
    this.route.queryParams.subscribe(params => {
      this.formData.set({
        firstName: params['firstName'] || '',
        lastName: params['lastName'] || '',
        email: params['email'] || '',
        subscription: params['subscription'] || ''
      });
    });
  }

  private loadMockCsvData(): void {
    // Mock CSV data as requested
    const mockData: CsvRecord[] = [
      {
        name: 'John',
        surname: 'Doe',
        age: 25,
        city: 'London',
        address: '5 Main Street'
      },
      {
        name: 'Jane',
        surname: 'Doe',
        age: 28,
        city: 'London',
        address: '15 London Street'
      }
    ];
    
    this.csvData.set(mockData);
  }

  getSubscriptionLabel(): string {
    return this.subscriptionLabels[this.formData().subscription] || this.formData().subscription;
  }

  goBack(): void {
    this.router.navigate(['/register']);
  }
}