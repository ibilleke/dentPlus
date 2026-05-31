import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { affiliateSchema, ValidationErrors } from '../validators/affiliateValidator';

function flattenErrors(error: ZodError): ValidationErrors {
  return Object.fromEntries(
    error.issues.map(issue => [issue.path[0], issue.message])
  ) as ValidationErrors;
}

export function validateAffiliateBody(req: Request, res: Response, next: NextFunction): void {
  const result = affiliateSchema.safeParse(req.body);
  if (!result.success) {
    const isEdit = !!req.params.id; // distingue creación de edición por presencia del id en la ruta
    res.render('affiliates/form', {
      title: isEdit ? 'Editar afiliado' : 'Nuevo afiliado',
      action: isEdit ? `/affiliates/${req.params.id}?_method=PUT` : '/affiliates',
      method: 'POST',
      submitLabel: isEdit ? 'Guardar cambios' : 'Crear afiliado',
      affiliate: req.body,
      errors: flattenErrors(result.error),
    });
    return;
  }
  next();
}
