export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            profiles: {
                Row: {
                    id: string
                    full_name: string
                    role: 'super_admin' | 'admin' | 'subscription_manager' | 'sales_agent'
                    created_at: string
                }
                Insert: {
                    id: string
                    full_name: string
                    role?: 'super_admin' | 'admin' | 'subscription_manager' | 'sales_agent'
                    created_at?: string
                }
                Update: {
                    id?: string
                    full_name?: string
                    role?: 'super_admin' | 'admin' | 'subscription_manager' | 'sales_agent'
                    created_at?: string
                }
            }
            members: {
                Row: {
                    id: number
                    full_name: string
                    phone: string
                    photo_url: string | null
                    status: 'active' | 'inactive' | 'banned'
                    notes: string | null
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: number
                    full_name: string
                    phone: string
                    photo_url?: string | null
                    status?: 'active' | 'inactive' | 'banned'
                    notes?: string | null
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: number
                    full_name?: string
                    phone?: string
                    photo_url?: string | null
                    status?: 'active' | 'inactive' | 'banned'
                    notes?: string | null
                    created_at?: string
                    updated_at?: string
                }
            }
            subscriptions: {
                Row: {
                    id: number
                    member_id: number
                    type: 'daily' | 'weekly' | 'monthly' | 'yearly'
                    category: 'iron' | 'cardio' | 'all_access'
                    start_date: string
                    end_date: string
                    price: number
                    created_at: string
                }
                Insert: {
                    id?: number
                    member_id: number
                    type: 'daily' | 'weekly' | 'monthly' | 'yearly'
                    category: 'iron' | 'cardio' | 'all_access'
                    start_date: string
                    end_date: string
                    price: number
                    created_at?: string
                }
                Update: {
                    id?: number
                    member_id?: number
                    type?: 'daily' | 'weekly' | 'monthly' | 'yearly'
                    category?: 'iron' | 'cardio' | 'all_access'
                    start_date?: string
                    end_date?: string
                    price?: number
                    created_at?: string
                }
            }
            subscription_prices: {
                Row: {
                    id: number
                    category: 'iron' | 'cardio' | 'all_access'
                    type: 'daily' | 'weekly' | 'monthly' | 'yearly'
                    price: number
                    updated_at: string
                }
                Insert: {
                    id?: number
                    category: 'iron' | 'cardio' | 'all_access'
                    type: 'daily' | 'weekly' | 'monthly' | 'yearly'
                    price: number
                    updated_at?: string
                }
                Update: {
                    id?: number
                    category?: 'iron' | 'cardio' | 'all_access'
                    type?: 'daily' | 'weekly' | 'monthly' | 'yearly'
                    price?: number
                    updated_at?: string
                }
            }
            products: {
                Row: {
                    id: number
                    name: string
                    category: string | null
                    price: number
                    stock: number
                    active: boolean
                }
                Insert: {
                    id?: number
                    name: string
                    category?: string | null
                    price: number
                    stock?: number
                    active?: boolean
                }
                Update: {
                    id?: number
                    name?: string
                    category?: string | null
                    price?: number
                    stock?: number
                    active?: boolean
                }
            }
            orders: {
                Row: {
                    id: number
                    member_id: number | null
                    cashier_id: string
                    total: number
                    items: Json
                    created_at: string
                }
                Insert: {
                    id?: number
                    member_id?: number | null
                    cashier_id: string
                    total: number
                    items: Json
                    created_at?: string
                }
                Update: {
                    id?: number
                    member_id?: number | null
                    cashier_id?: string
                    total?: number
                    items?: Json
                    created_at?: string
                }
            }
            payments: {
                Row: {
                    id: number
                    member_id: number
                    subscription_id: number | null
                    total_amount: number
                    amount_paid: number
                    remaining_balance: number
                    status: 'paid' | 'partial' | 'pending' | 'overdue'
                    created_at: string
                }
                Insert: {
                    id?: number
                    member_id: number
                    subscription_id?: number | null
                    total_amount: number
                    amount_paid?: number
                    status?: 'paid' | 'partial' | 'pending' | 'overdue'
                    created_at?: string
                }
                Update: {
                    id?: number
                    member_id?: number
                    subscription_id?: number | null
                    total_amount?: number
                    amount_paid?: number
                    status?: 'paid' | 'partial' | 'pending' | 'overdue'
                    created_at?: string
                }
            }
        }
        Views: {
            members_public_view: {
                Row: {
                    id: number
                    full_name: string
                    photo_url: string | null
                    status: 'active' | 'inactive' | 'banned'
                }
            }
        }
    }
}
