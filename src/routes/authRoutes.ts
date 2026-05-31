import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';

const router = Router();

router.get('/', AuthController.showLogin);
router.post('/', AuthController.processLogin);
router.get('/register', AuthController.showRegister);
router.post('/register', AuthController.processRegister);

export default router;
