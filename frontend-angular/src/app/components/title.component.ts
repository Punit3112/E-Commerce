import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-title',
  standalone: true,
  template: `
    <div class="inline-flex items-center gap-2 mb-3">
      <p class="text-gray-500">{{ title1 }}<span class="font-medium text-gray-700"> {{ title2 }}</span></p>
      <p class="w-8 md:w-11 h-[1px] sm:h-[2px] bg-gray-700"></p>
    </div>
  `
})
export class TitleComponent {
  @Input() title1 = '';
  @Input() title2 = '';
}
