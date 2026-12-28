import { Request, Response, NextFunction } from "express";

module.exports = function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  let statusCode = err.statusCode || err.status || 500;
  let code = err.code || (statusCode >= 500 ? "INTERNAL_ERROR" : "APP_ERROR");
  let message = err.message || "Internal server error";

  if (err.name === "CastError") {
    statusCode = 400;
    code = "INVALID_ID";
    message = "Identificador inválido";
  } else if (err.name === "ValidationError") {
    statusCode = 400;
    code = "VALIDATION_ERROR";
    message = "Datos inválidos";
  } else if (err.code === 11000) {
    statusCode = 409;
    code = "CONFLICT";
    message = "El recurso ya existe";
  } else if (err.type === "entity.parse.failed" || (err instanceof SyntaxError && (err as any).status === 400)) {
    statusCode = 400;
    code = "INVALID_JSON";
    message = "JSON inválido";
  } else if (err.type === "entity.too.large") {
    statusCode = 413;
    code = "PAYLOAD_TOO_LARGE";
    message = "El cuerpo de la solicitud es demasiado grande";
  }

  if (statusCode >= 500) {
    code = "INTERNAL_ERROR";
    message = "Internal server error";
    console.error(err);
  }

  res.status(statusCode).json({ success: false, message, code });
};
export {};
