/**
 * Script untuk convert data user dari SQL export ke format JSON
 * untuk migration ke Supabase
 * 
 * Cara pakai:
 * 1. Copy data CSV dari users_export.sql ke file users_data.csv
 * 2. Jalankan: node convert-users-to-json.js
 * 3. Hasil akan tersimpan di users_migration.json
 */

const fs = require('fs');

// Column mapping dari Laravel ke Supabase
const COLUMN_INDEX = {
  id: 0,
  full_name: 1,        // nama_lengkap
  nickname: 2,         // nama_panggilan
  tempat_lahir: 3,
  tanggal_lahir: 4,
  email: 5,
  email_verified_at: 6,
  angkatan: 7,
  nomor_anggota: 8,
  tahun_masuk: 9,
  tahun_keluar: 10,    // tahun_lulus
  alamat: 11,          // alamat_rumah
  provinsi: 12,        // provinsi_rumah
  kota: 13,            // kota_rumah
  phone: 14,           // whatsapp
  telegram_user_id: 15,
  pekerjaan: 16,
  perusahaan: 17,
  alamat_kantor: 18,
  provinsi_kantor: 19,
  kota_kantor: 20,
  nama_usaha: 21,
  bidang_usaha: 22,
  saran: 23,
  facebook: 24,
  instagram: 25,
  linkedin: 26,
  avatar_url: 27,      // foto
  admin_verified_at: 28,
  password: 29,
  remember_token: 30,
  role: 31,
  membership_expiry: 32,
  is_active: 33,
  verification_token: 34,
  created_at: 35,
  updated_at: 36,
  is_admin: 37
};

// Role mapping dari Laravel ke Supabase
const ROLE_MAPPING = {
  'super_admin': 'superadmin',
  'admin_database': 'admin_membership',
  'admin_content': 'admin_content',
  'admin_keuangan': 'finance',
  'member_plus': 'alumni_plus',
  'member_sponsor': 'alumni_plus',
  'member': null,      // default alumni role via trigger
  'unverified': null   // default alumni role via trigger
};

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"' && !inQuotes) {
      inQuotes = true;
    } else if (char === '"' && inQuotes) {
      if (line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = false;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  
  return result;
}

function cleanValue(value) {
  if (!value || value === '\\N' || value === 'NULL' || value === 'null' || value === '') {
    return null;
  }
  // Remove surrounding quotes if present
  if (value.startsWith('"') && value.endsWith('"')) {
    value = value.slice(1, -1);
  }
  return value;
}

function parseInteger(value) {
  const cleaned = cleanValue(value);
  if (!cleaned) return null;
  const parsed = parseInt(cleaned, 10);
  return isNaN(parsed) ? null : parsed;
}

function parseBoolean(value) {
  const cleaned = cleanValue(value);
  return cleaned === '1' || cleaned === 'true';
}

function convertUser(columns) {
  const getValue = (key) => cleanValue(columns[COLUMN_INDEX[key]]);
  const getInt = (key) => parseInteger(columns[COLUMN_INDEX[key]]);
  const getBool = (key) => parseBoolean(columns[COLUMN_INDEX[key]]);
  
  const email = getValue('email');
  const fullName = getValue('full_name');
  
  // Skip invalid entries
  if (!email || !fullName) {
    return null;
  }
  
  // Skip test/dummy emails
  if (email.includes('null@') || email.includes('test@')) {
    console.log(`Skipping test email: ${email}`);
    return null;
  }
  
  const laravelRole = getValue('role') || 'member';
  const isVerified = getValue('admin_verified_at') !== null || getBool('is_active');
  
  // Process avatar URL - keep original filename for manual upload later
  let avatarUrl = getValue('avatar_url');
  if (avatarUrl && avatarUrl.startsWith('fotos/')) {
    // Will be updated after avatar migration
    avatarUrl = avatarUrl; // Keep as-is for reference
  }
  
  return {
    email: email,
    full_name: fullName,
    nickname: getValue('nickname'),
    tempat_lahir: getValue('tempat_lahir'),
    tanggal_lahir: getValue('tanggal_lahir'),
    angkatan: getInt('angkatan'),
    tahun_masuk: getInt('tahun_masuk'),
    tahun_keluar: getInt('tahun_keluar'),
    alamat: getValue('alamat'),
    provinsi: getValue('provinsi'),
    kota: getValue('kota'),
    negara: 'Indonesia', // Default
    domisili: getValue('kota'), // Use kota as domisili
    phone: getValue('phone'),
    pekerjaan: getValue('pekerjaan'),
    perusahaan: getValue('perusahaan'),
    alamat_kantor: getValue('alamat_kantor'),
    nama_usaha: getValue('nama_usaha'),
    bidang_usaha: getValue('bidang_usaha'),
    facebook: getValue('facebook'),
    instagram: getValue('instagram'),
    linkedin: getValue('linkedin'),
    avatar_url: avatarUrl,
    role: laravelRole,
    is_verified: isVerified,
    created_at: getValue('created_at')
  };
}

function convertFile(inputFile, outputFile) {
  console.log(`Reading from: ${inputFile}`);
  
  const content = fs.readFileSync(inputFile, 'utf-8');
  const lines = content.split('\n').filter(line => line.trim());
  
  const users = [];
  const errors = [];
  
  for (let i = 0; i < lines.length; i++) {
    try {
      const columns = parseCSVLine(lines[i]);
      const user = convertUser(columns);
      
      if (user) {
        users.push(user);
        console.log(`✓ Converted: ${user.email} (${user.full_name})`);
      }
    } catch (err) {
      errors.push({ line: i + 1, error: err.message });
      console.error(`✗ Error line ${i + 1}: ${err.message}`);
    }
  }
  
  const output = {
    total: users.length,
    users: users,
    errors: errors
  };
  
  fs.writeFileSync(outputFile, JSON.stringify(output, null, 2));
  
  console.log('\n=== Summary ===');
  console.log(`Total users converted: ${users.length}`);
  console.log(`Errors: ${errors.length}`);
  console.log(`Output saved to: ${outputFile}`);
  
  // Print role distribution
  const roleCounts = {};
  users.forEach(u => {
    roleCounts[u.role] = (roleCounts[u.role] || 0) + 1;
  });
  console.log('\nRole distribution:');
  Object.entries(roleCounts).forEach(([role, count]) => {
    console.log(`  ${role}: ${count}`);
  });
}

// Main execution
const inputFile = process.argv[2] || 'users_data.csv';
const outputFile = process.argv[3] || 'users_migration.json';

if (!fs.existsSync(inputFile)) {
  console.log(`\nUsage: node convert-users-to-json.js [input.csv] [output.json]\n\nSteps:\n1. Copy the data lines from users_export.sql to a file called users_data.csv\n   (exclude the column header line, just the data rows)\n2. Run: node convert-users-to-json.js users_data.csv users_migration.json\n3. The output JSON can be used with the migrate-users edge function\n`);
  process.exit(1);
}

convertFile(inputFile, outputFile);
