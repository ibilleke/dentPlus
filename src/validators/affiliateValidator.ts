import { z } from 'zod';

export const affiliateSchema = z.object({
  firstName: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres'),
  lastName:  z.string().trim().min(2, 'El apellido debe tener al menos 2 caracteres'),
  email:     z.string().trim().email('Ingresa un correo electrónico válido'),
  membershipType: z.enum(['silver', 'gold', 'platinum'], {
    error: () => 'Selecciona un tipo de membresía válido',
  }),
});

// coerce convierte el parámetro de ruta (siempre string) a number
export const idParamSchema = z.object({
  id: z.coerce.number().int().positive('ID inválido'),
});

export type AffiliateInput = z.infer<typeof affiliateSchema>;
export type ValidationErrors = Partial<Record<keyof AffiliateInput, string>>;
