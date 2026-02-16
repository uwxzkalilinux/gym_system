import { createAdminClient } from '@/lib/supabase-admin'
import { createServer } from '@/lib/supabase-server'
import { PricingClient } from './pricing-client'

export default async function PricingPage() {
    const supabase = await createServer()
    const adminClient = createAdminClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return <div className="text-red-500">Unauthorized</div>

    const { data: profile } = await adminClient.from('profiles').select('role').eq('id', user.id).single() as any
    if (!profile || (profile.role !== 'super_admin' && profile.role !== 'admin')) {
        return <div className="text-red-500">Access Denied</div>
    }

    const { data: prices } = await adminClient
        .from('subscription_prices')
        .select('*')
        .order('category', { ascending: true })
        .order('type', { ascending: true }) as any

    return <PricingClient prices={prices || []} />
}
