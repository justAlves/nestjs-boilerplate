export interface ForgotPasswordInterfaceRepository {
  create(code: string, userId: string): Promise<void>;
  findByCode(code: string): Promise<{
    active: boolean;
    reason?: string;
    id?: number;
    userId?: string;
  }>;
  use(codeId: number): Promise<void>;
}
