# Twilio Configuration Checklist

## 🔍 Debugging Steps

Since you have Twilio connected, let's verify the configuration:

### 1. Check Supabase Dashboard
Go to: https://supabase.com/dashboard/project/fvtzpqfeetkgxosevpud/auth/providers

**Verify these settings:**
- ✅ Phone (SMS) provider is **enabled**
- ✅ Provider is set to **Twilio**
- ✅ All required fields are filled:
  - Account SID (starts with "AC")
  - Auth Token (starts with "SK" or is a long string)
  - Twilio Phone Number (E.164 format like +1234567890)
  - Message Template: `Your code is {{ .Code }}`

### 2. Verify Twilio Setup
In your Twilio Console (https://console.twilio.com/):
- ✅ Account is **active** (not trial expired)
- ✅ Phone number is **verified** and can send SMS
- ✅ Geographic permissions allow sending to India (+91)
- ✅ Sufficient account balance

### 3. Test Different Phone Numbers
Try these formats in the app:
1. `6362594342` (should become +916362594342)
2. `+916362594342` (should stay +916362594342)
3. `916362594342` (should become +916362594342)

### 4. Check Console Logs
Open browser console and try sending OTP. Look for:
- 🔵 Phone normalization details
- 🔵 Supabase URL
- 🔴 Error details with status code

### 5. Common 403 Issues

**A. Twilio Credentials Wrong**
```
Error: "Invalid Twilio credentials"
Fix: Re-check Account SID and Auth Token
```

**B. Phone Number Not Verified**
```
Error: "From number is not a valid Twilio number"
Fix: Verify your Twilio phone number can send SMS
```

**C. Geographic Restrictions**
```
Error: "Number is not reachable"
Fix: Enable international SMS in Twilio
```

**D. Supabase Project Issue**
```
Error: "Auth provider not enabled"
Fix: Ensure Phone provider is enabled in Supabase
```

### 6. Quick Test in Twilio Console
1. Go to Twilio Console > Messaging > Try it out
2. Send a test SMS to +916362594342
3. If it works, Twilio is configured correctly

### 7. Alternative Test
If the above doesn't work, try this in browser console:
```javascript
// Copy-paste this in browser console
fetch('https://fvtzpqfeetkgxosevpud.supabase.co/auth/v1/otp', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ2dHpwcWZlZXRrZ3hvc2V2cHVkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgzMDU3MzcsImV4cCI6MjA4Mzg4MTczN30.TL1_NDJXmyWv5XDd_Gghmg_jdQsP23CR9kTHKsJud7o'
  },
  body: JSON.stringify({
    phone: '+916362594342'
  })
}).then(r => r.json()).then(console.log)
```

## 🚀 Next Steps

1. **Refresh your browser** and try sending OTP again
2. **Check console logs** for detailed error information
3. **Verify Twilio configuration** using the checklist above
4. **Share the console error** if it still shows 403

The enhanced debugging will show us exactly what's wrong with the configuration.
