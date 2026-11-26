import {async, ComponentFixture, TestBed} from '@angular/core/testing';

import {MeteoregioneAbruzzoStazioniComponent} from './meteoregione-abruzzo-stazioni.component';

describe('AbruzzoComponent', () => {
  let component: MeteoregioneAbruzzoStazioniComponent;
  let fixture: ComponentFixture<MeteoregioneAbruzzoStazioniComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [MeteoregioneAbruzzoStazioniComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MeteoregioneAbruzzoStazioniComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
