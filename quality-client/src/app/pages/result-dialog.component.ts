import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { I18nService } from '../core/i18n.service';

// Pop-up after the control is saved: "Go to Home Page" or "Stay on This Page"
@Component({
  selector: 'app-result-dialog',
  imports: [MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ i18n.t('insp.successTitle') }}</h2>
    <mat-dialog-content>
      <p>
        {{ i18n.t('insp.resultLabel') }}:
        <span class="chip" [class.ok]="data.result === 'Passed'" [class.bad]="data.result === 'Failed'">
          {{ i18n.e('Result', data.result) }}
        </span>
      </p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button [mat-dialog-close]="'stay'">{{ i18n.t('insp.stay') }}</button>
      <button mat-flat-button [mat-dialog-close]="'home'">{{ i18n.t('insp.goHome') }}</button>
    </mat-dialog-actions>
  `,
})
export class ResultDialog {
  protected i18n = inject(I18nService);
  protected data = inject<{ result: string }>(MAT_DIALOG_DATA);
}
