# The Boys - Futsal Team Management App

A modern web application for managing futsal teams with position-based voting and team distribution.

## Features

- 🔐 **Google OAuth Authentication** - Secure login with Google accounts
- 🗳️ **Poll System** - Create polls for team position voting
- ⚽ **Position Voting** - Players vote for their preferred positions (Goalkeeper, Defender, Midfielder, Forward)
- 👥 **Team Distribution** - Automatic team formation based on votes
- 🎨 **Modern UI** - Built with shadcn/ui and Tailwind CSS
- 📱 **Mobile Friendly** - Responsive design for all devices
- 🔄 **Real-time Updates** - Live vote tracking and team management

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui
- **Backend**: Supabase (PostgreSQL, Authentication)
- **Authentication**: Google OAuth
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- Google Cloud Console account (for OAuth)

### Installation

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd futsal-app
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Environment Setup**

   - Copy `.env.local.example` to `.env.local`
   - Fill in your Supabase and Google OAuth credentials

4. **Database Setup**

   - Run the SQL schema in your Supabase SQL Editor
   - Enable Google OAuth provider in Supabase Auth settings

5. **Run the development server**

   ```bash
   npm run dev
   ```

6. **Open your browser**
   - Navigate to `http://localhost:3000`

## Environment Variables

Create a `.env.local` file with the following variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GOOGLE_AUTH_CLIENT_ID=your_google_client_id
GOOGLE_AUTH_SECRET=your_google_client_secret
```

## Database Schema

The app uses the following main tables:

- `polls` - Stores poll information
- `votes` - Stores user votes with position preferences
- `users` - User profiles (managed by Supabase Auth)

## Usage

1. **Sign In** - Use Google OAuth to authenticate
2. **Create Poll** - Set up a new poll for team voting
3. **Vote** - Players select their preferred positions
4. **View Teams** - See how teams are distributed based on votes
5. **Manage Teams** - Swap players between teams as needed

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please open an issue in the repository.
