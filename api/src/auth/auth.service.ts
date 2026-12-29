import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import type { CredentialsDto } from './dto/credentials.dto';
import { hashPassword, verifyPassword } from './password';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async register({ email, password }: CredentialsDto) {
    const passwordHash = await hashPassword(password);
    return this.users.create(email, passwordHash);
  }

  async login({ email, password }: CredentialsDto) {
    const user = this.users.findByEmail(email);
    const validPassword = await verifyPassword(password, user?.passwordHash);

    if (!user || !validPassword) {
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }

    return { accessToken: await this.jwt.signAsync({ sub: user.id }) };
  }
}
