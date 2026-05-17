// Test function to verify SMS configuration
// Run this in browser console to debug

const testSMSConfig = async () => {
  const { supabase } = await import('./src/lib/supabase.js');
  
  console.log('🧪 Testing SMS Configuration...');
  console.log('Supabase URL:', import.meta.env.VITE_SUPABASE_URL);
  
  // Test with a known good format
  const testPhone = '+916362594342';
  console.log('🧪 Testing with phone:', testPhone);
  
  try {
    const { data, error } = await supabase.auth.signInWithOtp({
      phone: testPhone
    });
    
    console.log('🧪 Result:', { data, error });
    
    if (error) {
      console.error('🧪 Error Details:', {
        status: error.status,
        message: error.message,
        code: error.code
      });
    }
  } catch (err) {
    console.error('🧪 Exception:', err);
  }
};

// Run in console: testSMSConfig()
