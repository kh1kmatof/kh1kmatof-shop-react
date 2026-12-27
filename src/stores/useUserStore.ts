import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { RegionKey } from '../utils/regions'

interface UserStore {
  name: string
  username: string
  phone: string
  email: string
  region: RegionKey
  setRegion: (region: RegionKey) => void
  updateProfile: (data: {
    name: string
    username: string
    phone: string
    email: string
  }) => void
}

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      name: 'Nodir Khikmatov',
      username: 'kh1kmatof',
      phone: '+998 77 712 07 19',
      email: 'kh1kmatof.official@gmail.com',
      region: 'toshkent',
      setRegion: (region) => set({ region }),
      updateProfile: (data) => set(data),
    }),
    { name: 'react_market_user' },
  ),
)