import { Component, inject, signal } from '@angular/core';
import { SharedService } from '@mf-tutorial/shared-service';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly shared = inject(SharedService);
  protected readonly title = signal('The federation workspace');
}
