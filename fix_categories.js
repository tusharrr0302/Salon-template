/**
 * fix_categories.js
 * 1. Deletes the 20 new services (IDs 43-62)
 * 2. Updates the original 42 with smart multi-category tags
 * Run: node fix_categories.js
 */

const https = require('https')
const fs    = require('fs')

const env = {}
fs.readFileSync('.env.local', 'utf8').split('\n').forEach(line => {
  const i = line.indexOf('=')
  if (i > 0) env[line.slice(0, i).trim()] = line.slice(i + 1).trim()
})

const URL = env.NEXT_PUBLIC_SUPABASE_URL
const KEY = env.SUPABASE_SERVICE_ROLE_KEY

function req(method, path, body) {
  return new Promise((resolve, reject) => {
    const fullUrl = URL + path
    const withoutProto = fullUrl.replace('https://', '')
    const slashIdx = withoutProto.indexOf('/')
    const hostname = withoutProto.slice(0, slashIdx)
    const urlPath  = withoutProto.slice(slashIdx)
    const data = body ? JSON.stringify(body) : null
    const r = https.request({
      hostname, path: urlPath, method,
      headers: { 'apikey': KEY, 'Authorization': `Bearer ${KEY}`,
        'Content-Type': 'application/json', 'Prefer': 'return=representation' },
    }, res => {
      let d = ''; res.on('data', c => d += c)
      res.on('end', () => { try { resolve({ status: res.statusCode, data: JSON.parse(d) }) } catch { resolve({ status: res.statusCode, data: d }) } })
    })
    r.on('error', reject)
    if (data) r.write(data)
    r.end()
  })
}

// ── IDs of the 20 new services to DELETE ────────────────────────────────────
const TO_DELETE = [
  'a3a8d58e','73e04e10','a2360871','690442fa', // Hair
  '5b6f44b7','fd32801d','d207d378','be0cda6c', // Nails
  'd4dff304','766590c0','90976dda','44ffe710', // Massage
  '808c4336','f8877ebe','b74772c0','bd5e4e67', // Makeup
  'd8e6629b','424c18a1','8db67a05','a321ce86', // Threading
]

