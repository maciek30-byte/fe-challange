import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RegisterFormComponent } from '../../components/register-form/register-form.component';

@Component({
  selector: 'app-register-page',
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RegisterFormComponent]
})
export class RegisterPageComponent {
  // This page component wraps the RegisterFormComponent
  // following the consistent pages pattern
}