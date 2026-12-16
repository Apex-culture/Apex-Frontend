export class CodedError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

export class UnavailabilityError extends CodedError {
  constructor(moduleName: string, propertyName: string) {
    super('ERR_UNAVAILABLE', `${moduleName}.${propertyName} is unavailable on web.`);
  }
}

export class EventEmitter {
  addListener() {
    return { remove: () => {} };
  }
  removeAllListeners() {}
  emit() {}
}

export class NativeModule {}
export class SharedObject {}
export class SharedRef {}

export const Platform = {
  OS: 'web',
  select: <T,>(specifics: { web?: T; default?: T }) =>
    specifics.web ?? specifics.default,
};

export function requireNativeModule() {
  return {};
}

export function requireOptionalNativeModule() {
  return null;
}

export function registerWebModule(moduleImpl: unknown) {
  return moduleImpl;
}
