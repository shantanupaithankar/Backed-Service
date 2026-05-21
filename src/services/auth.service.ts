import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/user.model';
import { User as UserInterface } from '../interfaces/user.interface';

export class AuthService {
  private getJwtSecret(): string {
    const rawSecret = process.env.JWT_SECRET || 'JWT_SECRET_1234';
    return rawSecret.replace(/^['"]|['"]$/g, '');
  }

  async signup(data: UserInterface): Promise<{ user: UserInterface; token: string }> {
    const existingUser = await User.findOne({ where: { email: data.email } });
    if (existingUser) {
      throw new Error('User already exists with this email address');
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(data.password || '', saltRounds);

    // If email contains "admin" or if it is the first user, we can optionally make them an admin or default to user.
    // Let's check if the email contains "admin" to allow creating admins easily for testing.
    const isFirstUser = (await User.count()) === 0;
    const userType = data.email.includes('admin') || isFirstUser ? 'admin' : 'user';

    const user = await User.create({
      email: data.email,
      password: hashedPassword,
      user_type: userType,
    });

    const token = this.generateToken(user.id, user.user_type);

    return {
      user: {
        id: user.id,
        email: user.email,
        user_type: user.user_type,
        created_at: user.created_at,
        updated_at: user.updated_at,
      },
      token,
    };
  }

  async login(data: UserInterface): Promise<{ user: UserInterface; token: string }> {
    const user = await User.findOne({ where: { email: data.email } });
    if (!user) {
      throw new Error('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(data.password || '', user.password || '');
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    const token = this.generateToken(user.id, user.user_type);

    return {
      user: {
        id: user.id,
        email: user.email,
        user_type: user.user_type,
        created_at: user.created_at,
        updated_at: user.updated_at,
      },
      token,
    };
  }

  private generateToken(userId: string, userType: string): string {
    return jwt.sign(
      {
        user_id: userId,
        user_type: userType,
      },
      this.getJwtSecret(),
      { expiresIn: '24h' }
    );
  }
}
