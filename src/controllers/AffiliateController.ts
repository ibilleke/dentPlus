import { Request, Response, NextFunction } from 'express';
import { AffiliateModel } from '../models/AffiliateModel';
import { MembershipType } from '../types/Affiliate';
import { idParamSchema } from '../validators/affiliateValidator';

export const AffiliateController = {
  async index(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.session.userId!;
      const affiliates = await AffiliateModel.getAll(userId);
      res.render('affiliates/index', { affiliates });
    } catch (err) {
      next(err);
    }
  },

  newForm(_req: Request, res: Response): void {
    res.render('affiliates/form', {
      title: 'Nuevo afiliado',
      action: '/affiliates',
      method: 'POST',
      submitLabel: 'Crear afiliado',
    });
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.session.userId!;
      await AffiliateModel.create(req.body, userId);
      res.redirect('/affiliates');
    } catch (err) {
      next(err);
    }
  },

  async show(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.session.userId!;
      const { id } = idParamSchema.parse(req.params);
      const affiliate = await AffiliateModel.getById(id, userId);
      if (!affiliate) { res.status(404).send('Afiliado no encontrado'); return; }
      res.render('affiliates/show', { affiliate });
    } catch (err) {
      next(err);
    }
  },

  async editForm(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.session.userId!;
      const { id } = idParamSchema.parse(req.params);
      const affiliate = await AffiliateModel.getById(id, userId);
      if (!affiliate) { res.status(404).send('Afiliado no encontrado'); return; }
      res.render('affiliates/form', {
        title: 'Editar afiliado',
        action: `/affiliates/${affiliate.id}?_method=PUT`,
        method: 'POST',
        submitLabel: 'Guardar cambios',
        affiliate,
      });
    } catch (err) {
      next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.session.userId!;
      const { id } = idParamSchema.parse(req.params);
      await AffiliateModel.update(id, req.body, userId);
      res.redirect('/affiliates');
    } catch (err) {
      next(err);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.session.userId!;
      const { id } = idParamSchema.parse(req.params);
      await AffiliateModel.delete(id, userId);
      res.redirect('/affiliates');
    } catch (err) {
      next(err);
    }
  },

  async simulate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.session.userId!;
      const { id } = idParamSchema.parse(req.params);
      const affiliate = await AffiliateModel.getById(id, userId);
      if (!affiliate) { res.status(404).send('Afiliado no encontrado'); return; }

      const amount = Number(req.body.amount);
      const result = AffiliateModel.calculateDiscount(affiliate.membershipType as MembershipType, amount);

      res.render('affiliates/show', {
        affiliate,
        simulation: {
          amount,
          discount: result.discount,
          finalPrice: result.finalPrice,
        },
      });
    } catch (err) {
      next(err);
    }
  },
};
