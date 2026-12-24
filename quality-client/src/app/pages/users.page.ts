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
import { NamedItem, UserDto } from '../core/models';
import { NotifyService } from '../core/notify.service';

interface UserForm {
  username: string;
  fullName: string;
  email: string;
  password: string;
  roleIds: number[];
  groupIds: number[];
  status: boolean;
}

const EMPTY: UserForm = { username: '', fullName: '', email: '', password: '', roleIds: [], groupIds: [], status: true };

@Component({
  selector: 'app-users',
  imports: [FormsModule, MatButtonModule, MatCheckboxModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatTableModule],
  template: `
    <h2>{{ i18n.t('users.title') }}</h2>

    <form class="card form" (ngSubmit)="save(f)" #f="ngForm">
      <mat-form-field>
        <mat-label>{{ i18n.t('users.username') }}</mat-label>
        <input matInput name="username" [(ngModel)]="model.username" [disabled]="editingId() !== null" required />
      </mat-form-field>
      <mat-form-field>
        <mat-label>{{ i18n.t('users.fullName') }}</mat-label>
        <input matInput name="fullName" [(ngModel)]="model.fullName" required />
      </mat-form-field>
      <mat-form-field>
        <mat-label>{{ i18n.t('users.email') }}</mat-label>
        <input matInput type="email" name="email" [(ngModel)]="model.email" />
      </mat-form-field>
      <mat-form-field>
        <mat-label>{{ editingId() === null ? i18n.t('users.password') : i18n.t('users.newPassword') }}</mat-label>
        <input matInput type="password" name="password" [(ngModel)]="model.password" [required]="editingId() === null" autocomplete="new-password" />
      </mat-form-field>
      <mat-form-field>
        <mat-label>{{ i18n.t('users.roles') }}</mat-label>
        <mat-select name="roleIds" [(ngModel)]="model.roleIds" multiple required>
          @for (r of roles(); track r.id) {
            <mat-option [value]="r.id">{{ r.name }}</mat-option>
          }
        </mat-select>
      </mat-form-field>
      <mat-form-field>
        <mat-label>{{ i18n.t('users.groups') }}</mat-label>
        <mat-select name="groupIds" [(ngModel)]="model.groupIds" multiple>
          @for (g of groups(); track g.id) {
            <mat-option [value]="g.id">{{ g.name }}</mat-option>
          }
        </mat-select>
      </mat-form-field>
      <div class="actions">
        <mat-checkbox name="status" [(ngModel)]="model.status">{{ i18n.t('common.active') }}</mat-checkbox>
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
        <ng-container matColumnDef="username">
          <th mat-header-cell *matHeaderCellDef>{{ i18n.t('users.username') }}</th>
          <td mat-cell *matCellDef="let r">{{ r.username }}</td>
        </ng-container>
        <ng-container matColumnDef="fullName">
          <th mat-header-cell *matHeaderCellDef>{{ i18n.t('users.fullName') }}</th>
          <td mat-cell *matCellDef="let r">{{ r.fullName }}</td>
        </ng-container>
        <ng-container matColumnDef="roles">
          <th mat-header-cell *matHeaderCellDef>{{ i18n.t('users.roles') }}</th>
          <td mat-cell *matCellDef="let r">{{ r.roleNames.join(', ') }}</td>
        </ng-container>
        <ng-container matColumnDef="groups">
          <th mat-header-cell *matHeaderCellDef>{{ i18n.t('users.groups') }}</th>
          <td mat-cell *matCellDef="let r">{{ r.groupNames.join(', ') }}</td>
        </ng-container>
        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>{{ i18n.t('common.status') }}</th>
          <td mat-cell *matCellDef="let r">{{ r.status ? i18n.t('common.active') : '-' }}</td>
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
export class UsersPage implements OnInit {
  private api = inject(ApiService);
  private notify = inject(NotifyService);
  protected i18n = inject(I18nService);

  columns = ['username', 'fullName', 'roles', 'groups', 'status', 'actions'];
  items = signal<UserDto[]>([]);
  roles = signal<NamedItem[]>([]);
  groups = signal<NamedItem[]>([]);
  editingId = signal<number | null>(null);
  model: UserForm = { ...EMPTY, roleIds: [], groupIds: [] };

  ngOnInit() {
    this.load();
    this.api.list<NamedItem>('roles').subscribe({ next: (d) => this.roles.set(d), error: (e) => this.notify.fail(e) });
    this.api.list<NamedItem>('groups').subscribe({ next: (d) => this.groups.set(d), error: (e) => this.notify.fail(e) });
  }

  load() {
    this.api.list<UserDto>('users').subscribe({
      next: (data) => this.items.set(data),
      error: (e) => this.notify.fail(e),
    });
  }

  save(form: NgForm) {
    const id = this.editingId();
    const m = this.model;
    const request =
      id === null
        ? this.api.create<UserDto>('users', {
            username: m.username,
            fullName: m.fullName,
            email: m.email,
            password: m.password,
            roleIds: m.roleIds,
            groupIds: m.groupIds,
          })
        : this.api.update<UserDto>('users', id, {
            fullName: m.fullName,
            email: m.email,
            roleIds: m.roleIds,
            groupIds: m.groupIds,
            status: m.status,
            newPassword: m.password || null,
          });

    request.subscribe({
      next: () => {
        this.notify.ok('common.saved');
        this.reset(form);
        this.load();
      },
      error: (e) => this.notify.fail(e),
    });
  }

  edit(user: UserDto) {
    this.model = {
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      password: '',
      roleIds: [...user.roleIds],
      groupIds: [...user.groupIds],
      status: user.status,
    };
    this.editingId.set(user.id);
  }

  remove(user: UserDto) {
    if (!confirm(this.i18n.t('common.confirmDelete'))) return;
    this.api.remove('users', user.id).subscribe({
      next: () => {
        this.notify.ok('common.deleted');
        this.load();
      },
      error: (e) => this.notify.fail(e),
    });
  }

  reset(form: NgForm) {
    form.resetForm();
    this.model = { ...EMPTY, roleIds: [], groupIds: [] };
    this.editingId.set(null);
  }
}
