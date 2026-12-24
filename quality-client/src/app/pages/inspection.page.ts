import { DecimalPipe } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTableModule } from '@angular/material/table';
import { ApiService } from '../core/api.service';
import { I18nService } from '../core/i18n.service';
import {
  Decision, Defect, Inspection, InspectionItem, Machine, Order, Person, SECTIONS, Section,
} from '../core/models';
import { NotifyService } from '../core/notify.service';
import { AutocompleteComponent, Option } from './autocomplete.component';
import { ResultDialog } from './result-dialog.component';

@Component({
  selector: 'app-inspection',
  imports: [
    DecimalPipe, FormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatSlideToggleModule, MatTableModule, AutocompleteComponent,
  ],
  templateUrl: './inspection.page.html',
  styleUrl: './inspection.page.css',
})
export class InspectionPage implements OnInit, OnDestroy {
  private api = inject(ApiService);
  private notify = inject(NotifyService);
  private dialog = inject(MatDialog);
  private router = inject(Router);
  protected i18n = inject(I18nService);

  // ---------- lists for the drop-downs ----------
  orders = signal<Order[]>([]);
  machines = signal<Machine[]>([]);
  operators = signal<Person[]>([]);
  supervisors = signal<Person[]>([]);
  defects = signal<Defect[]>([]);

  orderOptions = computed<Option[]>(() => this.orders().map((o) => ({ id: o.id, label: o.orderNumber })));
  washingOptions = computed(() => this.machineOptions('Washing'));
  dryingOptions = computed(() => this.machineOptions('Drying'));
  squeezingOptions = computed(() => this.machineOptions('Squeezing'));
  operatorOptions = computed<Option[]>(() => this.operators().map((p) => ({ id: p.id, label: p.fullName })));
  supervisorOptions = computed<Option[]>(() => this.supervisors().map((p) => ({ id: p.id, label: p.fullName })));

  sections = SECTIONS;

  // ---------- the form (before the control starts) ----------
  orderId = signal<number | null>(null);
  washingId = signal<number | null>(null);
  dryingId = signal<number | null>(null);
  squeezingId = signal<number | null>(null);
  operatorId = signal<number | null>(null);
  supervisorId = signal<number | null>(null);
  section = signal<Section | null>(null);
  modelName = signal('');
  fabricType = signal('');
  totalQty = signal<number | null>(null);
  branda = signal('');
  isNight = signal(false); // slide toggle: off = Day, on = Night

  // Every field must be filled
  formValid = computed(
    () =>
      this.orderId() !== null &&
      this.washingId() !== null &&
      this.dryingId() !== null &&
      this.squeezingId() !== null &&
      this.operatorId() !== null &&
      this.supervisorId() !== null &&
      this.section() !== null &&
      this.modelName().trim() !== '' &&
      this.fabricType().trim() !== '' &&
      (this.totalQty() ?? 0) > 0 &&
      this.branda().trim() !== '',
  );

  // ---------- the running control ----------
  inspection = signal<Inspection | null>(null);
  note = signal('');
  busy = signal(false);

  // Defect boxes of this section, in the defined order
  sectionDefects = computed(() => {
    const insp = this.inspection();
    if (!insp) return [];
    return this.defects()
      .filter((d) => d.section === insp.section)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  });

  allChecked = computed(() => {
    const insp = this.inspection();
    return !!insp && insp.checkedCount >= insp.totalQuantity;
  });

  // ---------- stopwatch ----------
  elapsed = signal(0); // seconds
  private baseSeconds = 0;
  private startedAt = 0;
  private timerHandle: ReturnType<typeof setInterval> | null = null;

  elapsedText = computed(() => {
    const s = this.elapsed();
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return [h, m, sec].map((n) => String(n).padStart(2, '0')).join(':');
  });

  ngOnInit() {
    this.api.list<Order>('orders').subscribe({ next: (d) => this.orders.set(d), error: (e) => this.notify.fail(e) });
    this.api.list<Machine>('machines').subscribe({ next: (d) => this.machines.set(d), error: (e) => this.notify.fail(e) });
    this.api.list<Person>('lookups/operators').subscribe({ next: (d) => this.operators.set(d), error: (e) => this.notify.fail(e) });
    this.api.list<Person>('lookups/supervisors').subscribe({ next: (d) => this.supervisors.set(d), error: (e) => this.notify.fail(e) });
    this.api.list<Defect>('defects').subscribe({ next: (d) => this.defects.set(d), error: (e) => this.notify.fail(e) });
  }

