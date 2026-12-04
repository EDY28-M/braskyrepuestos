import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoryService } from '../services/productService';
import { useNotification } from '../context/NotificationContext';
import { getCategoryFormError } from '../utils/categoryForm';

// Query key factory
export const categoryKeys = {
  all: ['categories'],
  lists: () => [...categoryKeys.all, 'list'],
  list: (filters) => [...categoryKeys.lists(), filters],
  detail: (id) => [...categoryKeys.all, 'detail', id],
};

/**
 * Hook para obtener todas las categorías
 */
export function useCategories() {
  return useQuery({
    queryKey: categoryKeys.list({}),
    queryFn: () => categoryService.getAllCategories(),
    staleTime: 60000, // 1 minuto
    refetchOnWindowFocus: false,
  });
}

/**
 * Hook para obtener una categoría por ID
 */
export function useCategory(id) {
  return useQuery({
    queryKey: categoryKeys.detail(id),
    queryFn: () => categoryService.getCategoryById(id),
    enabled: !!id,
    staleTime: 60000,
    refetchOnWindowFocus: false,
  });
}

/**
 * Hook para crear categoría
 */
export function useCreateCategory() {
  const queryClient = useQueryClient();
  const { success, error: showError } = useNotification();

  return useMutation({
    mutationFn: (categoryData) => categoryService.createCategory(categoryData),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.all });
      queryClient.invalidateQueries({ queryKey: ['public-categories'] });
      queryClient.invalidateQueries({ queryKey: ['public-products'] });
      queryClient.invalidateQueries({ queryKey: ['public-product'] });
      queryClient.invalidateQueries({ queryKey: ['admin-category-media'] });
      success('Categoría creada exitosamente');
    },

    onError: (err) => {
      console.error('Error al crear categoría:', err);
      showError(getCategoryFormError(err, 'No se pudo crear la categoría.'));
    },
  });
}

/**
 * Hook para actualizar categoría
 */
export function useUpdateCategory() {
  const queryClient = useQueryClient();
  const { success, error: showError } = useNotification();

  return useMutation({
    mutationFn: ({ id, categoryData }) => categoryService.updateCategory(id, categoryData),

    onSuccess: (data, { id }) => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.all });
      queryClient.invalidateQueries({ queryKey: categoryKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: ['public-categories'] });
      queryClient.invalidateQueries({ queryKey: ['public-products'] });
      queryClient.invalidateQueries({ queryKey: ['public-product'] });
      queryClient.invalidateQueries({ queryKey: ['admin-category-media'] });
      success('Categoría actualizada exitosamente');
    },

    onError: (err) => {
      console.error('Error al actualizar categoría:', err);
      showError(getCategoryFormError(err, 'No se pudo actualizar la categoría.'));
    },
  });
}

export function useReorderCategories() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: categoryService.reorderCategories,
    onSuccess: (categories) => {
      queryClient.setQueryData(categoryKeys.list({}), categories);
      queryClient.invalidateQueries({ queryKey: ['public-categories'] });
      queryClient.invalidateQueries({ queryKey: categoryKeys.all });
    },
  });
}

/**
 * Hook para eliminar categoría
 */
export function useDeleteCategory() {
  const queryClient = useQueryClient();
  const { success, error: showError } = useNotification();

  return useMutation({
    mutationFn: (categoryId) => categoryService.deleteCategory(categoryId),

    onMutate: async (categoryId) => {
      await queryClient.cancelQueries({ queryKey: categoryKeys.all });
      const previousData = queryClient.getQueryData(categoryKeys.list({}));

      queryClient.setQueryData(categoryKeys.list({}), (old) => {
        if (!old) return old;
        return old.filter((cat) => cat.id !== categoryId);
      });

      return { previousData };
    },

    onError: (err, categoryId, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(categoryKeys.list({}), context.previousData);
      }
      console.error('Error al eliminar categoría:', err);
      showError(err?.data?.message || err.message || 'No se pudo eliminar la categoría. Si tiene productos, pásalos a otra categoría primero.');
    },

    onSuccess: () => {
      success('Categoría eliminada exitosamente');
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.all });
      queryClient.invalidateQueries({ queryKey: ['public-categories'] });
      queryClient.invalidateQueries({ queryKey: ['public-products'] });
      queryClient.invalidateQueries({ queryKey: ['public-product'] });
      queryClient.invalidateQueries({ queryKey: ['admin-category-media'] });
    },
  });
}

/**
 * Hook para eliminar TODAS las categorías
 */
export function useDeleteAllCategories() {
  const queryClient = useQueryClient();
  const { success, error: showError } = useNotification();

  return useMutation({
    mutationFn: () => categoryService.deleteAllCategories(),

    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: categoryKeys.all });
      queryClient.setQueriesData({ queryKey: categoryKeys.list({}) }, []);
    },

    onError: (err) => {
      console.error('Error al eliminar todas las categorías:', err);
      showError(err?.data?.message || err.message || 'No se pudo eliminar todas las categorías');
      queryClient.invalidateQueries({ queryKey: categoryKeys.all });
    },

    onSuccess: () => {
      success('Todas las categorías eliminadas correctamente');
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.all });
      queryClient.invalidateQueries({ queryKey: ['public-categories'] });
      queryClient.invalidateQueries({ queryKey: ['public-products'] });
      queryClient.invalidateQueries({ queryKey: ['public-product'] });
      queryClient.invalidateQueries({ queryKey: ['admin-category-media'] });
    },
  });
}
