export interface UserDTO {
  name: string;
  email: string;
  password: string;
  cpf: string;
  isActive?: boolean;
  roles?: number[]; // role ids
  permissions?: number[]; // permission ids
  code?: string;
  codeExpiresAt?: Date;
}
