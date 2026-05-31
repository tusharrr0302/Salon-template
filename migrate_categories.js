/**
 * migrate_categories.js
 * Run AFTER adding the column in Supabase:
 *   ALTER TABLE services ADD COLUMN IF NOT EXISTS categories text[];
 *   UPDATE services SET categories = ARRAY[category] WHERE categories IS NULL;
 *
 * Then run: node migrate_categories.js
 */

const https = require('https')
const fs    = require('fs')

// ── Read .env.local without dotenv ─────────────────────────────────────────
const env = {}
fs.readFileSync('.env.local', 'utf8').split('\n').forEach(line => {
  const trimmed = line.trim()
  if (!trimmed || trimmed.startsWith('#')) return
  const eqIdx = trimmed.indexOf('=')
  if (eqIdx < 0) return
  env[trimmed.slice(0, eqIdx).trim()] = trimmed.slice(eqIdx + 1).trim()
})

const SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL
const SERVICE_KEY  = env.SUPABASE_SERVICE_ROLE_KEY

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('❌ Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local')
  process.exit(1)
}

// ── Tiny fetch helper ───────────────────────────────────────────────────────
function request(method, path, body) {
  return new Promise((resolve, reject) => {
    const url  = new URL(SUPABASE_URL + path)
    const data = body ? JSON.stringify(body) : null
    const req  = https.request({
      hostname: url.hostname,
      path:     url.pathname + url.search,
      method,
      headers: {
        'apikey':         SERVICE_KEY,
        'Authorization':  `Bearer ${SERVICE_KEY}`,
        'Content-Type':   'application/json',
        'Prefer':         'return=representation',
      },
    }, res => {
      let raw = ''
      res.on('data', c => raw += c)
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: JSON.parse(raw) })
        } catch { resolve({ status: res.statusCode, data: raw }) }
      })
    })
    req.on('error', reject)
    if (data) req.write(data)
    req.end()
  })
}

// ── New services to insert ──────────────────────────────────────────────────
const NEW_SERVICES = [
  // Hair
  { title:'Hair Cut & Style',      category:'Hair',      categories:['Hair'],                    price:599,  duration:45,  description:'Precision cut with blow-dry finish',           image_url:'https://images.unsplash.com/photo-1560869713-7d0a29430803?auto=format&fit=crop&q=80&w=800', is_daily_offer:false },
  { title:'Keratin Treatment',     category:'Hair',      categories:['Hair'],                    price:2499, duration:120, description:'Frizz-free silky smooth hair',                 image_url:'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=800', is_daily_offer:false },
  { title:'Hair Colour',           category:'Hair',      categories:['Hair'],                    price:1799, duration:100, description:'Global colour, highlights or balayage',        image_url:'https://images.unsplash.com/photo-1605980625600-88d6716a538d?auto=format&fit=crop&q=80&w=800', is_daily_offer:false },
  { title:'Hair Spa',              category:'Hair',      categories:['Hair'],                    price:999,  duration:60,  description:'Deep conditioning & scalp massage',            image_url:'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=800', is_daily_offer:false },
  // Nails
  { title:'Gel Nail Art',          category:'Nails',     categories:['Nails'],                   price:699,  duration:75,  description:'Long-lasting gel with custom nail art',        image_url:'https://images.unsplash.com/photo-1604654894610-df4909825b0d?auto=format&fit=crop&q=80&w=800', is_daily_offer:false },
  { title:'Nail Extensions',       category:'Nails',     categories:['Nails'],                   price:999,  duration:90,  description:'Acrylic or gel extensions with art',           image_url:'https://images.unsplash.com/photo-1604654894610-df4909825b0d?auto=format&fit=crop&q=80&w=800', is_daily_offer:false },
  { title:'Classic Manicure',      category:'Nails',     categories:['Nails','Body Care'],       price:399,  duration:45,  description:'File, buff, cuticle care & colour',            image_url:'https://images.unsplash.com/photo-1604654894610-df4909825b0d?auto=format&fit=crop&q=80&w=800', is_daily_offer:false },
  { title:'Classic Pedicure',      category:'Nails',     categories:['Nails','Body Care'],       price:499,  duration:50,  description:'Foot soak, scrub & nail colour',               image_url:'https://images.unsplash.com/photo-1604654894610-df4909825b0d?auto=format&fit=crop&q=80&w=800', is_daily_offer:false },
  // Massage
  { title:'Swedish Massage',       category:'Massage',   categories:['Massage'],                 price:1499, duration:60,  description:'Full-body relaxation & stress relief',         image_url:'https://images.unsplash.com/photo-1544161515-4af6b1d8e1c6?auto=format&fit=crop&q=80&w=800', is_daily_offer:false },
  { title:'Deep Tissue Massage',   category:'Massage',   categories:['Massage'],                 price:1799, duration:75,  description:'Targets deep muscle tension & knots',          image_url:'https://images.unsplash.com/photo-1544161515-4af6b1d8e1c6?auto=format&fit=crop&q=80&w=800', is_daily_offer:false },
  { title:'Head & Scalp Massage',  category:'Massage',   categories:['Massage','Hair'],          price:699,  duration:30,  description:'Relieves tension & boosts hair growth',        image_url:'https://images.unsplash.com/photo-1544161515-4af6b1d8e1c6?auto=format&fit=crop&q=80&w=800', is_daily_offer:false },
  { title:'Foot Reflexology',      category:'Massage',   categories:['Massage','Body Care'],     price:999,  duration:45,  description:'Pressure point therapy for full-body relief',  image_url:'https://images.unsplash.com/photo-1544161515-4af6b1d8e1c6?auto=format&fit=crop&q=80&w=800', is_daily_offer:false },
  // Makeup
  { title:'Bridal Makeup',         category:'Makeup',    categories:['Makeup'],                  price:3999, duration:150, description:'Airbrush HD bridal look',                      image_url:'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=800', is_daily_offer:true,  offer_price:3499 },
  { title:'Party Makeup',          category:'Makeup',    categories:['Makeup'],                  price:1299, duration:60,  description:'Glam look for any occasion',                   image_url:'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&q=80&w=800', is_daily_offer:false },
  { title:'Eye Makeup',            category:'Makeup',    categories:['Makeup'],                  price:699,  duration:40,  description:'Smoky eye, cut crease & more',                 image_url:'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&q=80&w=800', is_daily_offer:false },
  { title:'Natural Day Makeup',    category:'Makeup',    categories:['Makeup'],                  price:799,  duration:45,  description:'Effortless everyday glow look',                image_url:'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&q=80&w=800', is_daily_offer:false },
  // Threading
  { title:'Eyebrow Threading',     category:'Threading', categories:['Threading'],               price:99,   duration:15,  description:'Perfect arch shaping',                         image_url:'https://images.unsplash.com/photo-1498887960847-2a5e46312788?auto=format&fit=crop&q=80&w=800', is_daily_offer:false },
  { title:'Upper Lip Threading',   category:'Threading', categories:['Threading'],               price:49,   duration:10,  description:'Quick & precise hair removal',                 image_url:'https://images.unsplash.com/photo-1498887960847-2a5e46312788?auto=format&fit=crop&q=80&w=800', is_daily_offer:false },
  { title:'Full Face Threading',   category:'Threading', categories:['Threading'],               price:299,  duration:30,  description:'Complete facial hair removal',                 image_url:'https://images.unsplash.com/photo-1498887960847-2a5e46312788?auto=format&fit=crop&q=80&w=800', is_daily_offer:false },
  { title:'Chin Threading',        category:'Threading', categories:['Threading'],               price:79,   duration:10,  description:'Clean sharp jawline definition',               image_url:'https://images.unsplash.com/photo-1498887960847-2a5e46312788?auto=format&fit=crop&q=80&w=800', is_daily_offer:false },
]

