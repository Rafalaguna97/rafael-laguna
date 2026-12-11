import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { IconComponent } from '../../../shared/ui/icon/icon.component';
import { StepsComponent } from '../../../shared/ui/steps/steps.component';

type ModoRegistro = 'sin-actividad' | 'con-actividad';
type Proceso = 'Programación' | 'Gestión';

type ConfiguracionProceso = {
  nombre: Proceso;
  activo: boolean;
};

type Regla = {
  proceso: Proceso;
  ambito: string;
  uso: string;
  actividad?: string;
};

type Entidad = {
  codigo: string;
  nivel: string;
  entidad: string;
  unidad: string;
};

const PROCESOS: ConfiguracionProceso[] = [
  { nombre: 'Programación', activo: true },
];

const ACTIVIDADES = [
  '5001563 · Atención en hospitalización',
  '5000510 · Atención especializada de la salud',
  '5001189 · Servicio de apoyo al diagnóstico y tratamiento',
];

const ENTIDADES: Entidad[] = [
  { codigo: '1.1.1.1.1.0011.011', nivel: 'Gobierno Nacional', entidad: 'Ministerio de Salud', unidad: 'Instituto Nacional Materno Perinatal' },
  { codigo: '1.1.1.1.1.0011.016', nivel: 'Gobierno Nacional', entidad: 'Ministerio de Salud', unidad: 'Hospital Nacional Hipólito Unanue' },
  { codigo: '1.1.2.1.1.0440.400', nivel: 'Gobierno Regional', entidad: 'Gobierno Regional de Amazonas', unidad: 'Salud Amazonas' },
  { codigo: '1.1.2.1.1.0457.402', nivel: 'Gobierno Regional', entidad: 'Gobierno Regional de Piura', unidad: 'Hospital de Apoyo I Santa Rosa' },
];

/**
 * Propuesta navegable para registrar una finalidad. Separa las cuatro capas de información
 * (finalidad, procesos, regla y habilitación) y usa una quinta vista para revisión.
 */
