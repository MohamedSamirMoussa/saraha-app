export class UserNotFoundError extends Error {
  constructor() {
    super("User not found", { cause: 404 });
  }
}

export class NotConfirmedEmail extends Error {
  constructor() {
    super("User not confirmed", { cause: 400 });
  }
}

export class ConfirmedEmail extends Error {
  constructor() {
    super("Email confirmed already", { cause: 400 });
  }
}

export class OtpExpired extends Error {
  constructor() {
    super("OTP expired", { cause: 400 });
  }
}

export class InvalidOtp extends Error {
  constructor() {
    super("Invalid OTP", { cause: 400 });
  }
}

export class MathRemainingTime extends Error {
  constructor(remaining) {
    super(
      `Too many wrong attempts , Please try again after ${remaining} minutes`,
      { cause: 400 }
    );
  }
}

export class EmailAlreadyExistError extends Error {
  constructor() {
    super("This email is already exist...Please try different email", {
      cause: 409,
    });
  }
}