import process from 'process';
import { logger } from '../../config';
import { setTimeout } from 'timers';

/**
 * Sets up global handlers for uncaught errors
 * This is the last line of defense - ideally errors should never reach here
 */
export function setupProcessErrorHandlers(): void {
  // Catch unhandled promise rejections
  process.on('unhandledRejection', (reason: unknown, promise: Promise<unknown>) => {
    logger.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    logger.error('UNHANDLED PROMISE REJECTION');
    logger.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    logger.error(
      {
        reason,
        promise,
        stack: reason instanceof Error ? reason.stack : undefined,
      },
      'Unhandled rejection details',
    );
    logger.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // TODO: Send to logging service (Sentry, Datadog, etc.)
    // Sentry.captureException(reason);

    // DO NOT process.exit() - keep server alive
  });

  // Catch uncaught synchronous exceptions
  process.on('uncaughtException', (error: Error) => {
    logger.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    logger.error('UNCAUGHT EXCEPTION');
    logger.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    logger.error({ message: error.message, stack: error.stack }, 'Uncaught exception details');
    logger.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // TODO: Send to logging service
    // Sentry.captureException(error);

    // For uncaughtException, it's safer to do graceful shutdown
    // but in development we can keep it alive for debugging
    if (process.env.NODE_ENV === 'production') {
      logger.warn('Initiating graceful shutdown...');
      setTimeout(() => {
        process.exit(1);
      }, 1000);
    }
  });

  // Catch termination signals for graceful cleanup
  const gracefulShutdown = (signal: string) => {
    logger.info(`\nReceived ${signal}, starting graceful shutdown...`);

    // TODO: Close connections (DB, Redis, etc.)
    // await prisma.$disconnect();

    logger.info('Graceful shutdown completed');
    process.exit(0);
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  logger.info('Process error handlers initialized');
}
