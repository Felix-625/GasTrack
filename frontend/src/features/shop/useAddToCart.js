/**
 * Shared "add to cart" mutation.
 * Both the product grid and the product details screen use this so the header
 * cart badge always refreshes from the same query key.
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import cartApi from '@/api/cart';

export function useAddToCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => cartApi.addItem(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}

export default useAddToCart;
