import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { ApiService } from '../core/api.service';
import { I18nService } from '../core/i18n.service';
import { MACHINE_TYPES, Machine } from '../core/models';
import { NotifyService } from '../core/notify.service';

@Component({
  selector: 'app-machines',
  imports: [FormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatTableModule],
  template: `
    <h2>{{ i18n.t('machines.title') }}</h2>

    <form class="card form" (ngSubmit)="save(f)" #f="ngForm">
      <mat-form-field>
        <mat-label>{{ i18n.t('machines.name') }}</mat-label>
        <input matInput name="name" [(ngModel)]="model.name" required />
      </mat-form-field>
      <mat-form-field>
        <mat-label>{{ i18n.t('machines.type') }}</mat-label>
        <mat-select name="machineType" [(ngModel)]="model.machineType" required>
          @for (type of types; track type) {
            <mat-option [value]="type">{{ i18n.e('MachineType', type) }}</mat-option>
          }
        </mat-select>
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
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>{{ i18n.t('machines.name') }}</th>
          <td mat-cell *matCellDef="let r">{{ r.name }}</td>
        </ng-container>
        <ng-container matColumnDef="machineType">
          <th mat-header-cell *matHeaderCellDef>{{ i18n.t('machines.type') }}</th>
          <td mat-cell *matCellDef="let r">{{ i18n.e('MachineType', r.machineType) }}</td>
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
export class MachinesPage implements OnInit {
  private api = inject(ApiService);
  private notify = inject(NotifyService);
  protected i18n = inject(I18nService);

  types = MACHINE_TYPES;
  columns = ['name', 'machineType', 'actions'];
  items = signal<Machine[]>([]);
  editingId = signal<number | null>(null);
  model: Machine = { id: 0, name: '', machineType: 'Washing' };

  ngOnInit() {
    this.load();
  }

  load() {
    this.api.list<Machine>('machines').subscribe({
      next: (data) => this.items.set(data),
      error: (e) => this.notify.fail(e),
    });
  }

  save(form: NgForm) {
    const id = this.editingId();
    const body = { ...this.model };
    const request =
      id === null ? this.api.create<Machine>('machines', body) : this.api.update<Machine>('machines', id, body);

    request.subscribe({
      next: () => {
        this.notify.ok('common.saved');
        this.reset(form);
        this.load();
      },
      error: (e) => this.notify.fail(e),
    });
  }

  edit(item: Machine) {
    this.model = { ...item };
    this.editingId.set(item.id);
  }

  remove(item: Machine) {
    if (!confirm(this.i18n.t('common.confirmDelete'))) return;
    this.api.remove('machines', item.id).subscribe({
      next: () => {
        this.notify.ok('common.deleted');
        this.load();
      },
      error: (e) => this.notify.fail(e),
    });
  }

  reset(form: NgForm) {
    form.resetForm({ machineType: 'Washing' });
    this.model = { id: 0, name: '', machineType: 'Washing' };
    this.editingId.set(null);
  }
}
