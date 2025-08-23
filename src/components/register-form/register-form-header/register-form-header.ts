import {Component, input, output} from '@angular/core';

@Component({
  selector: 'app-register-form-header',
  imports: [],
  templateUrl: './register-form-header.html',
  styleUrl: './register-form-header.css'
})
export class RegisterFormHeader {
  isDemoMode = input.required<boolean>()
  toggleDemoMode = output<Event>()

  onToggleDemoMode(event: Event){
    this.toggleDemoMode.emit(event)
  }

}
