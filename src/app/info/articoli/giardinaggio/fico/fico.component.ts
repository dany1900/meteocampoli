import {Component, ElementRef, OnChanges, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {Router} from '@angular/router';
import {ViewportScroller} from '@angular/common';
import {UtiliyService} from '../../../../service/utiliy.service';

@Component({
    selector: 'fico',
    templateUrl: './fico.component.html',
    styleUrls: ['./fico.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class FicoComponent implements OnInit, OnChanges {


  constructor(private myElement: ElementRef, protected router: Router, private scroll: ViewportScroller, private utility: UtiliyService) {
  }


  ngOnInit(): void {
    const el = this.myElement.nativeElement.querySelector('.header-macro-section');
    this.utility.scrollIntoView(el, {behavior: 'smooth'});
  }

  ngOnChanges() {
  }

  indietro(): void {
    this.router.navigate([this.router.url.slice(0, this.router.url.lastIndexOf('/'))]);
  }

  scrollToTop() {
    this.scroll.scrollToPosition([0, 0]);
  }


}
