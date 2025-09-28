import { ApiService } from "./services/Apiservices";
import { EmployeeService } from "./services/EmployeeService";

// main.ts - Punto de entrada de la aplicación
async function main(): Promise<void> {
  try {
    // Crear instancias de los servicios (inyección de dependencias)
    const apiService = new ApiService();
    const employeeService = new EmployeeService(apiService);

    // Cargar empleados desde la API
    await employeeService.loadEmployeesFromApi();

    // Mostrar información de todos los empleados
    const employees = employeeService.getAllEmployees();

    console.log("=== SISTEMA DE EMPLEADOS ===");
    employees.forEach((emp) => {
      console.log(emp.getDetails());
      console.log(`Salario: $${emp.calculateSalary()}`);
      console.log("--------------------------");
    });
  } catch (error) {
    console.error("Error:", error);
  }
}

main();