import { Component, computed, input, model, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

export interface Option {
  id: number;
  label: string;
}

// A search box with a drop-down list ("autocomplete"). The user types, the list gets shorter.
// value = the id of the selected option (null while nothing is selected).
@Component({
  selector: 'app-autocomplete',
  imports: [FormsModule, MatAutocompleteModule, MatFormFieldModule, MatInputModule],
  template: `
    <mat-form-field>
      <mat-label>{{ label() }}</mat-label>
      <input matInput [ngModel]="value() ?? typed()" (ngModelChange)="onChange($event)" [matAutocomplete]="auto" />
      <mat-autocomplete #auto="matAutocomplete" [displayWith]="display">
        @for (o of filtered(); track o.id) {
          <mat-option [value]="o.id">{{ o.label }}</mat-option>
        }
      </mat-autocomplete>
    </mat-form-field>
  `,
  styles: `
    mat-form-field { width: 100%; }
  `,
})
export class AutocompleteComponent {
  label = input.required<string>();
  options = input.required<Option[]>();
  value = model<number | null>(null);

  typed = signal('');

  filtered = computed(() => {
    const q = this.typed().toLowerCase();
    return this.options().filter((o) => o.label.toLowerCase().includes(q));
  });

  // How the selected id is shown inside the input
  display = (v: number | string | null): string => {
    if (typeof v === 'number') return this.options().find((o) => o.id === v)?.label ?? '';
    return v ?? '';
  };

  onChange(v: number | string | null) {
    if (typeof v === 'number') {
      this.value.set(v); // an option was chosen
      this.typed.set('');
    } else {
      this.value.set(null); // the user is typing again
      this.typed.set(v ?? '');
    }
  }
}
