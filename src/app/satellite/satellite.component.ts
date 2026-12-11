import { Component, Input, OnChanges, SimpleChanges, ChangeDetectionStrategy } from '@angular/core';

@Component({
    selector: 'satellite',
    templateUrl: './satellite.component.html',
    styleUrls: ['./satellite.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class SatelliteComponent implements OnChanges {
  @Input() titleImgRadar: string;
  @Input() srcImage: string;
  @Input() infoAlt: string;
  @Input() class = 'radar-test';
  @Input() zoom: string | number;
  imageLoader = true;
  immagineCorrente = '';
  private readonly fallback = './assets/img/immagine-indisponibile.png';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.srcImage) { this.immagineCorrente = this.srcImage || this.fallback; }
  }

  errorHandler(): void {
    if (this.immagineCorrente !== this.fallback) { this.immagineCorrente = this.fallback; }
  }
}