@Component({
  selector: 'siaf-finalidad-wizard',
  standalone: true,
  imports: [ButtonComponent, IconComponent, StepsComponent],
  template: `
    <div class="min-h-[calc(100vh-56px)] bg-[var(--sys-color-bg-surfaces-surface-lowest)] text-text">
      <nav class="flex items-center gap-siaf-xs bg-surface px-siaf-lg py-siaf-sm text-xs" aria-label="Ruta de navegación">
        <siaf-icon name="home" [size]="18" /> <span>›</span><span>Catálogos</span><span>›</span><span>Catálogo de finalidades</span><span>›</span><span class="text-[var(--sys-color-text-neutral-low)]">Nueva solicitud</span>
      </nav>
      <header class="border-b border-[var(--sys-color-divider-default)] bg-surface px-siaf-lg py-siaf-md">
        <div class="mx-auto flex max-w-[1280px] flex-wrap items-center gap-siaf-md">
          <div class="min-w-0 flex-1"><p class="m-0 text-xs font-medium uppercase text-[var(--sys-color-text-neutral-low)]">Solicitud de finalidad</p><h1 class="m-0 text-xl font-bold">Registro guiado</h1></div>
          <span class="rounded-full bg-[var(--sys-color-bg-states-light-activated)] px-siaf-sm py-siaf-xxs text-xs font-medium text-[var(--sys-color-text-brand-primary)]">Borrador</span>
          <siaf-button variant="outline" icon="close" (click)="reiniciar()">Cancelar</siaf-button>
        </div>
      </header>

      <main class="mx-auto grid max-w-[1280px] gap-siaf-lg p-siaf-lg xl:grid-cols-[minmax(0,1fr)_280px]">
        <section class="min-w-0 rounded-siaf-md bg-surface p-siaf-xl shadow-siaf-elevation-1">
          <siaf-steps [steps]="pasos" [activeStep]="paso()" />
          <div class="my-siaf-xl border-t border-[var(--sys-color-divider-default)]"></div>

          @if (paso() === 1) {
            <section class="grid gap-siaf-lg" aria-labelledby="paso-detalle">
              <div><p class="m-0 text-xs font-bold uppercase text-[var(--sys-color-text-brand-primary)]">Nivel 1</p><h2 id="paso-detalle" class="m-0 text-lg font-bold">Definir la finalidad</h2><p class="mb-0 text-sm text-[var(--sys-color-text-neutral-medium)]">Primero se registra el propósito y se decide la ruta de configuración.</p></div>
              <div class="grid gap-siaf-md md:grid-cols-[190px_minmax(0,1fr)]"><label class="grid gap-siaf-xs text-sm font-medium">Código <input class="h-10 rounded-siaf-md border border-[var(--sys-color-border-states-enabled)] bg-[var(--sys-color-bg-surfaces-disabled)] px-siaf-md" value="Se asignará al registrar" disabled /></label><label class="grid gap-siaf-xs text-sm font-medium">Nombre de finalidad *<input class="h-10 rounded-siaf-md border border-[var(--sys-color-border-states-enabled)] px-siaf-md" [value]="nombre()" (input)="nombre.set($any($event.target).value)" placeholder="Ej. Abastecimiento a centros de salud" /></label></div>
              <label class="grid max-w-[430px] gap-siaf-xs text-sm font-medium">Ámbito de categoría presupuestaria *<select class="h-10 rounded-siaf-md border border-[var(--sys-color-border-states-enabled)] bg-surface px-siaf-md" [value]="categoria()" (change)="categoria.set($any($event.target).value)"><option>2 · APNOP</option><option>3 · Acciones centrales</option><option>1 · Programa presupuestal</option></select></label>
              <fieldset class="border-0 p-0"><legend class="mb-siaf-sm text-sm font-bold">¿Cómo se aplicará esta finalidad?</legend><div class="grid gap-siaf-md md:grid-cols-2"><button type="button" class="rounded-siaf-md border p-siaf-lg text-left" [class.border-[var(--sys-color-border-states-active)]]="modo() === 'sin-actividad'" [class.bg-[var(--sys-color-bg-states-light-selected)]]="modo() === 'sin-actividad'" [class.border-[var(--sys-color-border-states-enabled)]]="modo() !== 'sin-actividad'" (click)="modo.set('sin-actividad')"><span class="mb-siaf-sm flex size-9 items-center justify-center rounded-full bg-[var(--sys-color-bg-brand-primary)] text-[var(--sys-color-text-brand-white)]"><siaf-icon name="domain" [size]="20" /></span><strong class="block">Sin vínculo a actividad</strong><span class="mt-siaf-xs block text-sm text-[var(--sys-color-text-neutral-medium)]">La regla se define por proceso y ámbito institucional.</span></button><button type="button" class="rounded-siaf-md border p-siaf-lg text-left" [class.border-[var(--sys-color-border-states-active)]]="modo() === 'con-actividad'" [class.bg-[var(--sys-color-bg-states-light-selected)]]="modo() === 'con-actividad'" [class.border-[var(--sys-color-border-states-enabled)]]="modo() !== 'con-actividad'" (click)="modo.set('con-actividad')"><span class="mb-siaf-sm flex size-9 items-center justify-center rounded-full bg-[var(--sys-color-bg-brand-primary)] text-[var(--sys-color-text-brand-white)]"><siaf-icon name="link" [size]="20" /></span><strong class="block">Con vínculo a actividad</strong><span class="mt-siaf-xs block text-sm text-[var(--sys-color-text-neutral-medium)]">La actividad establece la regla antes de habilitar entidades.</span></button></div></fieldset>
            </section>
          } @else if (paso() === 2) {
            <section class="grid gap-siaf-lg" aria-labelledby="paso-procesos"><div><p class="m-0 text-xs font-bold uppercase text-[var(--sys-color-text-brand-primary)]">Nivel 2</p><h2 id="paso-procesos" class="m-0 text-lg font-bold">Configurar procesos</h2><p class="mb-0 text-sm text-[var(--sys-color-text-neutral-medium)]">Indique los procesos en que la finalidad estará vigente.</p></div><div class="grid gap-siaf-sm">@for (proceso of procesos(); track proceso.nombre) { <label class="flex items-center gap-siaf-md rounded-siaf-md border border-[var(--sys-color-divider-default)] p-siaf-md"><input class="size-5 accent-brand-primary" type="checkbox" [checked]="proceso.activo" (change)="alternarProceso(proceso.nombre, $any($event.target).checked)" /><span class="flex-1"><strong class="block">{{ proceso.nombre }}</strong><span class="text-sm text-[var(--sys-color-text-neutral-medium)]">Vigencia en proceso</span></span><span class="rounded-full px-siaf-sm py-siaf-xxs text-xs" [class.bg-[var(--sys-color-bg-feedback-light-success)]]="proceso.activo" [class.text-[var(--sys-color-text-feedback-success)]]="proceso.activo" [class.bg-[var(--sys-color-bg-surfaces-surface-high)]]="!proceso.activo">{{ proceso.activo ? 'Vigente' : 'No aplica' }}</span></label> }</div><div class="rounded-siaf-md bg-[var(--sys-color-bg-surfaces-surface-low)] p-siaf-md text-sm"><siaf-icon class="mr-siaf-xs align-middle" name="info" [size]="18" />La vigencia de cada proceso no podrá exceder la vigencia de la finalidad.</div></section>
          } @else if (paso() === 3) {
            <section class="grid gap-siaf-lg" aria-labelledby="paso-reglas"><div><p class="m-0 text-xs font-bold uppercase text-[var(--sys-color-text-brand-primary)]">Nivel 3</p><h2 id="paso-reglas" class="m-0 text-lg font-bold">{{ modo() === 'sin-actividad' ? 'Definir ámbitos de aplicación' : 'Vincular actividades' }}</h2><p class="mb-0 text-sm text-[var(--sys-color-text-neutral-medium)]">{{ modo() === 'sin-actividad' ? 'Cada regla se aplica a un proceso y ámbito institucional.' : 'Seleccione las actividades que sustentan la aplicación de la finalidad.' }}</p></div>
              @if (modo() === 'sin-actividad') { <div class="grid gap-siaf-md rounded-siaf-md border border-[var(--sys-color-divider-default)] p-siaf-lg md:grid-cols-3"><label class="grid gap-siaf-xs text-sm font-medium">Proceso<select class="h-10 rounded-siaf-md border border-[var(--sys-color-border-states-enabled)] px-siaf-sm" [value]="procesoRegla()" (change)="procesoRegla.set($any($event.target).value)">@for (p of activos(); track p.nombre) { <option>{{ p.nombre }}</option> }</select></label><label class="grid gap-siaf-xs text-sm font-medium">Ámbito<select class="h-10 rounded-siaf-md border border-[var(--sys-color-border-states-enabled)] px-siaf-sm" [value]="ambitoRegla()" (change)="ambitoRegla.set($any($event.target).value)"><option>4 · Gobierno Nacional y Regional</option><option>3 · Gobiernos Locales</option><option>8 · Mancomunidad Regional</option></select></label><label class="grid gap-siaf-xs text-sm font-medium">Tipo de uso<select class="h-10 rounded-siaf-md border border-[var(--sys-color-border-states-enabled)] px-siaf-sm" [value]="usoRegla()" (change)="usoRegla.set($any($event.target).value)"><option>Personalizado</option><option>General</option></select></label><div class="md:col-span-3"><siaf-button icon="add" (click)="agregarRegla()">Agregar regla</siaf-button></div></div> } @else { <div class="grid gap-siaf-md rounded-siaf-md border border-[var(--sys-color-divider-default)] p-siaf-lg md:grid-cols-2"><label class="grid gap-siaf-xs text-sm font-medium">Proceso<select class="h-10 rounded-siaf-md border border-[var(--sys-color-border-states-enabled)] px-siaf-sm" [value]="procesoRegla()" (change)="procesoRegla.set($any($event.target).value)">@for (p of activos(); track p.nombre) { <option>{{ p.nombre }}</option> }</select></label><label class="grid gap-siaf-xs text-sm font-medium">Actividad vigente<select class="h-10 rounded-siaf-md border border-[var(--sys-color-border-states-enabled)] px-siaf-sm" [value]="actividadRegla()" (change)="actividadRegla.set($any($event.target).value)">@for (actividad of actividades; track actividad) { <option>{{ actividad }}</option> }</select></label><label class="grid gap-siaf-xs text-sm font-medium">Ámbito institucional<select class="h-10 rounded-siaf-md border border-[var(--sys-color-border-states-enabled)] px-siaf-sm" [value]="ambitoRegla()" (change)="ambitoRegla.set($any($event.target).value)"><option>4 · Gobierno Nacional y Regional</option><option>3 · Gobiernos Locales</option></select></label><label class="grid gap-siaf-xs text-sm font-medium">Base legal referencial<input class="h-10 rounded-siaf-md border border-[var(--sys-color-border-states-enabled)] px-siaf-sm" value="Ley N.º 26842" /></label><div class="md:col-span-2"><siaf-button icon="add" (click)="agregarRegla()">Vincular actividad</siaf-button></div></div> }
              <div class="overflow-x-auto rounded-siaf-md border border-[var(--sys-color-divider-default)]"><table class="w-full min-w-[640px] border-collapse text-left text-sm"><thead class="bg-[var(--sys-color-bg-surfaces-surface-high)] text-xs uppercase"><tr><th class="px-siaf-md py-siaf-sm">Proceso</th><th class="px-siaf-md py-siaf-sm">{{ modo() === 'sin-actividad' ? 'Ámbito' : 'Actividad vinculada' }}</th><th class="px-siaf-md py-siaf-sm">Tipo de uso</th><th class="w-12"></th></tr></thead><tbody>@for (regla of reglas(); track $index) { <tr class="border-t border-[var(--sys-color-divider-default)]"><td class="px-siaf-md py-siaf-sm">{{ regla.proceso }}</td><td class="px-siaf-md py-siaf-sm">{{ regla.actividad ?? regla.ambito }}</td><td class="px-siaf-md py-siaf-sm">{{ regla.uso }}</td><td><siaf-button ariaLabel="Eliminar regla" icon="close" [iconOnly]="true" size="sm" variant="text" (click)="quitarRegla($index)" /></td></tr> } @empty { <tr><td colspan="4" class="px-siaf-md py-siaf-lg text-center text-[var(--sys-color-text-neutral-low)]">Aún no se han agregado reglas.</td></tr> }</tbody></table></div>
            </section>
          } @else if (paso() === 4) {
            <section class="grid gap-siaf-lg" aria-labelledby="paso-habilitacion"><div><p class="m-0 text-xs font-bold uppercase text-[var(--sys-color-text-brand-primary)]">Nivel 4</p><h2 id="paso-habilitacion" class="m-0 text-lg font-bold">Habilitar entidades</h2><p class="mb-0 text-sm text-[var(--sys-color-text-neutral-medium)]">La lista ya está filtrada por {{ modo() === 'sin-actividad' ? 'proceso y ámbito' : 'proceso, actividad y ámbito' }}.</p></div><div class="rounded-siaf-md bg-[var(--sys-color-bg-surfaces-surface-low)] p-siaf-md text-sm"><strong>Contexto seleccionado:</strong> {{ reglas().length ? reglas()[0].proceso + ' · ' + (reglas()[0].actividad ?? reglas()[0].ambito) : 'Complete el paso anterior para habilitar entidades.' }}</div><div class="overflow-x-auto rounded-siaf-md border border-[var(--sys-color-divider-default)]"><table class="w-full min-w-[820px] border-collapse text-left text-sm"><thead class="bg-[var(--sys-color-bg-surfaces-surface-high)] text-xs uppercase"><tr><th class="w-12 px-siaf-sm"></th><th class="px-siaf-md py-siaf-sm">Código</th><th class="px-siaf-md py-siaf-sm">Nivel</th><th class="px-siaf-md py-siaf-sm">Entidad / pliego</th><th class="px-siaf-md py-siaf-sm">Unidad ejecutora</th></tr></thead><tbody>@for (entidad of entidades; track entidad.codigo) { <tr class="border-t border-[var(--sys-color-divider-default)]" [class.bg-[var(--sys-color-bg-states-light-selected)]]="entidadSeleccionada(entidad.codigo)"><td class="px-siaf-sm"><input class="size-5 accent-brand-primary" type="checkbox" [checked]="entidadSeleccionada(entidad.codigo)" (change)="alternarEntidad(entidad.codigo, $any($event.target).checked)" /></td><td class="px-siaf-md py-siaf-sm">{{ entidad.codigo }}</td><td class="px-siaf-md py-siaf-sm">{{ entidad.nivel }}</td><td class="px-siaf-md py-siaf-sm">{{ entidad.entidad }}</td><td class="px-siaf-md py-siaf-sm">{{ entidad.unidad }}</td></tr> }</tbody></table></div><p class="m-0 text-sm text-[var(--sys-color-text-neutral-medium)]">{{ seleccionadas().length }} entidades habilitadas en el borrador.</p></section>
          } @else {
            <section class="grid gap-siaf-lg" aria-labelledby="paso-revision"><div><p class="m-0 text-xs font-bold uppercase text-[var(--sys-color-text-brand-primary)]">Validación final</p><h2 id="paso-revision" class="m-0 text-lg font-bold">Revisar y registrar</h2><p class="mb-0 text-sm text-[var(--sys-color-text-neutral-medium)]">Revise la configuración antes de crear la solicitud.</p></div><div class="grid gap-siaf-md md:grid-cols-2"><article class="rounded-siaf-md border border-[var(--sys-color-divider-default)] p-siaf-md"><h3 class="m-0 text-sm font-bold">Finalidad</h3><p class="mb-0 mt-siaf-sm text-sm">{{ nombre() || 'Sin nombre' }}<br /><span class="text-[var(--sys-color-text-neutral-medium)]">{{ categoria() }} · {{ modo() === 'sin-actividad' ? 'Sin actividad' : 'Con actividad' }}</span></p></article><article class="rounded-siaf-md border border-[var(--sys-color-divider-default)] p-siaf-md"><h3 class="m-0 text-sm font-bold">Configuración</h3><p class="mb-0 mt-siaf-sm text-sm">{{ activos().length }} procesos vigentes · {{ reglas().length }} reglas · {{ seleccionadas().length }} entidades habilitadas</p></article></div><div class="rounded-siaf-md border p-siaf-md" [class.border-[var(--sys-color-border-states-active)]]="puedeRegistrar()" [class.bg-[var(--sys-color-bg-feedback-light-success)]]="puedeRegistrar()" [class.border-[var(--sys-color-text-feedback-danger)]]="!puedeRegistrar()"><div class="flex gap-siaf-sm"><siaf-icon [name]="puedeRegistrar() ? 'check_circle' : 'error'" [size]="22" /><div><strong>{{ puedeRegistrar() ? 'Configuración lista para registrar' : 'Faltan datos para registrar' }}</strong><p class="mb-0 mt-siaf-xxs text-sm">{{ puedeRegistrar() ? 'La finalidad cumple las reglas mínimas de esta propuesta.' : 'Complete el nombre, una regla de aplicación y una entidad habilitada.' }}</p></div></div></div></section>
          }

          <footer class="mt-siaf-xl flex items-center justify-between border-t border-[var(--sys-color-divider-default)] pt-siaf-lg"><siaf-button variant="outline" icon="arrow_back" [disabled]="paso() === 1" (click)="anterior()">Anterior</siaf-button>@if (paso() < 5) { <siaf-button icon="arrow_forward" iconPosition="end" [disabled]="!puedeContinuar()" (click)="siguiente()">Continuar</siaf-button> } @else { <siaf-button icon="task_alt" [disabled]="!puedeRegistrar()" (click)="registrar()">Validar y registrar</siaf-button> }</footer>
        </section>

        <aside class="h-fit rounded-siaf-md bg-surface p-siaf-lg shadow-siaf-elevation-1 xl:sticky xl:top-siaf-lg"><h2 class="m-0 text-sm font-bold uppercase">Resumen del borrador</h2><dl class="mt-siaf-md grid gap-siaf-md text-sm"><div><dt class="text-xs text-[var(--sys-color-text-neutral-low)]">Ruta</dt><dd class="m-0 font-medium">{{ modo() === 'sin-actividad' ? 'Sin vínculo a actividad' : 'Con vínculo a actividad' }}</dd></div><div><dt class="text-xs text-[var(--sys-color-text-neutral-low)]">Procesos</dt><dd class="m-0 font-medium">{{ activos().length }} de 3 configurados</dd></div><div><dt class="text-xs text-[var(--sys-color-text-neutral-low)]">Reglas</dt><dd class="m-0 font-medium">{{ reglas().length }} registradas</dd></div><div><dt class="text-xs text-[var(--sys-color-text-neutral-low)]">Habilitaciones</dt><dd class="m-0 font-medium">{{ seleccionadas().length }} entidades</dd></div></dl><div class="mt-siaf-lg border-t border-[var(--sys-color-divider-default)] pt-siaf-md text-xs text-[var(--sys-color-text-neutral-medium)]">Los datos se conservan durante la navegación. Ninguna acción se envía hasta la validación final.</div></aside>
      </main>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FinalidadWizardComponent {
  readonly paso = signal(1);
  readonly modo = signal<ModoRegistro>('sin-actividad');
  readonly nombre = signal('');
  readonly categoria = signal('2 · APNOP');
  readonly procesos = signal<ConfiguracionProceso[]>(PROCESOS);
  readonly reglas = signal<Regla[]>([]);
  readonly seleccionadas = signal<string[]>([]);
  readonly procesoRegla = signal<Proceso>('Programación');
  readonly ambitoRegla = signal('4 · Gobierno Nacional y Regional');
  readonly usoRegla = signal('Personalizado');
  readonly actividadRegla = signal(ACTIVIDADES[0]);

  readonly actividades = ACTIVIDADES;
  readonly entidades = ENTIDADES;
  readonly pasos = [
    { label: 'Finalidad', description: 'Datos base' },
    { label: 'Procesos', description: 'Vigencia' },
    { label: 'Reglas', description: 'Ámbito o actividad' },
    { label: 'Habilitación', description: 'Entidades' },
    { label: 'Revisión', description: 'Registro' },
  ];
  readonly activos = computed(() => this.procesos().filter((proceso) => proceso.activo));
  readonly puedeAgregarGestion = computed(() => !this.procesos().some((proceso) => proceso.nombre === 'Gestión'));
  readonly puedeRegistrar = computed(() => !!this.nombre().trim() && this.reglas().length > 0 && this.seleccionadas().length > 0);

  puedeContinuar(): boolean {
    if (this.paso() === 1) return !!this.nombre().trim();
    if (this.paso() === 2) return this.activos().length > 0;
    if (this.paso() === 3) return this.reglas().length > 0;
    return true;
  }

  siguiente(): void { if (this.puedeContinuar()) this.paso.update((valor) => Math.min(5, valor + 1)); }
  anterior(): void { this.paso.update((valor) => Math.max(1, valor - 1)); }
  alternarProceso(nombre: Proceso, activo: boolean): void { this.procesos.update((actual) => actual.map((proceso) => proceso.nombre === nombre ? { ...proceso, activo } : proceso)); }
  agregarGestion(): void { if (this.puedeAgregarGestion()) this.procesos.update((actual) => [...actual, { nombre: 'Gestión', activo: true }]); }
  agregarRegla(): void { this.reglas.update((actual) => [...actual, { proceso: this.procesoRegla(), ambito: this.ambitoRegla(), uso: this.usoRegla(), actividad: this.modo() === 'con-actividad' ? this.actividadRegla() : undefined }]); }
  quitarRegla(indice: number): void { this.reglas.update((actual) => actual.filter((_, i) => i !== indice)); }
  entidadSeleccionada(codigo: string): boolean { return this.seleccionadas().includes(codigo); }
  alternarEntidad(codigo: string, marcada: boolean): void { this.seleccionadas.update((actual) => marcada ? [...new Set([...actual, codigo])] : actual.filter((item) => item !== codigo)); }
  registrar(): void { if (this.puedeRegistrar()) alert('Solicitud validada. Esta propuesta queda registrada como borrador demostrativo.'); }
  reiniciar(): void { this.paso.set(1); this.nombre.set(''); this.reglas.set([]); this.seleccionadas.set([]); this.procesos.set(PROCESOS); }
}
