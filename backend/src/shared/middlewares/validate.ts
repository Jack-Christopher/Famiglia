const AppError = require("../errors/AppError");

module.exports = function validate(schema: any, source: "body" | "query" | "params" = "body") {
  return function (req: any, _res: any, next: any) {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });
    if (error) {
      const message = error.details.map((d: any) => d.message).join("; ");
      return next(new AppError(400, message, "VALIDATION_ERROR"));
    }
    // Express 5 exposes req.query/req.params as getters, so only body can be
    // reassigned with the sanitized value. Validated query/params are attached
    // to req.validated for handlers that need the stripped/converted version.
    if (source === "body") {
      req.body = value;
    } else {
      req.validated = { ...(req.validated || {}), [source]: value };
    }
    return next();
  };
};
export {};
