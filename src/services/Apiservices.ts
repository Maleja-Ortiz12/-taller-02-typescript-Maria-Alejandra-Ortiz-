import type { User } from "../interfaces/types";

export class ApiService {
  private apiUrl = "https://dummyjson.com/users";

  async getUsers(): Promise<User[]> {
    try {
      const response = await fetch(this.apiUrl);
      const data = await response.json();
      return data.users.map((u: any) => ({
        name: u.firstName + " " + u.lastName,
        age: u.age,
        email: u.email,
        gender: u.gender,
      }));
    } catch (error: unknown) {
      console.error("Error al obtener usuarios:", error);
      return [];
    }
  }

  async getUserById(id: number): Promise<User | null> {
    try {
      const response = await fetch(`${this.apiUrl}/${id}`);
      const u = await response.json();
      if (!u) return null;
      return {
        name: u.firstName + " " + u.lastName,
        age: u.age,
        email: u.email,
        gender: u.gender,
      };
    } catch (error: unknown) {
      console.error("Error al obtener usuario:", error);
      return null;
    }
  }
}
