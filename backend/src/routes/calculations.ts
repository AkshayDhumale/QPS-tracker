import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';

const router = Router();

interface Service {
  name: string;
  cpu: number;
  ram: number;
  ssd: number;
}

interface CalculationResult {
  serviceName: string;
  currentCpu: number;
  currentRam: number;
  currentSsd: number;
  requiredCpu: number;
  requiredRam: number;
  requiredSsd: number;
  scalingFactor: number;
}

// POST calculate resources
router.post(
  '/',
  body('currentQps').isInt({ min: 1 }).withMessage('Current QPS must be a positive integer'),
  body('targetQps').isInt({ min: 0 }).withMessage('Target QPS must be a non-negative integer'),
  body('services').isArray().withMessage('Services must be an array'),
  (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { currentQps, targetQps, services } = req.body as {
        currentQps: number;
        targetQps: number;
        services: Service[];
      };

      if (currentQps <= 0 || targetQps < 0) {
        return res.status(400).json({
          error: 'Current and Target QPS must be valid numbers (Current > 0, Target >= 0)',
        });
      }

      const increasePercent = (targetQps - currentQps) / currentQps;
      const scalingFactor = 1 + increasePercent;

      const results: CalculationResult[] = services.map((service) => ({
        serviceName: service.name || 'Untitled Service',
        currentCpu: Number(service.cpu) || 0,
        currentRam: Number(service.ram) || 0,
        currentSsd: Number(service.ssd) || 0,
        requiredCpu: (Number(service.cpu) || 0) * scalingFactor,
        requiredRam: (Number(service.ram) || 0) * scalingFactor,
        requiredSsd: (Number(service.ssd) || 0) * scalingFactor,
        scalingFactor,
      }));

      res.json({
        scalingFactor,
        results,
        summary: {
          currentTotal: results.reduce(
            (acc, r) => ({
              cpu: acc.cpu + r.currentCpu,
              ram: acc.ram + r.currentRam,
              ssd: acc.ssd + r.currentSsd,
            }),
            { cpu: 0, ram: 0, ssd: 0 }
          ),
          requiredTotal: results.reduce(
            (acc, r) => ({
              cpu: acc.cpu + r.requiredCpu,
              ram: acc.ram + r.requiredRam,
              ssd: acc.ssd + r.requiredSsd,
            }),
            { cpu: 0, ram: 0, ssd: 0 }
          ),
        },
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
);

export default router;
