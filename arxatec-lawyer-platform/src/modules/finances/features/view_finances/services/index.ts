import { axiosInstance } from "@/interceptors";
import type {
  FinanceExpense,
  FinanceIncome,
  FinanceStats,
  FinanceType,
  Response,
} from "@/types";
import type {
  CreateExpenseRequest,
  CreateIncomeRequest,
  FinanceItem,
  GetFinanceSummaryResponse,
  UpdateExpenseRequest,
  UpdateIncomeRequest,
} from "../types";

export const getFinanceSummary = async (
  workspaceId: string,
  page: number = 1,
  search?: string,
  type?: FinanceType,
  category?: string,
  status?: string,
  paymentMethod?: string,
  dateFrom?: string,
  dateTo?: string,
  caseId?: string
): Promise<GetFinanceSummaryResponse> => {
  const params = new URLSearchParams();
  params.set("limit", "20");
  params.set("page", page.toString());
  if (search) params.set("search", search);
  if (type) params.set("type", type);
  if (category) params.set("category", category);
  if (status) params.set("status", status);
  if (paymentMethod) params.set("payment_method", paymentMethod);
  if (dateFrom) params.set("date_from", dateFrom);
  if (dateTo) params.set("date_to", dateTo);
  if (caseId) params.set("case_id", caseId);

  const { data } = await axiosInstance.get<Response<GetFinanceSummaryResponse>>(
    `/${workspaceId}/finances/summary?${params.toString()}`
  );
  if (!data.data) throw new Error("No se pudo obtener el resumen financiero");
  return data.data;
};

export const getFinanceStats = async (
  workspaceId: string,
  search?: string,
  type?: FinanceType,
  category?: string,
  status?: string,
  paymentMethod?: string,
  dateFrom?: string,
  dateTo?: string,
  caseId?: string
): Promise<FinanceStats> => {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (type) params.set("type", type);
  if (category) params.set("category", category);
  if (status) params.set("status", status);
  if (paymentMethod) params.set("payment_method", paymentMethod);
  if (dateFrom) params.set("date_from", dateFrom);
  if (dateTo) params.set("date_to", dateTo);
  if (caseId) params.set("case_id", caseId);

  const { data } = await axiosInstance.get<Response<FinanceStats>>(
    `/${workspaceId}/finances/stats?${params.toString()}`
  );
  if (!data.data)
    throw new Error("No se pudo obtener las estadísticas financieras");
  return data.data;
};

export const createExpenseDraft = async (
  workspaceId: string
): Promise<{ expense_id: string; folder_id: string }> => {
  const { data: response } = await axiosInstance.post<
    Response<{ expense_id: string; folder_id: string }>
  >(`/${workspaceId}/finances/expense/draft`);
  if (!response.data) throw new Error("No se recibió el borrador del gasto.");
  return response.data;
};

export const createIncomeDraft = async (
  workspaceId: string
): Promise<{ income_id: string; folder_id: string }> => {
  const { data: response } = await axiosInstance.post<
    Response<{ income_id: string; folder_id: string }>
  >(`/${workspaceId}/finances/income/draft`);
  if (!response.data) throw new Error("No se recibió el borrador del ingreso.");
  return response.data;
};

export const createIncome = async (
  workspaceId: string,
  data: CreateIncomeRequest
) => {
  await axiosInstance.post(`/${workspaceId}/finances/income`, data);
};

export const createIncomeDetailed = async (
  workspaceId: string,
  data: CreateIncomeRequest
): Promise<string> => {
  const { data: response } = await axiosInstance.post<Response<string>>(
    `/${workspaceId}/finances/income`,
    data
  );

  if (!response.data) throw new Error("No se recibió el ID del ingreso creado.");

  return response.data;
};

export const createExpense = async (
  workspaceId: string,
  data: CreateExpenseRequest
) => {
  await axiosInstance.post(`/${workspaceId}/finances/expense`, data);
};

