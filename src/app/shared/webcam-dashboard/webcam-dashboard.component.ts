import { webcamCandidateV801, webcamDirectV801 } from './webcam-image-v801';
import { webcamThumbV61 } from './webcam-thumb-v61.generated';

import { inject as mcInject, PLATFORM_ID as MC_PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser as mcIsPlatformBrowser } from '@angular/common';
import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, TemplateRef, HostListener, AfterViewInit, OnDestroy, ElementRef, NgZone } from '@angular/core';
import { ChangeDetectorRef as McZonelessCdr } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

export interface WebcamDashboardItem {
  sourcePage?: string;
  id: string;
  luogo: string;
  quota: number;
  fonte: string;
  immagine?: string;
  streamUrl?: string;
  windyId?: string;
  storica?: boolean;
}

type Layout = 'panoramica' | 'compatta';
type Contenuto = 'immagini' | 'timelapse';
type Ordine = 'originale' | 'quota' | 'nome';

@Component({
    selector: 'app-webcam-dashboard',
    imports: [],
    templateUrl: './webcam-dashboard.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./webcam-dashboard.component.css']
})
export class WebcamDashboardComponent implements OnInit, OnChanges, AfterViewInit, OnDestroy {

  // MC_FERATEL_VIDEO_V112
  private readonly feratelVideoUrls: Readonly<Record<string, string>> = {
  "odh-v10-5799462c90d3a732": "https://webtv.feratel.com/webtv/?design=v4&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6320",
  "odh-v10-79d60fe62264de38": "https://webtv.feratel.com/webtv/?design=v4&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6383",
  "odh-v10-3a0e92663f347af3": "https://webtv.feratel.com/webtv/?design=v4&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6382",
  "odh-v10-2553bbf7cdb8ef39": "https://webtv.feratel.com/webtv/?design=v4&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6381",
  "odh-v10-e33b89e53c6cab9f": "https://webtv.feratel.com/webtv/?design=v4&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6326",
  "odh-v10-5e8bc1da7ff5abbb": "https://webtv.feratel.com/webtv/?design=v4&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6384",
  "odh-v10-7cbe0d26ed1f33f4": "https://webtv.feratel.com/webtv/?design=v5&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6374",
  "odh-v10-627828aea44b5861": "https://webtv.feratel.com/webtv/?design=v5&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6416",
  "odh-v10-c626fe9fc047bb09": "https://webtv.feratel.com/webtv/?design=v4&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6386",
  "odh-v10-ad5f53a1e65f27ba": "https://webtv.feratel.com/webtv/?design=v5&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6345",
  "odh-v10-b2f2423c167eaae9": "https://webtv.feratel.com/webtv/?design=v4&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6341",
  "odh-v10-60d1d208b4ec1699": "https://webtv.feratel.com/webtv/?design=v4&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6342",
  "odh-v10-b88d68f242f97931": "https://webtv.feratel.com/webtv/?design=v5&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6340",
  "odh-v10-08420575b2d08d8e": "https://webtv.feratel.com/webtv/?design=v4&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6321",
  "odh-v10-252754425abcd11a": "https://webtv.feratel.com/webtv/?cam=6213&design=v5&c0=0&c2=1&lg=it&pg=661739B9-8377-4401-8A37-6B9FA40523F4&s=0",
  "odh-v10-cd006b08ec2724dd": "https://webtv.feratel.com/webtv/?cam=6122&design=v3&c0=0&c2=0&lg=de&s=0&c2=0",
  "odh-v10-14ddb09a968933ca": "https://webtv.feratel.com/webtv/?design=v4&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6323",
  "odh-v10-b0bb7af2fd83c29f": "https://webtv.feratel.com/webtv/?design=v4&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6211",
  "odh-v10-389776d885b4f141": "https://webtv.feratel.com/webtv/?design=v5&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6343",
  "odh-v10-7ea36acfa9d30dbb": "https://webtv.feratel.com/webtv/?design=v5&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6121",
  "odh-v10-d57b144d0b87e22b": "https://webtv.feratel.com/webtv/?design=v5&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6124",
  "odh-v10-a502cd70ab403d5d": "https://webtv.feratel.com/webtv/?design=v4&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6325",
  "odh-v10-a6e95fd2b3119fd3": "https://webtv.feratel.com/webtv/?design=v5&cam=6060",
  "odh-v10-d055e534dc2ef9f8": "https://webtv.feratel.com/webtv/?design=v5&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6322",
  "odh-v10-fd2fb605e33d0dd7": "https://webtv.feratel.com/webtv/?design=v4&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6290",
  "odh-v10-ea1c178d4b539959": "https://webtv.feratel.com/webtv/?design=v4&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6393",
  "odh-v10-f79685a0e00617cf": "https://webtv.feratel.com/webtv/?design=v4&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6347",
  "odh-v10-218bca838e6092f5": "https://webtv.feratel.com/webtv/?design=v5&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6372",
  "odh-v10-03615b8ff6cfbd8e": "https://webtv.feratel.com/webtv/?design=v4&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6216",
  "odh-v10-e374784c879c2fee": "https://webtv.feratel.com/webtv/?design=v4&pg=661739B9-8377-4401-8A37-6B9FA40523F4&cam=6217",
  "odh-v10-255c8a2cb9c7c6b1": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6420",
  "odh-v10-c00d3dd346a282a2": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6421",
  "odh-v10-8118eff8889281dc": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6284",
  "odh-v10-b460d365c0672bd0": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6394",
  "odh-v10-a46d4f8c890e1c2e": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6222",
  "odh-v10-354907ec69c7d582": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6223",
  "odh-v10-eccb423a63c29c23": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6224",
  "odh-v10-a9a8d97e5af19b14": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6228",
  "odh-v10-2d6384ec68874233": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6233",
  "odh-v10-baf345e10fd7b034": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6414",
  "odh-v10-486ce48b36db95e2": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6234",
  "odh-v10-b3b426abdfb57377": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6235",
  "odh-v10-121b255f39153012": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6236",
  "odh-v10-3c04bce6f79b51cc": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6237",
  "odh-v10-692dcf2f8cf4c238": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6238",
  "odh-v10-8c27503517c6fab6": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6246",
  "odh-v10-9349a3d9a9a65a0a": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6415",
  "odh-v10-1ad658c906105fc9": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6418",
  "odh-v10-0cfa54cbb88736e6": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6419",
  "odh-v10-21920fee0fe68826": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6350",
  "odh-v10-56de17f534eebd60": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6351",
  "odh-v10-8d78ef8b6ba0b4e9": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6254",
  "odh-v10-089f7ecd1d77d77a": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6199",
  "odh-v10-41aec722cfb65b2c": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6168",
  "odh-v10-bd5ec358a3cd6e0b": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6169",
  "odh-v10-70e60b7bf88b4ad5": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6170",
  "odh-v10-d8ed73d76125cc55": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6172",
  "odh-v10-871f5e19123c964b": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6173",
  "odh-v10-c5c716652a1bbf50": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6174",
  "odh-v10-1cf43cc4bdbcad08": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6178",
  "odh-v10-0208bb001df9033a": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6179",
  "odh-v10-d06076bcd1945d1e": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=76415",
  "odh-v10-0f3d9f9a46a95a4a": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6123",
  "odh-v10-042d8fd4a639d80a": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6229",
  "odh-v10-abb074c5e3ea4d17": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6249",
  "odh-v10-d66257be7f69e8ad": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6225",
  "odh-v10-49d7702df498db24": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6226",
  "odh-v10-7db18f1a748e500a": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6227",
  "odh-v10-f8baa1054d9296de": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6215",
  "odh-v10-7618a41fb8db9f56": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6214",
  "odh-v10-f0e3e5003a74166c": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6107",
  "odh-v10-03e48f7ac05514a1": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6422",
  "odh-v10-6cec41779aaeda4e": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6344",
  "odh-v10-69b823a35591d732": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6245",
  "odh-v10-76c9a08d27da052f": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6266",
  "odh-v10-945ac72a94aabe35": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6267",
  "odh-v10-aa6025fb491580dd": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6115",
  "odh-v10-9e217fb58d74359a": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6270",
  "odh-v10-fdf347ac7f7c4498": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6150",
  "odh-v10-eef7187ca5a4632c": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6417",
  "odh-v10-db47c6540a434485": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6328",
  "odh-v10-413008cfb5dcefd6": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6329",
  "odh-v10-4340baf8dddb88d5": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6310",
  "odh-v10-c02ba7607b477879": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6311",
  "odh-v10-eb3cadea81a0ceb0": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6312",
  "odh-v10-7b7a3a705af970f9": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6313",
  "odh-v10-ceb92ef525a64bbb": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6314",
  "odh-v10-b4632b1422db12ca": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6315",
  "odh-v10-79ffabae046ab74e": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6316",
  "odh-v10-dee362f0648630f0": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6317",
  "odh-v10-dacb444072df228c": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6219",
  "odh-v10-c8f14f5acd3194a9": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6051",
  "odh-v10-414c715db1e4006e": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6180",
  "odh-v10-a3cdccdce16b24a6": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6265",
  "odh-v10-139b0fa0eba1b558": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6209",
  "odh-v10-8fbd0b1ee29b7ee6": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6231",
  "odh-v10-5493c6c842899cf2": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6232",
  "odh-v10-0faf85ed316c296d": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6202",
  "odh-v10-7a3e9d81886736ed": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6205",
  "odh-v10-b64af00c3b8ea292": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6269",
  "odh-v10-8b210b0f856de3a2": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6207",
  "odh-v10-f8d1c6c867425e35": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6268",
  "odh-v10-1379f8a14cd3b65c": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6030",
  "odh-v10-bd91010cc888d59d": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6031",
  "odh-v10-88a65613b536029c": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6253",
  "odh-v10-852716af49b1447a": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6380",
  "odh-v10-7fbc42691331f219": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6387",
  "odh-v10-e7bd3cd7a856d124": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6264",
  "odh-v10-69d58c657a77ba01": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6390",
  "odh-v10-981b0eb97ae64577": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6391",
  "odh-v10-3667925b2f0e040d": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6392",
  "odh-v10-a3f795a8848b7730": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6155",
  "odh-v10-7232c0fb0b0e1340": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6112",
  "odh-v10-40ba4eb270ce2c98": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6210",
  "odh-v10-e2d4b3a3b5002596": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6212",
  "odh-v10-22fb9452f1ed054e": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6257",
  "odh-v10-6f8b54a429a2d3b7": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6258",
  "odh-v10-3f1b65c1bb036f62": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6259",
  "odh-v10-8de2b634753bcbf6": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6281",
  "odh-v10-58571abaf0e9cbad": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6282",
  "odh-v10-31879e66380467c9": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6283",
  "odh-v10-e60774f7cb5df64e": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6285",
  "odh-v10-6aa5ff6af633fc20": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6050",
  "odh-v10-d58aca2012e08ac7": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6052",
  "odh-v10-f8cfb2cdc6bdd8fa": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6198",
  "odh-v10-8a1ff96461975190": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6200",
  "odh-v10-977a5927b7bd6943": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6201",
  "odh-v10-b21eb4bc85207c49": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6203",
  "odh-v10-c81f58a8d636fc1c": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6204",
  "odh-v10-896e4d694c758ed6": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6206",
  "odh-v10-6de8f3c9bccd9f18": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6208",
  "odh-v10-8d127e728fc6b379": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6371",
  "odh-v10-506511521a98deeb": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6373",
  "odh-v10-c96c42b3b64173ce": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6423",
  "odh-v10-a26420a99fb2918c": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6424",
  "odh-v10-ff9a2bad164ff801": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6324",
  "odh-v10-d5f1f17e1c72969f": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6230",
  "odh-v10-710569abf8351f5d": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6358",
  "odh-v10-ce268e3977d1ed10": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6359",
  "odh-v10-cd891f9add8268e2": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6360",
  "odh-v10-7d5354c4237a8d56": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6109",
  "odh-v10-e936ebfe7ddad679": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6110",
  "odh-v10-cadd251369b09fbb": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6111",
  "odh-v10-b067a85a600d51f0": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6190",
  "odh-v10-5836486987edb904": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6193",
  "odh-v10-13f0a000d7aee578": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6194",
  "odh-v10-df21e03ac7c38faa": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6410",
  "odh-v10-da830d4454da1976": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6411",
  "odh-v10-22d5b0a2a5db0350": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6412",
  "odh-v10-3b4135a43516071f": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6239",
  "odh-v10-1dfac9a843541f13": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6240",
  "odh-v10-3b7e0c4bf6ed54ee": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6241",
  "odh-v10-57699e4a1bb37d0d": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6242",
  "odh-v10-44f73e7e8f732968": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6243",
  "odh-v10-bdef2c142f32aa89": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6244",
  "odh-v10-e111fca79c93ca60": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6247",
  "odh-v10-e8b2ea83e97cafb0": "https://webtv.feratel.com/webtv/?design=v5&pg=CDB9645D-E67B-44D2-9FC9-E1539FF9A6B7&cam=6248"
};

  feratelVideoUrl(w: WebcamDashboardItem): string | null {
    return this.feratelVideoUrls[w.id] || null;
  }

  private readonly mcZonelessCdr = mcInject(McZonelessCdr);
  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

