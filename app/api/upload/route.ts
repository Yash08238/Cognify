import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
const ALLOWED_TYPES = ['application/pdf', 'text/plain', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const title = formData.get('title') as string | null
    const tags = formData.get('tags') as string | null

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File too large. Maximum 10MB allowed.' }, { status: 400 })
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type. PDF, TXT, and DOCX only.' }, { status: 400 })
    }

    // Determine material type
    let materialType: 'pdf' | 'txt' | 'docx' = 'txt'
    if (file.type === 'application/pdf') materialType = 'pdf'
    else if (file.type.includes('wordprocessingml')) materialType = 'docx'

    // Upload to Supabase Storage
    const fileName = `${user.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`
    const fileBuffer = await file.arrayBuffer()

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('learning-materials')
      .upload(fileName, fileBuffer, {
        contentType: file.type,
        upsert: false,
      })

    if (uploadError) {
      console.error('Storage upload error:', uploadError)
      return NextResponse.json({ error: 'Failed to upload file' }, { status: 500 })
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('learning-materials')
      .getPublicUrl(uploadData.path)

    // Extract text content for TXT files
    let content: string | null = null
    if (materialType === 'txt') {
      content = await file.text()
    }
    // PDF parsing would require pdf-parse library (server-side only)
    // For now, store file URL and let AI work with it if needed

    // Save material record
    const { data: material, error: materialError } = await supabase
      .from('learning_materials')
      .insert({
        user_id: user.id,
        title: title || file.name.replace(/\.[^.]+$/, ''),
        type: materialType,
        content,
        file_url: publicUrl,
        file_size: file.size,
        tags: tags ? tags.split(',').map(t => t.trim()) : null,
        is_processed: materialType === 'txt',
      })
      .select()
      .single()

    if (materialError) {
      console.error('Material save error:', materialError)
      return NextResponse.json({ error: 'Failed to save material' }, { status: 500 })
    }

    await supabase.rpc('award_xp', {
      p_user_id: user.id,
      p_amount: 20,
      p_source: 'upload_material',
      p_description: `Uploaded: ${file.name}`,
    })

    return NextResponse.json({ material, fileUrl: publicUrl })
  } catch (error) {
    console.error('Upload API error:', error)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}
