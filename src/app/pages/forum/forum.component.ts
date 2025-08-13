import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TextInputComponent } from '../../components/shared/base-text-input/text-input.component';
import { DropdownComponent, DropdownOption } from '../../components/shared/base-dropdown/dropdown.component';

@Component({
  selector: 'app-forum',
  templateUrl: './forum.component.html',
  styleUrl: './forum.component.css',
  imports: [ReactiveFormsModule, TextInputComponent, DropdownComponent]
})
export class ForumComponent {
  forumForm: FormGroup;

  subscriptionOptions: DropdownOption[] = [
    { value: 'basic', label: 'Basic Plan' },
    { value: 'premium', label: 'Premium Plan' },
    { value: 'pro', label: 'Pro Plan' },
    { value: 'enterprise', label: 'Enterprise Plan' }
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router
  ) {
    this.forumForm = this.fb.group({
      firstName: [''],
      lastName: [''],
      email: [''],
      subscription: [''],
      password: ['']
    });
  }

  onSubmit(): void {
    if (this.forumForm.valid) {
      const formData = this.forumForm.value;

      this.router.navigate(['/results'], {
        queryParams: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          subscription: formData.subscription,
          password: formData.password
        }
      });
    }
  }

  clearForm(): void {
    this.forumForm.reset();
  }
}
