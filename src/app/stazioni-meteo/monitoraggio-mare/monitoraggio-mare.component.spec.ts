import {ComponentFixture, TestBed} from '@angular/core/testing';

import {MonitoraggioMareComponent} from './monitoraggio-mare.component';

describe('MonitoraggioMareComponent', () => {
  let component: MonitoraggioMareComponent;
  let fixture: ComponentFixture<MonitoraggioMareComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MonitoraggioMareComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MonitoraggioMareComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
