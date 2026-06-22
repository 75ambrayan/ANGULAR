import { Routes } from '@angular/router';
import { profesorGuard } from './guards/profesor.guard';
import { LoginComponent } from './pages/profesor/login/login.component';
import { CrearTestComponent } from './pages/profesor/crear-test/crear-test.component';
import { ResultadosComponent } from './pages/profesor/resultados/resultados.component';
import { InicioComponent } from './pages/alumno/inicio/inicio.component';
import { ResolverComponent } from './pages/alumno/resolver/resolver.component';
import { ResultadoFinalComponent } from './pages/alumno/resultado-final/resultado-final.component';

export const routes: Routes = [
  { path: '', redirectTo: 'alumno', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'alumno', component: InicioComponent },
  { path: 'alumno/resolver/:testId', component: ResolverComponent },
  { path: 'alumno/resultado', component: ResultadoFinalComponent },
  { path: 'profesor/tests', component: CrearTestComponent, canActivate: [profesorGuard] },
  { path: 'profesor/resultados/:testId', component: ResultadosComponent, canActivate: [profesorGuard] },
  { path: '**', redirectTo: 'alumno' },
];
