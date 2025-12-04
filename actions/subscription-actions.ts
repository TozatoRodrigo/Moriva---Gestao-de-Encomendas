'use server'

import { createClient } from '@/lib/supabase/server'
import type { Subscription, SubscriptionPlan } from '@/types/subscription.types'
import { PLAN_FEATURES, PLAN_LIMITS } from '@/types/subscription.types'

export async function getCurrentSubscription(): Promise<{
  data: Subscription | null
  error: string | null
}> {
  try {
    const supabase = createClient()
    
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      return { data: null, error: 'Usuário não autenticado' }
    }

    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .in('status', ['active', 'trialing'])
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (error) {
      // If no subscription found, create a free trial
      if (error.code === 'PGRST116') {
        return createFreeSubscription(user.id)
      }
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error: any) {
    return { data: null, error: error.message || 'Erro ao buscar subscription' }
  }
}

export async function hasFeatureAccess(feature: string): Promise<boolean> {
  try {
    const { data: subscription } = await getCurrentSubscription()
    
    if (!subscription) {
      return false
    }

    return subscription.features[feature] === true
  } catch (error) {
    return false
  }
}

export async function checkUsageLimit(
  limitType: 'packages' | 'storage' | 'users' | 'apiCalls'
): Promise<{
  allowed: boolean
  current: number
  limit: number
}> {
  try {
    const supabase = createClient()
    const { data: subscription } = await getCurrentSubscription()
    
    if (!subscription) {
      return { allowed: false, current: 0, limit: 0 }
    }

    // Get current usage
    const { data: usage } = await supabase
      .from('subscription_usage')
      .select('*')
      .eq('subscription_id', subscription.id)
      .gte('period_end', new Date().toISOString())
      .order('period_start', { ascending: false })
      .limit(1)
      .single()

    const limitMap = {
      packages: 'maxPackagesPerMonth',
      storage: 'maxStorageGB',
      users: 'maxUsers',
      apiCalls: 'maxApiCalls',
    }

    const usageMap = {
      packages: 'packages_count',
      storage: 'storage_used_gb',
      users: 'active_users',
      apiCalls: 'api_calls',
    }

    const limitKey = limitMap[limitType]
    const usageKey = usageMap[limitType]
    
    const limit = subscription.limits[limitKey]
    const current = usage?.[usageKey] || 0

    // -1 means unlimited
    const allowed = limit === -1 || current < limit

    return { allowed, current, limit }
  } catch (error) {
    return { allowed: false, current: 0, limit: 0 }
  }
}

export async function incrementUsage(
  type: 'packages' | 'storage' | 'users' | 'apiCalls',
  amount: number = 1
) {
  try {
    const supabase = createClient()
    const { data: subscription } = await getCurrentSubscription()
    
    if (!subscription) {
      return { error: 'Subscription não encontrada' }
    }

    const columnMap = {
      packages: 'packages_count',
      storage: 'storage_used_gb',
      users: 'active_users',
      apiCalls: 'api_calls',
    }

    const column = columnMap[type]
    const now = new Date()
    const periodStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)

    // Upsert usage record
    const { error } = await supabase.rpc('increment_usage', {
      p_subscription_id: subscription.id,
      p_period_start: periodStart.toISOString(),
      p_period_end: periodEnd.toISOString(),
      p_column: column,
      p_amount: amount,
    })

    if (error) {
      // If function doesn't exist, do manual upsert
      const { data: existing } = await supabase
        .from('subscription_usage')
        .select('*')
        .eq('subscription_id', subscription.id)
        .eq('period_start', periodStart.toISOString())
        .single()

      if (existing) {
        await supabase
          .from('subscription_usage')
          .update({ [column]: existing[column] + amount })
          .eq('id', existing.id)
      } else {
        await supabase.from('subscription_usage').insert({
          subscription_id: subscription.id,
          period_start: periodStart.toISOString(),
          period_end: periodEnd.toISOString(),
          [column]: amount,
        })
      }
    }

    return { success: true }
  } catch (error: any) {
    return { error: error.message }
  }
}

async function createFreeSubscription(userId: string) {
  try {
    const supabase = createClient()
    
    const trialEnd = new Date()
    trialEnd.setDate(trialEnd.getDate() + 14) // 14 days trial

    const { data, error } = await supabase
      .from('subscriptions')
      .insert({
        user_id: userId,
        condo_id: crypto.randomUUID(),
        plan: 'free',
        status: 'trialing',
        current_period_start: new Date().toISOString(),
        current_period_end: trialEnd.toISOString(),
        trial_end: trialEnd.toISOString(),
        limits: PLAN_LIMITS.free,
        features: PLAN_FEATURES.free,
      })
      .select()
      .single()

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error: any) {
    return { data: null, error: error.message }
  }
}
