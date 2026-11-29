import { Component, inject, signal } from '@angular/core';
import { SharedService } from '@mf-tutorial/shared-service';
import { ActivatedRoute } from '@angular/router';

@Component({
  imports: [],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly standalone = !inject(ActivatedRoute, { optional: true })?.snapshot.routeConfig;
  protected readonly shared = inject(SharedService);
  protected readonly title = signal('Flights');
}
