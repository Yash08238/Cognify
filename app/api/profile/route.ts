import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const json = await request.json()
    const { full_name, bio, github_url, linkedin_url, website_url } = json

    // 1. Update the profiles table
    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        full_name,
        bio,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id)

    if (profileError) {
      return NextResponse.json({ error: profileError.message }, { status: 500 })
    }

    // 2. Generate slug for the public portfolio
    const cleanSlug = full_name
      ? `${full_name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${user.id.slice(0, 5)}`
      : `user-${user.id.slice(0, 5)}`

    // 3. Upsert the portfolios table
    // Check if portfolio already exists
    const { data: portfolio } = await supabase
      .from('portfolios')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (portfolio) {
      // Update
      const { error: portfolioError } = await supabase
        .from('portfolios')
        .update({
          title: `${full_name}'s Portfolio`,
          bio,
          github_url,
          linkedin_url,
          website_url,
          slug: cleanSlug,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id)

      if (portfolioError) {
        return NextResponse.json({ error: portfolioError.message }, { status: 500 })
      }
    } else {
      // Insert
      const { error: portfolioError } = await supabase
        .from('portfolios')
        .insert({
          user_id: user.id,
          title: `${full_name}'s Portfolio`,
          bio,
          github_url,
          linkedin_url,
          website_url,
          slug: cleanSlug,
        })

      if (portfolioError) {
        return NextResponse.json({ error: portfolioError.message }, { status: 500 })
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Internal Server Error' }, { status: 500 })
  }
}
