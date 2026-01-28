require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function createBuckets() {
  console.log('Creando buckets en Supabase Storage...\n');

  const buckets = [
    { name: 'product-images', public: true, sizeLimit: 5242880 },  // 5MB
    { name: 'payment-proofs', public: false, sizeLimit: 10485760 }, // 10MB
    { name: 'payment-qr', public: true, sizeLimit: 2097152 }        // 2MB
  ];

  for (const bucket of buckets) {
    const { data, error } = await supabase.storage.createBucket(bucket.name, {
      public: bucket.public,
      fileSizeLimit: bucket.sizeLimit
    });

    if (error) {
      if (error.message.includes('already exists')) {
        console.log(`✓ Bucket "${bucket.name}" ya existe`);
      } else {
        console.log(`✗ Error creando "${bucket.name}": ${error.message}`);
      }
    } else {
      console.log(`✓ Bucket "${bucket.name}" creado (público: ${bucket.public})`);
    }
  }

  console.log('\n¡Proceso completado!');
}

createBuckets().catch(console.error);
