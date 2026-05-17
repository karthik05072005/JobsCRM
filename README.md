# JobNexGen CRM

A comprehensive CRM solution for recruitment and staffing agencies.

## Features

- Lead Management
- Client Management  
- Job Postings
- MOU Management
- Revenue Tracking
- Follow-up Management
- Recruiter Management
- Reports & Analytics
- Real-time Alerts

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **UI Framework**: shadcn/ui + Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth)
- **State Management**: React Query + Context API

## Getting Started

### Prerequisites
- Node.js & npm installed
- Supabase project configured

### Installation

```bash
# Clone the repository
git clone <YOUR_GIT_URL>

# Navigate to project directory
cd job-nexus-crm

# Install dependencies
npm install

# Start development server
npm run dev
```

### Environment Setup

1. Copy `.env.example` to `.env`
2. Configure your Supabase credentials:
   ```bash
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

### Database Setup

Run the SQL setup script in your Supabase SQL Editor:

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Navigate to SQL Editor
3. Run the script from `setup-database-safe.sql`

## Project Structure

```
src/
├── components/     # Reusable UI components
├── contexts/      # React contexts (Auth, etc.)
├── hooks/         # Custom React hooks
├── lib/           # Utilities (Supabase client, etc.)
├── pages/         # Page components
│   ├── admin/     # Admin-specific pages
│   └── ...        # Other pages
└── types/         # TypeScript type definitions
```

## Authentication

The system uses phone-based OTP authentication via Supabase:

1. User enters phone number
2. OTP is sent via SMS
3. User verifies OTP to login
4. User profile is created/updated in database

## Deployment

### Production Deployment

1. Build the application:
   ```bash
   npm run build
   ```

2. Deploy to your preferred hosting platform
3. Configure environment variables

### Environment Variables

- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous key

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support and questions, please contact the development team.
