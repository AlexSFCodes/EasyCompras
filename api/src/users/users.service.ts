import { ConflictException, Injectable, type OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { User } from './user.entity';

@Injectable()
export class UsersService implements OnModuleDestroy {
  private readonly database: DatabaseSync;

  constructor(config: ConfigService) {
    const databasePath = config.get<string>('DATABASE_PATH')
      ?? join(__dirname, '..', '..', 'data', 'easycompras.sqlite');
    mkdirSync(dirname(databasePath), { recursive: true });
    this.database = new DatabaseSync(databasePath, { timeout: 5000 });
    this.database.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL
      ) STRICT
    `);
  }

  create(email: string, passwordHash: string): Pick<User, 'id' | 'email'> {
    const id = randomUUID();
    const result = this.database.prepare(`
      INSERT INTO users (id, email, password_hash)
      VALUES (?, ?, ?)
      ON CONFLICT(email) DO NOTHING
    `).run(id, email, passwordHash);

    if (result.changes === 0) {
      throw new ConflictException('El correo ya está registrado');
    }

    return { id, email };
  }

  findByEmail(email: string): User | undefined {
    return this.database.prepare(`
      SELECT id, email, password_hash AS passwordHash FROM users WHERE email = ?
    `).get(email) as User | undefined;
  }

  onModuleDestroy() {
    this.database.close();
  }
}
