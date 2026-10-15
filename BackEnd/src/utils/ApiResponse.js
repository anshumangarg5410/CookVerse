/**
 * Standardized API Response Helper for CookVerse Backend
 */
export class ApiResponse {
  constructor(statusCode, message = "Success", data = null) {
    this.statusCode = statusCode;
    this.success = statusCode < 400;
    this.message = message;
    if (data !== null) {
      this.data = data;
    }
  }

  static success(res, statusCode = 200, message = "Success", data = null) {
    return res.status(statusCode).json(new ApiResponse(statusCode, message, data));
  }

  static created(res, message = "Resource created successfully", data = null) {
    return res.status(201).json(new ApiResponse(201, message, data));
  }
}

export default ApiResponse;
