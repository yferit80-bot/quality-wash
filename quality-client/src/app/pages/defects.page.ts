import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { ApiService } from '../core/api.service';
import { I18nService } from '../core/i18n.service';
import { Defect, SECTIONS } from '../core/models';
import { NotifyService } from '../core/notify.service';

const EMPTY: Defect = { id: 0, name: '', isDefect: true, sortOrder: 1, section: 'Ground', colorCode: '#ffffff' };

@Component({
  selector: 'app-defects',
  imports: [FormsModule, MatButtonModule, MatCheckboxModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatTableModule],
  template: `
    <h2>{{ i18n.t('defects.title') }}</h2>

    <form class="card form" (ngSubmit)="save(f)" #f="ngForm">
      <mat-form-field>
        <mat-label>{{ i18n.t('defects.name') }}</mat-label>
        <input matInput name="name" [(ngModel)]="model.name" required />
      </mat-form-field>
      <mat-form-field>
        <mat-label>{{ i18n.t('defects.section') }}</mat-label>
        <mat-select name="section" [(ngModel)]="model.section" required>
          @for (s of sections; track s) {
            <mat-option [value]="s">{{ i18n.e('Section', s) }}</mat-option>
          }
        </mat-select>
      </mat-form-field>
      <mat-form-field>
        <mat-label>{{ i18n.t('defects.sortOrder') }}</mat-label>
        <input matInput type="number" min="1" name="sortOrder" [(ngModel)]="model.sortOrder" required />
      </mat-form-field>
      <mat-form-field>
        <mat-label>{{ i18n.t('defects.color') }}</mat-label>
        <input matInput type="color" name="colorCode" [(ngModel)]="model.colorCode" required />
      </mat-form-field>
      <div class="actions">
        <mat-checkbox name="isDefect" [(ngModel)]="model.isDefect">{{ i18n.t('defects.isDefect') }}</mat-checkbox>
        <button mat-flat-button type="submit" [disabled]="f.invalid">
          {{ editingId() === null ? i18n.t('common.add') : i18n.t('common.update') }}
        </button>
        @if (editingId() !== null) {
          <button mat-button type="button" (click)="reset(f)">{{ i18n.t('common.cancel') }}</button>
        }
      </div>
    </form>

    <div class="card">
      <table mat-table [dataSource]="items()">
        <ng-container matColumnDef="sortOrder">
          <th mat-header-cell *matHeaderCellDef>{{ i18n.t('defects.sortOrder') }}</th>
          <td mat-cell *matCellDef="let r">{{ r.sortOrder }}</td>
        </ng-container>
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>{{ i18n.t('defects.name') }}</th>
          <td mat-cell *matCellDef="let r">{{ r.name }}</td>
        </ng-container>
        <ng-container matColumnDef="section">
          <th mat-header-cell *matHeaderCellDef>{{ i18n.t('defects.section') }}</th>
          <td mat-cell *matCellDef="let r">{{ i18n.e('Section', r.section) }}</td>
        </ng-container>
        <ng-container matColumnDef="isDefect">
          <th mat-header-cell *matHeaderCellDef>{{ i18n.t('defects.isDefect') }}</th>
          <td mat-cell *matCellDef="let r">{{ r.isDefect ? i18n.t('common.yes') : i18n.t('common.no') }}</td>
        </ng-container>
        <ng-container matColumnDef="colorCode">
          <th mat-header-cell *matHeaderCellDef>{{ i18n.t('defects.color') }}</th>
          <td mat-cell *matCellDef="let r"><span class="swatch" [style.background]="r.colorCode"></span> {{ r.colorCode }}</td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef></th>
          <td mat-cell *matCellDef="let r">
            <div class="row-actions">
              <button mat-button (click)="edit(r)">{{ i18n.t('common.edit') }}</button>
              <button mat-button (click)="remove(r)">{{ i18n.t('common.delete') }}</button>
            </div>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="columns"></tr>
        <tr mat-row *matRowDef="let row; columns: columns"></tr>
      </table>
    </div>
  `,
})
export class DefectsPage implements OnInit {
  private api = inject(ApiService);
  private notify = inject(NotifyService);
  protected i18n = inject(I18nService);

  sections = SECTIONS;
  columns = ['sortOrder', 'name', 'section', 'isDefect', 'colorCode', 'actions'];
  items = signal<Defect[]>([]);
  editingId = signal<number | null>(null);
  model: Defect = { ...EMPTY };

  ngOnInit() {
    this.load();
  }

  load() {
    this.api.list<Defect>('defects').subscribe({
      next: (data) => this.items.set(data),
      error: (e) => this.notify.fail(e),
    });
  }

  save(form: NgForm) {
    const id = this.editingId();
    const body = { ...this.model };
    const request =
      id === null ? this.api.create<Defect>('defects', body) : this.api.update<Defect>('defects', id, body);

    request.subscribe({
      next: () => {
        this.notify.ok('common.saved');
        this.reset(form);
        this.load();
      },
      error: (e) => this.notify.fail(e),
    });
  }

  edit(item: Defect) {
    this.model = { ...item };
    this.editingId.set(item.id);
  }

  remove(item: Defect) {
    if (!confirm(this.i18n.t('common.confirmDelete'))) return;
    this.api.remove('defects', item.id).subscribe({
      next: () => {
        this.notify.ok('common.deleted');
        this.load();
      },
      error: (e) => this.notify.fail(e),
    });
  }

  reset(form: NgForm) {
    form.resetForm({ ...EMPTY });
    this.model = { ...EMPTY };
    this.editingId.set(null);
  }
}