export const createExpenseDetailed = async (
  workspaceId: string,
  data: CreateExpenseRequest
): Promise<string> => {
  const { data: response } = await axiosInstance.post<Response<string>>(
    `/${workspaceId}/finances/expense`,
    data
  );

  if (!response.data) throw new Error("No se recibió el ID del gasto creado.");

  return response.data;
};

export const updateIncome = async (
  workspaceId: string,
  data: UpdateIncomeRequest,
  id: string
) => {
  await axiosInstance.put(`/${workspaceId}/finances/income/${id}`, data);
};

export const updateExpense = async (
  workspaceId: string,
  data: UpdateExpenseRequest,
  id: string
) => {
  await axiosInstance.put(`/${workspaceId}/finances/expense/${id}`, data);
};

export const deleteIncome = async (workspaceId: string, incomeId: string) => {
  await axiosInstance.delete(`/${workspaceId}/finances/income/${incomeId}`);
};

export const deleteExpense = async (workspaceId: string, expenseId: string) => {
  await axiosInstance.delete(`/${workspaceId}/finances/expense/${expenseId}`);
};

export const getIncome = async (workspaceId: string, incomeId: string) => {
  const { data } = await axiosInstance.get<Response<FinanceIncome>>(
    `/${workspaceId}/finances/income/${incomeId}`
  );
  if (!data.data) throw new Error("No se pudo obtener el ingreso");
  return data.data;
};

export const getExpense = async (workspaceId: string, expenseId: string) => {
  const { data } = await axiosInstance.get<Response<FinanceExpense>>(
    `/${workspaceId}/finances/expense/${expenseId}`
  );
  if (!data.data) throw new Error("No se pudo obtener el gasto");
  return data.data;
};

export const getAllFinances = async (
  workspaceId: string,
  search?: string,
  type?: FinanceType,
  category?: string,
  status?: string,
  paymentMethod?: string,
  dateFrom?: string,
  dateTo?: string,
  caseId?: string
): Promise<FinanceItem[]> => {
  const params = new URLSearchParams();
  params.set("limit", "10000");
  params.set("page", "1");
  if (search) params.set("search", search);
  if (type) params.set("type", type);
  if (category) params.set("category", category);
  if (status) params.set("status", status);
  if (paymentMethod) params.set("payment_method", paymentMethod);
  if (dateFrom) params.set("date_from", dateFrom);
  if (dateTo) params.set("date_to", dateTo);
  if (caseId) params.set("case_id", caseId);

  const { data } = await axiosInstance.get<Response<GetFinanceSummaryResponse>>(
    `/${workspaceId}/finances/summary?${params.toString()}`
  );
  if (!data.data) throw new Error("No se pudieron obtener las finanzas");
  return data.data.items;
};

export const uploadExpenseFile = async (
  workspaceId: string,
  expenseId: string,
  file: File
) => {
  const formData = new FormData();
  formData.append("file", file);
  await axiosInstance.post(
    `/${workspaceId}/finances/expense/${expenseId}/attachments/upload`,
    formData
  );
};

export const deleteExpenseFile = async (
  workspaceId: string,
  expenseId: string,
  fileId: string
) => {
  await axiosInstance.delete(
    `/${workspaceId}/finances/expense/${expenseId}/attachments/${fileId}`
  );
};

export const uploadIncomeFile = async (
  workspaceId: string,
  incomeId: string,
  file: File
) => {
  const formData = new FormData();
  formData.append("file", file);
  await axiosInstance.post(
    `/${workspaceId}/finances/income/${incomeId}/attachments/upload`,
    formData
  );
};

export const deleteIncomeFile = async (
  workspaceId: string,
  incomeId: string,
  fileId: string
) => {
  await axiosInstance.delete(
    `/${workspaceId}/finances/income/${incomeId}/attachments/${fileId}`
  );
};
