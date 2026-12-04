import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type ListResponse } from '@/lib/tasks-api'

export const priorities = ['low', 'medium', 'high'] as const
export type Priority = typeof priorities[number]

export const priorityLabels: Record<Priority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

export type TodoOwner = { id: number; name: string }
export type TodoImage = { id: number; url: string }

export type Todo = {
  id: number
  name: string
  description: string
  isCompleted: boolean
  priority: Priority
  dueDate: string | null
  createdAt: string
  updatedAt: string
  userId: number | null
  owner: TodoOwner | null
  images: TodoImage[]
}

export type TodoFilters = {
  search?: string
  userId?: number
}

export type TodoInput = {
  name: string
  description: string
  userId: number
  priority: Priority
  dueDate: string | null
}

export function parseId(value: unknown) {
  const id = typeof value === 'number' || typeof value === 'string' ? Number(value) : NaN
  return Number.isInteger(id) && id > 0 && id <= 2_147_483_647 ? id : undefined
}

export function isPriority(value: unknown): value is Priority {
  return priorities.some((priority) => priority === value)
}

const todoKeys = {
  lists: ['todos', 'list'] as const,
  detail: (id: number) => ['todos', 'detail', id] as const,
}

export function useTodos(filters: TodoFilters = {}) {
  return useQuery({
    queryKey: [...todoKeys.lists, filters],
    queryFn: async ({ signal }) => {
      const response = await api.get<ListResponse<Todo>>('/api/todos', { params: filters, signal })
      return response.data
    },
  })
}

export function useTodo(id: number) {
  return useQuery({
    queryKey: todoKeys.detail(id),
    queryFn: async ({ signal }) => {
      const response = await api.get<Todo>(`/api/todos/${id}`, { signal })
      return response.data
    },
  })
}

export function useCreateTodo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ input, images }: { input: TodoInput; images: File[] }) => {
      const body = new FormData()
      body.append('name', input.name)
      body.append('description', input.description)
      body.append('userId', String(input.userId))
      body.append('priority', input.priority)
      if (input.dueDate) body.append('dueDate', input.dueDate)
      images.forEach((image) => body.append('images', image))

      const response = await api.post<Todo>('/api/todos', body)
      return response.data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
  })
}

export function useUpdateTodo(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: TodoInput) => {
      const response = await api.put<Todo>(`/api/todos/${id}`, input)
      return response.data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
  })
}

export function useToggleTodo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: number) => {
      const response = await api.patch<Todo>(`/api/todos/${id}/status`)
      return response.data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
  })
}

export function useDeleteTodo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/todos/${id}`)
    },
    onSuccess: async (_, id) => {
      const queryKey = todoKeys.detail(id)
      await queryClient.cancelQueries({ queryKey })
      queryClient.removeQueries({ queryKey })
      await queryClient.invalidateQueries({ queryKey: todoKeys.lists })
    },
  })
}

export function useAddImages(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (images: File[]) => {
      const body = new FormData()
      images.forEach((image) => body.append('images', image))
      const response = await api.post<Todo>(`/api/todos/${id}/images`, body)
      return response.data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
  })
}

export function useDeleteImage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (imageId: number) => {
      await api.delete(`/api/todos/images/${imageId}`)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
  })
}

