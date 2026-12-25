import { Component, OnInit, inject } from '@angular/core';
import { ApiService, errMsg } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';
import { fmtDateTime, fx } from '../utils/format';
import { DataTableComponent } from '../shared/data-table.component';
import { IconComponent } from '../shared/icon.component';
import { LayoutComponent } from '../shared/layout.component';
import { LoaderComponent } from '../shared/loader.component';

@Component({
  selector: 'app-sales',
  standalone: true,
  imports: [LayoutComponent, LoaderComponent, DataTableComponent, IconComponent],
  template: `
    <app-layout title="Sales">
      @if (loading) {
        <app-loader label="Loading sales" />
      } @else {
        <app-table [columns]="['Invoice #', 'Customer', 'Employee', 'Total', 'Payment', 'Date', 'Actions']">
          @for (s of rows; track s.id) {
            <tr class="hover:bg-white/50">
              <td class="px-4 py-3 font-medium text-slate-700">{{ s.invoice_number }}</td>
              <td class="px-4 py-3 text-slate-500">{{ s.customer_name || 'Walk-in' }}</td>
              <td class="px-4 py-3 text-slate-500">{{ s.employee_name || '—' }}</td>
              <td class="px-4 py-3 text-slate-700 font-medium">Rs {{ fx(s.grand_total) }}</td>
              <td class="px-4 py-3 text-slate-500">{{ s.payment_method }}</td>
              <td class="px-4 py-3 text-slate-500">{{ fmtDateTime(s.sale_date) }}</td>
              <td class="px-4 py-3">
                <div class="flex gap-2">
                  <button type="button" (click)="view(s.id)" class="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center hover:bg-teal-100" title="View details"><app-icon name="eye" [size]="14" /></button>
                  @if (auth.user?.role === 'Admin') {
                    <button type="button" (click)="remove(s.id)" class="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center"><app-icon name="trash-2" [size]="14" /></button>
                  }
                </div>
              </td>
            </tr>
          }
          @if (rows.length === 0) {
            <tr><td colspan="7" class="px-4 py-10 text-center text-slate-400 text-sm">No sales recorded yet.</td></tr>
          }
        </app-table>
      }

      @if (selected) {
        <div class="anim-fade fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" (click)="selected = null">
          <div class="anim-pop glass w-full max-w-md rounded-2xl p-6 max-h-[90vh] overflow-y-auto" (click)="$event.stopPropagation()">
            <div class="flex items-center justify-between mb-4">
              <div>
                <h2 class="text-lg font-semibold text-slate-800">{{ selected.invoice_number }}</h2>
                <p class="text-xs text-slate-500">{{ fmtDateTime(selected.sale_date) }} · {{ selected.payment_method }}</p>
              </div>
              <button type="button" (click)="selected = null" class="text-slate-400 hover:text-slate-600"><app-icon name="x" [size]="20" /></button>
            </div>
            <div class="text-xs text-slate-500 space-y-1 mb-4">
              <p>Customer: <span class="text-slate-700 font-medium">{{ selected.customer_name || 'Walk-in' }}</span></p>
              <p>Employee: <span class="text-slate-700 font-medium">{{ selected.employee_name || '—' }}</span></p>
            </div>
            <div class="bg-white/60 rounded-xl p-3 space-y-2 mb-4 text-sm">
              @for (it of selected.items; track it.id) {
                <div class="flex justify-between gap-2">
                  <span class="text-slate-700">{{ it.product_name }} <span class="text-slate-400">× {{ it.quantity }}</span></span>
                  <span class="font-medium text-slate-700">Rs {{ fx(it.total) }}</span>
                </div>
              }
            </div>
            <div class="text-sm space-y-1 bg-white/60 rounded-xl p-4">
              <div class="flex justify-between"><span class="text-slate-500">Subtotal</span><span>Rs {{ fx(selected.subtotal) }}</span></div>
              <div class="flex justify-between"><span class="text-slate-500">Discount</span><span>-Rs {{ fx(selected.discount) }}</span></div>
              <div class="flex justify-between"><span class="text-slate-500">Tax</span><span>Rs {{ fx(selected.tax) }}</span></div>
              <div class="flex justify-between font-bold pt-1 border-t border-slate-200 mt-1"><span>Grand Total</span><span>Rs {{ fx(selected.grand_total) }}</span></div>
              <div class="flex justify-between text-xs text-emerald-700 pt-1"><span>Profit</span><span>Rs {{ fx(selected.profit) }}</span></div>
            </div>
            <button type="button" (click)="selected = null" class="mt-5 w-full py-2.5 rounded-xl text-sm font-medium bg-teal-600 hover:bg-teal-700 text-white">Close</button>
          </div>
        </div>
      }
    </app-layout>
  `,
})
export class SalesPage implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  auth = inject(AuthService);

  fx = fx;
  fmtDateTime = fmtDateTime;

  rows: any[] = [];
  loading = true;
  selected: any = null;

  ngOnInit() { this.load(); }

  load() {
    this.loading = true;
    this.api.getSales()
      .then((res) => { this.rows = res.data; })
      .catch((err) => this.toast.error(errMsg(err, 'Failed to load sales.')))
      .finally(() => { this.loading = false; });
  }

  async view(id: number) {
    try {
      const res = await this.api.getSaleDetails(id);
      this.selected = res.data;
    } catch (err) {
      this.toast.error(errMsg(err, 'Failed to load sale details.'));
    }
  }

  async remove(id: number) {
    if (!confirm('Delete this sale record?')) return;
    try {
      await this.api.deleteSale(id);
      this.toast.success('Sale deleted.');
      this.load();
    } catch (err) {
      this.toast.error(errMsg(err, 'Delete failed.'));
    }
  }
}
