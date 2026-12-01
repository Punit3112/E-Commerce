import { Component } from '@angular/core';
import { ASSETS } from '../assets';

@Component({
  selector: 'app-footer',
  standalone: true,
  template: `
    <div>
      <div class="flex flex-col sm:grid grid-cols-[3fr_1fr_1fr] gap-14 my-10 mt-40 text-sm">
        <div>
          <img class="w-32 mb-5" [src]="assets.logo" alt="Logo" />
          <p class="w-full md:w-3/4 text-gray-600">Lorem ipsum dolor sit, amet consectetur adipisicing elit. Amet voluptas cupiditate eum, facilis ab reprehenderit in culpa provident voluptatum labore.</p>
        </div>
        <div>
          <p class="text-xl font-semibold mb-5">COMPANY</p>
          <ul class="flex flex-col gap-1 text-gray-600">
            <li>Home</li><li>About Us</li><li>Delivery</li><li>Privacy Policy</li>
          </ul>
        </div>
        <div>
          <p class="text-xl font-semibold mb-5">GET IN TOUCH</p>
          <ul class="flex flex-col gap-1 text-gray-600">
            <li>+1-123-456-7890</li><li>contact&#64;company.com</li>
          </ul>
        </div>
      </div>
      <div>
        <hr />
        <p class="text-center py-5 text-sm">© 2024 Company Name. All rights reserved.</p>
      </div>
    </div>
  `
})
export class FooterComponent {
  readonly assets = ASSETS;
}
