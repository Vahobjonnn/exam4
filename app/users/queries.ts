import { useQuery } from '@tanstack/react-query'
import { api, type ListResponse } from '@/lib/tasks-api'

export type User = {
  id: number
  name: string
  age: number
  status: boolean
  createdAt: string
}

export type UserFilters = {
  search?: string
  status?: boolean
}

export function useUsers(filters: UserFilters = {}) {
  return useQuery({
    queryKey: ['users', 'list', filters],
    queryFn: async ({ signal }) => {
      const response = await api.get<ListResponse<User>>('/api/users', {
        params: filters,
        signal,
      })
      return response.data
    },
  })
}
