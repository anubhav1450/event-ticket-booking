// An error that carries an HTTP status code, so the error handler knows what to send back
export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}
