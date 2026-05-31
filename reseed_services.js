const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const u = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80&w=800`;

const SERVICES = [
  // ══ FACIALS & CLEAN UP ══════════════════════════════════════════════
  { title: 'Green Tea',          category: 'Facials & Clean Up', description: 'Antioxidant-rich green tea facial for clear, radiant skin',   image_url: u('1556228578-0d85b1a4d571'), variants: [{ type: 'Facial', price: 1200 }, { type: 'Clean-Up', price: 700 }] },
  { title: 'Shahnaz Gold',       category: 'Facials & Clean Up', description: 'Luxurious gold-infused Shahnaz Husain facial for a golden glow', image_url: u('1570172619644-dfd03ed5d881'), variants: [{ type: 'Facial', price: 1200 }, { type: 'Clean-Up', price: 500 }] },
  { title: 'Shahnaz Diamond',    category: 'Facials & Clean Up', description: 'Diamond-grade brightening facial by Shahnaz Husain',          image_url: u('1616394584738-fc6e612e71b9'), variants: [{ type: 'Facial', price: 1500 }, { type: 'Clean-Up', price: 700 }] },
  { title: 'Lotus',              category: 'Facials & Clean Up', description: 'Lotus flower extract facial for hydration and radiance',       image_url: u('1559757148-5c350d0d3c56'), variants: [{ type: 'Facial', price: 1500 }, { type: 'Clean-Up', price: 800 }] },
  { title: 'Oxy',                category: 'Facials & Clean Up', description: 'Oxygen-infused facial to refresh and revitalize your skin',    image_url: u('1515377659622-446ec27b14d2'), variants: [{ type: 'Facial', price: 1000 }, { type: 'Clean-Up', price: 500 }] },
  { title: 'Aroma Herbal Line',  category: 'Facials & Clean Up', description: 'Natural herbal aromatherapy facial for sensitive skin',        image_url: u('1512290923902-8a9f81dc2069'), variants: [{ type: 'Facial', price: 1200 }, { type: 'Clean-Up', price: 700 }] },
  { title: 'O2+',                category: 'Facials & Clean Up', description: 'Advanced O2+ oxygen burst facial for deep pore cleansing',    image_url: u('1573059438096-7bb6b696f8a4'), variants: [{ type: 'Facial', price: 1600 }, { type: 'Clean-Up', price: 800 }] },
  { title: 'Pearl',              category: 'Facials & Clean Up', description: 'Pearl brightening facial for luminous, even-toned skin',       image_url: u('1599305090598-fe179d501227'), variants: [{ type: 'Facial', price: 1000 }, { type: 'Clean-Up', price: 600 }] },
  { title: 'Wine',               category: 'Facials & Clean Up', description: 'Red wine antioxidant facial for youthful, glowing skin',       image_url: u('1580870059635-46487e4c5b36'), variants: [{ type: 'Facial', price: 1200 }, { type: 'Clean-Up', price: 700 }] },
  { title: 'Papaya',             category: 'Facials & Clean Up', description: 'Papaya enzyme facial for natural exfoliation and bright skin',  image_url: u('1608248593828-54b9d0b674b9'), variants: [{ type: 'Facial', price: 1000 }, { type: 'Clean-Up', price: 700 }] },
  { title: 'Charcole',           category: 'Facials & Clean Up', description: 'Activated charcoal deep-pore cleansing facial',               image_url: u('1515378413155-7cfbcbf9742c'), variants: [{ type: 'Facial', price: 1000 }, { type: 'Clean-Up', price: 600 }] },
  { title: 'VLCC (Gold)',        category: 'Facials & Clean Up', description: 'VLCC gold facial for royal skin brightening and anti-ageing',   image_url: u('1522337660859-02fbefca4702'), variants: [{ type: 'Facial', price: 1200 }, { type: 'Clean-Up', price: 600 }] },
  { title: 'Bridal Glow (Aroma)',category: 'Facials & Clean Up', description: 'Aroma bridal glow facial for that perfect pre-wedding radiance',image_url: u('1522335789203-aabd1fc54bc9'), variants: [{ type: 'Facial', price: 1500 }, { type: 'Clean-Up', price: 700 }] },
  { title: 'Haldi Chandan',      category: 'Facials & Clean Up', description: 'Traditional haldi & chandan facial for naturally glowing skin', image_url: u('1556228720-1c2be2484f47'), variants: [{ type: 'Facial', price: 1000 }, { type: 'Clean-Up', price: 500 }] },
  { title: 'VLCC Diamond',       category: 'Facials & Clean Up', description: 'VLCC diamond facial — the ultimate luxury skin treatment',     image_url: u('1610411850106-f6d3381fa24e'), variants: [{ type: 'Facial', price: 1200 }, { type: 'Clean-Up', price: 600 }] },

  // ══ WAXING ══════════════════════════════════════════════════════════
  { title: 'Full Arms With Underarms', category: 'Waxing', description: 'Complete arm & underarm waxing for silky smooth skin', image_url: u('1596178065887-1198b6148b2b'), variants: [{ type: 'Normal Wax', price: 200 }, { type: 'Chocolate Wax', price: 220 }, { type: 'Rica Wax', price: 500 }] },
  { title: 'Half Arms',         category: 'Waxing', description: 'Half arms waxing for smooth, hair-free skin',               image_url: u('1611081395980-df0b4ee99c85'), variants: [{ type: 'Normal Wax', price: 100 }, { type: 'Chocolate Wax', price: 120 }, { type: 'Rica Wax', price: 200 }] },
  { title: 'Full Legs',         category: 'Waxing', description: 'Full leg waxing for long-lasting smoothness',               image_url: u('1600334089321-db9b0edfc6cc'), variants: [{ type: 'Normal Wax', price: 300 }, { type: 'Chocolate Wax', price: 320 }, { type: 'Rica Wax', price: 600 }] },
  { title: 'Half Legs',         category: 'Waxing', description: 'Half leg waxing — quick, smooth, and gentle',               image_url: u('1530633857321-bc4cc78546b3'), variants: [{ type: 'Normal Wax', price: 150 }, { type: 'Chocolate Wax', price: 220 }, { type: 'Rica Wax', price: 300 }] },
  { title: 'Stomach & Back',    category: 'Waxing', description: 'Stomach and back waxing for complete body smoothness',      image_url: u('1590156546946-ce55a12a6a5d'), variants: [{ type: 'Normal Wax', price: 300 }, { type: 'Chocolate Wax', price: 400 }, { type: 'Rica Wax', price: 700 }] },
  { title: 'Face',              category: 'Waxing', description: 'Gentle face waxing for fuzz-free, flawless skin',           image_url: u('1484154218962-a197022b5858'), variants: [{ type: 'Normal Wax', price: 100 }, { type: 'Chocolate Wax', price: 200 }, { type: 'Rica Wax', price: 300 }] },
  { title: 'Underarms',         category: 'Waxing', description: 'Underarm waxing for clean, irritation-free underarms',     image_url: u('1540555700478-4be289fbecef'), variants: [{ type: 'Normal Wax', price: 50 }, { type: 'Chocolate Wax', price: 70 }, { type: 'Rica Wax', price: 100 }] },
  { title: 'Side Locks',        category: 'Waxing', description: 'Sidelock waxing for a neat, clean look',                   image_url: u('1516975080664-ed2fc6a32937'), variants: [{ type: 'Normal Wax', price: 50 }, { type: 'Chocolate Wax', price: 70 }, { type: 'Rica Wax', price: 100 }] },
  { title: 'Chin',              category: 'Waxing', description: 'Precise chin waxing for a defined jawline',                image_url: u('1508214751196-bcfd4ca60f91'), variants: [{ type: 'Normal Wax', price: 50 }, { type: 'Chocolate Wax', price: 70 }, { type: 'Rica Wax', price: 100 }] },
  { title: 'Upper Lips',        category: 'Waxing', description: 'Gentle upper lip waxing for a clean, defined lip line',   image_url: u('1492106087820-71f1a00d2b11'), variants: [{ type: 'Normal Wax', price: 40 }, { type: 'Chocolate Wax', price: 60 }, { type: 'Rica Wax', price: 80 }] },
  { title: 'Bikni Wax',         category: 'Waxing', description: 'Professional bikini waxing with premium wax options',     image_url: u('1559757175-5700dde675bc'), variants: [{ type: 'Normal Wax', price: 700 }, { type: 'Chocolate Wax', price: 800 }, { type: 'Rica Wax', price: 1000 }] },

  // ══ BLEACH ══════════════════════════════════════════════════════════
  { title: 'Face',      category: 'Bleach', description: 'Face bleaching treatment for bright, even complexion',    image_url: u('1571290274554-6a2eaa771e5f'), variants: [{ type: 'Nor.', price: 120 }, { type: 'Oxy.', price: 150 }, { type: 'Olivia', price: 150 }, { type: 'Mango', price: 180 }, { type: 'O3', price: 220 }, { type: 'Wella', price: 250 }] },
  { title: 'Neck',      category: 'Bleach', description: 'Neck bleaching for a uniform skin tone',                  image_url: u('1583416750470-965b2707b355'), variants: [{ type: 'Nor.', price: 120 }, { type: 'Oxy.', price: 150 }, { type: 'Olivia', price: 150 }, { type: 'Mango', price: 150 }, { type: 'O3', price: 200 }, { type: 'Wella', price: 250 }] },
  { title: 'Arms',      category: 'Bleach', description: 'Arms bleaching to lighten and brighten arm skin',         image_url: u('1612349317150-e413f6a5b16d'), variants: [{ type: 'Nor.', price: 250 }, { type: 'Oxy.', price: 300 }, { type: 'Olivia', price: 300 }, { type: 'Mango', price: 300 }, { type: 'O3', price: 350 }, { type: 'Wella', price: 350 }] },
  { title: 'Legs',      category: 'Bleach', description: 'Leg bleaching for smooth, brightened skin on your legs',  image_url: u('1544161515-4af6b1d8e1c6'), variants: [{ type: 'Nor.', price: 300 }, { type: 'Oxy.', price: 350 }, { type: 'Olivia', price: 350 }, { type: 'Mango', price: 350 }, { type: 'O3', price: 400 }, { type: 'Wella', price: 400 }] },
  { title: 'Back',      category: 'Bleach', description: 'Back bleaching for even, glowing back skin',              image_url: u('1598440962369-0268a73a6288'), variants: [{ type: 'Nor.', price: 300 }, { type: 'Oxy.', price: 350 }, { type: 'Olivia', price: 350 }, { type: 'Mango', price: 250 }, { type: 'O3', price: 350 }, { type: 'Wella', price: 350 }] },
  { title: 'Full Body', category: 'Bleach', description: 'Complete full body bleaching for all-over radiance',      image_url: u('1560869713-7d0a29430803'), variants: [{ type: 'Nor.', price: 1000 }, { type: 'Oxy.', price: 1200 }, { type: 'Olivia', price: 1200 }, { type: 'Mango', price: 1500 }, { type: 'O3', price: 1800 }, { type: 'Wella', price: 1800 }] },

  // ══ BODY CARE ═══════════════════════════════════════════════════════
  { title: 'Normal Manicure',    category: 'Body Care', description: 'Classic manicure with nail shaping, cuticle care & polish',       image_url: u('1604654894610-df4909825b0d'), price: 250,  duration: 30 },
  { title: 'Full Pack Manicure', category: 'Body Care', description: 'Luxury manicure with scrub, mask, massage & gel finish',          image_url: u('1630344122661-5ef3b15c2fa9'), price: 400,  duration: 45 },
  { title: 'Normal Pedicure',    category: 'Body Care', description: 'Relaxing pedicure with foot soak, scrub & nail polish',           image_url: u('1519014816548-bf5fe059798b'), price: 300,  duration: 40 },
  { title: 'Full Pack Padicure', category: 'Body Care', description: 'Premium pedicure with scrub, pack, foot massage & gel finish',    image_url: u('1512496015851-a90fb38ba796'), price: 450,  duration: 60 },
  { title: 'Full Arms Massage',  category: 'Body Care', description: 'Relaxing full arms massage to relieve tension and stress',        image_url: u('1467296192-0860e9b9d8e6'), price: 200,  duration: 30 },
  { title: 'Half Legs Massage',  category: 'Body Care', description: 'Soothing half legs massage for tired, aching legs',              image_url: u('1470920676892-0f13cbc38e68'), price: 250,  duration: 30 },
  { title: 'Full Body Massage',  category: 'Body Care', description: 'Full body relaxation massage using aromatic oils',                image_url: u('1611241893603-3c359704e0ee'), price: 1200, duration: 60 },
  { title: 'Full Body Polishing',category: 'Body Care', description: 'Head-to-toe body polishing for silky smooth, glowing skin',      image_url: u('1515377659622-446ec27b14d2'), price: 2500, duration: 90 },
  { title: 'Body Scrub With Pack',category:'Body Care', description: 'Exfoliating body scrub followed by a nourishing body pack',      image_url: u('1519824881-1500cb17555d'), price: 2000, duration: 75 },
  { title: 'Full Legs Massage',  category: 'Body Care', description: 'Complete full legs massage to restore circulation and ease fatigue', image_url: u('1545205597-3d9d02c29597'), price: 500, duration: 45 },
];

async function main() {
  console.log('🗑️  Deleting all existing services...');
  const { error: delErr } = await supabase.from('services').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (delErr) { console.error('Delete failed:', delErr.message); return; }
  console.log('✅ All old services deleted.\n');

  console.log('➕ Inserting new services...');
  let inserted = 0;
  for (const svc of SERVICES) {
    const hasVariants = !!(svc.variants && svc.variants.length > 0);
    const basePrice = hasVariants
      ? Math.min(...svc.variants.map(v => v.price))
      : (svc.price || 0);

    const payload = {
      title:         svc.title,
      category:      svc.category,
      description:   svc.description,
      price:         basePrice,
      duration:      svc.duration || 60,
      image_url:     svc.image_url,
      is_daily_offer: false,
      offer_price:   null,
      variants:      hasVariants ? svc.variants : null,
    };

    const { error } = await supabase.from('services').insert(payload);
    if (error) console.error(`❌ Failed: ${svc.title} — ${error.message}`);
    else { console.log(`✅ ${svc.category} › ${svc.title}`); inserted++; }
  }
  console.log(`\n🎉 Done! ${inserted}/${SERVICES.length} services inserted.`);
}
main();
