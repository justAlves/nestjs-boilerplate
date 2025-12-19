import { RefreshToken } from '@/shared/types';

export interface RefreshTokenInterfaceRepository {
  create(userId: string, tokenHash: string, expireAt: Date): Promise<void>;
  findByTokenHash(tokenHash: string): Promise<RefreshToken | null>;
  deleteByTokenHash(tokenHash: string): Promise<void>;
  deleteByUserId(userId: string): Promise<void>;
  revoke(id: string, revoke: boolean): Promise<void>;
}
