import {Component, Input} from '@angular/core';

@Component({
  selector: 'app-processing-message',
  imports: [],
  templateUrl: './processing-message.html',
  styleUrl: './processing-message.css'
})
export class ProcessingMessage {
  @Input({required: true}) title: string = ''
  @Input({required: true}) subtitle = ""

}
