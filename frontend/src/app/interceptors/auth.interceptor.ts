import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpHandler, HttpRequest } from '@angular/common/http';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler) {
    const token = localStorage.getItem('token');
    if (token) {
      const copy = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
      return next.handle(copy);
    }
    return next.handle(req);
  }
}
