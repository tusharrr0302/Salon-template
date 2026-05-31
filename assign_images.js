const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// Unique Unsplash photo IDs — one per service, matched by name
const SERVICE_IMAGES = {
  // ── Facials & Clean Up ──
  'Green Tea':          'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&q=80&w=800',
  'Shahnaz Gold':       'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&q=80&w=800',
  'Shahnaz Diamond':    'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&q=80&w=800',
  'Lotus':              'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?auto=format&fit=crop&q=80&w=800',
  'Oxy':                'https://images.unsplash.com/photo-1515377659622-446ec27b14d2?auto=format&fit=crop&q=80&w=800',
  'Aroma Herbal Line':  'https://images.unsplash.com/photo-1512290923902-8a9f81dc2069?auto=format&fit=crop&q=80&w=800',
  'O2+':                'https://images.unsplash.com/photo-1573059438096-7bb6b696f8a4?auto=format&fit=crop&q=80&w=800',
  'Pearl':              'https://images.unsplash.com/photo-1599305090598-fe179d501227?auto=format&fit=crop&q=80&w=800',
  'Wine':               'https://images.unsplash.com/photo-1580870059635-46487e4c5b36?auto=format&fit=crop&q=80&w=800',
  'Papaya':             'https://images.unsplash.com/photo-1608248593828-54b9d0b674b9?auto=format&fit=crop&q=80&w=800',
  'Charcole':           'https://images.unsplash.com/photo-1515378413155-7cfbcbf9742c?auto=format&fit=crop&q=80&w=800',
  'VLCC (Gold)':        'https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&q=80&w=800',
  'Bridal Glow (Aroma)':'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=800',
  'Haldi Chandan':      'https://images.unsplash.com/photo-1556228720-1c2be2484f47?auto=format&fit=crop&q=80&w=800',
  'VLCC Diamond':       'https://images.unsplash.com/photo-1610411850106-f6d3381fa24e?auto=format&fit=crop&q=80&w=800',

  // ── Waxing ──
  'Full Arms With Underarms': 'https://images.unsplash.com/photo-1596178065887-1198b6148b2b?auto=format&fit=crop&q=80&w=800',
  'Half Arms':          'https://images.unsplash.com/photo-1611081395980-df0b4ee99c85?auto=format&fit=crop&q=80&w=800',
  'Full Legs':          'https://images.unsplash.com/photo-1600334089321-db9b0edfc6cc?auto=format&fit=crop&q=80&w=800',
  'Half Legs':          'https://images.unsplash.com/photo-1530633857321-bc4cc78546b3?auto=format&fit=crop&q=80&w=800',
  'Stomach & Back':     'https://images.unsplash.com/photo-1590156546946-ce55a12a6a5d?auto=format&fit=crop&q=80&w=800',
  'Face':               'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=800',
  'Underarms':          'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=800',
  'Side Locks':         'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&q=80&w=800',
  'Chin':               'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&q=80&w=800',
  'Upper Lips':         'https://images.unsplash.com/photo-1492106087820-71f1a00d2b11?auto=format&fit=crop&q=80&w=800',
  'Bikni Wax':          'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&q=80&w=800',

  // ── Bleach ──
  'Face Bleach':        'https://images.unsplash.com/photo-1571290274554-6a2eaa771e5f?auto=format&fit=crop&q=80&w=800',
  'Neck Bleach':        'https://images.unsplash.com/photo-1583416750470-965b2707b355?auto=format&fit=crop&q=80&w=800',
  'Arms Bleach':        'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=800',
  'Legs Bleach':        'https://images.unsplash.com/photo-1544161515-4af6b1d8e1c6?auto=format&fit=crop&q=80&w=800',
  'Back Bleach':        'https://images.unsplash.com/photo-1598440962369-0268a73a6288?auto=format&fit=crop&q=80&w=800',
  'Full Body Bleach':   'https://images.unsplash.com/photo-1560869713-7d0a29430803?auto=format&fit=crop&q=80&w=800',

  // ── Body Care ──
  'Normal Manicure':      'https://images.unsplash.com/photo-1604654894610-df4909825b0d?auto=format&fit=crop&q=80&w=800',
  'Full Pack Manicure':   'https://images.unsplash.com/photo-1630344122661-5ef3b15c2fa9?auto=format&fit=crop&q=80&w=800',
  'Normal Pedicure':      'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&q=80&w=800',
  'Full Pack Pedicure':   'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&q=80&w=800',
  'Full Arms Massage':    'https://images.unsplash.com/photo-1467296192-0860e9b9d8e6?auto=format&fit=crop&q=80&w=800',
  'Half Legs Massage':    'https://images.unsplash.com/photo-1470920676892-0f13cbc38e68?auto=format&fit=crop&q=80&w=800',
  'Body Scrub With Pack': 'https://images.unsplash.com/photo-1519824881-1500cb17555d?auto=format&fit=crop&q=80&w=800',
  'Full Legs Massage':    'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&q=80&w=800',
  'Full Body Massage':    'https://images.unsplash.com/photo-1611241893603-3c359704e0ee?auto=format&fit=crop&q=80&w=800',
};

async function main() {
  const { data: services, error } = await supabase.from('services').select('id, title');
  if (error) return console.error('Fetch error:', error);

  let updated = 0, skipped = 0;
  for (const s of services) {
    const url = SERVICE_IMAGES[s.title];
    if (!url) { console.log(`⚠️  No image mapped for: "${s.title}"`); skipped++; continue; }
    const { error: upErr } = await supabase.from('services').update({ image_url: url }).eq('id', s.id);
    if (upErr) console.error(`❌ Failed: ${s.title}`, upErr.message);
    else { console.log(`✅ ${s.title}`); updated++; }
  }
  console.log(`\nDone: ${updated} updated, ${skipped} skipped.`);
}
main();
