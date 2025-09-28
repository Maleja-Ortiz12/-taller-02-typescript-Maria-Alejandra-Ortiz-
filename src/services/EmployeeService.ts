import { ApiService } from "./Apiservices";
import { BaseEmployee } from "../modules/Employee";
import { Developer } from "../modules/developer";
import { Manager } from "../modules/Manager";
import { Intern } from "../modules/Intern";
import type { User } from "../interfaces/types";
import { Department } from "../interfaces/types";

export class EmployeeService {
  private employees: BaseEmployee[] = [];

  constructor(private apiService: ApiService) {
  }

  async loadEmployeesFromApi(): Promise<void> {
    const users = await this.apiService.getUsers();
    if (users.length < 3) return;

    // Crear 2 developers y 1 manager con los primeros usuarios
    this.employees.push(
      new Developer(users[0], 1, ["TypeScript", "JavaScript"]),
      new Developer(users[1], 2, ["Python", "Java"]),
      new Manager(users[2], 3, Department.IT, 5)
    );
  }

  getEmployeeById(id: number): BaseEmployee | undefined {
    return this.employees.find((e) => e.getId() === id);
  }

  getAllEmployees(): BaseEmployee[] {
    return this.employees;
  }

  addEmployee(employee: BaseEmployee): void {
    this.employees.push(employee);
  }

  // Persistencia simple a JSON
  private serialize(): any[] {
    return this.employees.map((e) => {
      const base = {
        id: e.getId(),
        // reconstruimos el "user" desde propiedades protegidas mediante any para serializar
        // Nota: en un diseño más estricto convendría exponer getters específicos.
        user: {
          // @ts-ignore - acceso interno controlado para serialización
          name: (e as any).name,
          // @ts-ignore
          age: (e as any).age,
          // @ts-ignore
          email: (e as any).email,
          // @ts-ignore
          gender: (e as any).gender,
        } as User,
        // @ts-ignore
        department: (e as any).department as Department,
      };

      if (e instanceof Developer) {
        return {
          type: "Developer",
          ...base,
          // @ts-ignore
          programmingLanguages: (e as any).programmingLanguages as string[],
        };
      }
      if (e instanceof Manager) {
        return {
          type: "Manager",
          ...base,
          // @ts-ignore
          teamSize: (e as any).teamSize as number,
        };
      }
      if (e instanceof Intern) {
        return {
          type: "Intern",
          ...base,
          // @ts-ignore
          durationMonths: (e as any).durationMonths as number,
        };
      }
      // Fallback genérico
      return { type: "BaseEmployee", ...base };
    });
  }

  saveToStorage(key: string = "employees"): void {
    try {
      const payload = this.serialize();
      localStorage.setItem(key, JSON.stringify(payload));
    } catch (err) {
      console.error("No se pudo guardar en storage:", err);
    }
  }

  loadFromStorage(key: string = "employees"): void {
    try {
      const content = localStorage.getItem(key);
      if (!content) return;
      const arr = JSON.parse(content) as any[];
      this.employees = arr.map((item) => {
        const user: User = item.user;
        const id: number = item.id;
        const department: Department = item.department as Department;
        switch (item.type) {
          case "Developer":
            return new Developer(user, id, item.programmingLanguages ?? []);
          case "Manager":
            return new Manager(user, id, department, item.teamSize ?? 0);
          case "Intern":
            return new Intern(user, id, department, item.durationMonths ?? 1);
          default:
            return new Developer(user, id, []);
        }
      });
    } catch (err) {
      console.error("No se pudo cargar desde storage:", err);
    }
  }
}
