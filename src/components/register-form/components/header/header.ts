import {Component, input, output} from '@angular/core';

@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header {
  isDemoMode = input.required<boolean>()
  toggleDemoMode = output<Event>()

  onToggleDemoMode(event: Event){
    this.toggleDemoMode.emit(event)
  }

}
