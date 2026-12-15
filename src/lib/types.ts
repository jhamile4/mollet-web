export type AccountStatus = 'ACTIVE' | 'BLOCKED'

export interface Account {
  accountNumber: string
  currency: string
  balance: number
  dailyLimit: number
  status: AccountStatus
  createdAt: string
}

export interface Movement {
  id: number
  type: 'DEPOSIT' | 'TRANSFER'
  direction: 'IN' | 'OUT'
  amount: number
  counterpartAccount?: string
  description?: string
  createdAt: string
}

export interface AdminAccount {
  id: number
  accountNumber: string
  ownerName: string
  ownerEmail: string
  balance: number
  status: AccountStatus
  createdAt: string
}

export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  last: boolean
}

export interface TokenResponse {
  accessToken: string
  tokenType: string
  expiresIn: number
}
