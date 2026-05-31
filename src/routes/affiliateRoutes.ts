import { Router } from 'express';
import { AffiliateController } from '../controllers/AffiliateController';
import { validateAffiliateBody } from '../middleware/validateAffiliate';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.use(requireAuth);

router.get('/',           AffiliateController.index);
router.get('/new',        AffiliateController.newForm);
router.post('/',          validateAffiliateBody, AffiliateController.create);
router.get('/:id',        AffiliateController.show);
router.get('/:id/edit',   AffiliateController.editForm);
router.put('/:id',        validateAffiliateBody, AffiliateController.update);
router.delete('/:id',     AffiliateController.delete);
router.post('/:id/simulate', AffiliateController.simulate);

export default router;
