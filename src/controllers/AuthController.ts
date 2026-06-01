import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { UserModel } from '../models/UserModel';
import { registerSchema, loginSchema } from '../validators/userValidator';
import { hashPassword, comparePassword } from '../utils/hash';

function flattenErrors(error: ZodError): Record<string, string> {
  return Object.fromEntries(
    error.issues.map(issue => [issue.path[0], issue.message])
  );
}

export const AuthController = {
  showLogin(req: Request, res: Response): void {
    if (req.session.userId) { res.redirect('/affiliates'); return; }
    res.render('auth/login', { layout: 'auth', title: 'Iniciar sesión' });
  },

  async processLogin(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = loginSchema.safeParse(req.body);
      if (!result.success) {
        res.render('auth/login', {
          layout: 'auth',
          title: 'Iniciar sesión',
          errors: flattenErrors(result.error),
          body: req.body,
        });
        return;
      }

      const { email, password } = result.data;

      const user = await UserModel.findByEmail(email);
      if (!user || !(await comparePassword(password, user.password))) {
        res.render('auth/login', {
          layout: 'auth',
          title: 'Iniciar sesión',
          errors: { email: 'Correo o contraseña incorrectos' },
          body: req.body,
        });
        return;
      }

      req.session.userId = user.id;
      req.session.userName = user.name;
      res.redirect('/affiliates');
    } catch (err) {
      next(err);
    }
  },

  showRegister(req: Request, res: Response): void {
    if (req.session.userId) { res.redirect('/affiliates'); return; }
    res.render('auth/register', { layout: 'auth', title: 'Crear cuenta' });
  },

  async processRegister(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = registerSchema.safeParse(req.body);

      if (!result.success) {
        res.render('auth/register', {
          layout: 'auth',
          title: 'Crear cuenta',
          errors: flattenErrors(result.error),
          body: req.body,
        });
        return;
      }

      const { name, email, password } = result.data;
      if (await UserModel.findByEmail(email)) {
        res.render('auth/register', {
          layout: 'auth',
          title: 'Crear cuenta',
          errors: { email: 'Este correo ya está registrado' },
          body: req.body,
        });
        return;
      }
      
      const hashed = await hashPassword(password);
      await UserModel.create(name, email, hashed);
      res.redirect('/login');
    } catch (err) {
      next(err);
    }
  },

  logout(req: Request, res: Response): void {
    req.session.destroy(() => {
      res.redirect('/login');
    });
  },
};
