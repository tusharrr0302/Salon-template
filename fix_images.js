const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// Real CDN URLs extracted directly from Unsplash search results via browser
// Using the clean base photo-ID format for reliability
const fixes = [
  // Papaya → photo-1517282009859 (papaya fruit orange)
  {
    title: 'Papaya', category: 'Facials & Clean Up',
    url: 'https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?auto=format&fit=crop&q=80&w=800',
  },
  // Charcole → photo-1623225088166 (charcoal black face mask woman)
  {
    title: 'Charcole', category: 'Facials & Clean Up',
    url: 'https://images.unsplash.com/photo-1623225088166-eea1cdc9775a?auto=format&fit=crop&q=80&w=800',
  },
  // VLCC (Gold) → photo-1664549761426 (gold facial spa woman luxury)
  {
    title: 'VLCC (Gold)', category: 'Facials & Clean Up',
    url: 'https://images.unsplash.com/photo-1664549761426-6a1cb1032854?auto=format&fit=crop&q=80&w=800',
  },
  // Pearl → photo-1777746195272 (pearl white glowing woman skin)
  {
    title: 'Pearl', category: 'Facials & Clean Up',
    url: 'https://images.unsplash.com/photo-1777746195272-77a83a713025?auto=format&fit=crop&q=80&w=800',
  },
  // Chin (Waxing) → photo-1643684391140 (woman chin waxing)
  {
    title: 'Chin', category: 'Waxing',
    url: 'https://images.unsplash.com/photo-1643684391140-c5056cfd3436?auto=format&fit=crop&q=80&w=800',
  },
  // Lotus → photo-1616435577207 (pink lotus flower water lily)
  {
    title: 'Lotus', category: 'Facials & Clean Up',
    url: 'https://images.unsplash.com/photo-1616435577207-ca90abc6b732?auto=format&fit=crop&q=80&w=800',
  },
  // Oxy → photo-1474557157379 (lotus/water nature — close enough for oxy fresh)
  // Use a different one: photo-1670201203150 from chin search (beauty treatment face)
  {
    title: 'Oxy', category: 'Facials & Clean Up',
    url: 'https://images.unsplash.com/photo-1670201203150-bf8771401590?auto=format&fit=crop&q=80&w=800',
  },
  // Full Arms Massage → photo-1586710743237 (arm massage therapy)
  {
    title: 'Full Arms Massage', category: 'Body Care',
    url: 'https://images.unsplash.com/photo-1586710743237-1eb35c3c881c?auto=format&fit=crop&q=80&w=800',
  },
];

async function main() {
  console.log('🔧 Applying browser-extracted fixes...\n');
  let ok = 0;
  for (const fix of fixes) {
    const { error } = await supabase
      .from('services')
      .update({ image_url: fix.url })
      .eq('title', fix.title)
      .eq('category', fix.category);
    if (error) console.error(`❌ ${fix.title}: ${error.message}`);
    else { console.log(`✅ ${fix.category} › ${fix.title}`); ok++; }
  }
  console.log(`\n🎉 Fixed ${ok}/${fixes.length} services.`);
}
main();
