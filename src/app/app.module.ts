import {
    BrowserModule,
    provideClientHydration,
    withEventReplay,
    withNoHttpTransferCache,
    withNoIncrementalHydration
} from '@angular/platform-browser';
import {APP_ID, NgModule} from '@angular/core';
import {AppComponent} from './app.component';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';
import {MenuComponent} from './menu/menu.component';
import {SliderComponent} from './slider/slider.component';
import {HeaderComponent} from './header/header.component';
import {FooterComponent} from './footer/footer.component';
import {ShinystatComponent} from './shinystat/shinystat.component';
import {PublicitaComponent} from './publicita/publicita.component';
import {AppRoutingModule} from './app-routing.module';
import {SEOService} from './service/seoservice.service';
import {PageErrorComponent} from './page-error/page-error.component';
import {UtiliyService} from './service/utiliy.service';
import {FbLikeComponent} from './header/fb-like/fb-like.component';
import {ServiceWorkerModule} from '@angular/service-worker';
import {environment} from '../environments/environment';
import {CommonModule} from '@angular/common';
import {AdsenseModule} from 'ng2-adsense';
import {MainPipe} from './utils/pipe/main-pipe.module';
import {StickerEcowittModule} from './shared/sticker-ecowitt/sticker-ecowitt.module';
import {MeteoUiModule} from './shared/meteo-ui/meteo-ui.module';

@NgModule({ declarations: [
        AppComponent,
        MenuComponent,
        SliderComponent,
        HeaderComponent,
        FooterComponent,
        ShinystatComponent,
        PublicitaComponent,
        PageErrorComponent,
        FbLikeComponent
    ],
    exports: [PublicitaComponent],
    bootstrap: [AppComponent], imports: [CommonModule,
        AppRoutingModule,
        BrowserModule,
        MainPipe,
        AdsenseModule.forRoot({
            adClient: 'ca-pub-6215193089819382'
        }),
        // GA4 rimane in src/index.html. Le integrazioni UA sono rimosse.
        ServiceWorkerModule.register('ngsw-worker.js', {
            enabled: environment.production,
            registrationStrategy: 'registerWhenStable:30000'
        }),
        StickerEcowittModule,
        MeteoUiModule], providers: [
        provideClientHydration(
            withNoIncrementalHydration(),
            withEventReplay(),
            withNoHttpTransferCache()
        ),
        { provide: APP_ID, useValue: 'meteocampoli' }, SEOService, UtiliyService, provideHttpClient(withXhr(), withInterceptorsFromDi())] })
export class AppModule {
}
