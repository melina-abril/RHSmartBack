import { toIsoDateTime, toMoney } from '../../shared/db/db-utils.js';
import { ForbiddenError } from '../../shared/errors/http-errors.js';
import { benefitsRepository } from './benefits.repository.js';
import type { BenefitResponse, MyBenefitsResponse } from './benefits.schemas.js';

export const benefitsService = {
  async listMyBenefits(userId: string): Promise<MyBenefitsResponse> {
    const identity = await benefitsRepository.findIdentity(userId);
    if (!identity) throw new ForbiddenError('No tienes acceso a los beneficios de esta empresa.');

    const reference = new Date();
    const assignments = await benefitsRepository.findAssignments(identity.employeeId);
    const results = await Promise.all(assignments.map(async (assignment): Promise<BenefitResponse | null> => {
      const policy = await benefitsRepository.findPolicy(assignment.policyId);
      if (!policy || !policy.active || policy.companyId !== identity.companyId || policy.validFrom.toDate() > reference) {
        return null;
      }

      const movements = await benefitsRepository.findMovements(assignment.id);
      // Solo los consumos aprobados por RH descuentan saldo; las solicitudes pendientes no son movimientos.
      const used = movements.reduce((total, movement) =>
        movement.type === 'CONSUMPTION' && movement.approvedAt.toDate() <= reference
          ? total + movement.amount
          : total, 0);
      const expiresAt = assignment.expiresAt ?? policy.expiresAt;
      const expired = expiresAt !== null && expiresAt.toDate() < reference;

      return {
        id: assignment.id,
        name: policy.name,
        unit: policy.unit,
        assigned: toMoney(assignment.assignedAmount),
        used: toMoney(used),
        available: expired ? 0 : toMoney(Math.max(0, assignment.assignedAmount - used)),
        expiresAt: expiresAt === null ? null : toIsoDateTime(expiresAt).slice(0, 10),
      };
    }));

    const benefits = results.filter((item): item is BenefitResponse => item !== null);
    benefits.sort((a, b) => a.name.localeCompare(b.name, 'es'));
    return { referenceDate: reference.toISOString().slice(0, 10), benefits };
  },
};
