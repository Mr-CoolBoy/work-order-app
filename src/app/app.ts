import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TimelineComponent } from './components/timeline/timeline'; // <--- Import this!

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, TimelineComponent], // <--- Add to imports array
  templateUrl: './app.html',
  styleUrls: ['./app.scss']
})
export class AppComponent {
  // You can remove the injected service here if you aren't using it in app.component.ts anymore
}