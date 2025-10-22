import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class AuthService {
  base = 'http://localhost:3000/api/users';

  constructor(private http: HttpClient) {}

  register(name: string, password: string) {
    return this.http.post(`${this.base}/register`, { name, password });
  }

  login(name: string, password: string) {
    return this.http.post(`${this.base}/login`, { name, password });
  }

  saveToken(token: string) {
    localStorage.setItem('token', token);
  }

  getToken() {
    return localStorage.getItem('token');
  }

  isLogged() {
    return !!this.getToken();
  }

  logout() {
    localStorage.removeItem('token');
  }
}
