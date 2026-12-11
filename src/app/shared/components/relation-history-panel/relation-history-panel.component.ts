import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { IconComponent } from '../../ui/icon/icon.component';
import { StepperCardComponent } from '../../ui/stepper-card/stepper-card.component';

export interface RelationHistoryEntry { document: string; action: 'Creación' | 'Modificación'; timestamp: string; estado: 'Activo' | 'Inactivo'; proceso: string; rol: string; perfil: string; ambito: string; desde: string; hasta: string; }

/** Diálogo de historial que reutiliza las tarjetas de pasos del UI kit. */
@Component({
  selector: 'siaf-relation-history-panel', standalone: true, imports: [IconComponent, StepperCardComponent],
  template: `
    @if (open && entries.length) {
      <section class="fixed inset-0 z-[60] grid place-items-start overflow-y-auto bg-black/45 px-3 py-5 md:place-items-center md:p-6" role="dialog" aria-modal="true" aria-labelledby="relation-history-title" (click)="closed.emit()">
        <article class="flex min-h-[590px] w-full max-w-[965px] flex-col rounded-siaf-md bg-surface shadow-siaf-elevation-8" (click)="$event.stopPropagation()">
          <header class="flex h-12 shrink-0 items-center px-siaf-md"><h2 id="relation-history-title" class="m-0 flex-1 text-sm font-bold uppercase text-text">Historial de la relación</h2><button class="inline-flex size-9 items-center justify-center rounded-siaf-sm hover:bg-surface-muted" type="button" aria-label="Cerrar historial" (click)="closed.emit()"><siaf-icon name="close" [size]="22" /></button></header>
          <div class="grid min-h-0 flex-1 gap-siaf-xl overflow-y-auto px-siaf-xl pb-siaf-xl pt-siaf-md md:grid-cols-[165px_28px_minmax(0,1fr)]">
            <ol class="grid content-start gap-siaf-md">@for (item of entries; track item.document; let index = $index) { <li><siaf-stepper-card [fields]="stepFields(item)" [selected]="index === selectedIndex()" (selectedChange)="selectedIndex.set(index)" /></li> }</ol>
            <ol class="relative grid content-start gap-[68px] pt-[54px] before:absolute before:bottom-[54px] before:left-1/2 before:top-[54px] before:w-px before:-translate-x-1/2 before:bg-[var(--sys-color-divider-strong)]" aria-label="Versiones de la relación">@for (item of entries; track item.document; let index = $index) { <li><button class="relative z-10 inline-flex size-5 rounded-full border-2 border-surface bg-[#d72c5c] shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d72c5c]" type="button" [attr.aria-label]="'Ver ' + item.action" [attr.aria-pressed]="index === selectedIndex()" (click)="selectedIndex.set(index)"><span class="m-auto size-1.5 rounded-full bg-white"></span></button></li> }</ol>
            @let selected = entries[selectedIndex()];
            <div class="grid content-start gap-siaf-sm"><section class="rounded-siaf-md border border-[var(--sys-color-divider-strong)] p-siaf-md"><span class="label">Documento</span><p class="mb-siaf-lg mt-siaf-xs text-xs text-text">Relación perfil por ámbito de categoría presupuestaria</p><div class="grid gap-siaf-md sm:grid-cols-3"><div><span class="label">Nro de documento</span><strong class="text-xs">{{ selected.document }}</strong></div><div><span class="label">Tipo de acción</span><strong class="text-xs">{{ selected.action }}</strong></div><div><span class="label">Estado de registro</span><span class="mt-1 inline-flex rounded px-2 py-0.5 text-xs" [class.bg-[#d9efff]]="selected.estado === 'Activo'" [class.bg-surface-muted]="selected.estado === 'Inactivo'">{{ selected.estado }}</span></div></div></section><section class="rounded-siaf-md border border-[var(--sys-color-divider-strong)] p-siaf-md"><h3 class="m-0 text-sm font-bold uppercase">Relación</h3><div class="mt-siaf-lg grid gap-x-siaf-xl gap-y-siaf-md sm:grid-cols-2 lg:grid-cols-4"><div><span class="label">Proceso</span><span>{{ selected.proceso }}</span></div><div><span class="label">Rol</span><span>{{ selected.rol }}</span></div><div><span class="label">Perfil</span><span>{{ selected.perfil }}</span></div><div><span class="label">Ámbito de categoría presupuestaria</span><span>{{ selected.ambito }}</span></div><div><span class="label">Vigencia</span><span>{{ selected.estado === 'Activo' ? 'Sí' : 'No' }}</span></div><div><span class="label">Fecha desde</span><span>{{ selected.desde }}</span></div><div class="sm:col-span-2"><span class="label">Fecha hasta</span><span class="block bg-[var(--sys-color-bg-surfaces-surface-high)] px-siaf-sm py-siaf-xs">{{ selected.hasta || '—' }}</span></div></div></section></div>
          </div>
        </article>
      </section>
    }
  `,
  styles: [`.label { display:block; margin-bottom:4px; font-size:10px; color:var(--sys-color-text-neutral-low); } section span:not(.label) { font-size:12px; color:var(--sys-color-text-neutral-medium); }`], changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RelationHistoryPanelComponent { @Input() open = false; @Input() entries: readonly RelationHistoryEntry[] = []; @Output() closed = new EventEmitter<void>(); readonly selectedIndex = signal(0); stepFields(item: RelationHistoryEntry) { return [{ label: 'N° documento', value: item.document }, { label: 'Tipo de acción', value: item.action }, { label: 'Fecha', value: item.timestamp }]; } }