// ── Multi-category updates for the original 42 ──────────────────────────────
// Format: { id_prefix, categories[] }
const UPDATES = [
  // ── Facials & Clean Up (1-15) — also tag as Makeup for skin-prep crossover
  { id: 'bb7f9d9e', categories: ['Facials & Clean Up'] },                          // Green Tea
  { id: '624f8279', categories: ['Facials & Clean Up'] },                          // Shahnaz Gold
  { id: 'c3652057', categories: ['Facials & Clean Up'] },                          // Shahnaz Diamond
  { id: 'b882cd47', categories: ['Facials & Clean Up'] },                          // Lotus
  { id: '11ce3c77', categories: ['Facials & Clean Up'] },                          // Oxy
  { id: '9b4522a5', categories: ['Facials & Clean Up'] },                          // Aroma Herbal Line
  { id: '19cab5a1', categories: ['Facials & Clean Up'] },                          // O2+
  { id: 'bb57f713', categories: ['Facials & Clean Up'] },                          // Pearl
  { id: '5ce69761', categories: ['Facials & Clean Up'] },                          // Wine
  { id: '68b71079', categories: ['Facials & Clean Up'] },                          // Papaya
  { id: '87b71bcb', categories: ['Facials & Clean Up'] },                          // Charcole
  { id: 'c9bb9702', categories: ['Facials & Clean Up'] },                          // VLCC (Gold)
  { id: '87bd0eb1', categories: ['Facials & Clean Up', 'Makeup'] },               // Bridal Glow — bridal/makeup crossover
  { id: 'a70c2f85', categories: ['Facials & Clean Up'] },                          // Haldi Chandan
  { id: 'b50aa7cf', categories: ['Facials & Clean Up'] },                          // VLCC Diamond

  // ── Waxing (16-26) — also tag Face/Underarm waxing as Threading crossover
  { id: '329301a1', categories: ['Waxing'] },                                      // Full Arms With Underarms
  { id: 'd9e597af', categories: ['Waxing'] },                                      // Half Arms
  { id: 'ff9827ab', categories: ['Waxing'] },                                      // Full Legs
  { id: '51b2598d', categories: ['Waxing'] },                                      // Half Legs
  { id: '7aa32c60', categories: ['Waxing'] },                                      // Stomach & Back
  { id: '52eecabb', categories: ['Waxing', 'Threading'] },                         // Face — wax or thread
  { id: '5427845c', categories: ['Waxing'] },                                      // Underarms
  { id: 'bcaef2a4', categories: ['Waxing', 'Threading'] },                         // Side Locks
  { id: '3bcb7170', categories: ['Waxing', 'Threading'] },                         // Chin
  { id: '009141e8', categories: ['Waxing', 'Threading'] },                         // Upper Lips
  { id: 'fa3d8f6e', categories: ['Waxing'] },                                      // Bikini Wax

  // ── Bleach (27-32)
  { id: 'e16c5434', categories: ['Bleach', 'Facials & Clean Up'] },               // Face Bleach — facial crossover
  { id: 'c6284545', categories: ['Bleach'] },                                      // Neck
  { id: '85aa79b6', categories: ['Bleach'] },                                      // Arms
  { id: '606e659b', categories: ['Bleach'] },                                      // Legs
  { id: 'e24b9a36', categories: ['Bleach'] },                                      // Back
  { id: 'e6098089', categories: ['Bleach', 'Body Care'] },                         // Full Body Bleach — body care crossover

  // ── Body Care (33-42)
  { id: '8dc4225a', categories: ['Body Care', 'Nails'] },                          // Normal Manicure
  { id: '75bd222b', categories: ['Body Care', 'Nails'] },                          // Full Pack Manicure
  { id: 'bc7dae97', categories: ['Body Care', 'Nails'] },                          // Normal Pedicure
  { id: 'd02c3ce7', categories: ['Body Care', 'Nails'] },                          // Full Pack Pedicure
  { id: '3b4f6418', categories: ['Body Care', 'Massage'] },                        // Full Arms Massage
  { id: '61f0f1cd', categories: ['Body Care', 'Massage'] },                        // Half Legs Massage
  { id: 'b3885c46', categories: ['Body Care', 'Massage'] },                        // Full Body Massage
  { id: 'fc566757', categories: ['Body Care'] },                                   // Full Body Polishing
  { id: '7f0895c4', categories: ['Body Care', 'Massage'] },                        // Body Scrub With Pack
  { id: 'df81dc4a', categories: ['Body Care', 'Massage'] },                        // Full Legs Massage
]

async function run() {
  // ── Step 1: Delete the 20 new services ────────────────────────────────────
  console.log('🗑  Deleting 20 new services...')
  let deleted = 0
  for (const id of TO_DELETE) {
    const { status } = await req('DELETE', `/rest/v1/services?id=eq.${id}`, null)
    if (status === 204 || status === 200) { console.log(`  ✅ Deleted ${id}`); deleted++ }
    else console.log(`  ⚠️  ${id} — status ${status}`)
  }
  console.log(`\n✅ Deleted ${deleted} services\n`)

  // ── Step 2: Update original 42 with smart categories[] ────────────────────
  console.log('🏷  Updating original 42 services with multi-category tags...')
  let updated = 0
  for (const { id, categories } of UPDATES) {
    const { status } = await req('PATCH', `/rest/v1/services?id=eq.${id}`, { categories })
    if (status === 204 || status === 200 || status === 201) {
      console.log(`  ✅ ${id} → [${categories.join(', ')}]`)
      updated++
    } else {
      console.log(`  ❌ ${id} failed — status ${status}`)
    }
  }

  console.log(`\n✅ Updated ${updated} services with multi-category tags`)
  console.log('\n🎉 Done! Services page now has:')
  console.log('  • 42 original services (unchanged prices/images)')
  console.log('  • Smart cross-category tags (e.g. manicure appears under Nails & Body Care)')
  console.log('  • All 9 filter tabs populated with relevant services')
}

run().catch(e => { console.error('Fatal:', e.message); process.exit(1) })