  // Compatibilità con le regioni che gestiscono già il filtro nel padre.
  @Input() province: { codice: string; nome: string }[] = [];
  @Input() provincia = '';
  @Output() provinciaChange = new EventEmitter<string>();

  private readonly nomiProvince: Record<string, string> = {
    FR: 'Frosinone', RM: 'Roma', RI: 'Rieti', LT: 'Latina', VT: 'Viterbo',
    AQ: 'L’Aquila', TE: 'Teramo', CH: 'Chieti', PE: 'Pescara',
    CB: 'Campobasso', IS: 'Isernia', PG: 'Perugia', TR: 'Terni',
    AN: 'Ancona', AP: 'Ascoli Piceno', FM: 'Fermo', MC: 'Macerata', PU: 'Pesaro e Urbino',
    AR: 'Arezzo', FI: 'Firenze', GR: 'Grosseto', LI: 'Livorno', LU: 'Lucca',
    MS: 'Massa Carrara', PI: 'Pisa', PT: 'Pistoia', PO: 'Prato', SI: 'Siena',
    AV: 'Avellino', BN: 'Benevento', BV: 'Benevento', CE: 'Caserta', NA: 'Napoli', SA: 'Salerno',
    CS: 'Cosenza', CZ: 'Catanzaro', KR: 'Crotone', RC: 'Reggio Calabria', VV: 'Vibo Valentia',
    BA: 'Bari', BT: 'Barletta-Andria-Trani', BR: 'Brindisi', FG: 'Foggia', LE: 'Lecce', TA: 'Taranto',
    PZ: 'Potenza', MT: 'Matera',
    NU: 'Nuoro', SS: 'Sassari', SU: 'Sud Sardegna', CA: 'Cagliari', OR: 'Oristano',
    CT: 'Catania', PA: 'Palermo', EN: 'Enna', AG: 'Agrigento', ME: 'Messina',
    CL: 'Caltanissetta', RG: 'Ragusa', SR: 'Siracusa', TP: 'Trapani',
    BZ: 'Bolzano', BL: 'Belluno', TN: 'Trento', BS: 'Brescia',
    AO: 'Aosta', VC: 'Vercelli', SO: 'Sondrio', TO: 'Torino',
    CN: 'Cuneo', CO: 'Como', PV: 'Pavia', MO: 'Modena',
    RE: 'Reggio Emilia', PR: 'Parma', FC: 'Forlì-Cesena', BO: 'Bologna',
    GO: 'Gorizia', PN: 'Pordenone', TS: 'Trieste', UD: 'Udine',
    AL: 'Alessandria', AT: 'Asti', BI: 'Biella', NO: 'Novara', VB: 'Verbano-Cusio-Ossola',
    BG: 'Bergamo', CR: 'Cremona', LC: 'Lecco', LO: 'Lodi', MB: 'Monza e Brianza', MI: 'Milano', MN: 'Mantova', VA: 'Varese',
    PD: 'Padova', RO: 'Rovigo', TV: 'Treviso', VE: 'Venezia', VI: 'Vicenza', VR: 'Verona',
    GE: 'Genova', IM: 'Imperia', SP: 'La Spezia', SV: 'Savona', FE: 'Ferrara', PC: 'Piacenza', RA: 'Ravenna', RN: 'Rimini'
  };

  @Input() filtroRegione = false;
  regione = '';

  private readonly regionePerProvincia: Record<string, string> = {
    AO: 'Valle d’Aosta', AL: 'Piemonte', AT: 'Piemonte', BI: 'Piemonte',
    CN: 'Piemonte', NO: 'Piemonte', TO: 'Piemonte', VB: 'Piemonte', VC: 'Piemonte',
    BG: 'Lombardia', BS: 'Lombardia', CO: 'Lombardia', CR: 'Lombardia',
    LC: 'Lombardia', LO: 'Lombardia', MB: 'Lombardia', MI: 'Lombardia',
    MN: 'Lombardia', PV: 'Lombardia', SO: 'Lombardia', VA: 'Lombardia',
    BZ: 'Trentino-Alto Adige', TN: 'Trentino-Alto Adige',
    BL: 'Veneto', PD: 'Veneto', RO: 'Veneto', TV: 'Veneto', VE: 'Veneto',
    VI: 'Veneto', VR: 'Veneto', GO: 'Friuli-Venezia Giulia', PN: 'Friuli-Venezia Giulia',
    TS: 'Friuli-Venezia Giulia', UD: 'Friuli-Venezia Giulia',
    GE: 'Liguria', IM: 'Liguria', SP: 'Liguria', SV: 'Liguria',
    BO: 'Emilia-Romagna', FC: 'Emilia-Romagna', FE: 'Emilia-Romagna',
    MO: 'Emilia-Romagna', PC: 'Emilia-Romagna', PR: 'Emilia-Romagna',
    RA: 'Emilia-Romagna', RE: 'Emilia-Romagna', RN: 'Emilia-Romagna',
    AR: 'Toscana', FI: 'Toscana', GR: 'Toscana', LI: 'Toscana', LU: 'Toscana',
    MS: 'Toscana', PI: 'Toscana', PO: 'Toscana', PT: 'Toscana', SI: 'Toscana',
    FR: 'Lazio',
    RM: 'Lazio',
    RI: 'Lazio',
    LT: 'Lazio',
    VT: 'Lazio',
    AQ: 'Abruzzo',
    TE: 'Abruzzo',
    CH: 'Abruzzo',
    PE: 'Abruzzo',
    CB: 'Molise',
    IS: 'Molise',
    PG: 'Umbria',
    TR: 'Umbria',
    AN: 'Marche',
    AP: 'Marche',
    FM: 'Marche',
    MC: 'Marche',
    PU: 'Marche',
    AV: 'Campania',
    BN: 'Campania',
    BV: 'Campania',
    CE: 'Campania',
    NA: 'Campania',
    SA: 'Campania',
    CS: 'Calabria',
    CZ: 'Calabria',
    KR: 'Calabria',
    RC: 'Calabria',
    VV: 'Calabria',
    BA: 'Puglia',
    BR: 'Puglia',
    BT: 'Puglia',
    FG: 'Puglia',
    LE: 'Puglia',
    TA: 'Puglia',
    MT: 'Basilicata',
    PZ: 'Basilicata',
    AG: 'Sicilia',
    CL: 'Sicilia',
    CT: 'Sicilia',
    EN: 'Sicilia',
    ME: 'Sicilia',
    PA: 'Sicilia',
    RG: 'Sicilia',
    SR: 'Sicilia',
    TP: 'Sicilia',
    CA: 'Sardegna',
    CI: 'Sardegna',
    NU: 'Sardegna',
    OG: 'Sardegna',
    OR: 'Sardegna',
    OT: 'Sardegna',
    SS: 'Sardegna',
    SU: 'Sardegna',
    VS: 'Sardegna'
  };

  getRegione(luogo: string): string {
    return this.regionePerProvincia[this.getProvincia(luogo)] || '';
  }

  get regioniDisponibili(): string[] {
    return Array.from(new Set(this.webcam.map(w => this.getRegione(w.luogo))
      .filter(Boolean))).sort((a, b) => a.localeCompare(b, 'it'));
  }

  cambiaRegione(regione: string): void {
    if (regione && !this.regioniDisponibili.includes(regione)) return;
    this.regione = regione;
    this.resetPagina();
    this.provincia = '';
    this.playerAttivo = null;
    this.provinciaChange.emit('');
    this.programmaTitoli();
  }

  get provinceDisponibili(): { codice: string; nome: string }[] {
    // Le liste esplicite restano autorevoli, anche se il padre filtra webcam.
    if (this.province.length) {
      return this.province.filter(p => !this.filtroRegione || !this.regione ||
        !p.codice || this.regionePerProvincia[p.codice] === this.regione);
    }

    const codici = Array.from(new Set(this.webcam
      .filter(w => !this.filtroRegione || !this.regione || this.getRegione(w.luogo) === this.regione)
      .map(w => this.getProvincia(w.luogo))
      .filter(codice => !!codice)));

    return [
      { codice: '', nome: 'Tutte le province' },
      ...codici.map(codice => ({ codice, nome: this.nomiProvince[codice] || codice }))
        .sort((a, b) => a.nome.localeCompare(b.nome, 'it'))
    ];
  }

  cambiaProvincia(codice: string): void {
    if (!this.provinceDisponibili.some(p => p.codice === codice)) return;
    this.playerAttivo = null;
    this.provincia = codice;
    this.resetPagina();
    this.provinciaChange.emit(codice);
    this.programmaTitoli();
  }

  @Input() titolo = 'Webcam';
  @Input() sottotitolo = '';
  @Input() webcam: WebcamDashboardItem[] = [];
  @Input() playerTemplate: TemplateRef<any> | null = null;

  private readonly storagePrefix = 'meteocampoli.webcam.v2';

  layout: Layout = 'compatta';
  contenuto: Contenuto = 'immagini';
  ordine: Ordine = 'quota';
  ricerca = '';
  soloTimelapse = false;
  zoomTimelapse = false;
  playerAttivo: string | null = null;
  errori = new Set<string>();
  versione = 0;
  // Ritardi tra tentativi, soltanto dopo un errore effettivo.
  readonly ritardiRetry = [900]; // MC_V117: un solo retry
  readonly tentativi = new Map<string, number>();
  readonly inAttesaRetry = new Set<string>();
  private readonly timerRetry = new Map<string, ReturnType<typeof setTimeout>>();
  private readonly nonceRetry = new Map<string, string>();

  private annullaRetry(): void {
    this.timerRetry.forEach(timer => clearTimeout(timer));
    this.timerRetry.clear();
    this.inAttesaRetry.clear();
    this.tentativi.clear();
    this.nonceRetry.clear();
  }
  zoom: WebcamDashboardItem | null = null;

  private readonly playerUrls = new Map<string, SafeResourceUrl>();

  private observer?: ResizeObserver;
  private mutations?: MutationObserver;
  private frame = 0;
  private destroyed = false;
  private ultimaLarghezza = -1;
  private readonly titoliMisurati = new WeakMap<HTMLElement, string>();
  private mcFitGroups = new Set<HTMLElement>();

  constructor(
    private sanitizer: DomSanitizer,
    private host: ElementRef<HTMLElement>,
    private zone: NgZone
  ) {}