  ngOnDestroy() {
    this.stopTimer();
  }

  private machineOptions(type: string): Option[] {
    return this.machines()
      .filter((m) => m.machineType === type)
      .map((m) => ({ id: m.id, label: m.name }));
  }

  // When an order is chosen, its model name and fabric type are filled in (still editable)
  onOrderChange(id: number | null) {
    this.orderId.set(id);
    const order = this.orders().find((o) => o.id === id);
    if (order) {
      this.modelName.set(order.modelName);
      this.fabricType.set(order.fabricType);
    }
  }

  // ---------- actions ----------
  start() {
    if (!this.formValid() || this.busy()) return;
    this.busy.set(true);
    this.api
      .create<Inspection>('inspections/start', {
        orderId: this.orderId(),
        washingMachineId: this.washingId(),
        dryingMachineId: this.dryingId(),
        squeezingMachineId: this.squeezingId(),
        operatorUserId: this.operatorId(),
        supervisorUserId: this.supervisorId(),
        section: this.section(),
        modelName: this.modelName(),
        fabricType: this.fabricType(),
        totalQuantity: this.totalQty(),
        brandaNumber: this.branda(),
        shift: this.isNight() ? 'Night' : 'Day',
      })
      .subscribe({
        next: (insp) => {
          this.busy.set(false);
          this.inspection.set(insp);
          this.baseSeconds = 0;
          this.startTimer();
        },
        error: (e) => {
          this.busy.set(false);
          this.notify.fail(e);
        },
      });
  }

  // One click = one pair of trousers. It is saved to the database right away.
  addDefect(defect: Defect) {
    const insp = this.inspection();
    if (!insp || this.busy()) return;
    this.busy.set(true);
    this.api.create<Inspection>(`inspections/${insp.id}/defects`, { defectId: defect.id }).subscribe({
      next: (updated) => {
        this.busy.set(false);
        this.inspection.set(updated);
      },
      error: (e) => {
        this.busy.set(false);
        this.notify.fail(e);
      },
    });
  }

  removeDefect(item: InspectionItem) {
    const insp = this.inspection();
    if (!insp) return;
    this.api.remove(`inspections/${insp.id}/defects`, item.defectId).subscribe({
      next: () => this.reloadInspection(insp.id),
      error: (e) => this.notify.fail(e),
    });
  }

  private reloadInspection(id: number) {
    this.api.get<Inspection>(`inspections/${id}`).subscribe({
      next: (updated) => this.inspection.set(updated),
      error: (e) => this.notify.fail(e),
    });
  }

  finish(decision: Decision) {
    const insp = this.inspection();
    if (!insp || this.busy()) return;
    this.busy.set(true);
    this.api
      .create<Inspection>(`inspections/${insp.id}/finish`, {
        elapsedSeconds: this.elapsed(),
        note: this.note().trim() || null,
        decision,
      })
      .subscribe({
        next: (updated) => {
          this.busy.set(false);
          this.inspection.set(updated);
          this.stopTimer(); // the stopwatch stops when the control is finished
          this.openResultDialog(updated);
        },
        error: (e) => {
          this.busy.set(false);
          this.notify.fail(e);
        },
      });
  }

  private openResultDialog(insp: Inspection) {
    const ref = this.dialog.open(ResultDialog, { data: { result: insp.result }, disableClose: true });
    ref.afterClosed().subscribe((choice) => {
      if (choice === 'home') {
        this.router.navigate(['/inspections']);
      } else {
        // "Stay on this page": the stopwatch continues from where it stopped
        this.baseSeconds = this.elapsed();
        this.startTimer();
      }
    });
  }

  // ---------- stopwatch helpers ----------
  private startTimer() {
    this.stopTimer();
    this.startedAt = Date.now();
    this.elapsed.set(this.baseSeconds);
    this.timerHandle = setInterval(() => {
      this.elapsed.set(this.baseSeconds + Math.floor((Date.now() - this.startedAt) / 1000));
    }, 500);
  }

  private stopTimer() {
    if (this.timerHandle !== null) {
      clearInterval(this.timerHandle);
      this.timerHandle = null;
    }
  }

  // ---------- small helpers for the template ----------
  // Black or white text, depending on how dark the box color is
  textColor(hex: string): string {
    const h = hex.replace('#', '');
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 > 140 ? '#000' : '#fff';
  }

  onNoteInput(value: string) {
    this.note.set(value.slice(0, 250));
  }
}
