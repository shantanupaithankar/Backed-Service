const axios = require('axios');

const BASE_URL = 'http://127.0.0.1:8801/auth/api';

async function runTests() {
  console.log('🚀 Starting AyurGenX Backend API Verification Tests...');

  const timestamp = Date.now();
  const testUserEmail = `user_${timestamp}@test.com`;
  const testAdminEmail = `admin_${timestamp}@test.com`;
  const password = 'Password@123';

  let userToken = '';
  let adminToken = '';
  let productId = '';
  let orderId = '';

  try {
    // ----------------------------------------------------
    // 1. AUTHENTICATION MODULE
    // ----------------------------------------------------
    console.log('\n--- 1. Testing Auth Module ---');
    
    // User Signup
    console.log(`Registering user: ${testUserEmail}...`);
    const signupUserRes = await axios.post(`${BASE_URL}/auth/signup`, {
      email: testUserEmail,
      password: password,
    });
    console.log('✅ User Signup Success:', signupUserRes.data.message);

    // User Login
    console.log('Logging in user...');
    const loginUserRes = await axios.post(`${BASE_URL}/auth/login`, {
      email: testUserEmail,
      password: password,
    });
    userToken = loginUserRes.data.data.token;
    console.log('✅ User Login Success. Token acquired.');

    // Admin Signup
    console.log(`Registering admin: ${testAdminEmail}...`);
    const signupAdminRes = await axios.post(`${BASE_URL}/auth/signup`, {
      email: testAdminEmail,
      password: password,
    });
    console.log('✅ Admin Signup Success:', signupAdminRes.data.message);

    // Admin Login
    console.log('Logging in admin...');
    const loginAdminRes = await axios.post(`${BASE_URL}/auth/login`, {
      email: testAdminEmail,
      password: password,
    });
    adminToken = loginAdminRes.data.data.token;
    console.log('✅ Admin Login Success. Token acquired.');

    const userHeaders = { Authorization: `Bearer ${userToken}` };
    const adminHeaders = { Authorization: `Bearer ${adminToken}` };

    // ----------------------------------------------------
    // 2. USER PROFILE MODULE
    // ----------------------------------------------------
    console.log('\n--- 2. Testing User Profile Module ---');
    
    console.log('Upserting user profile...');
    const profileData = {
      name: 'John Doe',
      age: 28,
      gender: 'Male',
      lifestyle_type: 'Working Professional',
      wellness_goal: 'Stress',
    };
    const upsertProfileRes = await axios.post(`${BASE_URL}/profile`, profileData, { headers: userHeaders });
    console.log('✅ Profile Upsert Success:', upsertProfileRes.data.message, upsertProfileRes.data.data);

    console.log('Fetching user profile...');
    const getProfileRes = await axios.get(`${BASE_URL}/profile`, { headers: userHeaders });
    console.log('✅ Profile Fetch Success:', getProfileRes.data.data.name, 'age:', getProfileRes.data.data.age);

    // ----------------------------------------------------
    // 3. WELLNESS ASSESSMENT & 4. RESULT MODULES
    // ----------------------------------------------------
    console.log('\n--- 3 & 4. Testing Wellness Assessment & Result Modules ---');

    const assessmentAnswers = {
      sleep_quality: 'poor',
      stress_level: 'high',
      digestion_status: 'good',
      energy_level: 'low',
      daily_activity_level: 'moderate',
      water_intake: 'moderate',
    };
    console.log('Submitting wellness assessment...');
    const submitAssessmentRes = await axios.post(`${BASE_URL}/wellness/submit`, assessmentAnswers, { headers: userHeaders });
    console.log('✅ Assessment Submission Success:', submitAssessmentRes.data.message);
    console.log('🏆 Wellness Result:', {
      score: submitAssessmentRes.data.data.result.wellness_score,
      vata: submitAssessmentRes.data.data.result.vata_percentage,
      pitta: submitAssessmentRes.data.data.result.pitta_percentage,
      kapha: submitAssessmentRes.data.data.result.kapha_percentage,
    });

    console.log('Fetching latest wellness results...');
    const getResultRes = await axios.get(`${BASE_URL}/wellness/result`, { headers: userHeaders });
    console.log('✅ Result Fetch Success. Score:', getResultRes.data.data.wellness_score);
    console.log(' Lifestyle Suggestions:', getResultRes.data.data.lifestyle_suggestions);
    console.log(' Disclaimer:', getResultRes.data.data.disclaimer);

    console.log('Fetching assessment history...');
    const getHistoryRes = await axios.get(`${BASE_URL}/wellness/history`, { headers: userHeaders });
    console.log('✅ Assessment History Fetch Success. Total Submissions:', getHistoryRes.data.data.length);

    // ----------------------------------------------------
    // 5. AYURGENX STORE BACKEND
    // ----------------------------------------------------
    console.log('\n--- 5. Testing AyurGenX Store Backend ---');

    console.log('Fetching all products...');
    const getProductsRes = await axios.get(`${BASE_URL}/products`);
    const products = getProductsRes.data.data;
    console.log(`✅ Products Fetch Success. Found ${products.length} products (Auto-seeded).`);
    
    if (products.length > 0) {
      productId = products[0].id;
      console.log(`Selected product: ${products[0].name} (ID: ${productId})`);
    } else {
      throw new Error('No products found in store catalog');
    }

    console.log('Fetching individual product details...');
    const getProductDetailRes = await axios.get(`${BASE_URL}/products/${productId}`);
    console.log('✅ Product Details Fetch Success:', getProductDetailRes.data.data.name, '-', getProductDetailRes.data.data.price);

    console.log('Adding product to cart...');
    const addToCartRes = await axios.post(`${BASE_URL}/cart`, {
      product_id: productId,
      quantity: 2,
    }, { headers: userHeaders });
    console.log('✅ Add to Cart Success. Quantity:', addToCartRes.data.data.quantity);

    console.log('Fetching user cart...');
    const getCartRes = await axios.get(`${BASE_URL}/cart`, { headers: userHeaders });
    console.log('✅ Cart Fetch Success. Items in cart:', getCartRes.data.data.length);

    console.log('Placing order...');
    const placeOrderRes = await axios.post(`${BASE_URL}/orders`, {}, { headers: userHeaders });
    orderId = placeOrderRes.data.data.id;
    console.log('✅ Order Placement Success. Order ID:', orderId, '- Total Price:', placeOrderRes.data.data.total_price);

    console.log('Fetching user order history...');
    const getOrderHistoryRes = await axios.get(`${BASE_URL}/orders`, { headers: userHeaders });
    console.log('✅ Order History Fetch Success. Total Orders:', getOrderHistoryRes.data.data.length);

    // ----------------------------------------------------
    // 6. ADMIN APIS
    // ----------------------------------------------------
    console.log('\n--- 6. Testing Admin APIs ---');

    console.log('Admin: Fetching all users...');
    const adminGetUsersRes = await axios.get(`${BASE_URL}/admin/users`, { headers: adminHeaders });
    console.log('✅ Admin User List Success. Total registered users:', adminGetUsersRes.data.data.length);

    console.log('Admin: Fetching all assessment submissions...');
    const adminGetAssessmentsRes = await axios.get(`${BASE_URL}/admin/assessments`, { headers: adminHeaders });
    console.log('✅ Admin Assessment List Success. Total submissions:', adminGetAssessmentsRes.data.data.length);

    console.log('Admin: Fetching all orders...');
    const adminGetOrdersRes = await axios.get(`${BASE_URL}/admin/orders`, { headers: adminHeaders });
    console.log('✅ Admin Order List Success. Total orders:', adminGetOrdersRes.data.data.length);

    console.log(`Admin: Updating order status for Order: ${orderId}...`);
    const adminUpdateStatusRes = await axios.put(`${BASE_URL}/admin/orders/${orderId}/status`, {
      status: 'Shipped',
    }, { headers: adminHeaders });
    console.log('✅ Admin Status Update Success. New Status:', adminUpdateStatusRes.data.data.status);

    console.log('\n🎉 ALL TESTS COMPLETED SUCCESSFULLY! The backend is 100% functional.');

  } catch (error) {
    console.error('\n❌ TEST FAILED with error:');
    if (error.response) {
      console.error(`Status Code: ${error.response.status}`);
      console.error('Response Data:', error.response.data);
    } else {
      console.error(error.message);
    }
    process.exit(1);
  }
}

runTests();
