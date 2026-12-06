import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ImageZoomDirective } from './image-zoom.directive';
import { BackToTopComponent } from './back-to-top.component';

@NgModule({
  imports: [CommonModule],
  declarations: [ImageZoomDirective, BackToTopComponent],
  exports: [ImageZoomDirective, BackToTopComponent]
})
export class MeteoUiModule {}
