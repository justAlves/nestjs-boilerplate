import { ErrorCodes } from '../constants/exception.enum';
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

@Catch(HttpException)
export class ValidationExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus?.() || HttpStatus.UNPROCESSABLE_ENTITY;

    const exceptionResponse = exception.getResponse();

    const message =
      typeof exceptionResponse === 'object' &&
      (exceptionResponse as any)?.message
        ? (exceptionResponse as any).message
        : exceptionResponse;

    response.status(status).json({
      statusCode: status,
      message: Array.isArray(message) ? message.join(', ') : message,
      code: ErrorCodes.VALIDATION_FAILED,
    });
  }
}
