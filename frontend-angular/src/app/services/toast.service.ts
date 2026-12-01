import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ToastKind = 'success' | 'error' | 'info';

export interface ToastMessage {
  text: string;
  kind: ToastKind;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly messageSubject = new BehaviorSubject<ToastMessage | null>(null);
  readonly message$ = this.messageSubject.asObservable();
  private timeoutId: ReturnType<typeof setTimeout> | null = null;

  success(text: string): void {
    this.show(text, 'success');
  }

  error(text: string): void {
    this.show(text, 'error');
  }

  info(text: string): void {
    this.show(text, 'info');
  }

  dismiss(): void {
    if (this.timeoutId) clearTimeout(this.timeoutId);
    this.timeoutId = null;
    this.messageSubject.next(null);
  }

  private show(text: string, kind: ToastKind): void {
    if (this.timeoutId) clearTimeout(this.timeoutId);
    this.messageSubject.next({ text, kind });
    this.timeoutId = setTimeout(() => this.dismiss(), 4500);
  }
}
