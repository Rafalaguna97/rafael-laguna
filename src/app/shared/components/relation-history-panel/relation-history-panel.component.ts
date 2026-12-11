import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, signal } from '@angular/core';

import { IconComponent } from '../../ui/icon/icon.component';

export interface RelationHistoryEntry {
  document: string;
  action: 'Creación' | 'Modificación';
  timestamp: string;
  estado: 'Activo' | 'Inactivo';
  proceso: string;
  rol: string;
  perfil: string;
  ambito: string;
  desde: string;
  hasta: string;
}

/** Historial de vigencia de una relación. Solo se abre para relaciones modificadas. */
@Component({
  selector: 'siaf-relation-history-panel',
  standalone: true,
  imports: [IconComponent],
  template: `
    @if (open && entries.length) {
      <section class="siaf-sidepanel-overlay fixed inset-0 z-[60] bg-black/55" role="dialog" aria-modal="true" aria-labelledby="relation-history-title" (click)="closed.emit()">
        <aside class="absolute bottom-0 right-0 top-0 flex w-full max-w-[980px] flex-col bg-surface shadow-siaf-elevation-8" (click)="$event.stopPropagation()">
          <header class="flex h-14 items-center gap-siaf-sm border-b border-[var(--sys-color-divider-default)] px-siaf-lg"><h2 id="relation-history-title" class="m-0 flex-1 text-base font-bold uppercase">Historial de la relación</h2><button class="inline-flex size-10 items-center justify-center rounded-siaf-sm" type="button" aria-label="Cerrar historial" (click)="closed.emit()"><siaf-icon name="close" [size]="24" /></button></header>
          <div class="min-h-0 flex-1 overflow-y-auto p-siaf-lg"><div class="grid gap-siaf-xl md:grid-cols-[170px_minmax(0,1fr)]">
            <ol class="relative grid content-start gap-siaf-md before:absolute before:bottom-8 before:left-5 before:top-8 before:w-px before:bg-[var(--sys-color-divider-strong)]">
              @for (item of entries; track item.document; let index = $index) {
                <li class="relative pl-11"><button class="absolute left-0 top-1 z-10 inline-flex size-10 items-center justify-center rounded-full border-4 border-surface bg-[#d72c5c] text-white shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d72c5c]" type="button" [attr.aria-label]="'Ver ' + item.action" [attr.aria-pressed]="index === selectedIndex()" (click)="selectedIndex.set(index)"><span class="size-3 rounded-full bg-white"></span></button><button class="w-full rounded-siaf-md border p-siaf-md text-left text-xs" type="button" [class.border-[#d72c5c]]="index === selectedIndex()" [class.bg-[var(--sys-color-bg-states-light-selected)]]="index === selectedIndex()" (click)="selectedIndex.set(index)"><span class="block text-[10px] uppercase text-[var(--sys-color-text-neutral-low)]">N.º documento</span><strong class="block text-sm">{{ item.document }}</strong><span class="mt-siaf-sm block text-[10px] uppercase text-[var(--sys-color-text-neutral-low)]">Tipo de acción</span><strong class="block">{{ item.action }}</strong><span class="mt-siaf-md block text-[10px] uppercase text-[var(--sys-color-text-neutral-low)]">Fecha</span><strong class="block">{{ item.timestamp }}</strong></button></li>
              }
            </ol>
            @let selected = entries[selectedIndex()];
            <div class="grid content-start gap-siaf-md"><section class="rounded-siaf-md border border-[var(--sys-color-divider-strong)] p-siaf-md"><span class="text-[10px] uppercase text-[var(--sys-color-text-neutral-low)]">Documento</span><p class="mb-siaf-md mt-siaf-xs text-sm">Relación perfil por ámbito de categoría presupuestaria</p><div class="grid gap-siaf-md sm:grid-cols-3"><div><span class="block text-[10px] uppercase text-[var(--sys-color-text-neutral-low)]">Nro. de documento</span><strong class="text-sm">{{ selected.document }}</strong></div><div><span class="block text-[10px] uppercase text-[var(--sys-color-text-neutral-low)]">Tipo de acción</span><strong class="text-sm">{{ selected.action }}</strong></div><div><span class="block text-[10px] uppercase text-[var(--sys-color-text-neutral-low)]">Estado de registro</span><span class="inline-flex rounded-full px-siaf-sm py-0.5 text-xs" [class.bg-[var(--sys-color-bg-feedback-light-success)]]="selected.estado === 'Activo'" [class.bg-[var(--sys-color-bg-feedback-light-neutral)]]="selected.estado === 'Inactivo'">{{ selected.estado }}</span></div></div></section>
              <section class="rounded-siaf-md border border-[var(--sys-color-divider-strong)] p-siaf-md"><h3 class="m-0 text-sm font-bold uppercase">Relación</h3><div class="mt-siaf-lg grid gap-siaf-md sm:grid-cols-2 lg:grid-cols-4"><div><span class="block text-[10px] text-[var(--sys-color-text-neutral-low)]">Proceso</span><span class="text-sm">{{ selected.proceso }}</span></div><div><span class="block text-[10px] text-[var(--sys-color-text-neutral-low)]">Rol</span><span class="text-sm">{{ selected.rol }}</span></div><div><span class="block text-[10px] text-[var(--sys-color-text-neutral-low)]">Perfil</span><span class="text-sm">{{ selected.perfil }}</span></div><div><span class="block text-[10px] text-[var(--sys-color-text-neutral-low)]">Ámbito de categoría presupuestaria</span><span class="text-sm">{{ selected.ambito }}</span></div><div><span class="block text-[10px] text-[var(--sys-color-text-neutral-low)]">Vigencia</span><span class="text-sm">{{ selected.estado === 'Activo' ? 'Sí' : 'No' }}</span></div><div><span class="block text-[10px] text-[var(--sys-color-text-neutral-low)]">Fecha desde</span><span class="text-sm">{{ selected.desde }}</span></div><div><span class="block text-[10px] text-[var(--sys-color-text-neutral-low)]">Fecha hasta</span><span class="text-sm">{{ selected.hasta || '—' }}</span></div></div></section>
            </div>
          </div></div>
        </aside>
      </section>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RelationHistoryPanelComponent {
  @Input() open = false;
  @Input() entries: readonly RelationHistoryEntry[] = [];
  @Output() closed = new EventEmitter<void>();
  readonly selectedIndex = signal(0);
}
