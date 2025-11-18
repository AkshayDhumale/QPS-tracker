import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { body, validationResult } from 'express-validator';

export default function profileRoutes(prisma: PrismaClient) {
  const router = Router();

  // GET all profiles
  router.get('/', async (req: Request, res: Response) => {
    try {
      const profiles = await prisma.profile.findMany({
        include: {
          services: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
      res.json(profiles);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // GET single profile by name
  router.get('/:name', async (req: Request, res: Response) => {
    try {
      const profile = await prisma.profile.findUnique({
        where: { name: req.params.name },
        include: { services: true },
      });

      if (!profile) {
        return res.status(404).json({ error: 'Profile not found' });
      }

      res.json(profile);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // CREATE profile
  router.post(
    '/',
    body('name').notEmpty().withMessage('Name is required'),
    body('currentQps').isInt({ min: 1 }).withMessage('Current QPS must be a positive integer'),
    body('targetQps').isInt({ min: 0 }).withMessage('Target QPS must be a non-negative integer'),
    body('services').isArray().withMessage('Services must be an array'),
    async (req: Request, res: Response) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      try {
        const { name, currentQps, targetQps, services } = req.body;

        const profile = await prisma.profile.create({
          data: {
            name,
            currentQps,
            targetQps,
            services: {
              create: services.map(
                (service: { name: string; cpu: number; ram: number; ssd: number }) => ({
                  name: service.name,
                  cpu: service.cpu,
                  ram: service.ram,
                  ssd: service.ssd,
                })
              ),
            },
          },
          include: { services: true },
        });

        res.status(201).json(profile);
      } catch (error: any) {
        if (error.code === 'P2002') {
          return res.status(400).json({ error: 'Profile with this name already exists' });
        }
        res.status(500).json({ error: error.message });
      }
    }
  );

  // UPDATE profile
  router.put(
    '/:name',
    body('name').optional().notEmpty(),
    body('currentQps').optional().isInt({ min: 1 }),
    body('targetQps').optional().isInt({ min: 0 }),
    async (req: Request, res: Response) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      try {
        const { currentQps, targetQps, services } = req.body;

        const profile = await prisma.profile.update({
          where: { name: req.params.name },
          data: {
            currentQps,
            targetQps,
            services: services
              ? {
                  deleteMany: {},
                  create: services.map(
                    (service: { name: string; cpu: number; ram: number; ssd: number }) => ({
                      name: service.name,
                      cpu: service.cpu,
                      ram: service.ram,
                      ssd: service.ssd,
                    })
                  ),
                }
              : undefined,
          },
          include: { services: true },
        });

        res.json(profile);
      } catch (error: any) {
        if (error.code === 'P2025') {
          return res.status(404).json({ error: 'Profile not found' });
        }
        res.status(500).json({ error: error.message });
      }
    }
  );

  // DELETE profile
  router.delete('/:name', async (req: Request, res: Response) => {
    try {
      await prisma.profile.delete({
        where: { name: req.params.name },
      });

      res.json({ message: 'Profile deleted successfully' });
    } catch (error: any) {
      if (error.code === 'P2025') {
        return res.status(404).json({ error: 'Profile not found' });
      }
      res.status(500).json({ error: error.message });
    }
  });

  return router;
}
