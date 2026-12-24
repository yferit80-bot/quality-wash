import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { AuthService } from '../core/auth.service';
import { errorMessage } from '../core/api.service';
import { I18nService } from '../core/i18n.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <div class="card login">
      <h2>{{ i18n.t('login.title') }}</h2>
      <form (ngSubmit)="submit()" #f="ngForm">
        <mat-form-field>
          <mat-label>{{ i18n.t('login.username') }}</mat-label>
          <input matInput name="username" [(ngModel)]="username" required autocomplete="username" />
        </mat-form-field>
        <mat-form-field>
          <mat-label>{{ i18n.t('login.password') }}</mat-label>
          <input matInput type="password" name="password" [(ngModel)]="password" required autocomplete="current-password" />
        </mat-form-field>
        @if (error()) {
          <div class="error-box">{{ i18n.error(error()) }}</div>
        }
        <div class="actions">
          <button mat-flat-button type="submit" [disabled]="f.invalid || busy()">{{ i18n.t('login.button') }}</button>
        </div>
      </form>
    </div>
  `,
  styles: `
    .login { max-width: 380px; margin: 60px auto; }
    form { display: flex; flex-direction: column; }
    .actions { margin-top: 16px; }
  `,
})
export class LoginPage {
  private auth = inject(AuthService);
  private router = inject(Router);
  protected i18n = inject(I18nService);

  username = '';
  password = '';
  error = signal('');
  busy = signal(false);

  submit() {
    this.busy.set(true);
    this.error.set('');
    this.auth.login(this.username, this.password).subscribe({
      next: () => {
        this.busy.set(false);
        this.router.navigate(['/inspections']);
      },
      error: (e) => {
        this.busy.set(false);
        this.error.set(e?.status === 401 ? 'Invalid username or password.' : errorMessage(e));
      },
    });
  }
}
