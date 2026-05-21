export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const notFound = (entity = 'Resource') => new HttpError(404, `${entity} not found`);
