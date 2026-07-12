import { create } from 'zustand';
import { expenseService, type ExpenseWithVehicle } from '@/features/expenses/services/expense.service';
import type { ExpenseFormData } from '@/features/expenses/schemas/expense.schemas';

interface ExpenseState {
  expenses: ExpenseWithVehicle[];
  isLoading: boolean;
  error: string | null;

  fetchExpenses: () => Promise<void>;
  createExpense: (data: ExpenseFormData) => Promise<ExpenseWithVehicle>;
}

export const useExpenseStore = create<ExpenseState>()((set) => ({
  expenses: [],
  isLoading: false,
  error: null,

  fetchExpenses: async () => {
    set({ isLoading: true, error: null });
    try {
      const expenses = await expenseService.getAll();
      set({ expenses, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  createExpense: async (data) => {
    const newExpense = await expenseService.create(data);
    set((state) => ({ expenses: [newExpense, ...state.expenses] }));
    return newExpense;
  },
}));
