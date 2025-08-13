import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  subscription: string;
  password: string;
}

@Component({
  selector: 'app-results',
  templateUrl: './results.component.html',
  styleUrl: './results.component.css',
  imports: [CommonModule]
})
export class ResultsComponent implements OnInit {
  formData: FormData = {
    firstName: '',
    lastName: '',
    email: '',
    subscription: '',
    password: ''
  };

  tableData: { field: string; value: string }[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.formData = {
        firstName: params['firstName'] || '',
        lastName: params['lastName'] || '',
        email: params['email'] || '',
        subscription: params['subscription'] || '',
        password: params['password'] || ''
      };
      
      this.tableData = [
        { field: 'First Name', value: this.formData.firstName },
        { field: 'Last Name', value: this.formData.lastName },
        { field: 'Email', value: this.formData.email },
        { field: 'Subscription', value: this.getSubscriptionLabel(this.formData.subscription) },
        { field: 'Password', value: this.maskPassword(this.formData.password) }
      ];
    });
  }

  private getSubscriptionLabel(value: string): string {
    const subscriptions: { [key: string]: string } = {
      'basic': 'Basic Plan',
      'premium': 'Premium Plan',
      'pro': 'Pro Plan',
      'enterprise': 'Enterprise Plan'
    };
    return subscriptions[value] || value;
  }

  private maskPassword(password: string): string {
    return password ? '•'.repeat(password.length) : '';
  }

  goBack(): void {
    this.router.navigate(['/forum']);
  }
}