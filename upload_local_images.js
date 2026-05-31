const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const IMAGES_DIR = path.join(__dirname, 'public', 'images', 'services');
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const BUCKET = 'service-images';

// Map each image file → which service titles it should be assigned to
// Key = filename (without extension, lowercase), Value = array of service titles to match
const IMAGE_TO_SERVICES = {
  // ── Facials ────────────────────────────────────────────────────────────────
  'facial':           ['Green Tea', 'Oxy', 'Aroma Herbal Line'],
  'facial 2':         ['Shahnaz Gold', 'Shahnaz Diamond', 'O2+'],
  'facial 3':         ['Pearl', 'Wine', 'Papaya'],

  // ── Body Massage ───────────────────────────────────────────────────────────
  'body massage':     ['Full Body Massage'],
  'body massage 2':   ['Full Body Polishing'],
  'body massage 3':   ['Body Scrub With Pack'],
  'body massage 4':   ['Full Arms Massage'],

  // ── Head Massage ───────────────────────────────────────────────────────────
  'head massage':     ['Half Legs Massage'],
  'head massage 2':   ['Full Legs Massage'],

  // ── Body Waxing ────────────────────────────────────────────────────────────
  'body waxing':      [
    'Full Arms With Underarms', 'Half Arms', 'Full Legs', 'Half Legs',
    'Stomach & Back', 'Face', 'Underarms', 'Side Locks', 'Chin',
    'Upper Lips', 'Bikni Wax'
  ],

  // ── Manicure ───────────────────────────────────────────────────────────────
  'manicure':         ['Normal Manicure'],
  'manicure 2':       ['Full Pack Manicure'],
  'manicure 3':       ['Normal Manicure'],          // fallback / secondary

  // ── Pedicure ───────────────────────────────────────────────────────────────
  'pedicure 2':       ['Normal Pedicure'],
  'pedicure':         ['Full Pack Padicure'],

  // ── Nail Art ───────────────────────────────────────────────────────────────
  'nail art':         ['Normal Manicure', 'Full Pack Manicure'],
  'nail art 2':       ['Normal Pedicure'],
  'nail art 3':       ['Full Pack Padicure'],

  // ── Keratin / Hair ─────────────────────────────────────────────────────────
  'keratin treatment':['Charcole', 'Lotus', 'Haldi Chandan'],
  'keratin 2':        ['VLCC (Gold)', 'Bridal Glow (Aroma)'],
  'keratin 3':        ['VLCC Diamond'],

  // ── Hair Cut ───────────────────────────────────────────────────────────────
  'hair cut':         ['Charcole'],
  'hair cut 2':       ['O2+'],

  // ── Hair Spa ───────────────────────────────────────────────────────────────
  'hair spa':         ['Aroma Herbal Line'],

  // ── Threading ─────────────────────────────────────────────────────────────
  'threading':        ['Face', 'Chin', 'Upper Lips', 'Side Locks'],

  // ── Makeup ─────────────────────────────────────────────────────────────────
  'makeup':           ['Bridal Glow (Aroma)'],
  'makeup 2':         ['VLCC (Gold)'],
  'makeup 3':         ['VLCC Diamond'],
  'makeup 4':         ['Haldi Chandan'],
  'makeup 5':         ['Shahnaz Gold'],

  // ── Bleach (images.jfif is a general skin/bleach photo) ────────────────────
  'images':           [
    'Face', 'Neck', 'Arms', 'Legs', 'Back', 'Full Body'  // Bleach category
  ],
};

// Priority: if a service appears in multiple mappings, use the FIRST one listed
// Build a final map: service title → best image filename
function buildServiceImageMap(files) {
  // Normalise: strip extension, lowercase
  const filenames = files.map(f => ({ original: f, key: path.basename(f, path.extname(f)).toLowerCase() }));

  // service title → filename
  const serviceMap = {};

  for (const { original, key } of filenames) {
    const targets = IMAGE_TO_SERVICES[key];
    if (!targets) continue;
    for (const title of targets) {
      if (!serviceMap[title]) {          // first-come, first-served
        serviceMap[title] = original;
      }
    }
  }
  return serviceMap;
}

async function getMimeType(filename) {
  const ext = path.extname(filename).toLowerCase();
  const map = {
    '.jpg':  'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.jfif': 'image/jpeg',
    '.png':  'image/png',
    '.webp': 'image/webp',
    '.avif': 'image/avif',
    '.gif':  'image/gif',
  };
  return map[ext] || 'image/jpeg';
}

async function uploadImage(filename) {
  const filePath = path.join(IMAGES_DIR, filename);
  const buffer = fs.readFileSync(filePath);
  const mimeType = await getMimeType(filename);

  // Sanitise: replace spaces with underscores for the storage path
  const storageName = filename.replace(/ /g, '_');

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(storageName, buffer, {
      contentType: mimeType,
      upsert: true,          // overwrite if already exists
    });

  if (error) {
    console.error(`  ❌ Upload failed for "${filename}": ${error.message}`);
    return null;
  }

  // Build public URL
  const publicUrl = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${encodeURIComponent(storageName)}`;
  return publicUrl;
}

async function main() {
  console.log('📂 Reading images from:', IMAGES_DIR);
  const files = fs.readdirSync(IMAGES_DIR).filter(f => !f.startsWith('.'));
  console.log(`   Found ${files.length} images.\n`);

  // Step 1: Build service → filename mapping
  const serviceImageMap = buildServiceImageMap(files);
  console.log('🗺️  Service → Image mapping:');
  for (const [svc, img] of Object.entries(serviceImageMap)) {
    console.log(`   ${svc.padEnd(30)} ← ${img}`);
  }
  console.log();

  // Step 2: Upload all images to Supabase Storage
  console.log('⬆️  Uploading images to Supabase Storage...');
  const uploadedUrls = {};
  for (const file of files) {
    process.stdout.write(`   Uploading "${file}"... `);
    const url = await uploadImage(file);
    if (url) {
      uploadedUrls[path.basename(file, path.extname(file)).toLowerCase()] = url;
      console.log('✅');
    }
  }
  console.log();

  // Step 3: Update DB services with their matched image URLs
  console.log('🔄 Updating service image_url in database...');
  let updated = 0;
  let skipped = 0;

  for (const [serviceTitle, imageFile] of Object.entries(serviceImageMap)) {
    const imageKey = path.basename(imageFile, path.extname(imageFile)).toLowerCase();
    const url = uploadedUrls[imageKey];
    if (!url) {
      console.log(`   ⚠️  No uploaded URL for "${imageFile}", skipping "${serviceTitle}"`);
      skipped++;
      continue;
    }

    const { error } = await supabase
      .from('services')
      .update({ image_url: url })
      .eq('title', serviceTitle);

    if (error) {
      console.error(`   ❌ DB update failed for "${serviceTitle}": ${error.message}`);
    } else {
      console.log(`   ✅ ${serviceTitle}`);
      updated++;
    }
  }

  console.log(`\n🎉 Done! ${updated} services updated, ${skipped} skipped.`);
  console.log(`   All images are now hosted in Supabase Storage (bucket: ${BUCKET}).`);
}

main().catch(console.error);
