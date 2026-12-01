import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [AsyncPipe],
  template: `
    @if (toast.message$ | async; as message) {
      <div
        role="status"
        aria-live="polite"
        class="fixed right-4 top-4 z-50 max-w-sm rounded border px-4 py-3 shadow-lg"
        [class.border-red-300]="message.kind === 'error'"
        [class.bg-red-50]="message.kind === 'error'"
        [class.text-red-800]="message.kind === 'error'"
        [class.border-green-300]="message.kind === 'success'"
        [class.bg-green-50]="message.kind === 'success'"
        [class.text-green-800]="message.kind === 'success'"
        [class.border-gray-300]="message.kind === 'info'"
        [class.bg-white]="message.kind === 'info'"
        [class.text-gray-800]="message.kind === 'info'"
        (click)="toast.dismiss()"
      >
        {{ message.text }}
      </div>
    }
  `
})
export class ToastComponent {
  readonly toast = inject(ToastService);
}
