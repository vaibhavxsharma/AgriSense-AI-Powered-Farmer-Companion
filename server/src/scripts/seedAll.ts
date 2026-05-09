// server/src/scripts/seedAll.ts
// Comprehensive seed script that populates realistic demo data.
import { prisma } from '../config/database';
import bcrypt from 'bcryptjs';

async function main() {
  console.log('[seed] Starting comprehensive data seed...\n');

  // ── 1. Users with location data ──
  const users = [
    { phone_number: '+911234567890', name: 'Ramesh Kumar', state: 'Uttar Pradesh', city: 'Lucknow', constituency: 'Lucknow Central', pin_code: '226001', language_preference: 'hi' },
    { phone_number: '+919876543210', name: 'Priya Devi', state: 'Kerala', city: 'Thrissur', constituency: 'Thrissur', pin_code: '680001', language_preference: 'ml' },
    { phone_number: '+919988776655', name: 'Sukhwinder Singh', state: 'Punjab', city: 'Amritsar', constituency: 'Amritsar North', pin_code: '143001', language_preference: 'en' },
    { phone_number: '+918877665544', name: 'Lakshmi Narayan', state: 'Kerala', city: 'Kochi', constituency: 'Kochi', pin_code: '682001', language_preference: 'ml' },
    { phone_number: '+917766554433', name: 'Arvind Patel', state: 'Uttar Pradesh', city: 'Varanasi', constituency: 'Varanasi South', pin_code: '221001', language_preference: 'hi' },
    { phone_number: '+916655443322', name: 'Gurpreet Kaur', state: 'Punjab', city: 'Ludhiana', constituency: 'Ludhiana West', pin_code: '141001', language_preference: 'en' },
    { phone_number: '+915544332211', name: 'Anil Sharma', state: 'Uttar Pradesh', city: 'Agra', constituency: 'Agra Rural', pin_code: '282001', language_preference: 'hi' },
    { phone_number: '+914433221100', name: 'Meena Kumari', state: 'Kerala', city: 'Kozhikode', constituency: 'Kozhikode', pin_code: '673001', language_preference: 'ml' },
  ];

  const createdUsers: any[] = [];
  for (const u of users) {
    const existing = await prisma.user.findUnique({ where: { phone_number: u.phone_number } });
    if (existing) {
      // Update with location data if missing
      const updated = await prisma.user.update({
        where: { phone_number: u.phone_number },
        data: { name: u.name, state: u.state, city: u.city, constituency: u.constituency, pin_code: u.pin_code, language_preference: u.language_preference },
      });
      createdUsers.push(updated);
      console.log(`  [user] Updated: ${u.name} (${u.phone_number})`);
    } else {
      const created = await prisma.user.create({ data: u });
      createdUsers.push(created);
      console.log(`  [user] Created: ${u.name} (${u.phone_number})`);
    }
  }

  // ── 2. Admin ──
  const adminEmail = 'admin@krishi.gov.in';
  const existingAdmin = await prisma.admin.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const password_hash = await bcrypt.hash('admin123', 10);
    await prisma.admin.create({ data: { email: adminEmail, password_hash, name: 'Govt Admin', role: 'admin' } });
    console.log(`  [admin] Created: ${adminEmail}`);
  } else {
    console.log(`  [admin] Already exists: ${adminEmail}`);
  }

  // ── 3. Farms (with geo coordinates) ──
  const farmData = [
    { userId: 0, farm_name: 'Ramesh Wheat Farm', area_acres: '3.50', location_lat: '26.8467', location_lon: '80.9462', soil_type: 'Alluvial', irrigation_source: 'Tube-well', village: 'Sarojini Nagar', district: 'Lucknow', state: 'Uttar Pradesh' },
    { userId: 0, farm_name: 'Ramesh Rice Paddy', area_acres: '2.00', location_lat: '26.8500', location_lon: '80.9500', soil_type: 'Clay', irrigation_source: 'Canal', village: 'Chinhat', district: 'Lucknow', state: 'Uttar Pradesh' },
    { userId: 1, farm_name: 'Priya Coconut Farm', area_acres: '1.75', location_lat: '10.5276', location_lon: '76.2144', soil_type: 'Laterite', irrigation_source: 'Rain-fed', village: 'Irinjalakuda', district: 'Thrissur', state: 'Kerala' },
    { userId: 2, farm_name: 'Sukhwinder Wheat Farm', area_acres: '5.00', location_lat: '31.6340', location_lon: '74.8723', soil_type: 'Loamy', irrigation_source: 'Canal', village: 'Ajnala', district: 'Amritsar', state: 'Punjab' },
    { userId: 3, farm_name: 'Lakshmi Spice Garden', area_acres: '0.80', location_lat: '9.9312', location_lon: '76.2673', soil_type: 'Red Soil', irrigation_source: 'Well', village: 'Edappally', district: 'Ernakulam', state: 'Kerala' },
    { userId: 4, farm_name: 'Arvind Sugarcane Field', area_acres: '4.00', location_lat: '25.3176', location_lon: '82.9739', soil_type: 'Alluvial', irrigation_source: 'Tube-well', village: 'Ramnagar', district: 'Varanasi', state: 'Uttar Pradesh' },
    { userId: 5, farm_name: 'Gurpreet Rice Farm', area_acres: '3.00', location_lat: '30.9010', location_lon: '75.8573', soil_type: 'Loamy', irrigation_source: 'Canal', village: 'Jagraon', district: 'Ludhiana', state: 'Punjab' },
    { userId: 6, farm_name: 'Anil Potato Farm', area_acres: '2.50', location_lat: '27.1767', location_lon: '78.0081', soil_type: 'Sandy Loam', irrigation_source: 'Tube-well', village: 'Fatehabad', district: 'Agra', state: 'Uttar Pradesh' },
    { userId: 7, farm_name: 'Meena Banana Plantation', area_acres: '1.20', location_lat: '11.2588', location_lon: '75.7804', soil_type: 'Laterite', irrigation_source: 'Well', village: 'Beypore', district: 'Kozhikode', state: 'Kerala' },
  ];

  // Delete old farms and recreate
  for (const u of createdUsers) {
    await prisma.farm.deleteMany({ where: { user_id: u.id } });
  }

  const createdFarms: any[] = [];
  for (const f of farmData) {
    const user = createdUsers[f.userId];
    const farm = await prisma.farm.create({
      data: {
        user_id: user.id,
        farm_name: f.farm_name,
        area_acres: f.area_acres,
        location_lat: f.location_lat,
        location_lon: f.location_lon,
        soil_type: f.soil_type,
        irrigation_source: f.irrigation_source,
        village: f.village,
        district: f.district,
        state: f.state,
      },
    });
    createdFarms.push(farm);
    console.log(`  [farm] Created: ${f.farm_name}`);
  }

  // ── 4. Crop cycles ──
  const crops = [
    { farmIdx: 0, crop_name: 'Wheat', variety: 'HD-2967', stage: 'vegetative', status: 'active' },
    { farmIdx: 1, crop_name: 'Rice', variety: 'Pusa Basmati', stage: 'sowing', status: 'active' },
    { farmIdx: 2, crop_name: 'Coconut', variety: 'West Coast Tall', stage: 'flowering', status: 'active' },
    { farmIdx: 3, crop_name: 'Wheat', variety: 'PBW-343', stage: 'harvesting', status: 'active' },
    { farmIdx: 4, crop_name: 'Black Pepper', variety: 'Panniyur-1', stage: 'vegetative', status: 'active' },
    { farmIdx: 5, crop_name: 'Sugarcane', variety: 'Co-0238', stage: 'vegetative', status: 'active' },
    { farmIdx: 6, crop_name: 'Rice', variety: 'PR-126', stage: 'sowing', status: 'active' },
    { farmIdx: 7, crop_name: 'Potato', variety: 'Kufri Bahar', stage: 'pre-sowing', status: 'active' },
    { farmIdx: 8, crop_name: 'Banana', variety: 'Grand Naine', stage: 'flowering', status: 'active' },
  ];

  for (const c of crops) {
    await prisma.cropCycle.create({
      data: {
        farm_id: createdFarms[c.farmIdx].id,
        crop_name: c.crop_name,
        variety: c.variety,
        stage: c.stage,
        sowing_date: new Date(Date.now() - Math.floor(Math.random() * 90) * 86400000),
        status: c.status,
      },
    });
    console.log(`  [crop] Created: ${c.crop_name} on ${farmData[c.farmIdx].farm_name}`);
  }

  // ── 5. Farm metrics ──
  const metricsData = [
    { farmIdx: 0, yield_forecast: 72, pest_risk: 'Low', water_requirement: 'Medium' },
    { farmIdx: 1, yield_forecast: 65, pest_risk: 'Medium', water_requirement: 'High' },
    { farmIdx: 2, yield_forecast: 80, pest_risk: 'Low', water_requirement: 'Low' },
    { farmIdx: 3, yield_forecast: 90, pest_risk: 'Low', water_requirement: 'Medium' },
    { farmIdx: 4, yield_forecast: 55, pest_risk: 'High', water_requirement: 'Medium' },
    { farmIdx: 5, yield_forecast: 78, pest_risk: 'Medium', water_requirement: 'High' },
    { farmIdx: 6, yield_forecast: 60, pest_risk: 'Medium', water_requirement: 'High' },
    { farmIdx: 7, yield_forecast: 85, pest_risk: 'Low', water_requirement: 'Low' },
    { farmIdx: 8, yield_forecast: 70, pest_risk: 'Medium', water_requirement: 'Medium' },
  ];

  for (const m of metricsData) {
    await prisma.farmMetrics.create({
      data: { farm_id: createdFarms[m.farmIdx].id, yield_forecast: m.yield_forecast, pest_risk: m.pest_risk, water_requirement: m.water_requirement },
    });
    console.log(`  [metrics] Created for: ${farmData[m.farmIdx].farm_name}`);
  }

  // ── 6. Tasks ──
  const taskData = [
    { farmIdx: 0, title: 'Apply urea fertilizer', status: 'pending' },
    { farmIdx: 0, title: 'Check soil moisture', status: 'done' },
    { farmIdx: 1, title: 'Prepare nursery beds', status: 'pending' },
    { farmIdx: 3, title: 'Arrange harvesting labor', status: 'pending' },
    { farmIdx: 4, title: 'Spray neem oil for pest control', status: 'pending' },
    { farmIdx: 5, title: 'Schedule irrigation', status: 'done' },
    { farmIdx: 6, title: 'Order PR-126 seeds', status: 'done' },
    { farmIdx: 7, title: 'Prepare seed beds for potato', status: 'pending' },
    { farmIdx: 8, title: 'Apply potash fertilizer', status: 'pending' },
  ];

  for (const t of taskData) {
    await prisma.task.create({
      data: {
        farm_id: createdFarms[t.farmIdx].id,
        title: t.title,
        status: t.status,
        completed_at: t.status === 'done' ? new Date() : undefined,
      },
    });
    console.log(`  [task] Created: ${t.title}`);
  }

  // ── 7. Schemes ──
  const schemes = [
    { title: 'PM-KISAN', description: 'Income support of ₹6,000/year to farmer families', eligibility: 'All small and marginal farmers', link: 'https://pmkisan.gov.in', target_state: 'Uttar Pradesh' },
    { title: 'Kisan Credit Card', description: 'Short-term credit for crop production', eligibility: 'Farmers, fishermen, animal husbandry', link: 'https://www.india.gov.in', target_state: 'Punjab' },
    { title: 'RKVY - Rashtriya Krishi Vikas Yojana', description: 'Incentivise states to increase investment in agriculture', eligibility: 'State governments and farmer cooperatives', link: 'https://rkvy.nic.in' },
    { title: 'Kerala Karshaka Kshemanidhi', description: 'Welfare fund for farmers in Kerala', eligibility: 'All registered farmers in Kerala', link: 'https://kerala.gov.in', target_state: 'Kerala' },
  ];

  for (const s of schemes) {
    const exists = await prisma.scheme.findFirst({ where: { title: s.title } });
    if (!exists) {
      await prisma.scheme.create({ data: s });
      console.log(`  [scheme] Created: ${s.title}`);
    }
  }

  // ── 8. Grievances ──
  const grievances = [
    { userId: 0, title: 'Water supply disruption', description: 'Canal water supply has been disrupted for 2 weeks in Sarojini Nagar.', category: 'irrigation', status: 'open' },
    { userId: 2, title: 'Delayed fertilizer delivery', description: 'Urea ordered 3 weeks ago through cooperative still not delivered.', category: 'supply', status: 'in_progress' },
    { userId: 4, title: 'Pest damage to sugarcane', description: 'Severe termite damage in my sugarcane field, need urgent assistance.', category: 'pest', status: 'open' },
  ];

  for (const g of grievances) {
    const user = createdUsers[g.userId];
    await prisma.grievance.create({
      data: { user_id: user.id, title: g.title, description: g.description, category: g.category, status: g.status },
    });
    console.log(`  [grievance] Created: ${g.title}`);
  }

  // ── 9. Alerts ──
  const alerts = [
    { userId: 0, alert_type: 'weather', content_key: 'heavy_rain_alert', content_text: 'Heavy rainfall expected in Lucknow district for the next 48 hours.' },
    { userId: 2, alert_type: 'pest', content_key: 'aphid_warning', content_text: 'High risk of aphid infestation in wheat crops in Amritsar region.' },
    { userId: 1, alert_type: 'scheme', content_key: 'new_scheme', content_text: 'New Kerala state subsidy for organic farming is now open for applications.' },
    { userId: 4, alert_type: 'market', content_key: 'price_drop', content_text: 'Sugarcane MSP has been revised upward by ₹5/quintal for the current season.' },
  ];

  for (const a of alerts) {
    const user = createdUsers[a.userId];
    await prisma.alert.create({
      data: { user_id: user.id, alert_type: a.alert_type, content_key: a.content_key, content_text: a.content_text },
    });
    console.log(`  [alert] Created: ${a.content_key}`);
  }

  console.log('\n[seed] ✅ All data seeded successfully!');
  console.log('\n--- LOGIN CREDENTIALS ---');
  console.log('Farmer (OTP): Phone +911234567890, OTP: 000000');
  console.log('Farmer (Password): Phone +911234567890, Password: (not set, use OTP)');
  console.log('Admin: admin@krishi.gov.in / admin123');
  console.log('-------------------------');
}

main()
  .catch((e) => { console.error('[seed] FAILED:', e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