async function run() {
  // ── Step 1: Check if categories column exists ─────────────────────────────
  console.log('🔍 Checking if categories column exists...')
  const { data: sample } = await request('GET', '/rest/v1/services?select=id,categories&limit=1', null)
  
  if (!Array.isArray(sample) || (sample.length > 0 && !('categories' in sample[0]))) {
    console.log('\n❌ The "categories" column does not exist yet!')
    console.log('\nPlease run these 2 SQL commands in your Supabase SQL Editor:')
    console.log('👉 https://supabase.com/dashboard/project/wqeglzewdcmchggkmngo/sql/new\n')
    console.log('─'.repeat(60))
    console.log('ALTER TABLE services ADD COLUMN IF NOT EXISTS categories text[];')
    console.log("UPDATE services SET categories = ARRAY[category] WHERE categories IS NULL;")
    console.log('─'.repeat(60))
    console.log('\nThen run this script again: node migrate_categories.js')
    process.exit(0)
  }
  console.log('✅ Column exists!\n')

  // ── Step 2: Migrate existing services (populate categories from category) ──
  console.log('🔄 Migrating existing services...')
  const { data: all } = await request('GET', '/rest/v1/services?select=id,category,categories', null)
  
  let migrated = 0
  for (const s of all) {
    if (!s.categories || s.categories.length === 0) {
      await request('PATCH', `/rest/v1/services?id=eq.${s.id}`, { categories: [s.category] })
      migrated++
    }
  }
  console.log(`✅ Migrated ${migrated} existing services\n`)

  // ── Step 3: Check which new services already exist ─────────────────────────
  console.log('🔄 Adding new services...')
  const { data: existing } = await request('GET', '/rest/v1/services?select=title', null)
  const existingTitles = new Set(existing.map(s => s.title.toLowerCase()))

  let inserted = 0, skipped = 0
  for (const s of NEW_SERVICES) {
    if (existingTitles.has(s.title.toLowerCase())) {
      console.log(`  ⏭  Skipped (exists): ${s.title}`)
      skipped++
      continue
    }
    const { status, data } = await request('POST', '/rest/v1/services', s)
    if (status === 201 || status === 200) {
      console.log(`  ✅ Added: ${s.title} [${s.categories.join(', ')}]`)
      inserted++
    } else {
      console.log(`  ❌ Failed: ${s.title} — ${JSON.stringify(data)}`)
    }
  }

  console.log(`\n✅ Done! Added ${inserted} new services, skipped ${skipped} duplicates.`)
  console.log(`\n🎉 Your services page now has all 9 categories with services!`)
}

run().catch(e => { console.error('Fatal:', e); process.exit(1) })
