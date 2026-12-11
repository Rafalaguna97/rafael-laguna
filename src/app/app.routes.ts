import { Routes } from '@angular/router';

import { roleChildGuard } from './core/auth';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/login/login.component').then((m) => m.LoginComponent)
  },
  {
    path: 'login/recuperar-contrasena',
    loadComponent: () =>
      import('./features/otp-verification/otp-verification.component').then((m) => m.OtpVerificationComponent)
  },
  // ── Catálogo de componentes (sin sesión) ──
  {
    path: 'ui-kit',
    loadComponent: () =>
      import('./features/ui-kit/ui-kit.component').then((m) => m.UiKitComponent)
  },
  // Un ejemplo del catálogo a pantalla completa: lo cargan los marcos de escritorio y móvil.
  {
    path: 'ui-kit/vista/:selector',
    loadComponent: () =>
      import('./features/ui-kit/ui-kit-vista.component').then((m) => m.UiKitVistaComponent)
  },
  // Propuesta navegable pública dentro del mismo escritorio (navbar y barra lateral).
  {
    path: 'propuesta',
    loadComponent: () => import('./layout/shell/app-shell.component').then((m) => m.AppShellComponent),
    children: [
      { path: 'finalidades/nueva', loadComponent: () => import('./modules/catalogos/finalidades/finalidad-wizard.component').then((m) => m.FinalidadWizardComponent) },
      { path: 'finalidades/cambio', loadComponent: () => import('./modules/catalogos/finalidades/cambio-finalidad-referencia.component').then((m) => m.CambioFinalidadReferenciaComponent) },
      { path: 'relacion-perfil-ambito-categoria-presupuestaria', loadComponent: () => import('./modules/catalogos/relacion-perfil/relacion-perfil-categoria.component').then((m) => m.RelacionPerfilCategoriaComponent) },
    ],
  },
  {
    path: '',
    loadComponent: () =>
      import('./layout/shell/app-shell.component').then((m) => m.AppShellComponent),
    canActivateChild: [roleChildGuard],
    children: [
      // ── Escritorio virtual ──
      {
        path: 'panel',
        loadChildren: () =>
          import('./layout/virtual-desk/virtual-desk.routes').then((m) => m.VIRTUAL_DESK_ROUTES),
        data: { permissions: ['document.read'] }
      },
      // ── Proceso de ejemplo: Registro de cuentas bancarias ──
      {
        path: '',
        loadChildren: () =>
          import('./modules/tesoreria/tesoreria.routes').then((m) => m.TESORERIA_ROUTES),
        data: { permissions: ['document.read'] }
      },
    ]
  },
  // Sin sesión, el guard del armazón lleva al login.
  { path: '**', redirectTo: 'panel' }
];
