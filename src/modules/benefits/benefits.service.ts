import { toIsoDateTime, toMoney } from '../../shared/db/db-utils.js';
import { ForbiddenError, UnauthorizedError } from '../../shared/errors/http-errors.js';
import { benefitsRepository } from './benefits.repository.js';
import type { BenefitResponse, MyBenefitsResponse } from './benefits.schemas.js';

const roundAmount = (amount: number): number => toMoney(amount);

export const benefitsService = {
  async getMyBenefits(userId: string): Promise<MyBenefitsResponse> {
    const account = await benefitsRepository.findPortalAccount(userId);
    if (!account || account.userId !== userId || !account.employeeId || !account.companyId || !account.active) {
      throw new UnauthorizedError('Tu sesión no tiene un legajo habilitado para el portal.');
    }

    const [company, employee] = await Promise.all([
      benefitsRepository.findCompany(account.companyId),
      benefitsRepository.findEmployee(account.employeeId),
    ]);
    if (!company || !company.portalEnabled || !employee || employee.companyId !== account.companyId) {
      throw new ForbiddenError('No tienes acceso a los beneficios de esta empresa.');
    }

    const asOf = new Date();
    const assigned = await benefitsRepository.findAssignments(account.employeeId);
    if (assigned.length === 0) return { asOf: asOf.toISOString(), benefits: [] };

    const policies = await benefitsRepository.findPolicies([...new Set(assigned.map((item) => item.policyId))]);
    const currentPolicies = new Map(
      policies
        .filter((policy) =>
          policy.companyId === account.companyId &&
          policy.active &&
          policy.validFrom.toDate() <= asOf &&
          (policy.expiresAt === null || policy.expiresAt.toDate() >= asOf) &&
          (policy.unit === 'DAYS' || policy.unit === 'MONEY'),
        )
        .map((policy) => [policy.id, policy] as const),
    );
    const applicable = assigned.filter((item) => currentPolicies.has(item.policyId));
    const movements = await benefitsRepository.findMovements(applicable.map((item) => item.id));
    const usedByAssignment = new Map<string, number>();
    for (const movement of movements) {
      // Solo los consumos aprobados descuentan saldo. Solicitudes pendientes o rechazadas no son movimientos.
      if (movement.type !== 'CONSUMPTION' || movement.approvedAt.toDate() > asOf) continue;
      usedByAssignment.set(
        movement.assignmentId,
        (usedByAssignment.get(movement.assignmentId) ?? 0) + movement.amount,
      );
    }

    const benefits: BenefitResponse[] = applicable.flatMap((item) => {
      const policy = currentPolicies.get(item.policyId);
      if (!policy) return [];
      const assignedAmount = roundAmount(item.assignedAmount);
      const used = roundAmount(usedByAssignment.get(item.id) ?? 0);
      return [{
        id: item.id,
        name: policy.name,
        unit: policy.unit,
        assigned: assignedAmount,
        used,
        available: roundAmount(assignedAmount - used),
        expiresAt: item.expiresAt ? toIsoDateTime(item.expiresAt) : null,
      }];
    });
    benefits.sort((a, b) => a.name.localeCompare(b.name, 'es'));
    return { asOf: asOf.toISOString(), benefits };
  },
};
