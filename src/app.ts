import express, { Request, Response, NextFunction } from 'express';
import { engine } from 'express-handlebars';
import methodOverride from 'method-override';
import session from 'express-session';
import path from 'path';
import affiliateRoutes from './routes/affiliateRoutes';
import authRoutes from './routes/authRoutes';
import { AuthController } from './controllers/AuthController';

declare module 'express-session' {
  interface SessionData {
    userId: number;
    userName: string;
  }
}

const app = express();
const PORT = parseInt(process.env.PORT ?? '3000', 10);
const SESSION_SECRET = process.env.SESSION_SECRET ?? 'dentplus-dev-secret';
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

app.engine('handlebars', engine({
  defaultLayout: 'main',
  layoutsDir: path.join(__dirname, 'views/layouts'),
  partialsDir: path.join(__dirname, 'views/partials'),
  helpers: {
    ifeq(a: string, b: string, options: { fn: Function; inverse: Function }) {
      return a === b ? options.fn(this) : options.inverse(this);
    },
  },
}));

app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, '../public')));

app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { secure: IS_PRODUCTION },
}));

// Expone el usuario autenticado a todas las vistas Handlebars
app.use((req, res, next) => {
  res.locals.user = req.session.userId
    ? { id: req.session.userId, name: req.session.userName }
    : null;
  next();
});

app.use('/login', authRoutes);
app.post('/logout', AuthController.logout);
app.use('/affiliates', affiliateRoutes);

app.get('/', (_req, res) => res.redirect('/affiliates'));

app.use((_req: Request, res: Response) => {
  res.status(404).send('Página no encontrada');
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res.status(500).send('Error interno del servidor');
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
