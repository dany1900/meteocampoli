import { Component, HostListener, OnInit } from '@angular/core';

@Component({
  selector: 'mc-back-to-top',
  templateUrl: './back-to-top.component.html',
  styleUrls: ['./back-to-top.component.css']
})
export class BackToTopComponent implements OnInit {
  visibile = false;
  ngOnInit(): void { this.controllaScroll(); }
  @HostListener('window:scroll')
  controllaScroll(): void {
    if (typeof window !== 'undefined') { this.visibile = window.scrollY > 350; }
  }
  tornaSu(): void {
    if (typeof window === 'undefined') { return; }
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
}
