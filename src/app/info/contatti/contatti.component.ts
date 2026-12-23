import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';
import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import emailjs, {EmailJSResponseStatus} from 'emailjs-com';
import {SEOService} from '../../service/seoservice.service';
import {Router} from '@angular/router';
import {UtiliyService} from '../../service/utiliy.service';

@Component({
    selector: 'contatti',
    templateUrl: './contatti.component.html',
    styleUrls: ['./contatti.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ContattiComponent implements OnInit {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);

  title = 'Contattaci - Meteo Campoli';
  description = 'Riempi il form per metterti in contatto con noi.';
  keywords = 'contatti, contatti meteo campoli, meteo campoli contatti, email meteo campoli, contattaci, contattaci meteocampoli';
  ogUrl = 'https://meteocampoli.altervista.org/info/contatti';
  ogImage = '';

  contactForm: FormGroup;
  imageLoader = true;
  isVisible = true;
  messageAfterSend = '';
  sendSucceeded = false;

  constructor(private fb: FormBuilder, private seo: SEOService,
              protected router: Router, public utilityService: UtiliyService) {
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
    this.contactForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      message: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.utilityService.scrollToSpecifyPosition();
    this.imageLoader = false;
  }

  startNewMessage(): void {
    this.sendSucceeded = false;
    this.messageAfterSend = '';
  }

  async onSubmit(): Promise<void> {
    if (this.imageLoader || this.sendSucceeded) { return; }
    this.messageAfterSend = '';
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }
    this.imageLoader = true;
    const formData = this.contactForm.value;
    const templateParams = {
      name: formData.name,
      email: formData.email,
      message: formData.message
    };
    try {
      const response: EmailJSResponseStatus = await emailjs.send(
        'service_3ws1emw', 'template_vltb04e', templateParams, '2wLsntQDWN_omaesO'
      );
      console.info('[Meteo Campoli] EmailJS invio riuscito:', response.status);
      this.messageAfterSend = 'Grazie per averci contattato, forniremo una risposta quanto prima.';
      this.contactForm.reset({name: '', email: '', message: ''});
      this.sendSucceeded = true;
    } catch (error) {
      const dettaglio = error as {status?: number; text?: string; message?: string} | null;
      const status = dettaglio && dettaglio.status;
      console.error('[Meteo Campoli] EmailJS:', {
        status,
        text: dettaglio && (dettaglio.text || dettaglio.message)
      });
      this.messageAfterSend = 'Errore nell’invio' +
        (status ? ' (codice ' + status + ')' : '') +
        '. Ti preghiamo di riprovare.';
    } finally {
      this.imageLoader = false;
      this.mcZonelessCdr.markForCheck();
    }
    this.utilityService.scrollToDown();
  }
}
