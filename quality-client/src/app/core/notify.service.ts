import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { errorMessage } from './api.service';
import { I18nService } from './i18n.service';

@Injectable({ providedIn: 'root' })
export class NotifyService {
  private snack = inject(MatSnackBar);
  private i18n = inject(I18nService);

  ok(messageKey: string) {
    this.snack.open(this.i18n.t(messageKey), this.i18n.t('common.ok'), { duration: 2500 });
  }

  fail(error: unknown) {
    this.snack.open(this.i18n.error(errorMessage(error)), this.i18n.t('common.ok'), { duration: 6000 });
  }
}
