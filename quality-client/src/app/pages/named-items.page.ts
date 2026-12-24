import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { ApiService } from '../core/api.service';
import { I18nService } from '../core/i18n.service';
import { NamedItem } from '../core/models';
import { NotifyService } from '../core/notify.service';

// One page for both "Groups" and "Roles" (both only have a name). The route says which one.
@Component({
  selector: 'app-named-items',
  imports: [FormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatTableModule],
  template: `
    <h2>{{ i18n.t(titleKey) }}</h2>

    <form class="card form" (ngSubmit)="save(f)" #f="ngForm">
      <mat-form-field>
        <mat-label>{{ i18n.t(labelKey) }}</mat-label>
        <input matInput name="name" [(ngModel)]="model.name" required />
      </mat-form-field>
      <div class="actions">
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
        <ng-container matColumnDef="id">
          <th mat-header-cell *matHeaderCellDef>{{ i18n.t('common.id') }}</th>
          <td mat-cell *matCellDef="let r">{{ r.id }}</td>
        </ng-container>
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>{{ i18n.t('common.name') }}</th>
          <td mat-cell *matCellDef="let r">{{ r.name }}</td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef></th>
          <td mat-cell *matCellDef="let r">
            @if (r.id > 2) {
              <div class="row-actions">
                <button mat-button (click)="edit(r)">{{ i18n.t('common.edit') }}</button>
                <button mat-button (click)="remove(r)">{{ i18n.t('common.delete') }}</button>
              </div>
            } @else {
              <span class="muted">{{ i18n.t('common.builtIn') }}</span>
            }
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="columns"></tr>
        <tr mat-row *matRowDef="let row; columns: columns"></tr>
      </table>
    </div>
  `,
})
export class NamedItemsPage implements OnInit {
  private api = inject(ApiService);
  private notify = inject(NotifyService);
  private route = inject(ActivatedRoute);
  protected i18n = inject(I18nService);

  endpoint = this.route.snapshot.data['endpoint'] as string;
  titleKey = this.route.snapshot.data['titleKey'] as string;
  labelKey = this.route.snapshot.data['labelKey'] as string;

  columns = ['id', 'name', 'actions'];
  items = signal<NamedItem[]>([]);
  editingId = signal<number | null>(null);
  model: NamedItem = { id: 0, name: '' };

  ngOnInit() {
    this.load();
  }

  load() {
    this.api.list<NamedItem>(this.endpoint).subscribe({
      next: (data) => this.items.set(data),
      error: (e) => this.notify.fail(e),
    });
  }

  save(form: NgForm) {
    const id = this.editingId();
    const body = { name: this.model.name };
    const request =
      id === null
        ? this.api.create<NamedItem>(this.endpoint, body)
        : this.api.update<NamedItem>(this.endpoint, id, body);

    request.subscribe({
      next: () => {
        this.notify.ok('common.saved');
        this.reset(form);
        this.load();
      },
      error: (e) => this.notify.fail(e),
    });
  }

  edit(item: NamedItem) {
    this.model = { ...item };
    this.editingId.set(item.id);
  }

  remove(item: NamedItem) {
    if (!confirm(this.i18n.t('common.confirmDelete'))) return;
    this.api.remove(this.endpoint, item.id).subscribe({
      next: () => {
        this.notify.ok('common.deleted');
        this.load();
      },
      error: (e) => this.notify.fail(e),
    });
  }

  reset(form: NgForm) {
    form.resetForm();
    this.model = { id: 0, name: '' };
    this.editingId.set(null);
  }
}
