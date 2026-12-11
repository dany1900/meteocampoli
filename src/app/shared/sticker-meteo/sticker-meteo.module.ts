import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StickerMeteoComponent } from './sticker-meteo.component';
import { StickerMeteoListComponent } from './sticker-meteo-list/sticker-meteo-list.component';

@NgModule({
  imports: [CommonModule],
  declarations: [StickerMeteoComponent, StickerMeteoListComponent],
  exports: [StickerMeteoComponent, StickerMeteoListComponent]
})
export class StickerMeteoModule {}
