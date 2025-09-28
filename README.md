## Documentación de Desarrollo

### ¿Qué implementé y por qué?

Para estructurar el sistema de empleados, partí de una clase base y dos derivadas que cubren los casos más comunes del enunciado.

- `src/modules/Employee.ts` – `BaseEmployee` (abstracta). Aquí concentro los datos comunes de cualquier empleado (`id`, `name`, `age`, `email`, `gender`, `department`) y dejo definidos dos contratos claros: `getDetails()` y `calculateSalary()`. Agregué un `getId()` público para consultar el identificador sin exponer directamente la propiedad protegida. Esto facilita el trabajo desde servicios sin romper el encapsulamiento.

- `src/modules/developer.ts` – `Developer`. Extiende `BaseEmployee` y fija el `department` a `Department.IT`. Recibe un arreglo de `programmingLanguages`. Implementé `getDetails()` con un resumen legible en español y `calculateSalary()` siguiendo la regla de negocio: salario base de 3000 más 200 por cada lenguaje.

- `src/modules/Manager.ts` – `Manager`. También extiende `BaseEmployee`. En este caso, recibe `teamSize` y el `department` correspondiente. `getDetails()` muestra los datos relevantes del manager y `calculateSalary()` calcula 4000 más 300 por cada miembro del equipo.

- `src/services/Apiservices.ts` – `ApiService`. Encapsula el acceso a `https://dummyjson.com/users`. Implementé `getUsers()` y `getUserById(id)` para traer datos y mapear únicamente lo que necesito: `name`, `age`, `email` y `gender`. Ambos métodos están envueltos en `try/catch` para manejar errores con gracia y devolver valores seguros.

- `src/services/EmployeeService.ts` – `EmployeeService`. Administra una colección de `BaseEmployee`. Inyecto `ApiService` por el constructor y, a partir de los usuarios de la API, construyo dos `Developer` y un `Manager` en `loadEmployeesFromApi()`. También expongo métodos para listar, buscar por id y agregar empleados. El acceso al id se hace con `getId()` para respetar las reglas de la clase base.

- `src/interfaces/types.ts`. Aquí viven los tipos compartidos: `User`, la interfaz `Employee` (que extiende `User`) y el `enum` `Department`. Importo `User` como “solo tipo” (`import type`) en los módulos que lo requieran para evitar problemas en tiempo de ejecución, ya que las interfaces no existen en el JavaScript compilado.

- `src/main.ts`. Es el punto de entrada. Creo las instancias de `ApiService` y `EmployeeService`, cargo los empleados desde la API y muestro en consola tanto los detalles como el salario de cada uno.

### ¿Cómo apliqué la inyección de dependencias?

Opté por inyectar `ApiService` dentro de `EmployeeService` usando el constructor:

```ts
export class EmployeeService {
  constructor(private apiService: ApiService) {}
}
```

La idea es que `EmployeeService` no se acople a la creación de `ApiService`. En su lugar, lo recibe desde `main.ts`. Esto hace que el código sea más fácil de probar (puedo pasar un mock), más flexible (si mañana cambio la fuente de datos, no toco el servicio) y más limpio en términos de responsabilidades.

### Dificultades y decisiones técnicas

- Importaciones de tipos en runtime. Al principio, importar `User` de forma normal causó errores en ejecución porque las interfaces desaparecen cuando TypeScript compila a JavaScript. Lo resolví usando `import type { User } ...` donde corresponde (por ejemplo, en `Apiservices.ts` y `Employee.ts`).

- Encapsulamiento del id. `id` es `protected` en `BaseEmployee`, lo que es ideal para herencia pero no tanto para acceso desde servicios. Para no romper el encapsulamiento, añadí `getId()` y así el servicio puede consultar el identificador de manera segura.

- Separación clara de responsabilidades. `Developer` y `Manager` estaban juntos en un mismo archivo y `main.ts` tenía definiciones duplicadas. Los separé en módulos individuales y dejé una sola función `main()`. El resultado es un proyecto más ordenado y fácil de navegar.

- Manejo de errores y modo estricto. Añadí `try/catch` donde faltaba (por ejemplo, en `getUsers()` y `getUserById()`) y tipé los errores como `unknown` para respetar las reglas estrictas. Esto evita que el programa se caiga ante un fallo de red y me permite registrar mensajes claros.


## Retos Implementados

### Reto 1: Validaciones (+0.3 puntos)

- **Qué hice**: agregué validaciones básicas directamente donde tiene sentido.
  - En `src/modules/Employee.ts` (`BaseEmployee`):
    - Validación de email con una regex sencilla (formato `algo@dominio.tld`).
    - Validación de edad positiva (`age > 0`).
  - En `src/modules/Manager.ts` (`Manager`):
    - Validación para que `teamSize` no sea negativo.
  - En `src/modules/developer.ts` (`Developer`):
    - Validación defensiva para garantizar que el salario calculado no sea negativo (con la fórmula actual no ocurre, pero queda más robusto).

- **Cómo falla**: si algún dato no cumple, se lanza un `Error` con mensaje en español. Esto facilita detectar problemas de entrada durante el desarrollo/pruebas.

### Reto 2: Más Tipos de Empleados (+0.4 puntos)

- **Qué hice**: creé una nueva clase `Intern` que extiende `BaseEmployee`.
  - Archivo: `src/modules/Intern.ts`.
  - Salario fijo: `calculateSalary()` retorna `1000`.
  - Método especial: `getInternshipDuration()` devuelve la duración en meses.
  - Validación: la duración debe ser positiva (`durationMonths > 0`).

- **Integración**: el servicio `EmployeeService` conoce el nuevo tipo y es capaz de serializarlo/deserializarlo (ver Reto 3).

### Reto 3: Persistencia Simple (+0.3 puntos)

- **Qué hice**: implementé persistencia simple compatible con navegador usando `localStorage`.
  - Archivo: `src/services/EmployeeService.ts`.
  - Métodos:
    - `saveToStorage(key = "employees")`: guarda el arreglo de empleados serializado con un discriminador de tipo.
    - `loadFromStorage(key = "employees")`: reconstruye instancias (`Developer`, `Manager`, `Intern`) a partir del JSON guardado.

- **Por qué localStorage**: el proyecto usa Vite y `DOM`, por lo que `fs` de Node no está disponible en runtime del navegador. `localStorage` funciona out‑of‑the‑box en este entorno.

- **Cómo probarlo** (ejemplo desde `src/main.ts`):

```ts
// Cargar desde API
await employeeService.loadEmployeesFromApi();

// Guardar en storage
employeeService.saveToStorage();

// Simular nueva sesión: cargar desde storage
employeeService.loadFromStorage();

// Ver resultados
employeeService.getAllEmployees().forEach((emp) => {
  console.log(emp.getDetails());
  console.log(`Salario: $${emp.calculateSalary()}`);
});
```

