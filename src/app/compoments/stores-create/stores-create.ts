import {Component, inject, OnDestroy, OnInit} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {GoogleMap as GoogleMapService} from '../../services/google-map';
import {debounceTime, Subject, takeUntil} from 'rxjs';
import {DomSanitizer} from '@angular/platform-browser';
import {CKEditorModule} from '@ckeditor/ckeditor5-angular';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';

const DEFAULT_ADDRESS = 'Phnom Penh, Cambodia';
// Input: "Phnom Penh, Cambodia"
// Output: "Phnom%20Penh%2C%20Cambodia"
// Space becomes %20
// Comma becomes %2C

@Component({
  selector: 'app-stores-create',
  imports: [
    ReactiveFormsModule,
    CKEditorModule,
  ],
  standalone: true,
  templateUrl: './stores-create.html',
  styleUrl: './stores-create.css',
})
export class StoresCreate implements OnInit, OnDestroy {
  embedUrl: any = '';
  dataCk: any;
  Editor: any =(ClassicEditor as any);
  sanitize = inject(DomSanitizer);

  form = new FormGroup({
    name: new FormControl('', Validators.required),
    phone: new FormControl('', [Validators.required, Validators.pattern(/^0[1-9][0-9]{7,8}$/)]),
    address: new FormControl('', [Validators.required, Validators.pattern(
      /^https:\/\/([\w-]+\.)+[\w-]+(\/[\w\-._~:/?#[\]@!$&'()*+,;=%]*)?$/i
    )]),
    lat: new FormControl(null),
    lng: new FormControl(null),
    description: new FormControl('')
  });

  googleMapService = inject(GoogleMapService);
  destroy$ = new Subject<void>();

  ngOnInit(): void {
    const defaultUrl = `https://www.google.com/maps?q=${encodeURIComponent(DEFAULT_ADDRESS)}&output=embed`;
    this.embedUrl = this.sanitize.bypassSecurityTrustResourceUrl(defaultUrl);

    // The sanitizer provides methods to mark trusted content:
    // bypassSecurityTrustUrl() - For regular links (<a href>)
    // bypassSecurityTrustResourceUrl() - For iframes, script sources, etc. (what you're using)
    // bypassSecurityTrustHtml() - For HTML content
    // bypassSecurityTrustStyle() - For CSS styles
    // bypassSecurityTrustScript() - For JavaScript code
    this.form.get('address')?.valueChanges.pipe(
      debounceTime(500),
      takeUntil(this.destroy$) // receives that signal and automatically unsubscribes from valueChanges
    ).subscribe(url => {
      if (url && this.form.get('address')?.valid) {
        const mapInfo = this.googleMapService.getMapInfo(url);
        if (mapInfo) {
          this.form.patchValue({
            lat: mapInfo.lat,
            lng: mapInfo.lng
          });
          if (mapInfo.place) {
            this.form.get('name')?.setValue(mapInfo.place);
          }
          const newUrl = `https://www.google.com/maps?q=${mapInfo.lat},${mapInfo.lng}&z=16&output=embed`;
          this.embedUrl = this.sanitize.bypassSecurityTrustResourceUrl(newUrl);
        }
      }
    });
      this.dataCk = this.form.get('description')?.value;
      console.log(this.dataCk);
  }

  submit() {
    console.log(this.form.get('name'));
    console.log(this.form.value);
  }

  onNumberInput(event: any) {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/[^0-9]/g, '');
    if (value.length > 0 && !value.startsWith('0')) {
      value = '0' + value.replace(/^0+/, '');
    }
    input.value = value;
    this.form.controls.phone.setValue(value, {emitEvent: false});
    console.log(value);
  }


  ngOnDestroy(): void {
    this.destroy$.next(); // Sends signal: "Component is being destroyed!"
    this.destroy$.complete(); // Closes the Subject, no more signals can be sent
  }


}
