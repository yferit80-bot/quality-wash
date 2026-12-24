import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { ApiService } from '../core/api.service';
import { I18nService } from '../core/i18n.service';
import { InspectionRow } from '../core/models';
import { NotifyService } from '../core/notify.service';

@Component({
  selector: 'app-inspection-list',
  imports: [DatePipe, DecimalPipe, RouterLink, MatButtonModule, MatTableModule],
  template: `
    <div class="head">
      <h2>{{ i18n.t('list.title') }}</h2>
      <a mat-flat-button routerLink="/inspection/new">{{ i18n.t('nav.newInspection') }}</a>
    </div>

    <div class="card">
      @if (items().length === 0) {
        <p class="muted">{{ i18n.t('list.empty') }}</p>
      } @else {
        <table mat-table [dataSource]="items()">
          <ng-container matColumnDef="startedAt">
            <th mat-header-cell *matHeaderCellDef>{{ i18n.t('list.date') }}</th>
            <td mat-cell *matCellDef="let r">{{ r.startedAt | date: 'dd.MM.yyyy HH:mm' }}</td>
          </ng-container>
          <ng-container matColumnDef="orderNumber">
            <th mat-header-cell *matHeaderCellDef>{{ i18n.t('list.order') }}</th>
            <td mat-cell *matCellDef="let r">{{ r.orderNumber }}</td>
          </ng-container>
          <ng-container matColumnDef="modelName">
            <th mat-header-cell *matHeaderCellDef>{{ i18n.t('list.model') }}</th>
            <td mat-cell *matCellDef="let r">{{ r.modelName }}</td>
          </ng-container>
          <ng-container matColumnDef="section">
            <th mat-header-cell *matHeaderCellDef>{{ i18n.t('list.section') }}</th>
            <td mat-cell *matCellDef="let r">{{ i18n.e('Section', r.section) }}</td>
          </ng-container>
          <ng-container matColumnDef="shift">
            <th mat-header-cell *matHeaderCellDef>{{ i18n.t('list.shift') }}</th>
            <td mat-cell *matCellDef="let r">{{ i18n.e('Shift', r.shift) }}</td>
          </ng-container>
          <ng-container matColumnDef="operatorName">
            <th mat-header-cell *matHeaderCellDef>{{ i18n.t('list.operator') }}</th>
            <td mat-cell *matCellDef="let r">{{ r.operatorName }}</td>
          </ng-container>
          <ng-container matColumnDef="supervisorName">
            <th mat-header-cell *matHeaderCellDef>{{ i18n.t('list.supervisor') }}</th>
            <td mat-cell *matCellDef="let r">{{ r.supervisorName }}</td>
          </ng-container>
          <ng-container matColumnDef="counts">
            <th mat-header-cell *matHeaderCellDef>{{ i18n.t('list.checked') }} / {{ i18n.t('list.total') }}</th>
            <td mat-cell *matCellDef="let r">{{ r.checkedCount }} / {{ r.totalQuantity }}</td>
          </ng-container>
          <ng-container matColumnDef="percent">
            <th mat-header-cell *matHeaderCellDef>{{ i18n.t('list.defectPercent') }}</th>
            <td mat-cell *matCellDef="let r">{{ r.totalDefectPercent | number: '1.1-1' }}%</td>
          </ng-container>
          <ng-container matColumnDef="result">
            <th mat-header-cell *matHeaderCellDef>{{ i18n.t('list.result') }}</th>
            <td mat-cell *matCellDef="let r">
              @if (r.result) {
                <span class="chip" [class.ok]="r.result === 'Passed'" [class.bad]="r.result === 'Failed'">{{ i18n.e('Result', r.result) }}</span>
              } @else {
                <span class="muted">{{ i18n.t('list.inProgress') }}</span>
              }
            </td>
          </ng-container>
          <ng-container matColumnDef="decision">
            <th mat-header-cell *matHeaderCellDef>{{ i18n.t('list.decision') }}</th>
            <td mat-cell *matCellDef="let r">{{ i18n.e('Decision', r.decision) }}</td>
          </ng-container>
          <ng-container matColumnDef="duration">
            <th mat-header-cell *matHeaderCellDef>{{ i18n.t('list.duration') }}</th>
            <td mat-cell *matCellDef="let r">{{ format(r.durationSeconds) }}</td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
        </table>
      }
    </div>
  `,
  styles: `
    .head { display: flex; justify-content: space-between; align-items: center; }
  `,
})
export class InspectionListPage implements OnInit {
  private api = inject(ApiService);
  private notify = inject(NotifyService);
  protected i18n = inject(I18nService);

  columns = ['startedAt', 'orderNumber', 'modelName', 'section', 'shift', 'operatorName', 'supervisorName', 'counts', 'percent', 'result', 'decision', 'duration'];
  items = signal<InspectionRow[]>([]);

  ngOnInit() {
    this.api.list<InspectionRow>('inspections').subscribe({
      next: (data) => this.items.set(data),
      error: (e) => this.notify.fail(e),
    });
  }

  format(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
}
