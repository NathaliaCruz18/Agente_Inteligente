import type { Application, Request, Response, NextFunction, Router } from 'express';
import { logger } from '../../config';

/**
 * Wraps an async function to automatically catch errors
 */
function wrapAsync(fn: Function): Function {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = fn(req, res, next);
    if (
      result &&
      typeof result === 'object' &&
      'catch' in result &&
      typeof result.catch === 'function'
    ) {
      (result as Promise<unknown>).catch(next);
    }
    return result;
  };
}

interface Layer {
  route?: {
    stack: RouteLayer[];
  };
  name?: string;
  handle?: Router | Function;
}

interface RouteLayer {
  handle?: Function;
}

/**
 * Recursively wraps all async handlers in a router
 */
function wrapRouterHandlers(router: Router): void {
  if (!router || !router.stack) return;

  router.stack.forEach((layer: Layer) => {
    if (layer.route) {
      // Direct route
      layer.route.stack.forEach((routeLayer: RouteLayer) => {
        if (routeLayer.handle && routeLayer.handle.constructor.name === 'AsyncFunction') {
          const originalHandle = routeLayer.handle;
          routeLayer.handle = wrapAsync(originalHandle);
        }
      });
    } else if (layer.name === 'router' && layer.handle && typeof layer.handle !== 'function') {
      // Sub-router, process recursively
      wrapRouterHandlers(layer.handle as Router);
    } else if (
      layer.handle &&
      typeof layer.handle === 'function' &&
      layer.handle.constructor.name === 'AsyncFunction'
    ) {
      // Async middleware
      const originalHandle = layer.handle;
      layer.handle = wrapAsync(originalHandle);
    }
  });
}

/**
 * Middleware que captura automáticamente errores de funciones async en toda la app
 * Se debe registrar DESPUÉS de todas las rutas y ANTES del error handler
 */
export function catchAsyncErrors(app: Application): void {
  // Obtener el router principal
  const router = app._router;
  if (router) {
    wrapRouterHandlers(router);
  }

  logger.info('Async error catcher initialized - all async routes are now protected');
}
