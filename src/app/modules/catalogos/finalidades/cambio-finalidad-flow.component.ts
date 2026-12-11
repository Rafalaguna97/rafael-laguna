import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { IconComponent } from '../../../shared/ui/icon/icon.component';
import { StepsComponent } from '../../../shared/ui/steps/steps.component';

type TipoCambio = 'actividad' | 'ambito';

@Component({
  selector: 'siaf-cambio-finalidad-flow',
  standalone: true,
  imports: [ButtonComponent, IconComponent, StepsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-[var(--sys-color-bg-surfaces-surface-lowest)] text-text">
      <nav class="flex items-center gap-siaf-xs bg-surface px-siaf-lg py-siaf-sm text-xs" aria-label="Migas de pan">
        <siaf-icon name="home" [size]="18" /><span>›</span><span>Catálogos</span><span>›</span><span>Finalidades</span><span>›</span><strong>Cambio de marcador</strong>
      </nav>
      <header class="border-y border-[var(--sys-color-divider-default)] bg-surface px-siaf-lg py-siaf-md">
        <div class="mx-auto flex max-w-[1180px] flex-wrap items-center gap-siaf-md">
          <div class="min-w-0 flex-1"><p class="m-0 text-xs font-bold uppercase text-[var(--sys-color-text-brand-primary)]">Catálogo de finalidades</p><h1 class="m-0 text-xl font-bold">Modificar finalidad</h1></div>
          <span class="rounded-full bg-[var(--sys-color-bg-states-light-activated)] px-siaf-sm py-siaf-xxs text-xs font-semibold text-[var(--sys-color-text-brand-primary)]">Prototipo</span>
          <siaf-button variant="outline" icon="download" (click)="descargarHtml()">Descargar HTML</siaf-button>
        </div>
      </header>
      <main class="mx-auto max-w-[1180px] p-siaf-lg">
        <siaf-steps [steps]="pasos" [activeStep]="pantalla()" />
        <section class="mt-siaf-xl rounded-siaf-md bg-surface p-siaf-xl shadow-siaf-elevation-1">
          @if (pantalla() === 1) {
            <div class="grid gap-siaf-xl">
              <div><p class="m-0 text-xs font-bold uppercase text-[var(--sys-color-text-brand-primary)]">Pantalla 1 de 5</p><h2 class="m-0 text-lg font-bold">Seleccionar modificación</h2><p class="mb-0 text-sm text-[var(--sys-color-text-neutral-medium)]">Defina la finalidad que será modificada y el tipo de cambio de marcador.</p></div>
              <div class="grid gap-siaf-md md:grid-cols-2"><label class="grid gap-siaf-xs text-sm font-semibold">Finalidad *<select class="h-10 rounded-siaf-md border border-[var(--sys-color-border-states-enabled)] bg-surface px-siaf-md"><option>0042 · Atención integral de salud</option><option>0068 · Prevención de riesgos</option></select></label><label class="grid gap-siaf-xs text-sm font-semibold">Marcador actual<input class="h-10 rounded-siaf-md border border-[var(--sys-color-border-states-enabled)] bg-[var(--sys-color-bg-surfaces-disabled)] px-siaf-md" value="Actividad vinculada · Ámbito 4" disabled /></label></div>
              <fieldset class="border-0 p-0"><legend class="mb-siaf-sm text-sm font-bold">Tipo de cambio de marcador *</legend><div class="grid gap-siaf-md md:grid-cols-2">@for (opcion of opcionesCambio; track opcion.id) { <button type="button" class="rounded-siaf-md border p-siaf-lg text-left" [class.border-[var(--sys-color-border-states-active)]]="tipoCambio() === opcion.id" [class.bg-[var(--sys-color-bg-states-light-selected)]]="tipoCambio() === opcion.id" [class.border-[var(--sys-color-border-states-enabled)]]="tipoCambio() !== opcion.id" (click)="tipoCambio.set(opcion.id)"><siaf-icon [name]="opcion.icono" [size]="24" /><strong class="mt-siaf-sm block">{{ opcion.titulo }}</strong><span class="mt-siaf-xs block text-sm text-[var(--sys-color-text-neutral-medium)]">{{ opcion.descripcion }}</span></button> }</div></fieldset>
            </div>
          } @else if (pantalla() === 2) {
            <div class="grid gap-siaf-xl"><div><p class="m-0 text-xs font-bold uppercase text-[var(--sys-color-text-brand-primary)]">Pantalla 2 de 5</p><h2 class="m-0 text-lg font-bold">Configurar {{ tipoCambio() === 'actividad' ? 'actividad vinculada' : 'ámbito transversal' }}</h2><p class="mb-0 text-sm text-[var(--sys-color-text-neutral-medium)]">El cambio se aplicará a Programación y quedará listo para validar su impacto.</p></div><div class="grid gap-siaf-md rounded-siaf-md border border-[var(--sys-color-divider-default)] p-siaf-lg md:grid-cols-2"><label class="grid gap-siaf-xs text-sm font-semibold">Proceso<select class="h-10 rounded-siaf-md border border-[var(--sys-color-border-states-enabled)] px-siaf-md"><option>Programación</option></select></label>@if (tipoCambio() === 'actividad') { <label class="grid gap-siaf-xs text-sm font-semibold">Actividad vinculada *<select class="h-10 rounded-siaf-md border border-[var(--sys-color-border-states-enabled)] px-siaf-md"><option>5001563 · Atención en hospitalización</option><option>5000510 · Atención especializada</option></select></label> } @else { <label class="grid gap-siaf-xs text-sm font-semibold">Ámbito transversal *<select class="h-10 rounded-siaf-md border border-[var(--sys-color-border-states-enabled)] px-siaf-md"><option>4 · Gobierno nacional y regional</option><option>3 · Gobiernos locales</option></select></label> }<label class="grid gap-siaf-xs text-sm font-semibold">Motivo del cambio *<input class="h-10 rounded-siaf-md border border-[var(--sys-color-border-states-enabled)] px-siaf-md" value="Actualización de clasificación funcional" /></label></div><div class="flex items-start gap-siaf-sm rounded-siaf-md bg-[var(--sys-color-bg-surfaces-surface-low)] p-siaf-md text-sm"><siaf-icon name="info" [size]="20" />Antes de guardar se consultará el uso de la finalidad en entidades y cadenas funcionales.</div></div>
          } @else if (pantalla() === 3) {
            <div class="grid gap-siaf-xl"><div><p class="m-0 text-xs font-bold uppercase text-[var(--sys-color-text-brand-primary)]">Pantalla 3 de 5</p><h2 class="m-0 text-lg font-bold">Consultar uso de la finalidad</h2><p class="mb-0 text-sm text-[var(--sys-color-text-neutral-medium)]">Se identificaron registros vinculados que deben revisarse antes de confirmar el cambio.</p></div><div class="grid gap-siaf-md md:grid-cols-3"><article class="rounded-siaf-md border border-[var(--sys-color-divider-default)] p-siaf-md"><strong class="block text-2xl">12</strong><span class="text-sm text-[var(--sys-color-text-neutral-medium)]">Entidades de ámbito transversal</span></article><article class="rounded-siaf-md border border-[var(--sys-color-divider-default)] p-siaf-md"><strong class="block text-2xl">3</strong><span class="text-sm text-[var(--sys-color-text-neutral-medium)]">Cadenas funcionales vinculadas</span></article><article class="rounded-siaf-md border border-[var(--sys-color-divider-default)] p-siaf-md"><strong class="block text-2xl">1</strong><span class="text-sm text-[var(--sys-color-text-neutral-medium)]">Actividad en uso</span></article></div><div class="overflow-x-auto rounded-siaf-md border border-[var(--sys-color-divider-default)]"><table class="w-full min-w-[720px] border-collapse text-left text-sm"><thead class="bg-[var(--sys-color-bg-surfaces-surface-high)] text-xs uppercase"><tr><th class="px-siaf-md py-siaf-sm">Entidad</th><th class="px-siaf-md py-siaf-sm">Proceso</th><th class="px-siaf-md py-siaf-sm">Uso actual</th><th class="px-siaf-md py-siaf-sm">Impacto</th></tr></thead><tbody>@for (fila of usos; track fila.entidad) { <tr class="border-t border-[var(--sys-color-divider-default)]"><td class="px-siaf-md py-siaf-sm">{{ fila.entidad }}</td><td class="px-siaf-md py-siaf-sm">Programación</td><td class="px-siaf-md py-siaf-sm">{{ fila.uso }}</td><td class="px-siaf-md py-siaf-sm"><span class="rounded-full bg-[var(--sys-color-bg-feedback-light-warning)] px-siaf-sm py-siaf-xxs text-xs">Requiere actualización</span></td></tr> }</tbody></table></div></div>
          } @else if (pantalla() === 4) {
            <div class="grid gap-siaf-xl"><div><p class="m-0 text-xs font-bold uppercase text-[var(--sys-color-text-brand-primary)]">Pantalla 4 de 5</p><h2 class="m-0 text-lg font-bold">Confirmar cambio e impacto</h2><p class="mb-0 text-sm text-[var(--sys-color-text-neutral-medium)]">Revise las acciones que se ejecutarán de forma coordinada.</p></div><div class="grid gap-siaf-md">@for (accion of acciones; track accion.titulo) { <label class="flex items-start gap-siaf-md rounded-siaf-md border border-[var(--sys-color-divider-default)] p-siaf-md"><input class="mt-1 size-5 accent-brand-primary" type="checkbox" [checked]="accion.activa" (change)="accion.activa = $any($event.target).checked" /><span><strong class="block">{{ accion.titulo }}</strong><span class="text-sm text-[var(--sys-color-text-neutral-medium)]">{{ accion.descripcion }}</span></span></label> }</div><div class="rounded-siaf-md border border-[var(--sys-color-border-states-active)] bg-[var(--sys-color-bg-states-light-selected)] p-siaf-md text-sm"><siaf-icon class="mr-siaf-xs align-middle" name="warning" [size]="20" />Las entidades sin trazabilidad se inactivarán para preservar la consistencia del catálogo.</div></div>
          } @else {
            <div class="grid gap-siaf-xl text-center"><div class="mx-auto flex size-14 items-center justify-center rounded-full bg-[var(--sys-color-bg-feedback-light-success)] text-[var(--sys-color-text-feedback-success)]"><siaf-icon name="check_circle" [size]="34" /></div><div><p class="m-0 text-xs font-bold uppercase text-[var(--sys-color-text-brand-primary)]">Pantalla 5 de 5</p><h2 class="m-0 text-lg font-bold">Cambio aplicado correctamente</h2><p class="mx-auto mb-0 max-w-[620px] text-sm text-[var(--sys-color-text-neutral-medium)]">Se actualizó el marcador de la finalidad, se inactivaron las entidades sin trazabilidad y se generaron las notificaciones correspondientes.</p></div><div class="mx-auto grid w-full max-w-[720px] gap-siaf-sm text-left">@for (resultado of resultados; track resultado) { <div class="flex items-center gap-siaf-sm rounded-siaf-md border border-[var(--sys-color-divider-default)] p-siaf-md text-sm"><siaf-icon class="text-[var(--sys-color-text-feedback-success)]" name="check" [size]="20" />{{ resultado }}</div> }</div></div>
          }
          <footer class="mt-siaf-xl flex items-center justify-between border-t border-[var(--sys-color-divider-default)] pt-siaf-lg"><siaf-button variant="outline" icon="arrow_back" [disabled]="pantalla() === 1" (click)="anterior()">Anterior</siaf-button>@if (pantalla() < 5) { <siaf-button icon="arrow_forward" iconPosition="end" (click)="siguiente()">{{ pantalla() === 4 ? 'Confirmar cambio' : 'Continuar' }}</siaf-button> } @else { <siaf-button icon="restart_alt" (click)="reiniciar()">Nuevo cambio</siaf-button> }</footer>
        </section>
      </main>
    </div>
  `,
})
export class CambioFinalidadFlowComponent {
  readonly pantalla = signal(1);
  readonly tipoCambio = signal<TipoCambio>('actividad');
  readonly pasos = [
    { label: 'Modificar', description: 'Seleccionar cambio' },
    { label: 'Configurar', description: 'Ámbito o actividad' },
    { label: 'Consultar uso', description: 'Impacto' },
    { label: 'Confirmar', description: 'Acciones' },
    { label: 'Resultado', description: 'Notificación' },
  ];
  readonly opcionesCambio: Array<{ id: TipoCambio; titulo: string; descripcion: string; icono: string }> = [
    { id: 'actividad', titulo: 'Modificar actividad vinculada', descripcion: 'Actualiza la actividad asociada a la finalidad.', icono: 'link' },
    { id: 'ambito', titulo: 'Modificar ámbito transversal', descripcion: 'Actualiza el ámbito de aplicación de la finalidad.', icono: 'account_tree' },
  ];
  readonly usos = [
    { entidad: 'Ministerio de Salud · 011', uso: 'Cadena funcional 20.02.001' },
    { entidad: 'Gobierno Regional de Piura · 457', uso: 'Entidad de ámbito transversal' },
    { entidad: 'Hospital Hipólito Unanue · 016', uso: 'Actividad 5001563' },
  ];
  readonly acciones = [
    { activa: true, titulo: 'Actualizar marcador de actividad o ámbito', descripcion: 'Se aplicará a la finalidad 0042.' },
    { activa: true, titulo: 'Inactivar entidades sin trazabilidad', descripcion: 'Se excluirán los registros que no correspondan al nuevo marcador.' },
    { activa: true, titulo: 'Notificar a las entidades afectadas', descripcion: 'Se enviará un aviso a los responsables del catálogo.' },
  ];
  readonly resultados = ['Marcador actualizado en Programación.', '2 entidades inactivadas por falta de trazabilidad.', 'Notificaciones enviadas a 12 entidades de ámbito transversal.'];

  siguiente(): void { this.pantalla.update((actual) => Math.min(5, actual + 1)); }
  anterior(): void { this.pantalla.update((actual) => Math.max(1, actual - 1)); }
  reiniciar(): void { this.pantalla.set(1); this.tipoCambio.set('actividad'); }

  descargarHtml(): void {
    const contenido = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Flujo de cambio de finalidad</title><style>
*{box-sizing:border-box}body{margin:0;background:#f7f8fa;color:#1b1d21;font:15px Arial,sans-serif}.top{background:#fff;border-bottom:1px solid #dce0e5;padding:20px 8%;display:flex;gap:16px;align-items:center}.top h1{margin:0;font-size:22px}.tag{margin-left:auto;background:#e7f0ff;color:#004f9e;border-radius:20px;padding:6px 10px;font-weight:bold;font-size:12px}.wrap{max-width:1180px;margin:auto;padding:28px}.steps{display:flex;gap:8px;overflow:auto;margin-bottom:24px}.step{min-width:150px;color:#6b7280}.dot{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#dce0e5;margin-right:6px}.step.active,.step.done{color:#004f9e}.step.active .dot,.step.done .dot{background:#0066cc;color:#fff}.card{background:#fff;border-radius:10px;padding:32px;box-shadow:0 2px 7px #16243a16}.eyebrow{color:#005ea8;font-size:12px;font-weight:bold;text-transform:uppercase}.hint{color:#5d6673}.grid{display:grid;gap:16px;grid-template-columns:repeat(2,minmax(0,1fr))}.choice,.result,.metric{border:1px solid #dce0e5;border-radius:8px;padding:18px}.choice.selected{border:2px solid #0066cc;background:#eef6ff}.metric b{display:block;font-size:28px}.notice{background:#eef6ff;border:1px solid #9ec5fe;padding:14px;border-radius:8px}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{text-align:left;padding:12px;border-bottom:1px solid #dce0e5}th{background:#f1f3f5;font-size:12px;text-transform:uppercase}.actions{display:flex;justify-content:space-between;border-top:1px solid #dce0e5;margin-top:28px;padding-top:20px}button{border:1px solid #0066cc;background:#0066cc;color:#fff;border-radius:6px;padding:10px 16px;font-weight:bold;cursor:pointer}button.secondary{background:#fff;color:#005ea8}button:disabled{opacity:.45;cursor:not-allowed}.screen{display:none}.screen.active{display:block}.center{text-align:center}.check{color:#16803c;font-size:40px}@media(max-width:700px){.grid{grid-template-columns:1fr}.wrap{padding:16px}.top{padding:16px}.step{min-width:118px}}
</style></head><body><header class="top"><div><div class="eyebrow">Catálogo de finalidades</div><h1>Modificar finalidad</h1></div><span class="tag">Prototipo descargable</span></header><main class="wrap"><div class="steps" id="steps"></div><section class="card">
<div class="screen active"><span class="eyebrow">Pantalla 1 de 5</span><h2>Seleccionar modificación</h2><p class="hint">Defina la finalidad y el tipo de cambio de marcador.</p><div class="grid"><div class="choice selected"><b>Modificar actividad vinculada</b><p class="hint">Actualiza la actividad asociada a la finalidad.</p></div><div class="choice"><b>Modificar ámbito transversal</b><p class="hint">Actualiza el ámbito de aplicación de la finalidad.</p></div></div></div>
<div class="screen"><span class="eyebrow">Pantalla 2 de 5</span><h2>Configurar actividad vinculada</h2><p class="hint">Proceso: Programación · Actividad: 5001563 · Atención en hospitalización.</p><div class="notice">Antes de guardar se consultará el uso de la finalidad en entidades y cadenas funcionales.</div></div>
<div class="screen"><span class="eyebrow">Pantalla 3 de 5</span><h2>Consultar uso de la finalidad</h2><div class="grid"><div class="metric"><b>12</b>Entidades de ámbito transversal</div><div class="metric"><b>3</b>Cadenas funcionales vinculadas</div></div><table><tr><th>Entidad</th><th>Uso actual</th><th>Impacto</th></tr><tr><td>Ministerio de Salud · 011</td><td>Cadena funcional 20.02.001</td><td>Requiere actualización</td></tr><tr><td>Gobierno Regional de Piura · 457</td><td>Ámbito transversal</td><td>Requiere actualización</td></tr></table></div>
<div class="screen"><span class="eyebrow">Pantalla 4 de 5</span><h2>Confirmar cambio e impacto</h2><div class="result">✓ Actualizar marcador de actividad o ámbito</div><div class="result">✓ Inactivar entidades sin trazabilidad</div><div class="result">✓ Notificar a las entidades afectadas</div></div>
<div class="screen center"><div class="check">✓</div><span class="eyebrow">Pantalla 5 de 5</span><h2>Cambio aplicado correctamente</h2><p class="hint">Marcador actualizado, entidades sin trazabilidad inactivadas y notificaciones enviadas.</p></div>
<div class="actions"><button class="secondary" id="back">Anterior</button><button id="next">Continuar</button></div></section></main><script>let n=0;const screens=[...document.querySelectorAll('.screen')],steps=document.querySelector('#steps'),labels=['Modificar','Configurar','Consultar uso','Confirmar','Resultado'];function render(){screens.forEach((s,i)=>s.classList.toggle('active',i===n));steps.innerHTML=labels.map((l,i)=>'<div class="step '+(i===n?'active':i<n?'done':'')+'"><span class="dot">'+(i+1)+'</span>'+l+'</div>').join('');back.disabled=n===0;next.textContent=n===4?'Reiniciar':'Continuar'}back.onclick=()=>{if(n)n--;render()};next.onclick=()=>{n=n===4?0:n+1;render()};render()</script></body></html>`;
    const archivo = new Blob([contenido], { type: 'text/html;charset=utf-8' });
    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(archivo);
    enlace.download = 'flujo-cambio-finalidad.html';
    enlace.click();
    URL.revokeObjectURL(enlace.href);
  }
}
