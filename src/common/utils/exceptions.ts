import { ErrorCodes } from "@common/constants/exception.enum";
import {
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
  ForbiddenException,
} from "@nestjs/common";

export class BadRequest extends BadRequestException {
  constructor(errorCode: ErrorCodes, params?: any) {
    super({
      statusCode: 400,
      message: errorCode,
      code: Object.keys(ErrorCodes).find(
        (key) => ErrorCodes[key as keyof typeof ErrorCodes] === errorCode,
      ),
      ...params,
    });
  }
}

export class NotFound extends NotFoundException {
  constructor(errorCode: ErrorCodes) {
    super({
      statusCode: 404,
      message: errorCode,
      code: Object.keys(ErrorCodes).find(
        (key) => ErrorCodes[key as keyof typeof ErrorCodes] === errorCode,
      ),
    });
  }
}

export class Unauthorized extends UnauthorizedException {
  constructor(errorCode: ErrorCodes) {
    super({
      statusCode: 401,
      message: errorCode,
      code: Object.keys(ErrorCodes).find(
        (key) => ErrorCodes[key as keyof typeof ErrorCodes] === errorCode,
      ),
    });
  }
}

export class Forbidden extends ForbiddenException {
  constructor(errorCode: ErrorCodes) {
    super({
      statusCode: 403,
      message: errorCode,
      code: Object.keys(ErrorCodes).find(
        (key) => ErrorCodes[key as keyof typeof ErrorCodes] === errorCode,
      ),
    });
  }
}
