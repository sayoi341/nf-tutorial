import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SharedService {
  private readonly value = signal(0);
  readonly count = this.value.asReadonly();

  increment(): void {
    this.value.update((count) => count + 1);
  }
}
