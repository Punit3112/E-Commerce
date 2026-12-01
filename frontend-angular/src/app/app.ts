import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FooterComponent } from './components/footer.component';
import { NavbarComponent } from './components/navbar.component';
import { SearchBarComponent } from './components/search-bar.component';
import { ToastComponent } from './components/toast.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, SearchBarComponent, FooterComponent, ToastComponent],
  template: `
    <div class="px-4 sm:px-[5vw] md:px-[7vw] lg:px-[9vw]">
      <app-navbar />
      <app-search-bar />
      <router-outlet />
      <app-footer />
    </div>
    <app-toast />
  `
})
export class App {}
