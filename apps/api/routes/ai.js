import { Router } from 'express'
import OpenAI from 'openai'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

router.use(requireAuth)

// Generate marketing copy for a product
router.post('/generate', async (req, res, next) => {
  try {
    const { product, type = 'description', tone = 'professional', language = 'es' } = req.body

    if (!product) return res.status(400).json({ error: 'product is required' })

    const typePrompts = {
      description: 'product description for an e-commerce store',
      social: 'social media post (Instagram/Facebook)',
      email: 'promotional email subject line and body',
      ad: 'short Google/Meta ad copy (headline + description)',
    }

    const prompt = `Write a ${typePrompts[type] || typePrompts.description} for the following product.
Tone: ${tone}
Language: ${language === 'pt' ? 'Brazilian Portuguese' : 'Spanish (Latin America)'}
Product name: ${product.name}
${product.description ? `Current description: ${product.description}` : ''}
${product.price ? `Price: ${product.price}` : ''}
${product.categories?.length ? `Categories: ${product.categories.join(', ')}` : ''}

Respond with only the generated copy, no extra commentary.`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 500,
    })

    const generated = completion.choices[0].message.content

    // Save to history
    await req.supabase.from('ai_generations').insert({
      user_id: req.user.id,
      type,
      product_name: product.name,
      generated_text: generated,
      tokens_used: completion.usage.total_tokens,
    })

    res.json({ generated, tokens_used: completion.usage.total_tokens })
  } catch (err) {
    next(err)
  }
})

// Get generation history
router.get('/history', async (req, res, next) => {
  try {
    const { limit = 20, offset = 0 } = req.query
    const { data, error, count } = await req.supabase
      .from('ai_generations')
      .select('*', { count: 'exact' })
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })
      .range(Number(offset), Number(offset) + Number(limit) - 1)

    if (error) throw error
    res.json({ items: data, total: count })
  } catch (err) {
    next(err)
  }
})

export default router
