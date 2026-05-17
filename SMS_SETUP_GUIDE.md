# Production SMS Authentication Setup Guide

## Issue: 403 Forbidden Error
The error occurs because Supabase SMS authentication is not configured in your project.

## Step 1: Configure SMS Provider in Supabase

### Option A: Use Supabase's Built-in SMS (Recommended for Production)
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project: `fvtzpqfeetkgxosevpud`
3. Navigate to **Authentication > Providers**
4. Find **Phone (SMS)** and enable it
5. Configure SMS provider:
   - **Provider**: Twilio (recommended) or MessageBird
   - **Twilio Setup**:
     - Account SID: Get from Twilio console
     - Auth Token: Get from Twilio console
     - Twilio Phone Number: Your Twilio number
     - Template: `Your code is {{ .Code }}`

### Option B: Use Twilio (Most Reliable)
1. Create a [Twilio account](https://www.twilio.com/try-twilio)
2. Get a Twilio phone number
3. Find your Account SID and Auth Token in Twilio Console
4. In Supabase Dashboard > Authentication > Providers > Phone:
   - Enable "Phone (SMS)"
   - Select "Twilio" as provider
   - Enter your Twilio credentials
   - Save configuration

## Step 2: Update Environment Variables (Optional)
Create `.env.local` for production overrides:
```bash
# Twilio Configuration (if using)
VITE_TWILIO_ACCOUNT_SID=your_account_sid
VITE_TWILIO_AUTH_TOKEN=your_auth_token
VITE_TWILIO_PHONE_NUMBER=your_twilio_number
```

## Step 3: Test Configuration
1. After configuring SMS provider, restart your dev server
2. Try sending OTP with a real phone number
3. Check browser console for any remaining errors

## Step 4: Production Considerations

### Security
- Enable rate limiting in Supabase Auth settings
- Use environment variables for all credentials
- Never commit secrets to git

### Cost Management
- SMS costs vary by provider (~$0.05-0.10 per message)
- Set up spending alerts in your SMS provider account
- Monitor usage in Supabase Dashboard

### Alternative: Email Authentication
If SMS is too expensive, switch to email OTP:
1. Enable Email provider in Supabase Auth
2. Update AuthContext to use email instead of phone
3. Update login form to collect email instead of phone

## Step 5: Troubleshooting

### Common Issues:
1. **403 Forbidden**: SMS provider not configured
2. **Invalid Phone Number**: Check E.164 format (+countrycode+number)
3. **Rate Limiting**: Too many OTP requests
4. **Twilio Errors**: Verify credentials and phone number

### Debug Steps:
1. Check Supabase Dashboard > Auth > Providers
2. Verify SMS provider is enabled and configured
3. Check browser console for detailed error messages
4. Test with a verified phone number

## Current Status
✅ Code is production-ready
❌ Supabase SMS provider needs configuration
⚠️  Will work immediately after SMS setup

## Next Steps
1. Configure SMS provider in Supabase Dashboard
2. Test with real phone number
3. Deploy to production with environment variables
