export class RegisterDto {
  email: string;
  password: string;
  fullName: string;
  role?: 'CUSTOMER' | 'DRIVER' | 'ADMIN';
}
