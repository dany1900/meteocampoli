import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../shared/shared.module';
import { ItaliaMeteoStazioniComponent } from './italia-meteo/italiameteo-stazioni.component';
import { MeteoregioneAbruzzoStazioniComponent } from './centro-italia/meteoregione-abruzzo-stazioni/meteoregione-abruzzo-stazioni.component';

@NgModule({ imports: [CommonModule, SharedModule], declarations: [ItaliaMeteoStazioniComponent, MeteoregioneAbruzzoStazioniComponent], exports: [ItaliaMeteoStazioniComponent, MeteoregioneAbruzzoStazioniComponent] })
export class StazioniLegacyModule {}
