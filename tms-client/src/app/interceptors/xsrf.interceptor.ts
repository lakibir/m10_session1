import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { HttpXsrfTokenExtractor } from '@angular/common/http';

export const xsrfInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenExtractor = inject(HttpXsrfTokenExtractor);
  const token = tokenExtractor.getToken();

  // Add XSRF token to headers if available and request is not GET
  if (token && req.method !== 'GET') {
    req = req.clone({
      setHeaders: {
        'X-XSRF-TOKEN': token,
      },
    });
  }

  return next(req);
};
