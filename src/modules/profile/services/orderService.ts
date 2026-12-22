import { OrderResponse } from "@/src/types";
import { $axiosPrivate } from "@/src/services/api/AxiosService";

export const orderService = {
  // Get all subjects
  getOrders: async (): Promise<OrderResponse> => {
    const response = await $axiosPrivate.get("/purchase-orders");
    return response.data;
  },
};
