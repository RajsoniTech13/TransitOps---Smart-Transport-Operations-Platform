// ==============================================
// TransitOps — Expense Service (Mocked)
// ==============================================

import { MOCK_EXPENSES } from '@/data/seed';
import type { Expense, Vehicle } from '@/types/database.types';
import type { ExpenseFormData } from '../schemas/expense.schemas';
import { vehicleService } from '@/features/vehicles/services/vehicle.service';

import type { ExpenseType } from '@/constants/enums';

const expenses: Expense[] = MOCK_EXPENSES.map(e => ({
  ...e,
  expenseType: e.expenseType as ExpenseType,
}));

export type ExpenseWithVehicle = Expense & {
  vehicle?: Vehicle;
};

const hydrateExpense = async (exp: Expense): Promise<ExpenseWithVehicle> => {
  try {
    const vehicle = await vehicleService.getById(exp.vehicleId);
    return { ...exp, vehicle };
  } catch (e) {
    return exp;
  }
};

export const expenseService = {
  async getAll(): Promise<ExpenseWithVehicle[]> {
    await new Promise(resolve => setTimeout(resolve, 400));
    return Promise.all(expenses.map(hydrateExpense));
  },

  async create(data: ExpenseFormData): Promise<ExpenseWithVehicle> {
    await new Promise(resolve => setTimeout(resolve, 600));
    
    // Validate vehicle exists
    await vehicleService.getById(data.vehicleId);

    const newExpense: Expense = {
      id: Math.max(...expenses.map(e => e.id)) + 1,
      vehicleId: data.vehicleId,
      tripId: null,
      expenseType: data.category as ExpenseType,
      cost: data.amount,
      description: data.description,
      loggedDate: data.date,
      createdAt: new Date().toISOString(),
    };
    
    expenses.push(newExpense);

    return hydrateExpense(newExpense);
  }
};
