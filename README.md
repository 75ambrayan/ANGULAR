# Test Angular + Firebase 🎓

App de tests online con dos roles: **Profesor** y **Alumno**, usando Firebase Firestore como base de datos en la nube.

## Cómo ejecutar

```bash
npm install
ng serve
```

## Credenciales del Profesor
- Usuario: `profesor`
- Contraseña: `1234`

## Flujo de uso

### Profesor (`/login`)
1. Inicia sesión con `profesor / 1234`
2. Crea un test con hasta 10 preguntas de opción múltiple
3. Lo guarda en Firebase
4. Lo **activa** para que los alumnos puedan verlo
5. Revisa resultados en tiempo real con ranking y detalle por alumno

### Alumno (`/alumno`)
1. Entra con su nombre
2. Ve el test activo y lo resuelve
3. Navega entre preguntas con el panel de números
4. Envía el test → sus respuestas se guardan en Firebase
5. Ve su puntaje final con aprobado/desaprobado

## Rutas
| Ruta | Descripción |
|---|---|
| `/alumno` | Portal del alumno |
| `/alumno/resolver/:testId` | Resolver el test |
| `/alumno/resultado` | Resultado final |
| `/login` | Login del profesor |
| `/profesor/tests` | Crear y gestionar tests |
| `/profesor/resultados/:testId` | Ver resultados por test |

## Tecnologías
- Angular 17 (Standalone)
- Firebase Firestore (base de datos en la nube)
- @angular/fire v17
- Reactive Forms con FormArray
- Route Guards (canActivate)
- Bootstrap 5
