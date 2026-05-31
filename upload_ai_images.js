const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const uploads = [
  {
    localPath: '/Users/tusharrr0302/.gemini/antigravity/brain/39432a32-8a4b-4312-88cf-c9d3ae1ce488/arms_bleach_service_1779134771918.png',
    storagePath: 'services/arms_bleach.png',
    title: 'Arms',
    category: 'Bleach',
  },
  {
    localPath: '/Users/tusharrr0302/.gemini/antigravity/brain/39432a32-8a4b-4312-88cf-c9d3ae1ce488/normal_manicure_service_1779134790609.png',
    storagePath: 'services/normal_manicure.png',
    title: 'Normal Manicure',
    category: 'Body Care',
  },
  {
    localPath: '/Users/tusharrr0302/.gemini/antigravity/brain/39432a32-8a4b-4312-88cf-c9d3ae1ce488/neck_bleach_service_1779134803646.png',
    storagePath: 'services/neck_bleach.png',
    title: 'Neck',
    category: 'Bleach',
  },
];

async function main() {
  console.log('📤 Uploading AI-generated images to Supabase Storage...\n');

  for (const item of uploads) {
    const fileBuffer = fs.readFileSync(item.localPath);

    // Upload to Supabase Storage
    const { error: upErr } = await supabase.storage
      .from('service-images')
      .upload(item.storagePath, fileBuffer, { contentType: 'image/png', upsert: true });

    if (upErr) { console.error(`❌ Upload failed for ${item.title}:`, upErr.message); continue; }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('service-images')
      .getPublicUrl(item.storagePath);

    const publicUrl = urlData.publicUrl;
    console.log(`✅ Uploaded: ${item.title} → ${publicUrl}`);

    // Update DB
    const { error: dbErr } = await supabase
      .from('services')
      .update({ image_url: publicUrl })
      .eq('title', item.title)
      .eq('category', item.category);

    if (dbErr) console.error(`❌ DB update failed for ${item.title}:`, dbErr.message);
    else console.log(`   ✅ DB updated: ${item.category} › ${item.title}\n`);
  }

  console.log('🎉 All done!');
}
main();
