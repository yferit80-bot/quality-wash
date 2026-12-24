import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { ApiService } from '../core/api.service';
import { I18nService } from '../core/i18n.service';
import { Order } from '../core/models';
import { NotifyService } from '../core/notify.service';

@Component({
  selector: 'app-orders',
  imports: [FormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatTableModule],
  template: `
    <h2>{{ i18n.t('orders.title') }}</h2>

    <form class="card form" (ngSubmit)="save(f)" #f="ngForm">
      <mat-form-field>
        <mat-label>{{ i18n.t('orders.number') }}</mat-label>
        <!-- The order number cannot be changed after it is created -->
        <input matInput name="orderNumber" [(ngModel)]="model.orderNumber" [disabled]="editingId() !== null" required />
        @if (editingId() !== null) {
          <mat-hint>{{ i18n.t('orders.numberLocked') }}</mat-hint>
        }
      </mat-form-field>
      <mat-form-field>
        <mat-label>{{ i18n.t('orders.model') }}</mat-label>
        <input matInput name="modelName" [(ngModel)]="model.modelName" required />
      </mat-form-field>
      <mat-form-field>
        <mat-label>{{ i18n.t('orders.fabric') }}</mat-label>
        <input matInput name="fabricType" [(ngModel)]="model.fabricType" required />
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
        <ng-container matColumnDef="orderNumber">
          <th mat-header-cell *matHeaderCellDef>{{ i18n.t('orders.number') }}</th>
          <td mat-cell *matCellDef="let r">{{ r.orderNumber }}</td>
        </ng-container>
        <ng-container matColumnDef="modelName">
          <th mat-header-cell *matHeaderCellDef>{{ i18n.t('orders.model') }}</th>
          <td mat-cell *matCellDef="let r">{{ r.modelName }}</td>
        </ng-container>
        <ng-container matColumnDef="fabricType">
          <th mat-header-cell *matHeaderCellDef>{{ i18n.t('orders.fabric') }}</th>
          <td mat-cell *matCellDef="let r">{{ r.fabricType }}</td>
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
export class OrdersPage implements OnInit {
  private api = inject(ApiService);
  private notify = inject(NotifyService);
  protected i18n = inject(I18nService);

  columns = ['orderNumber', 'modelName', 'fabricType', 'actions'];
  items = signal<Order[]>([]);
  editingId = signal<number | null>(null);
  model: Order = { id: 0, orderNumber: '', modelName: '', fabricType: '' };

  ngOnInit() {
    this.load();
  }

  load() {
    this.api.list<Order>('orders').subscribe({
      next: (data) => this.items.set(data),
      error: (e) => this.notify.fail(e),
    });
  }

  save(form: NgForm) {
    const id = this.editingId();
    // getRawValue-like: the order number input is disabled while editing, so use the model
    const body = { ...this.model };
    const request =
      id === null ? this.api.create<Order>('orders', body) : this.api.update<Order>('orders', id, body);

    request.subscribe({
      next: () => {
        this.notify.ok('common.saved');
        this.reset(form);
        this.load();
      },
      error: (e) => this.notify.fail(e),
    });
  }

  edit(item: Order) {
    this.model = { ...item };
    this.editingId.set(item.id);
  }

  remove(item: Order) {
    if (!confirm(this.i18n.t('common.confirmDelete'))) return;
    this.api.remove('orders', item.id).subscribe({
      next: () => {
        this.notify.ok('common.deleted');
        this.load();
      },
      error: (e) => this.notify.fail(e),
    });
  }

  reset(form: NgForm) {
    form.resetForm();
    this.model = { id: 0, orderNumber: '', modelName: '', fabricType: '' };
    this.editingId.set(null);
  }
}