  // MC_V62: visible-first admission, independent of defer/scroll callbacks.
  readonly mcActivatedV62 = new Set<string>();
  private readonly mcLoadedV62 = new Map<string,string>();
  private readonly mcAttemptV62 = new Map<string,{src:string;since:number}>();
  private mcWatchV62?: ReturnType<typeof setInterval>;
  private mcFrameV62 = 0;
  private mcLastScanV62 = 0;
  private readonly mcScrollV62 = () => {
    if (this.destroyed || this.mcFrameV62 || Date.now()-this.mcLastScanV62<120) return;
    this.mcFrameV62 = requestAnimationFrame(() => {
      this.mcFrameV62 = 0;
      this.mcScanV62();
    });
  };
  // Last successful URL, bounded and explicitly labelled; no cross-origin image copying.
  private readonly mcLastGoodV801 = new Map<string,{src:string;at:number}>();
  private mcGoodKeyV801(w: WebcamDashboardItem): string {
    return w.id+'|'+(w.immagine || w.windyId || '');
  }
  private mcRememberV801(w: WebcamDashboardItem, src: string): void {
    const key = this.mcGoodKeyV801(w);
    this.mcLastGoodV801.delete(key);
    this.mcLastGoodV801.set(key,{src,at:Date.now()});
    if (this.mcLastGoodV801.size > 80) {
      const first = this.mcLastGoodV801.keys().next().value;
      if (first !== undefined) this.mcLastGoodV801.delete(first);
    }
  }
  ultimaFotoV801(w: WebcamDashboardItem): {src:string;at:number}|undefined {
    const value = this.mcLastGoodV801.get(this.mcGoodKeyV801(w));
    return value && Date.now()-value.at <= 1800000 ? value : undefined;
  }
  fotoStoricaFallitaV801(w: WebcamDashboardItem): void {
    this.mcLastGoodV801.delete(this.mcGoodKeyV801(w));
    this.mcZonelessCdr.markForCheck();
  }
  oraFotoV801(at: number): string {
    return new Date(at).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});
  }
  riprovaWebcamV801(w: WebcamDashboardItem): void {
    const id=w.id;
    this.errori.delete(id);
    this.mcActivatedV62.delete(id);
    this.mcLoadedV62.delete(id);
    this.mcAttemptV62.delete(id);
    this.tentativi.delete(id);
    this.nonceRetry.set(id,String(Date.now()));
    this.mcLastScanV62=0;
    this.mcZonelessCdr.markForCheck();
    this.mcScrollV62();
  }
  private mcResetV62(): void {
    this.mcActivatedV62.clear();
    this.mcLoadedV62.clear();
    this.mcAttemptV62.clear();
  }
  mcPendingV62(id:string, url:string): boolean {
    return this.mcLoadedV62.get(id) !== url;
  }
  mcLoadedImageV62(w:WebcamDashboardItem, event:Event): void {
    const img = event.target as HTMLImageElement;
    if (!this.mcActivatedV62.has(w.id) || this.inAttesaRetry.has(w.id) || this.errori.has(w.id) || img.getAttribute('src') !== this.anteprimaV60(w)) return;
    this.mcLoadedV62.set(w.id, img.getAttribute('src') || '');
    this.mcRememberV801(w,img.getAttribute('src') || '');
    this.mcAttemptV62.delete(w.id);
    this.caricata(w);
    this.mcLastScanV62 = 0;
    this.mcScrollV62();
  }
  private mcScanV62(): void {
    if (!this.mcIsBrowser || this.destroyed || document.hidden) return;
    this.mcLastScanV62 = Date.now();
    const root = this.host.nativeElement;
    const slots = Array.from(root.querySelectorAll<HTMLElement>('[data-mc-v62-slot]'));
    if (!slots.length) return;
    const vh = window.innerHeight, vw = window.innerWidth;
    const rects = slots.map(el => ({el, r:el.getBoundingClientRect()}));
    const near = rects.filter(({r}) => r.width > 0 && r.height > 0 &&
      r.bottom >= -600 && r.top <= vh + 600 && r.right >= 0 && r.left <= vw);
    const nearSlots = new Set(near.map(({el}) => el));
    const items = new Map(this.webcamPagina.map(w => [w.id,w]));
    let changed = false;
    let active = 0;
    const now = Date.now();
    // Read DOM before modifying Angular state; count all admitted, unfinished slots.
    for (const {el} of rects) {
      const id = el.dataset['mcV62Slot'] || '';
      if (!id || !this.mcActivatedV62.has(id) || this.errori.has(id) || this.inAttesaRetry.has(id)) continue;
      const img = el.querySelector<HTMLImageElement>('img[data-mc-v62-photo]');
      const item = items.get(id);
      if (!item) continue;
      if (!img) {
        if (nearSlots.has(el) && this.anteprimaV60(item)) {active++;changed=true;}
        else if (!nearSlots.has(el)) {
          this.mcActivatedV62.delete(id);
          this.mcAttemptV62.delete(id);
          changed = true;
        }
        continue;
      }
      const src = img.getAttribute('src') || '';
      if (!src || src !== this.anteprimaV60(item)) {
        if (nearSlots.has(el)) active++;
        else {
          this.mcActivatedV62.delete(id);
          this.mcAttemptV62.delete(id);
          changed = true;
        }
        continue;
      }
      if (img.complete && img.naturalWidth > 0) {
        if (this.mcLoadedV62.get(id) !== src) {
          this.mcLoadedV62.set(id,src);
          this.mcRememberV801(item,src);
          this.mcAttemptV62.delete(id);
          this.caricata(item);
          changed = true;
        }
        continue;
      }
      if (!nearSlots.has(el)) {
        // Fast scroll: release unfinished requests that no longer matter.
        // Completed photographs remain mounted.
        this.mcActivatedV62.delete(id);
        this.mcAttemptV62.delete(id);
        this.mcLoadedV62.delete(id);
        const retryTimer = this.timerRetry.get(id);
        if (retryTimer !== undefined) clearTimeout(retryTimer);
        this.timerRetry.delete(id);
        this.inAttesaRetry.delete(id);
        changed = true;
        continue;
      }
      const previous = this.mcAttemptV62.get(id);
      const thumb = /^\/assets\/php\/webcam-thumb-v(?:60|61)\.php\?/.test(src);
      if (!previous || previous.src !== src) {
        this.mcAttemptV62.set(id,{src,since:now});
      }
      const expired = !!previous && previous.src === src && now - previous.since >= (thumb ? 7500 : 10000);
      // A missed error/load callback must not leave a permanently black frame.
      if ((img.complete && img.naturalWidth === 0) || expired) {
        this.mcAttemptV62.delete(id);
        this.mcLoadedV62.delete(id);
        if (thumb && !this.mcThumbFailedV60.has(id)) {
          this.mcThumbFailedV60.add(id);
          active++; // replacement will start on the next Angular render
        } else {
          this.errore(item);
        }
        changed = true;
      } else active++;
    }
    // MC_V119_PREFETCH: 600px; reserve two slots for visible photographs.
    const limit = window.matchMedia('(pointer: coarse), (max-width: 1025px)').matches ? 4 : 6;
    // On-screen photographs first, then the 600px prefetch margin.
    near.sort((a,b) => {
      const distance = (r:DOMRect) => r.bottom < 0 ? -r.bottom : r.top > vh ? r.top-vh : 0;
      return distance(a.r)-distance(b.r) || a.r.top-b.r.top;
    });
    for (const {el,r} of near) {
      if (active >= limit) break;
      const visible = r.bottom >= 0 && r.top <= vh;
      if (!visible && active >= limit - 2) continue;
      const id = el.dataset['mcV62Slot'] || '';
      if (!id || !items.has(id) || this.mcActivatedV62.has(id) || this.errori.has(id) || this.inAttesaRetry.has(id)) continue;
      const item = items.get(id)!;
      if (!this.anteprimaV60(item)) continue;
      this.mcActivatedV62.add(id);
      active++;
      changed = true;
    }
    if (changed && !this.destroyed) {
      this.mcZonelessCdr.markForCheck();
      this.mcZonelessCdr.detectChanges();
    }
  }

  ngAfterViewInit(): void {
    if (!this.mcIsBrowser) { return; }
    // Nessuna misurazione deve innescare un nuovo ciclo Angular.
    this.zone.runOutsideAngular(() => {
      const root = this.host.nativeElement;
      window.addEventListener('scroll', this.mcScrollV62, {passive:true,capture:true});
      window.addEventListener('resize', this.mcScrollV62, {passive:true});
      document.addEventListener('visibilitychange', this.mcScrollV62);
      this.mcWatchV62 = setInterval(() => this.mcScanV62(),500);
      this.mcScrollV62();
      if (typeof ResizeObserver !== 'undefined') {
        this.observer = new ResizeObserver(entries => {
          if (entries.some(entry => entry.target !== root)) { this.programmaTitoli(); return; }
          const width = entries[0]?.contentRect.width;
          if (width === undefined || Math.abs(width - this.ultimaLarghezza) < 0.5) return;
          this.ultimaLarghezza = width;
          this.programmaTitoli();
        });
        this.observer.observe(root);
      }
      if (typeof MutationObserver !== 'undefined') {
        this.mutations = new MutationObserver(records => {
          const riguardaTitoli = records.some(record => {
            if (record.type === 'characterData') {
              return !!record.target.parentElement?.closest('.wc-fit');
            }
            return Array.from(record.addedNodes).some(node =>
              node instanceof Element &&
              (node.matches('.wc-fit, .wc-player, .wc-player iframe') || !!node.querySelector('.wc-fit, .wc-player'))
            );
          });
          if (riguardaTitoli) this.programmaTitoli();
        });
        this.mutations.observe(root, { childList: true, subtree: true, characterData: true });
      }
      this.programmaTitoli();
      if (document.fonts) document.fonts.ready.then(() => {
        if (this.destroyed) return;
        root.querySelectorAll<HTMLElement>('.wc-fit').forEach(el => this.titoliMisurati.delete(el));
        this.programmaTitoli();
      });
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.mcIsBrowser) {
      window.removeEventListener('scroll',this.mcScrollV62,true);
      window.removeEventListener('resize',this.mcScrollV62);
      document.removeEventListener('visibilitychange',this.mcScrollV62);
      if (this.mcWatchV62 !== undefined) clearInterval(this.mcWatchV62);
      if (this.mcFrameV62) cancelAnimationFrame(this.mcFrameV62);
    }
    this.mcResetV62();
    this.annullaRetry();
    this.observer?.disconnect();
    this.mutations?.disconnect();
    if (this.mcIsBrowser) {
      cancelAnimationFrame(this.frame);
      this.chiudiZoom();
    }
  }

  @HostListener('window:resize')
  programmaTitoli(): void {
    if (!this.mcIsBrowser) { return; }
    if (this.destroyed || this.frame) return;
    this.zone.runOutsideAngular(() => {
      this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        if (!this.destroyed) {
          this.adattaTitoli();
          this.adattaPlayerWindy();
        }
      });
    });
  }

  /**
   * V7.8 - Fix rendering Windy su mobile.
   *
   * Utilizza un viewport virtuale più grande e ridimensiona
   * l'intero iframe senza modificare le dimensioni della card.
   *
   * Compatibile con:
   * - Compatta
   * - Panoramica
   * - Fullscreen Meteo Campoli
   */
  private adattaPlayerWindy(): void {

    const root = this.host.nativeElement;

    const mobile =
      window.matchMedia('(pointer: coarse)').matches ||
      window.innerWidth <= 1025;

    root.querySelectorAll<HTMLIFrameElement>(
      '.wc-player:not(.wc-stream) iframe, .wc-zoom-player iframe'
    ).forEach(iframe => {

      const contenitore = iframe.parentElement;

      if (!contenitore) {
        return;
      }

      const larghezza = contenitore.clientWidth;
      const altezza = contenitore.clientHeight;

      if (!larghezza || !altezza) {
        return;
      }

      const fullscreen =
        !!iframe.closest('.wc-zoom-player');

      const compatta =
        this.layout === 'compatta' && !fullscreen;

      // Viewport virtuale Windy.
      const larghezzaMinima = mobile
        ? 1024
        : compatta
          ? 640
          : larghezza;

      const scala = Math.min(
        1,
        larghezza / larghezzaMinima
      );

      const larghezzaVirtuale = larghezza / scala;
      const altezzaVirtuale = altezza / scala;

      iframe.style.setProperty(
        'width',
        `${larghezzaVirtuale}px`,
        'important'
      );

      iframe.style.setProperty(
        'height',
        `${altezzaVirtuale}px`,
        'important'
      );

      iframe.style.maxWidth = 'none';
      iframe.style.maxHeight = 'none';

      iframe.style.position = 'absolute';
      iframe.style.top = '0';
      iframe.style.left = '0';
      iframe.style.right = 'auto';
      iframe.style.bottom = 'auto';

      iframe.style.transformOrigin = 'top left';

      iframe.style.setProperty(
        'transform',
        scala < 1 ? `scale(${scala})` : 'none',
        'important'
      );

      contenitore.style.overflow = 'hidden';

    });
  }


  private adattaTitoli(): void {
    if (!this.mcIsBrowser || this.destroyed) return;
    const root = this.host.nativeElement;
    const elements = Array.from(root.querySelectorAll<HTMLElement>('.wc-fit'));
    const groups = new Set(elements.map(el => el.parentElement).filter((el): el is HTMLElement => el !== null));
    for (const group of this.mcFitGroups) {
      if (!groups.has(group)) this.observer?.unobserve(group);
    }
    for (const group of groups) {
      if (!this.mcFitGroups.has(group)) this.observer?.observe(group);
    }
    this.mcFitGroups = groups;
    for (const el of elements) {
      const width = el.clientWidth;
      if (width <= 0) continue;
      const key = [width, window.innerWidth, window.innerHeight, this.layout, el.textContent].join('|');
      if (this.titoliMisurati.get(el) === key && el.scrollWidth <= el.clientWidth) continue;
      // MC_V85938_TITLES
      if (window.innerWidth <= 767) {
        el.style.removeProperty('font-size');
        el.style.removeProperty('letter-spacing');
        el.style.removeProperty('white-space');
        el.style.removeProperty('overflow-wrap');
        this.titoliMisurati.set(el, key);
        continue;
      }
      el.style.removeProperty('font-size');
      el.style.removeProperty('letter-spacing');
      el.style.setProperty('white-space', 'nowrap', 'important');
      el.style.setProperty('overflow-wrap', 'normal', 'important');
      const base = parseFloat(getComputedStyle(el).fontSize);
      if (!Number.isFinite(base) || base <= 0) continue;
      const fits = (size: number): boolean => {
        el.style.setProperty('font-size', `${size}px`, 'important');
        return el.scrollWidth <= el.clientWidth;
      };
      if (!fits(base)) {
        let low = Math.min(1, base);
        let high = base;
        for (let i = 0; i < 13; i++) {
          const mid = (low + high) / 2;
          if (fits(mid)) low = mid;
          else high = mid;
        }
        let size = Math.max(0.1, Math.floor(low * 10) / 10 - 0.1);
        while (!fits(size) && size > 0.1) size = Math.max(0.1, size - 0.1);
      }
      this.titoliMisurati.set(el, key);
    }
  }

  apriZoom(webcam: WebcamDashboardItem): void {

    this.zoomTimelapse =
      this.contenuto === 'timelapse' &&
      !!webcam.windyId;

    this.zoom = webcam;

    const root = this.host.nativeElement
      .querySelector<HTMLElement>('.wc-overlay');

    if (root &&
      !document.fullscreenElement &&
      root.requestFullscreen) {

      root.requestFullscreen().catch(() => {
        // Fallback tramite overlay CSS.
      });

    }
  }


  @HostListener('document:fullscreenchange')
  fullscreenCambiato(): void {
    if (!document.fullscreenElement) this.zoom = null;
    this.programmaTitoli();
  }

  windyPlayer(webcam: WebcamDashboardItem): SafeResourceUrl | null {
    const id = webcam.windyId;
    if (!id || !/^\d+$/.test(id)) return null;
    let url = this.playerUrls.get(id);
    if (!url) {
      url = this.sanitizer.bypassSecurityTrustResourceUrl(
        `https://webcams.windy.com/webcams/public/embed/player?webcamId=${id}&playerType=day&interactive=true&loop=false&forceFullScreenOnOverlayPlay=false`
      );
      this.playerUrls.set(id, url);
    }
    return url;
  }

  @HostListener('document:keydown.escape')
  chiudiZoom(): void {
    this.zoom = null;
    if (document.fullscreenElement === this.host.nativeElement.querySelector('.wc-overlay') && !!document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }

  ngOnInit(): void {
    if (!this.mcIsBrowser) { return; }
    this.aggiornaDimensioneResponsive();
    try {
      const l = localStorage.getItem(this.storageKey('layout-compatta-v1'));
      const c = localStorage.getItem(this.storageKey('contenuto'));
      const o = localStorage.getItem(this.storageKey('ordine'));

      if (l === 'panoramica' || l === 'compatta') {
        this.layout = l;
      }

      if (c === 'immagini' || c === 'timelapse') {
        this.contenuto = c;
      }

      if (o === 'originale' || o === 'quota' || o === 'nome') {
        this.ordine = o;
      }
    } catch {}
  }

  cambiaLayout(layout: Layout): void {
    this.layout = layout;
    this.resetPagina();
    this.programmaTitoli();

    try {
      localStorage.setItem(this.storageKey('layout-compatta-v1'), layout);
    } catch {}
  }

  cambiaContenuto(contenuto: Contenuto): void {
    this.contenuto = contenuto;
    this.resetPagina();
    this.playerAttivo = null;

    try {
      localStorage.setItem(this.storageKey('contenuto'), contenuto);
    } catch {}
  }

  cambiaOrdine(valore: string): void {
    if (valore !== 'originale' && valore !== 'quota' && valore !== 'nome') {
      return;
    }

    this.ordine = valore;
    this.resetPagina();

    try {
      localStorage.setItem(this.storageKey('ordine'), valore);
    } catch {}
  }

  // MC_PAGINATION_V114
  readonly opzioniPagina = [24, 48, 72, 96, 120, 144, 192];
  private paginaRichiesta = 1;
  private dimensioneManuale: number | null = null;
  private mobilePagine = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['webcam'] || changes['provincia'] || changes['province'] || changes['filtroRegione']) {
      this.resetPagina();
    }
  }

  @HostListener('window:resize')
  aggiornaDimensioneResponsive(): void {
    if (!this.mcIsBrowser) return;
    const mobile = window.matchMedia('(max-width: 1025px) and (orientation: portrait), (max-width: 767px)').matches;
    if (mobile !== this.mobilePagine) {
      this.mobilePagine = mobile;
      if (this.dimensioneManuale === null) this.resetPagina();
    }
  }

  get perPagina(): number {
    return this.dimensioneManuale ?? (this.layout === 'compatta'
      ? (this.mobilePagine ? 48 : 72)
      : (this.mobilePagine ? 24 : 48));
  }

  get totalePagine(): number { return Math.max(1, Math.ceil(this.filtrate.length / this.perPagina)); }
  get pagina(): number { return Math.min(this.paginaRichiesta, this.totalePagine); }
  get primoRisultato(): number { return this.filtrate.length ? (this.pagina - 1) * this.perPagina + 1 : 0; }
  get ultimoRisultato(): number { return Math.min(this.pagina * this.perPagina, this.filtrate.length); }
  get webcamPagina(): WebcamDashboardItem[] {
    return this.filtrate.slice((this.pagina - 1) * this.perPagina, this.pagina * this.perPagina);
  }
  get pagineVisibili(): number[] {
    const inizio = Math.max(1, Math.min(this.pagina - 2, this.totalePagine - 4));
    return Array.from({length: Math.min(5, this.totalePagine)}, (_, i) => inizio + i);
  }
  private resetPagina(): void {
    this.mcResetV62();
    this.paginaRichiesta = 1;
    this.playerAttivo = null;
    this.feratelInlineId = null;
    this.feratelInlineSafe = null;
    this.annullaRetry();
  }
  cambiaRicerca(valore: string): void { this.ricerca = valore; this.resetPagina(); }
  cambiaSoloTimelapse(valore: boolean): void { this.soloTimelapse = valore; this.resetPagina(); }
  cambiaPerPagina(valore: string): void {
    const n = Number(valore);
    if (valore !== 'auto' && !this.opzioniPagina.includes(n)) return;
    this.dimensioneManuale = valore === 'auto' ? null : n;
    this.resetPagina();
    this.programmaTitoli();
  }
  get sceltaPerPagina(): string { return this.dimensioneManuale === null ? 'auto' : String(this.dimensioneManuale); }
  vaiPagina(valore: number): void {
    const nuova = Math.max(1, Math.min(valore, this.totalePagine));
    if (nuova === this.pagina) return;
    this.resetPagina();
    this.paginaRichiesta = nuova;
    this.programmaTitoli();
    if (this.mcIsBrowser) requestAnimationFrame(() => {
      if (!this.destroyed) this.host.nativeElement.querySelector('.wc-pagination-top')?.scrollIntoView({block: 'start', behavior: 'auto'});
    });
  }
  private urlBloccato(url?: string): boolean {
    if (!url) return false;
    try {
      const host = new URL(url, 'https://meteocampoli.altervista.org/').hostname.toLowerCase().replace(/\.$/, '');
      return host === 'weather.prodolon.it' || host.endsWith('.weather.prodolon.it');
    } catch { return false; }
  }
  private webcamBloccata(w: WebcamDashboardItem): boolean {
    return this.urlBloccato(w.immagine) || this.urlBloccato(w.streamUrl);
  }
  get numeroWebcam(): number { return this.webcam.filter(w => !this.webcamBloccata(w)).length; }

  get numeroTimelapse(): number {
    return this.webcam.filter((camera) => !this.webcamBloccata(camera) && !!camera.windyId).length;
  }

  private cachedFilterSource: WebcamDashboardItem[] | null = null;
  private cachedFilterLength = -1;
  private cachedFilterKey = '';
  private cachedFilterResult: WebcamDashboardItem[] = [];

  get filtrate(): WebcamDashboardItem[] {
    const query = this.ricerca.trim().toLocaleLowerCase('it-IT');
    const key = JSON.stringify([query, this.filtroRegione, this.regione, this.province.length, this.provincia, this.soloTimelapse, this.ordine]);
    if (this.cachedFilterSource === this.webcam && this.cachedFilterLength === this.webcam.length && this.cachedFilterKey === key) {
      return this.cachedFilterResult;
    }

    const lista = this.webcam.filter((camera) =>
      !this.webcamBloccata(camera) &&
      (!this.filtroRegione || !this.regione || this.getRegione(camera.luogo) === this.regione) &&
      (this.province.length > 0 || !this.provincia ||
        this.getProvincia(camera.luogo) === this.provincia) &&
      (!this.soloTimelapse || !!camera.windyId) &&
      (!query || `${camera.luogo} ${camera.fonte} ${camera.quota}`
        .toLocaleLowerCase('it-IT')
        .includes(query))
    );

    if (this.ordine === 'quota') {
      lista.sort((a, b) => b.quota - a.quota);
    }

    if (this.ordine === 'nome') {
      lista.sort((a, b) => a.luogo.localeCompare(b.luogo, 'it'));
    }

    this.cachedFilterSource = this.webcam;
    this.cachedFilterLength = this.webcam.length;
    this.cachedFilterKey = key;
    this.cachedFilterResult = lista;
    return lista;
  }

  private readonly proxyWebcamMatchers: {
    cam: string;
    match: (url: URL) => boolean;
  }[] = [
    {
      cam: 'livata',
      match: url =>
        /^(?:www\.)?livata\.it$/i.test(url.hostname) &&
        url.pathname === '/ccam.jpg'
    },
    {
      cam: 'monna',
      match: url =>
        /(^|\.)ramsatwebcams\.it$/i.test(url.hostname) &&
        url.pathname === '/monna002/foto/monna_arrivo2.jpg'
    },
    {
      cam: 'wterm-foscam',
      match: url =>
        /^(?:www\.)?wterm\.netsons\.org$/i.test(url.hostname) &&
        url.pathname === '/foscam/FoscamCamera_E8ABFAA5158D/snap/webcamlogo.php'
    },
    {
      cam: 'passolanciano',
      match: url =>
        /(^|\.)ramsatwebcams\.it$/i.test(url.hostname) &&
        url.pathname === '/pl/upt360/foto/passolanciano_05gz2.jpg'
    },
    {
      cam: 'roccadimezzo',
      match: url =>
        /^(?:www\.)?caputfrigoris\.it$/i.test(url.hostname) &&
        url.pathname === '/rete-meteo/roccadimezzo/foscam/FI9900P_00626E9317F5/snap/webcam.jpg'
    },
    {
      cam: 'scanno-paese',
      match: url =>
        /^(?:www\.)?sinetsrl\.it$/i.test(url.hostname) &&
        url.pathname === '/webcam/scanno/webcam.php'
    },
    {
      cam: 'lago-scanno',
      match: url =>
        /^(?:www\.)?sinetsrl\.it$/i.test(url.hostname) &&
        url.pathname === '/webcam/lago/webcam.php'
    },
    {
      cam: 'meteotorre',
      match: url =>
        /^(?:www\.)?meteotorre\.it$/i.test(url.hostname) &&
        url.pathname === '/webcam3/webcam.jpg'
    },
    {
      cam: 'meteoplanet-2',
      match: url => {
        const diretta =
          /^(?:www\.)?streaming\.vistalive\.cloud$/i.test(url.hostname) &&
          url.pathname === '/memfs/346b9d95-f86b-4e5c-ab47-d33e37f63ff9.jpg';

        if (diretta) {
          return true;
        }

        if (
          /^(?:www\.)?meteoplanet\.it$/i.test(url.hostname) &&
          url.pathname === '/layout/webcam/view/'
        ) {
          const destinazione = (url.searchParams.get('url') || '');
          return destinazione.includes(
            'streaming.vistalive.cloud/memfs/346b9d95-f86b-4e5c-ab47-d33e37f63ff9.jpg'
          );
        }

        return false;
      }
    }
  ];

  private urlProxyWebcam(originale: string): string {
    try {
      const url = new URL(originale, this.mcIsBrowser ? document.baseURI : 'https://meteocampoli.altervista.org/');
      const regola = this.proxyWebcamMatchers.find(item => item.match(url));
      return regola ? 'https://meteocampoli.altervista.org/assets/php/webcam-proxy.php?cam=' + encodeURIComponent(regola.cam) : originale;
    } catch { return originale; }
  }

  // Ramsat: conserva l'indirizzo originale al primo caricamento.
  isRamsat(webcam: WebcamDashboardItem): boolean {
    try {
      const host = new URL(webcam.immagine || '').hostname.toLowerCase();
      return host === 'ramsatwebcams.it' || host.endsWith('.ramsatwebcams.it');
    } catch { return false; }
  }

  // V60: thumbnails only for the fixed, audited pilot sources. Original URL remains available in zoom.
  private readonly mcThumbFailedV60 = new Set<string>();
  private readonly mcThumbV60: Readonly<Record<string, string>> = {
    'https://www.meteoterminillo.it/webcam/webcam.php': 'terminillo',
    'https://www.meteo-lazio.it/webcam-montefratta/webcam.php': 'monte-fratta',
    'https://www.meteo-lazio.it/webcam-montefratta3/webcam.php': 'monte-fratta',
    'https://www.meteoproject.it/ftp/webcam/rifugiorinaldi/terminillo.jpg': 'rinaldi',
    'https://www.campocatinometeo.it/capture1.jpg': 'campocatino'
  };
  anteprimaV60(w: WebcamDashboardItem): string {
    const original = this.immagine(w);
    if (!original || w.storica || webcamDirectV801(original) || this.mcThumbFailedV60.has(w.id) || !this.mcIsBrowser || location.hostname !== 'meteocampoli.altervista.org') return original;
    try {
      const u = new URL(original);
      u.searchParams.delete('_mc');
      // MC_THUMB_V61: stable preview URL; full resolution stays in immagine().
      const national = webcamThumbV61(u.href, this.versione);
      if (national) return national;
      const id = this.mcThumbV60[u.href];
      if (!id) return original;
      return '/assets/php/webcam-thumb-v60.php?cam=' + id + (this.versione ? '&v=' + this.versione : '');
    } catch { return original; }
  }
  erroreAnteprimaV60(w: WebcamDashboardItem, event: Event): void {
    const src = (event.target as HTMLImageElement).getAttribute('src') || '';
    if (!this.mcActivatedV62.has(w.id) || this.inAttesaRetry.has(w.id) || this.errori.has(w.id) || src !== this.anteprimaV60(w)) return;
    this.mcAttemptV62.delete(w.id);
    this.mcLoadedV62.delete(w.id);
    this.mcLastScanV62 = 0;
    this.mcScrollV62();
    if ((src.startsWith('/assets/php/webcam-thumb-v60.php?') || src.startsWith('/assets/php/webcam-thumb-v61.php?')) && !this.mcThumbFailedV60.has(w.id)) {
      this.mcThumbFailedV60.add(w.id);
      this.mcZonelessCdr.markForCheck();
      return;
    }
    this.errore(w);
  }

  immagine(webcam: WebcamDashboardItem): string {
    const originale = webcam.immagine || (webcam.windyId && /^\d+$/.test(webcam.windyId)
      ? `https://images-webcams.windy.com/${webcam.windyId.slice(-2)}/${webcam.windyId}/current/full/${webcam.windyId}.jpg`
      : '');

    if (this.urlBloccato(originale)) return '';
    if (!originale || webcam.storica) return originale;
    const tentativoV801 = this.tentativi.get(webcam.id) || 0;
    const nonceV801 = this.nonceRetry.get(webcam.id);
    const revisionV801 = nonceV801 ? Number(nonceV801.split('-').pop()) || this.versione : this.versione;
    const candidateV801 = webcamCandidateV801(originale,tentativoV801,revisionV801);
    if (candidateV801) return candidateV801;
    const url = this.urlProxyWebcam(originale);

    try {
      const parsed = new URL(url);
      const tentativo = this.tentativi.get(webcam.id) || 0;
      if (this.isRamsat(webcam)) {
        // Non alterare URL e parametri originali nel primo tentativo.
        if (tentativo === 0) return url;
        parsed.searchParams.delete('_mc');
        if (tentativo === 1) {
          parsed.searchParams.delete('d');
          // Se non ci sono parametri da togliere, usa un URL distinto.
          if (parsed.href === url) parsed.searchParams.set('_mc', this.nonceRetry.get(webcam.id) || String(this.versione));
        } else if (tentativo === 2) {
          parsed.searchParams.set('_mc', this.nonceRetry.get(webcam.id) || String(this.versione));
        } else {
          parsed.searchParams.delete('d');
          parsed.searchParams.set('_mc', this.nonceRetry.get(webcam.id) || String(this.versione));
        }
        return parsed.href;
      }
      if (tentativo === 2) return url;
      const nonce = this.nonceRetry.get(webcam.id);
      if (nonce || this.versione) parsed.searchParams.set('_mc', nonce || String(this.versione));
      else parsed.searchParams.delete('_mc');
      return parsed.toString();
    } catch {
      return url;
    }
  }

  streamPlayer(webcam: WebcamDashboardItem): SafeResourceUrl | null {
    const url = webcam.streamUrl;
    if (!url || !/^https:\/\/camstreamer\.com\/embed\/[A-Za-z0-9/?=&_-]+$/.test(url)) return null;
    const key = 'stream:' + url;
    let safe = this.playerUrls.get(key);
    if (!safe) {
      safe = this.sanitizer.bypassSecurityTrustResourceUrl(url);
      this.playerUrls.set(key, safe);
    }
    return safe;
  }

  // MC_SKYLINE_V162
  private readonly skylinePages: Readonly<Record<string, string>> = {
  "17": "https://www.skylinewebcams.com/webcam/italia/veneto/venezia/caorle-scogliera-viva.html",
  "23": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/bologna/bologna-torre-degli-asinelli.html",
  "44": "https://www.skylinewebcams.com/webcam/italia/calabria/catanzaro/catanzaro-ponte-bisantis.html",
  "52": "https://www.skylinewebcams.com/webcam/italia/sicilia/ragusa/piazza-san-giovanni.html",
  "57": "https://www.skylinewebcams.com/webcam/italia/lazio/roma/piazza-navona-roma.html",
  "63": "https://www.skylinewebcams.com/webcam/italia/lombardia/sondrio/livigno-ski-center.html",
  "66": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/forli-cesena/gatteo-a-mare.html",
  "86": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/sturla-beach.html",
  "92": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/corvara.html",
  "103": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/val-badia-piz-la-ila.html",
  "109": "https://www.skylinewebcams.com/webcam/italia/liguria/la-spezia/riomaggiore.html",
  "112": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/ravenna/milano-marittima.html",
  "121": "https://www.skylinewebcams.com/webcam/italia/toscana/pistoia/abetone-monte-gomito.html",
  "173": "https://www.skylinewebcams.com/webcam/italia/umbria/perugia/piazza-del-comune-assisi.html",
  "205": "https://www.skylinewebcams.com/webcam/italia/lazio/roma/piazza-di-spagna.html",
  "209": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/sestri-levante.html",
  "232": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/trento/canazei-val-di-fassa.html",
  "234": "https://www.skylinewebcams.com/webcam/italia/sicilia/palermo/punta-celesi.html",
  "239": "https://www.skylinewebcams.com/webcam/italia/liguria/imperia/cervo-ligure.html",
  "266": "https://www.skylinewebcams.com/webcam/italia/toscana/livorno/rosignano-solvay.html",
  "282": "https://www.skylinewebcams.com/webcam/italia/valle-daosta/aosta/courmayeur-val-ferret.html",
  "286": "https://www.skylinewebcams.com/webcam/italia/lazio/roma/fontana-di-trevi.html",
  "312": "https://www.skylinewebcams.com/webcam/italia/campania/napoli/napoli-maschio-angioino.html",
  "343": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/boccadasse-genova.html",
  "365": "https://www.skylinewebcams.com/webcam/italia/toscana/lucca/forte-dei-marmi-lungomare.html",
  "369": "https://www.skylinewebcams.com/webcam/italia/toscana/firenze/ponte-vecchio.html",
  "379": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/corvara-in-badia-dolomiti.html",
  "386": "https://www.skylinewebcams.com/webcam/italia/lombardia/sondrio/ski-area-bormio.html",
  "395": "https://www.skylinewebcams.com/webcam/italia/lombardia/milano/duomo-milano.html",
  "401": "https://www.skylinewebcams.com/webcam/italia/lombardia/sondrio/bormio-2000.html",
  "412": "https://www.skylinewebcams.com/webcam/italia/piemonte/verbania/lago-maggiore.html",
  "414": "https://www.skylinewebcams.com/webcam/italia/campania/salerno/costiera-amalfi.html",
  "416": "https://www.skylinewebcams.com/webcam/italia/veneto/venezia/rialto-canal-grande.html",
  "417": "https://www.skylinewebcams.com/webcam/italia/campania/salerno/ravello.html",
  "422": "https://www.skylinewebcams.com/webcam/italia/friuli-venezia-giulia/trieste/piazza-unita-italia.html",
  "431": "https://www.skylinewebcams.com/webcam/italia/veneto/venezia/canal-grande.html",
  "433": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/trento/lago-di-garda-torbole.html",
  "434": "https://www.skylinewebcams.com/webcam/italia/lombardia/milano/skyline-milano-city-life.html",
  "436": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/lungomare-di-rimini.html",
  "446": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/riccione-maranobeach.html",
  "457": "https://www.skylinewebcams.com/webcam/italia/veneto/venezia/riva-schiavoni.html",
  "458": "https://www.skylinewebcams.com/webcam/italia/veneto/venezia/san-giorgio.html",
  "473": "https://www.skylinewebcams.com/webcam/italia/campania/salerno/praiano-costiera.html",
  "475": "https://www.skylinewebcams.com/webcam/italia/liguria/savona/spiaggia-albenga.html",
  "476": "https://www.skylinewebcams.com/webcam/italia/veneto/venezia/jesolo-piazza-milano.html",
  "485": "https://www.skylinewebcams.com/webcam/italia/toscana/livorno/castiglioncello-porticciolo.html",
  "487": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/corvara-sassongher.html",
  "497": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/colfosco-alta-badia.html",
  "501": "https://www.skylinewebcams.com/webcam/italia/campania/salerno/praiano-costiera-amalfitana.html",
  "502": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/alta-badia-san-cassiano.html",
  "503": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/santa-margherita-ligure-genova.html",
  "504": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/spiaggia-santa-margherita-ligure.html",
  "513": "https://www.skylinewebcams.com/webcam/italia/toscana/firenze/piazza-signoria.html",
  "522": "https://www.skylinewebcams.com/webcam/italia/veneto/venezia/piazza-san-marco.html",
  "542": "https://www.skylinewebcams.com/webcam/italia/puglia/bari/polignano-a-mare.html",
  "571": "https://www.skylinewebcams.com/webcam/italia/sicilia/palermo/spiaggia-mondello.html",
  "574": "https://www.skylinewebcams.com/webcam/italia/sicilia/palermo/piazza-mondello.html",
  "580": "https://www.skylinewebcams.com/webcam/italia/calabria/crotone/porto-crotone.html",
  "582": "https://www.skylinewebcams.com/webcam/italia/sicilia/palermo/cattedrale-di-palermo.html",
  "586": "https://www.skylinewebcams.com/webcam/italia/sicilia/palermo/porto-palermo.html",
  "595": "https://www.skylinewebcams.com/webcam/italia/valle-daosta/aosta/pila-monte-bianco.html",
  "596": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/trento/riva-del-garda.html",
  "597": "https://www.skylinewebcams.com/webcam/italia/lazio/roma/piazza-cavour.html",
  "598": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/rimini.html",
  "605": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/spiaggia-di-rimini.html",
  "607": "https://www.skylinewebcams.com/webcam/italia/lazio/roma/piazza-venezia.html",
  "619": "https://www.skylinewebcams.com/webcam/italia/lazio/roma/castel-santangelo.html",
  "623": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/spiaggia-voltri.html",
  "633": "https://www.skylinewebcams.com/webcam/italia/campania/salerno/spiaggia-positano.html",
  "634": "https://www.skylinewebcams.com/webcam/italia/campania/salerno/minori-spiaggia.html",
  "635": "https://www.skylinewebcams.com/webcam/italia/campania/salerno/atrani-spiaggia.html",
  "650": "https://www.skylinewebcams.com/webcam/italia/calabria/catanzaro/gizzeria-lido-kitesurf.html",
  "663": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/passo-pordoi.html",
  "668": "https://www.skylinewebcams.com/webcam/italia/liguria/imperia/porto-vecchio-sanremo.html",
  "683": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/marmolada-dolomiti.html",
  "685": "https://www.skylinewebcams.com/webcam/italia/lazio/roma/roma-skyline.html",
  "692": "https://www.skylinewebcams.com/webcam/italia/lazio/roma/campo-de-fiori.html",
  "696": "https://www.skylinewebcams.com/webcam/italia/veneto/verona/lungolago-cisano-bardolino.html",
  "701": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/spiaggia-genova.html",
  "704": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/parco-acquatico-rimini.html",
  "707": "https://www.skylinewebcams.com/webcam/italia/lazio/roma/ponte-sisto.html",
  "710": "https://www.skylinewebcams.com/webcam/italia/umbria/perugia/passignano-sul-trasimeno.html",
  "718": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/trento/canazei.html",
  "722": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/parma/piazza-garibaldi.html",
  "731": "https://www.skylinewebcams.com/webcam/italia/campania/caserta/reggia-di-caserta.html",
  "734": "https://www.skylinewebcams.com/webcam/italia/lombardia/como/lago-di-como.html",
  "750": "https://www.skylinewebcams.com/webcam/italia/lombardia/milano/piazza-san-babila.html",
  "756": "https://www.skylinewebcams.com/webcam/italia/liguria/savona/vedetta-albenga.html",
  "762": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/arabba.html",
  "766": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/alleghe.html",
  "801": "https://www.skylinewebcams.com/webcam/italia/veneto/padova/padova-basilica-di-sant-antonio.html",
  "807": "https://www.skylinewebcams.com/webcam/italia/sicilia/palermo/addaura.html",
  "821": "https://www.skylinewebcams.com/webcam/italia/lombardia/sondrio/santa-caterina-valfurva.html",
  "826": "https://www.skylinewebcams.com/webcam/italia/sicilia/palermo/isola-delle-femmine.html",
  "827": "https://www.skylinewebcams.com/webcam/italia/toscana/siena/piazza-del-campo.html",
  "849": "https://www.skylinewebcams.com/webcam/italia/toscana/isola-elba/isola-d-elba-portoferraio.html",
  "851": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/passo-campolongo.html",
  "852": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/area-passo-pordoi.html",
  "854": "https://www.skylinewebcams.com/webcam/italia/veneto/venezia/rio-di-palazzo.html",
  "865": "https://www.skylinewebcams.com/webcam/italia/veneto/venezia/jesolo.html",
  "882": "https://www.skylinewebcams.com/webcam/italia/lombardia/brescia/passo-del-tonale.html",
  "889": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/cortina-d-ampezzo.html",
  "890": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/cortina-d-ampezzo-dolomiti.html",
  "912": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/ferrara/cento.html",
  "935": "https://www.skylinewebcams.com/webcam/italia/veneto/verona/verona.html",
  "936": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/trento/canazei-pecol.html",
  "941": "https://www.skylinewebcams.com/webcam/italia/veneto/venezia/spiaggia-jesolo.html",
  "945": "https://www.skylinewebcams.com/webcam/italia/sardegna/olbia-tempio/porto-san-paolo.html",
  "963": "https://www.skylinewebcams.com/webcam/italia/veneto/verona/arena-di-verona.html",
  "976": "https://www.skylinewebcams.com/webcam/italia/veneto/padova/prato-della-valle.html",
  "982": "https://www.skylinewebcams.com/webcam/italia/toscana/firenze/firenze-santa-maria-novella.html",
  "991": "https://www.skylinewebcams.com/webcam/italia/lazio/roma/via-del-corso.html",
  "1011": "https://www.skylinewebcams.com/webcam/italia/liguria/la-spezia/porto-venere.html",
  "1014": "https://www.skylinewebcams.com/webcam/italia/veneto/vicenza/marostica-scacchi.html",
  "1021": "https://www.skylinewebcams.com/webcam/italia/veneto/verona/ponte-castelvecchio.html",
  "1025": "https://www.skylinewebcams.com/webcam/italia/veneto/verona/castelvecchio.html",
  "1027": "https://www.skylinewebcams.com/webcam/italia/veneto/verona/piazza-san-zeno.html",
  "1029": "https://www.skylinewebcams.com/webcam/italia/veneto/verona/piazza-dei-signori.html",
  "1030": "https://www.skylinewebcams.com/webcam/italia/veneto/verona/panorama-di-verona.html",
  "1031": "https://www.skylinewebcams.com/webcam/italia/veneto/verona/piazza-erbe.html",
  "1037": "https://www.skylinewebcams.com/webcam/italia/veneto/venezia/caorle.html",
  "1050": "https://www.skylinewebcams.com/webcam/italia/veneto/vicenza/thiene.html",
  "1058": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/bellaria-igea-marina.html",
  "1067": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/trento/chiesa-di-san-floriano.html",
  "1069": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/selva-di-val-gardena.html",
  "1078": "https://www.skylinewebcams.com/webcam/italia/lombardia/sondrio/cima-piazzi.html",
  "1081": "https://www.skylinewebcams.com/webcam/italia/lombardia/bergamo/sarnico.html",
  "1084": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/arabba-dolomiti.html",
  "1085": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/selva-di-val-gardena-dolomiti.html",
  "1096": "https://www.skylinewebcams.com/webcam/italia/lombardia/como/como.html",
  "1098": "https://www.skylinewebcams.com/webcam/italia/lombardia/sondrio/livigno-ski-area.html",
  "1124": "https://www.skylinewebcams.com/webcam/italia/liguria/imperia/cervo.html",
  "1128": "https://www.skylinewebcams.com/webcam/italia/toscana/pistoia/pistoia-piazza-duomo.html",
  "1129": "https://www.skylinewebcams.com/webcam/italia/liguria/imperia/spiaggia-sanremo.html",
  "1142": "https://www.skylinewebcams.com/webcam/italia/veneto/padova/thermae-abano-montegrotto.html",
  "1151": "https://www.skylinewebcams.com/webcam/italia/lazio/roma/roma-colosseo.html",
  "1157": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/trento/canazei-piazza-marconi.html",
  "1162": "https://www.skylinewebcams.com/webcam/italia/calabria/reggio-calabria/stretto-messina-reggio-calabria.html",
  "1181": "https://www.skylinewebcams.com/webcam/italia/valle-daosta/aosta/breuil-cervinia-valtournenche.html",
  "1190": "https://www.skylinewebcams.com/webcam/italia/veneto/verona/liston.html",
  "1198": "https://www.skylinewebcams.com/webcam/italia/toscana/siena/siena.html",
  "1199": "https://www.skylinewebcams.com/webcam/italia/calabria/reggio-calabria/scilla-chianalea.html",
  "1204": "https://www.skylinewebcams.com/webcam/italia/liguria/savona/alassio.html",
  "1212": "https://www.skylinewebcams.com/webcam/italia/campania/salerno/furore.html",
  "1232": "https://www.skylinewebcams.com/webcam/italia/liguria/imperia/san-bartolomeo-al-mare.html",
  "1234": "https://www.skylinewebcams.com/webcam/italia/liguria/imperia/bordighera.html",
  "1236": "https://www.skylinewebcams.com/webcam/italia/campania/napoli/procida-porto.html",
  "1241": "https://www.skylinewebcams.com/webcam/italia/toscana/lucca/spiaggia-viareggio.html",
  "1248": "https://www.skylinewebcams.com/webcam/italia/campania/napoli/napoli-posillipo.html",
  "1256": "https://www.skylinewebcams.com/webcam/italia/liguria/imperia/ventimiglia.html",
  "1257": "https://www.skylinewebcams.com/webcam/italia/toscana/isola-elba/isola-elba-cavoli.html",
  "1266": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/ferrara/comacchio-lido-delle-nazioni.html",
  "1267": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/ferrara/lido-delle-nazioni.html",
  "1273": "https://www.skylinewebcams.com/webcam/italia/campania/napoli/napoli-piazza-garibaldi.html",
  "1287": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/san-cassiano-sciare.html",
  "1288": "https://www.skylinewebcams.com/webcam/italia/campania/napoli/piazza-del-plebiscito.html",
  "1290": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/badia-san-leonardo.html",
  "1293": "https://www.skylinewebcams.com/webcam/italia/campania/napoli/sorrento.html",
  "1300": "https://www.skylinewebcams.com/webcam/italia/veneto/venezia/ponte-di-calatrava.html",
  "1301": "https://www.skylinewebcams.com/webcam/italia/liguria/imperia/spiaggia-bordighera.html",
  "1309": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/ferrara/piazza-trento-e-trieste.html",
  "1310": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/ferrara/piazza-della-cattedrale.html",
  "1311": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/ferrara/corso-martiri-della-liberta.html",
  "1312": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/ferrara/piazza-del-municipio.html",
  "1318": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/spiaggia-di-recco.html",
  "1319": "https://www.skylinewebcams.com/webcam/italia/liguria/savona/darsena-di-albenga.html",
  "1321": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/trento/alba-di-canazei.html",
  "1322": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/chiesa-san-biagio.html",
  "1333": "https://www.skylinewebcams.com/webcam/italia/lombardia/milano/piazza-duca-dsosta.html",
  "1336": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/borgo-bogliasco.html",
  "1337": "https://www.skylinewebcams.com/webcam/italia/calabria/cosenza/cosenza.html",
  "1352": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/san-vigilio-di-marebbe.html",
  "1360": "https://www.skylinewebcams.com/webcam/italia/lombardia/sondrio/grosotto.html",
  "1361": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/misurina-le-tre-cime-di-lavaredo.html",
  "1365": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/selva-di-val-gardena-gruppo-sella.html",
  "1367": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/paraggi.html",
  "1375": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/cattolica.html",
  "1376": "https://www.skylinewebcams.com/it/webcam/italia/sicilia/catania/etna-piazzale-rifugio-sapienza.html",
  "1384": "https://www.skylinewebcams.com/webcam/italia/lazio/viterbo/viterbo.html",
  "1388": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/ravenna/milano-marittima-emilia-romagna.html",
  "1389": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/reggio-emilia/cavriago.html",
  "1391": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/trento/vermiglio.html",
  "1411": "https://www.skylinewebcams.com/webcam/italia/campania/napoli/terzigno-vesuvio.html",
  "1414": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/colfosco-corvara-in-badia.html",
  "1420": "https://www.skylinewebcams.com/webcam/italia/sicilia/messina/santa-margherita.html",
  "1427": "https://www.skylinewebcams.com/webcam/italia/toscana/pistoia/doganaccia-seggiovia.html",
  "1430": "https://www.skylinewebcams.com/webcam/italia/calabria/catanzaro/gizzeria.html",
  "1431": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/averau.html",
  "1437": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/parco-naturale-fanes-sennes-braies.html",
  "1466": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/zoldo-alto.html",
  "1471": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/la-villa-alta-badia.html",
  "1481": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/badia-bolzano.html",
  "1482": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/auronzo-di-cadore-lago-antorno.html",
  "1486": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/trento/val-di-fassa.html",
  "1487": "https://www.skylinewebcams.com/webcam/italia/lombardia/bergamo/zogno.html",
  "1496": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/panorama-di-colfosco.html",
  "1500": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/trento/moena-passo-san-pellegrino.html",
  "1503": "https://www.skylinewebcams.com/webcam/italia/veneto/venezia/spiaggia-di-jesolo.html",
  "1513": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/colfosco-bolzano.html",
  "1529": "https://www.skylinewebcams.com/webcam/italia/lazio/viterbo/meteo-viterbo.html",
  "1531": "https://www.skylinewebcams.com/webcam/italia/lombardia/lodi/lodi.html",
  "1534": "https://www.skylinewebcams.com/webcam/italia/piemonte/verbania/baveno-lago-maggiore.html",
  "1539": "https://www.skylinewebcams.com/webcam/italia/liguria/imperia/i-due-porti-di-sanremo.html",
  "1544": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/trento/panorama-di-val-di-fassa.html",
  "1549": "https://www.skylinewebcams.com/webcam/italia/veneto/verona/panorama-bardolino.html",
  "1552": "https://www.skylinewebcams.com/webcam/italia/sicilia/palermo/porticciolo-di-isola-delle-femmine.html",
  "1554": "https://www.skylinewebcams.com/webcam/italia/calabria/reggio-calabria/villa-san-giovanni.html",
  "1555": "https://www.skylinewebcams.com/webcam/italia/campania/salerno/costiera-amalfitana.html",
  "1562": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/pesaro-urbino/gabicce-mare.html",
  "1563": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/genova-sant-eusebio.html",
  "1589": "https://www.skylinewebcams.com/webcam/italia/lombardia/bergamo/panorama-di-zogno.html",
  "1590": "https://www.skylinewebcams.com/webcam/italia/lombardia/brescia/meteo-brescia.html",
  "1591": "https://www.skylinewebcams.com/webcam/italia/campania/napoli/panorama-di-sorrento.html",
  "1595": "https://www.skylinewebcams.com/webcam/italia/lazio/roma/meteo-roma.html",
  "1599": "https://www.skylinewebcams.com/webcam/italia/piemonte/verbania/vezzo-lago-maggiore.html",
  "1608": "https://www.skylinewebcams.com/webcam/italia/puglia/taranto/meteo-taranto.html",
  "1610": "https://www.skylinewebcams.com/webcam/italia/sicilia/messina/panorama-di-messina.html",
  "1621": "https://www.skylinewebcams.com/webcam/italia/toscana/pisa/volterra-diacceroni.html",
  "1624": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/rimini-parco-regina-margherita.html",
  "1628": "https://www.skylinewebcams.com/webcam/italia/toscana/arezzo/montemignaio.html",
  "1632": "https://www.skylinewebcams.com/webcam/italia/sicilia/catania/spiaggia-di-catania.html",
  "1633": "https://www.skylinewebcams.com/webcam/italia/sicilia/catania/centro-di-catania.html",
  "1635": "https://www.skylinewebcams.com/webcam/italia/friuli-venezia-giulia/udine/tarcento-udine.html",
  "1640": "https://www.skylinewebcams.com/webcam/italia/lombardia/varese/laveno-mombello.html",
  "1642": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/san-vigilio-di-marebbe-bolzano.html",
  "1643": "https://www.skylinewebcams.com/webcam/italia/sicilia/catania/golfo-e-spiaggia-di-catania.html",
  "1655": "https://www.skylinewebcams.com/webcam/italia/lazio/roma/roma-largo-di-torre-argentina.html",
  "1658": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/meteo-riccione.html",
  "1661": "https://www.skylinewebcams.com/webcam/italia/veneto/verona/panorama-di-bardolino.html",
  "1663": "https://www.skylinewebcams.com/webcam/italia/campania/salerno/atrani-costiera-amalfitana.html",
  "1664": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/genova-oregina.html",
  "1669": "https://www.skylinewebcams.com/webcam/italia/lombardia/lodi/santangelo-lodigiano-castello-morando-bolognini.html",
  "1673": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/bologna/pianoro-livergnano.html",
  "1676": "https://www.skylinewebcams.com/webcam/italia/toscana/isola-elba/rio-marina.html",
  "1678": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/piazzale-san-martino-riccione.html",
  "1687": "https://www.skylinewebcams.com/webcam/italia/lombardia/mantova/monzambano.html",
  "1693": "https://www.skylinewebcams.com/webcam/italia/toscana/isola-elba/fetovaia.html",
  "1694": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/genova-spiaggia-di-voltri.html",
  "1700": "https://www.skylinewebcams.com/webcam/italia/calabria/vibo-valentia/vibo-valentia.html",
  "1703": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/spiaggia-di-cattolica.html",
  "1705": "https://www.skylinewebcams.com/webcam/italia/veneto/vicenza/thiene-corso-garibaldi.html",
  "1713": "https://www.skylinewebcams.com/webcam/italia/veneto/vicenza/vicenza-piazza-matteotti.html",
  "1714": "https://www.skylinewebcams.com/webcam/italia/veneto/vicenza/vicenza-basilica-palladiana.html",
  "1718": "https://www.skylinewebcams.com/webcam/italia/sicilia/catania/spiaggia-di-catania-etna.html",
  "1730": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/mareo-san-vigilio-di-marebbe.html",
  "1732": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/porto-di-cattolica.html",
  "1733": "https://www.skylinewebcams.com/webcam/italia/marche/pesaro-urbino/marina-di-gabicce-mare.html",
  "1738": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/panorama-di-riccione.html",
  "1750": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/vernazzola.html",
  "1752": "https://www.skylinewebcams.com/webcam/italia/marche/pesaro-urbino/panorama-di-gabicce-mare.html",
  "1753": "https://www.skylinewebcams.com/webcam/italia/marche/pesaro-urbino/gabicce-mare-marche.html",
  "1754": "https://www.skylinewebcams.com/webcam/italia/calabria/cosenza/bianchi.html",
  "1755": "https://www.skylinewebcams.com/webcam/italia/calabria/cosenza/panorama-di-bianchi.html",
  "1760": "https://www.skylinewebcams.com/webcam/italia/veneto/vicenza/campanile-del-duomo-di-thiene-vista-nord.html",
  "1761": "https://www.skylinewebcams.com/webcam/italia/veneto/vicenza/campanile-del-duomo-di-thiene-vista-est.html",
  "1768": "https://www.skylinewebcams.com/webcam/italia/liguria/imperia/bordighera-riviera-ligure.html",
  "1772": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/panorama-di-rimini.html",
  "1774": "https://www.skylinewebcams.com/webcam/italia/campania/salerno/vietri-sul-mare.html",
  "1790": "https://www.skylinewebcams.com/webcam/italia/valle-daosta/aosta/cogne-gran-paradiso.html",
  "1953": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/ravenna/pinarella-di-cervia.html",
  "1956": "https://www.skylinewebcams.com/webcam/italia/piemonte/verbania/lago-maggiore-baveno.html",
  "1962": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/san-vigilio-di-marebbe-dolomiti.html",
  "2294": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/porto-di-genova.html",
  "2300": "https://www.skylinewebcams.com/webcam/italia/lombardia/sondrio/panorama-di-livigno.html",
  "2353": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/chiesa-di-santa-caterina-di-alessandria.html",
  "2379": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/la-valle-alta-badia.html",
  "2380": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/spiaggia-di-riccione-rimini.html",
  "2403": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/rimini-marina-centro.html",
  "2538": "https://www.skylinewebcams.com/webcam/italia/lombardia/brescia/ponte-di-legno-passo-tonale.html",
  "2557": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/canale-dagordo-belluno.html",
  "2559": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/cogoleto-genova.html",
  "2588": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/genova-voltri.html",
  "2589": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/voltri-genova.html",
  "2614": "https://www.skylinewebcams.com/webcam/italia/friuli-venezia-giulia/udine/tarvisio-udine.html",
  "2660": "https://www.skylinewebcams.com/webcam/italia/toscana/massa-carrara/circolo-della-vela-marina-di-massa.html",
  "2679": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/torrente-varenna-idrogeologico.html",
  "2686": "https://www.skylinewebcams.com/webcam/italia/toscana/pistoia/doganaccia-pistoia.html",
  "2712": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/val-badia-longiaru.html",
  "2725": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/torrente-bisagno-idrogeologico.html",
  "2767": "https://www.skylinewebcams.com/webcam/italia/calabria/catanzaro/catanzaro-teatro-politeama.html",
  "2800": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/selva-di-val-gardena-alpe-di-siusi.html",
  "2804": "https://www.skylinewebcams.com/webcam/italia/lombardia/pavia/cigognola-pavia.html",
  "2805": "https://www.skylinewebcams.com/webcam/italia/toscana/lucca/lido-di-camaiore-versilia.html",
  "2833": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/trento/moena.html",
  "2835": "https://www.skylinewebcams.com/webcam/italia/toscana/pistoia/abetone-pulicchio.html",
  "2842": "https://www.skylinewebcams.com/webcam/italia/campania/salerno/spiaggia-di-amalfi.html",
  "2856": "https://www.skylinewebcams.com/webcam/italia/lombardia/bergamo/zogno-bergamo.html",
  "2886": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/miramare-di-rimini.html",
  "2900": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/cattolica-rimini.html",
  "2901": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/spiaggia-di-cattolica-rimini.html",
  "2902": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/rimini-spiaggia-di-cattolica.html",
  "2916": "https://www.skylinewebcams.com/webcam/italia/campania/salerno/costiera-amalfitana-ravello.html",
  "2962": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/spiaggia-di-riccione-riviera-romagnola.html",
  "2975": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/misano-adriatico-rimini.html",
  "2976": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/misano-adriatico.html",
  "3001": "https://www.skylinewebcams.com/webcam/italia/toscana/isola-elba/spiaggia-innamorata.html",
  "3007": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/santilario-genova.html",
  "3016": "https://www.skylinewebcams.com/webcam/italia/sicilia/messina/messina.html",
  "3021": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/col-de-varda-misurina.html",
  "3028": "https://www.skylinewebcams.com/webcam/italia/toscana/lucca/forte-dei-marmi-versilia.html",
  "3031": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/san-martino-in-badia-dolomiti.html",
  "3034": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/sass-de-putia-dolomiti.html",
  "3050": "https://www.skylinewebcams.com/webcam/italia/toscana/pisa/spiaggia-tirrenia.html",
  "3069": "https://www.skylinewebcams.com/webcam/italia/piemonte/verbania/vezzo-mottarone.html",
  "3071": "https://www.skylinewebcams.com/webcam/italia/liguria/la-spezia/bonassola.html",
  "3137": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/forli-cesena/spiaggia-cesenatico.html",
  "3147": "https://www.skylinewebcams.com/webcam/italia/veneto/verona/soave.html",
  "3157": "https://www.skylinewebcams.com/webcam/italia/marche/pesaro-urbino/spiaggia-gabicce-mare.html",
  "3185": "https://www.skylinewebcams.com/webcam/italia/liguria/la-spezia/deiva-marina.html",
  "3186": "https://www.skylinewebcams.com/webcam/italia/sicilia/enna/castello-di-lombardia.html",
  "3187": "https://www.skylinewebcams.com/webcam/italia/sicilia/enna/grotta-del-custode.html",
  "3195": "https://www.skylinewebcams.com/webcam/italia/sicilia/enna/belvedere.html",
  "3200": "https://www.skylinewebcams.com/webcam/italia/toscana/firenze/ponte-vecchio-lungarno.html",
  "3211": "https://www.skylinewebcams.com/webcam/italia/sicilia/enna/museo-del-mito.html",
  "3236": "https://www.skylinewebcams.com/webcam/italia/piemonte/verbania/gravellona-toce.html",
  "3239": "https://www.skylinewebcams.com/webcam/italia/piemonte/novara/oleggio-castello.html",
  "3240": "https://www.skylinewebcams.com/webcam/italia/lombardia/sondrio/grosio-val-grosina.html",
  "3256": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/alta-badia-colfosco.html",
  "3263": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/trento/riva-del-garda-trento.html",
  "3267": "https://www.skylinewebcams.com/webcam/italia/sicilia/enna/piazza-duomo.html",
  "3404": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/san-vigilio-di-marebbe-plan-de-corones.html",
  "3419": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/baia-di-sturla.html",
  "3421": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/rapallo.html",
  "3519": "https://www.skylinewebcams.com/webcam/italia/campania/napoli/panorama-penisola-sorrentina.html",
  "3565": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/trento/canazei-toe-belvedere.html",
  "3590": "https://www.skylinewebcams.com/webcam/italia/lombardia/varese/maccagno-lago-maggiore.html",
  "3600": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/gares-canale-dagordo.html",
  "3645": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/trento/campitello-di-fassa.html",
  "3668": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/torre-pedrera.html",
  "3678": "https://www.skylinewebcams.com/webcam/italia/lombardia/pavia/canneto-pavese.html",
  "3709": "https://www.skylinewebcams.com/webcam/italia/lombardia/bergamo/osio-sotto.html",
  "3710": "https://www.skylinewebcams.com/webcam/italia/toscana/pistoia/abetone-monte-libro-aperto.html",
  "3713": "https://www.skylinewebcams.com/webcam/italia/lombardia/sondrio/valdidentro.html",
  "3716": "https://www.skylinewebcams.com/webcam/italia/campania/napoli/castel-nuovo-maschio-angioino.html",
  "3717": "https://www.skylinewebcams.com/webcam/italia/lombardia/sondrio/livigno-ski-area-san-rocco.html",
  "3779": "https://www.skylinewebcams.com/webcam/italia/veneto/venezia/sottomarina-chioggia.html",
  "3783": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/sottoguda-marmolada.html",
  "3786": "https://www.skylinewebcams.com/webcam/italia/lombardia/sondrio/semogo-valdidentro.html",
  "3831": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/riccione-panorama.html",
  "3846": "https://www.skylinewebcams.com/webcam/italia/lombardia/milano/san-siro.html",
  "3975": "https://www.skylinewebcams.com/webcam/italia/campania/napoli/corso-umberto-i.html",
  "3999": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/lago-di-alleghe.html",
  "4013": "https://www.skylinewebcams.com/webcam/italia/lombardia/como/tremezzina-lago-di-como.html",
  "4016": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/trento/madonna-di-campiglio-centro.html",
  "4060": "https://www.skylinewebcams.com/webcam/italia/toscana/lucca/spiaggia-lido-di-camaiore.html",
  "4104": "https://www.skylinewebcams.com/webcam/italia/puglia/brindisi/guna-beach.html",
  "4116": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/rimini/bellaria.html",
  "4164": "https://www.skylinewebcams.com/webcam/italia/toscana/pisa/tirrenia.html",
  "4198": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/quarto.html",
  "4199": "https://www.skylinewebcams.com/webcam/italia/campania/salerno/cetara.html",
  "4220": "https://www.skylinewebcams.com/webcam/italia/lazio/roma/guidonia.html",
  "4241": "https://www.skylinewebcams.com/webcam/italia/lombardia/sondrio/trepalle-livigno.html",
  "4279": "https://www.skylinewebcams.com/webcam/italia/campania/salerno/maiori.html",
  "4292": "https://www.skylinewebcams.com/webcam/italia/lombardia/monza-e-brianza/cogliate.html",
  "4325": "https://www.skylinewebcams.com/webcam/italia/piemonte/verbania/lago-di-mergozzo.html",
  "4355": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/bologna/sasso-marconi-piazza-dei-martiri-della-liberazione.html",
  "4439": "https://www.skylinewebcams.com/webcam/italia/piemonte/verbania/lago-maggiore-isola-san-giovanni.html",
  "4471": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/spiaggia-di-zoagli.html",
  "4472": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/zoagli.html",
  "4516": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/longiaru-dolomiti.html",
  "4527": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/moritzino.html",
  "4528": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/moritzino-alta-badia.html",
  "4529": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/san-vigilio-marebbe.html",
  "4530": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/san-vigilio-marebbe-val-badia.html",
  "4538": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/badia-rifugio-lee.html",
  "4539": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/badia-santa-croce.html",
  "4540": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/santa-croce.html",
  "4543": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/corvara-alto-adige.html",
  "4544": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/alta-badia-corvara.html",
  "4551": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/plose-bressanone.html",
  "4556": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/dolomiti-san-vigilio-di-marebbe.html",
  "4577": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/alta-badia-la-villa.html",
  "4578": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/dolomiti-alta-badia.html",
  "4600": "https://www.skylinewebcams.com/webcam/italia/friuli-venezia-giulia/pordenone/clauzetto-grotte-pradis.html",
  "4609": "https://www.skylinewebcams.com/webcam/italia/veneto/vicenza/isola-vicentina.html",
  "4613": "https://www.skylinewebcams.com/webcam/italia/veneto/venezia/mestre.html",
  "4619": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/colfosco-alta-badia-dolomiti.html",
  "4620": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/colfosco-dolomiti.html",
  "4624": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/san-martino-in-badia.html",
  "4637": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/lago-di-alleghe-monte-civetta.html",
  "4646": "https://www.skylinewebcams.com/webcam/italia/liguria/imperia/golfo-di-ospedaletti.html",
  "4667": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/quinto-al-mare.html",
  "4688": "https://www.skylinewebcams.com/webcam/italia/lazio/roma/pista-aeromodellistica-gao.html",
  "4702": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/colfosco-sellaronda-val-stella-alpina.html",
  "4769": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/spiaggia-priaruggia.html",
  "4806": "https://www.skylinewebcams.com/webcam/italia/puglia/bari/spiaggia-di-bari.html",
  "4824": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/san-cassiano-dolomiti.html",
  "4825": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/san-cassiano-alta-badia.html",
  "4826": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/passo-campolongo-dolomiti.html",
  "4850": "https://www.skylinewebcams.com/webcam/italia/veneto/vicenza/schio-piazza-statuto.html",
  "4851": "https://www.skylinewebcams.com/webcam/italia/veneto/vicenza/schio.html",
  "4852": "https://www.skylinewebcams.com/webcam/italia/veneto/vicenza/schio-piazza-rossi.html",
  "4982": "https://www.skylinewebcams.com/webcam/italia/lombardia/sondrio/redasco-valgrosina.html",
  "5000": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/dolomiti-san-cassiano.html",
  "5005": "https://www.skylinewebcams.com/webcam/italia/liguria/imperia/panoramica-ventimiglia.html",
  "5006": "https://www.skylinewebcams.com/webcam/italia/lombardia/milano/basilica-di-san-lorenzo-maggiore.html",
  "5045": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/san-cassiano.html",
  "5048": "https://www.skylinewebcams.com/webcam/italia/liguria/imperia/san-remo.html",
  "5053": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/san-cassiano-piz-sorega.html",
  "5144": "https://www.skylinewebcams.com/webcam/italia/sicilia/palermo/santa-flavia-baia-di-porticello.html",
  "5203": "https://www.skylinewebcams.com/webcam/italia/toscana/lucca/lido-di-camaiore.html",
  "5222": "https://www.skylinewebcams.com/webcam/italia/toscana/pisa/volterra-teatro-romano.html",
  "5241": "https://www.skylinewebcams.com/webcam/italia/puglia/bari/locorotondo.html",
  "5244": "https://www.skylinewebcams.com/webcam/italia/friuli-venezia-giulia/trieste/portopiccolo.html",
  "5245": "https://www.skylinewebcams.com/webcam/italia/lazio/roma/via-frattina.html",
  "5280": "https://www.skylinewebcams.com/webcam/italia/toscana/livorno/castiglioncello-livorno.html",
  "5282": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/lago-di-alleghe-dolomiti.html",
  "5288": "https://www.skylinewebcams.com/webcam/italia/puglia/bari/panorama-alberobello.html",
  "5303": "https://www.skylinewebcams.com/webcam/italia/puglia/brindisi/fasano.html",
  "5309": "https://www.skylinewebcams.com/webcam/italia/veneto/belluno/sottoguda-dolomiti.html",
  "5329": "https://www.skylinewebcams.com/webcam/italia/sicilia/enna/piazza-vittorio-emanuele.html",
  "5380": "https://www.skylinewebcams.com/webcam/italia/veneto/venezia/sottomarina-lido-chioggia.html",
  "5391": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/cicagna.html",
  "5392": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/torrente-lavagna-idrogeologico.html",
  "5401": "https://www.skylinewebcams.com/webcam/italia/toscana/grosseto/porto-santo-stefano-argentario.html",
  "5409": "https://www.skylinewebcams.com/webcam/italia/lombardia/sondrio/livigno-mottolino.html",
  "5436": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/spiaggia-di-genova-voltri.html",
  "5459": "https://www.skylinewebcams.com/webcam/italia/sardegna/sassari/baja-sardinia-costa-smeralda.html",
  "5508": "https://www.skylinewebcams.com/webcam/italia/campania/napoli/pozzuoli-macellum.html",
  "5543": "https://www.skylinewebcams.com/webcam/italia/sicilia/palermo/baia-di-porticello.html",
  "5565": "https://www.skylinewebcams.com/webcam/italia/veneto/vicenza/quinto-vicentino.html",
  "5578": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/longiaru.html",
  "5624": "https://www.skylinewebcams.com/webcam/italia/emilia-romagna/forli-cesena/villamarina-di-cesenatico.html",
  "5672": "https://www.skylinewebcams.com/webcam/italia/sicilia/catania/vulcano-etna-lato-sud.html",
  "5685": "https://www.skylinewebcams.com/webcam/italia/lombardia/sondrio/lago-delle-scale-valdidentro.html",
  "5698": "https://www.skylinewebcams.com/webcam/italia/lombardia/brescia/manerba-del-garda.html",
  "5760": "https://www.skylinewebcams.com/webcam/italia/lazio/roma/via-della-frezza.html",
  "5761": "https://www.skylinewebcams.com/webcam/italia/toscana/grosseto/gavorrano.html",
  "5801": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/la-villa-val-badia.html",
  "5804": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/trento/martignano.html",
  "5835": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/sassongher-corvara.html",
  "5837": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/la-valle.html",
  "5864": "https://www.skylinewebcams.com/webcam/italia/toscana/lucca/viareggio.html",
  "5902": "https://www.skylinewebcams.com/webcam/italia/calabria/cosenza/corso-mazzini.html",
  "5923": "https://www.skylinewebcams.com/webcam/italia/campania/napoli/maschio-angioino.html",
  "5954": "https://www.skylinewebcams.com/webcam/italia/toscana/pisa/panorama-torre-di-pisa.html",
  "5960": "https://www.skylinewebcams.com/webcam/italia/toscana/lucca/bagni-di-lucca.html",
  "5991": "https://www.skylinewebcams.com/webcam/italia/liguria/genova/panorama-genova.html",
  "6005": "https://www.skylinewebcams.com/webcam/italia/liguria/savona/loano.html",
  "6034": "https://www.skylinewebcams.com/webcam/italia/lazio/latina/piazza-della-liberta.html",
  "6049": "https://www.skylinewebcams.com/webcam/italia/calabria/cosenza/campora-san-giovanni.html",
  "6050": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/dolomiti-longiaru.html",
  "6052": "https://www.skylinewebcams.com/webcam/italia/liguria/la-spezia/portovenere-isola-palmaria.html",
  "6058": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/la-valle-dolomiti.html",
  "6071": "https://www.skylinewebcams.com/webcam/italia/sicilia/ragusa/panorama-ragusa-ibla.html",
  "6072": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/selva-di-val-gardena-sassolungo.html",
  "6144": "https://www.skylinewebcams.com/webcam/italia/piemonte/cuneo/neive-panorama-barbaresco.html",
  "6210": "https://www.skylinewebcams.com/webcam/italia/lombardia/varese/varese-piazza-della-repubblica.html",
  "6224": "https://www.skylinewebcams.com/webcam/italia/sardegna/sassari/la-maddalena.html",
  "6268": "https://www.skylinewebcams.com/webcam/italia/lazio/roma/campaegli.html",
  "6288": "https://www.skylinewebcams.com/webcam/italia/trentino-alto-adige/bolzano/dolomiti-san-martino-in-badia.html",
  "6305": "https://www.skylinewebcams.com/webcam/italia/umbria/perugia/panorama-gubbio.html"
};

  isSkyline(w: WebcamDashboardItem): boolean {
    return /(?:^|\.)skylinewebcams\.com(?:$|[/:?#])/i.test(w.fonte || '') ||
      /^https?:\/\/(?:[a-z0-9-]+\.)?visioray\.com(?:[/:?#]|$)/i.test(w.immagine || '') ||
      /^(?:[a-z0-9-]+\.)?visioray\.com$/i.test(w.fonte || '') ||
      /^https?:\/\/(?:[a-z0-9-]+\.)?skylinewebcams\.com(?:[/:?#]|$)/i.test(w.immagine || '');
  }

  skylineDirectUrl(w: WebcamDashboardItem): string | null {
    if (!this.isSkyline(w)) return null;
    const m = (w.immagine || '').match(/\/(?:img|snap)\/(\d+)\.jpg(?:[?#]|$)/i);
    if (m && this.skylinePages[m[1]]) return this.skylinePages[m[1]];
    return null;
  }

  skylinePageUrl(w: WebcamDashboardItem): string {
    return this.skylineDirectUrl(w) || 'https://www.skylinewebcams.com/it/webcam/italia.html';
  }


  // Inserire esclusivamente gli Embed concessi dal gestore per Meteo Campoli.
  private readonly skylineEmbeds: Readonly<Record<string, string>> = {};
  private skylineInlineId: string | null = null;
  private skylineInlineSafe: SafeResourceUrl | null = null;

  skylineAuthorizedEmbed(w: WebcamDashboardItem): string | null {
    if (!this.isSkyline(w)) return null;
    const m = (w.immagine || '').match(/\/(?:img|snap)\/(\d+)\.jpg(?:[?#]|$)/i);
    const raw = m ? this.skylineEmbeds[m[1]] : null;
    if (!raw) return null;
    try {
      const u = new URL(raw);
      if (u.protocol !== 'https:' || u.username || u.password || u.port ||
          !(u.hostname === 'skylinewebcams.com' || u.hostname.endsWith('.skylinewebcams.com') ||
            u.hostname === 'visioray.com' || u.hostname.endsWith('.visioray.com'))) return null;
      return u.href;
    } catch { return null; }
  }
  skylineInlineAttivo(w: WebcamDashboardItem): boolean {
    return this.playerAttivo === w.id && this.skylineInlineId === w.id;
  }
  skylineInlinePlayer(w: WebcamDashboardItem): SafeResourceUrl | null {
    return this.skylineInlineAttivo(w) ? this.skylineInlineSafe : null;
  }
  // MC_SKYLINE_V163
  apriSkylineVideo(w: WebcamDashboardItem): void {
    if (!this.mcIsBrowser || !this.isSkyline(w)) return;
    window.open(this.skylinePageUrl(w), '_blank', 'noopener,noreferrer');
  }

  toggleSkylineInline(w: WebcamDashboardItem): void {
    if (this.skylineInlineAttivo(w)) {
      this.playerAttivo = null;
      this.skylineInlineId = null;
      this.skylineInlineSafe = null;
    } else {
      const url = this.skylineAuthorizedEmbed(w);
      if (!url) return;
      this.feratelInlineId = null;
      this.feratelInlineSafe = null;
      this.skylineInlineSafe = this.sanitizer.bypassSecurityTrustResourceUrl(url);
      this.skylineInlineId = w.id;
      this.playerAttivo = w.id;
    }
    this.programmaTitoli();
  }

  fonteUrl(webcam: WebcamDashboardItem): string {
    // MC_V112_SOURCE_PAGE
    if (webcam.id === 'mc-v838-cannobio-lakeview' && webcam.sourcePage === 'https://lakeview.eu/it/webcam-cannobio/') return webcam.sourcePage;
    if (webcam.sourcePage && /^https:\/\/www\.(neveappennino|turismometeo)\.it\//.test(webcam.sourcePage)) return webcam.sourcePage;
    if (this.isSkyline(webcam)) return this.skylinePageUrl(webcam);
    if (webcam.streamUrl && !this.urlBloccato(webcam.streamUrl)) return webcam.streamUrl;
    if (this.urlBloccato('https://' + webcam.fonte)) return '#';
    return webcam.windyId
      ? 'https://www.windy.com/webcams/' + encodeURIComponent(webcam.windyId)
      : 'https://' + webcam.fonte;
  }

  aggiorna(): void {
    this.mcResetV62();
    this.mcThumbFailedV60.clear();
    this.annullaRetry();
    this.versione = Date.now();
    this.errori = new Set<string>();
    this.mcZonelessCdr.markForCheck();
  }

  errore(webcam: WebcamDashboardItem): void {
    if (!this.mcIsBrowser) { return; }
    const id = webcam.id;
    if (this.destroyed || this.inAttesaRetry.has(id) || this.errori.has(id)) return;
    const tentativo = this.tentativi.get(id) || 0;
    if (tentativo >= this.ritardiRetry.length || webcam.storica) {
      this.errori.add(id);
      this.mcZonelessCdr.markForCheck();
      return;
    }
    this.inAttesaRetry.add(id);
    this.mcZonelessCdr.markForCheck();
    const timer = setTimeout(() => {
      this.timerRetry.delete(id);
      if (this.destroyed) return;
      this.inAttesaRetry.delete(id);
      this.tentativi.set(id, tentativo + 1);
      this.nonceRetry.set(id, `${this.versione}-${tentativo + 1}-${Date.now()}`);
      this.mcActivatedV62.delete(id);
      this.mcAttemptV62.delete(id);
      this.mcLastScanV62=0;
      this.mcZonelessCdr.markForCheck();
      this.mcScrollV62();
    }, this.ritardiRetry[tentativo]);
    this.timerRetry.set(id, timer);
  }

  caricata(webcam: WebcamDashboardItem): void {
    const timer = this.timerRetry.get(webcam.id);
    if (timer !== undefined) clearTimeout(timer);
    this.timerRetry.delete(webcam.id);
    this.inAttesaRetry.delete(webcam.id);
    this.errori.delete(webcam.id);
    this.mcZonelessCdr.markForCheck();
    // Mantiene l'URL riuscito: azzerare il tentativo qui causerebbe un nuovo download.
  }

  // MC_FERATEL_INLINE_V113
  private feratelInlineId: string | null = null;
  private feratelInlineSafe: SafeResourceUrl | null = null;

  feratelInlineAttivo(w: WebcamDashboardItem): boolean {
    return this.playerAttivo === w.id && this.feratelInlineId === w.id;
  }

  feratelInlinePlayer(w: WebcamDashboardItem): SafeResourceUrl | null {
    return this.feratelInlineAttivo(w) ? this.feratelInlineSafe : null;
  }

  toggleFeratelInline(w: WebcamDashboardItem): void {
    if (this.feratelInlineAttivo(w)) {
      this.playerAttivo = null;
      this.feratelInlineId = null;
      this.feratelInlineSafe = null;
    } else {
      const raw = this.feratelVideoUrl(w);
      if (!raw) return;
      const url = new URL(raw);
      if (url.origin !== 'https://webtv.feratel.com' || url.pathname !== '/webtv/') return;
      this.feratelInlineSafe = this.sanitizer.bypassSecurityTrustResourceUrl(url.href);
      this.feratelInlineId = w.id;
      this.playerAttivo = w.id;
    }
    this.programmaTitoli();
  }

  togglePlayer(webcam: WebcamDashboardItem): void {
    this.feratelInlineId = null;
    this.playerAttivo = this.playerAttivo === webcam.id ? null : webcam.id;
    this.programmaTitoli();
  }

  track(_index: number, webcam: WebcamDashboardItem): string {
    return webcam.id;
  }

  getProvincia(luogo: string): string {
    const match = luogo.match(/\(([A-Z]{2})\)\s*$/i);
    return match ? match[1].toUpperCase() : '';
  }

  private senzaProvincia(luogo: string): string {
    return luogo.replace(/\s*\([A-Z]{2}\)\s*$/i, '').trim();
  }

  getNomePrincipale(luogo: string): string {
    return this.senzaProvincia(luogo).split(/\s+[-–—]\s+/)[0].trim();
  }

  getDettaglioLuogo(luogo: string): string {
    return this.senzaProvincia(luogo).split(/\s+[-–—]\s+/).slice(1).join(' – ').trim();
  }

  private storageKey(key: string): string {
    return `${this.storagePrefix}.${key}`;
  }
}
