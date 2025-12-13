# Supabase Integration Setup Guide

This guide will help you set up Supabase for the Void financial tracking application.

## 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign in with your GitHub account
4. Click "New Project"
5. Choose your organization
6. Enter project details:
   - **Project Name**: `void-finance-app` (or your preferred name)
   - **Database Password**: Create a strong password
   - **Region**: Choose the closest region to your users
7. Click "Create new project"
8. Wait for the project to be set up (this may take a few minutes)

## 2. Get Project Credentials

1. In your Supabase project dashboard, go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (looks like: `https://your-project-id.supabase.co`)
   - **anon public** API key

## 3. Update Environment Variables

Update your `.env.local` file with your actual Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_actual_supabase_anon_key
```

## 4. Set Up Database Schema

1. In your Supabase project dashboard, go to **SQL Editor**
2. Click "New query"
3. Copy the contents of `supabase-schema.sql` from your project
4. Paste it into the SQL editor
5. Click "Run" to execute the schema

This will create:
- `users` table - for user profiles
- `categories` table - for expense/income categories
- `wallets` table - for user wallets
- `transactions` table - for financial transactions
- Proper indexes and Row Level Security (RLS) policies

## 5. Set Up Authentication (Optional but Recommended)

For production use, you should set up Supabase Auth:

1. In Supabase dashboard, go to **Authentication** → **Settings**
2. Enable email/password authentication
3. Configure your site URL and redirect URLs
4. Update the auth store to use Supabase Auth instead of the custom implementation

## 6. Test the Integration

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Register a new user account
3. Try creating categories, wallets, and transactions
4. Check that data persists across page refreshes

## 7. Verify Data in Supabase

1. In Supabase dashboard, go to **Table Editor**
2. Check that:
   - New users appear in the `users` table
   - Categories appear in the `categories` table
   - Wallets appear in the `wallets` table
   - Transactions appear in the `transactions` table

## Features Implemented

✅ **User Management**: User registration and profiles
✅ **Categories**: Custom expense/income categories with default options
✅ **Wallets**: Multiple wallets with amounts
✅ **Transactions**: Income and expense tracking with categories
✅ **Real-time Sync**: Data automatically syncs with Supabase
✅ **Security**: Row Level Security ensures users only see their own data

## Migration Notes

The app has been migrated from localStorage to Supabase while maintaining:

- Same data structure and types
- Backward compatibility with existing components
- Error handling for failed requests
- Fallback to default data for new users

## Troubleshooting

### Common Issues:

1. **Connection Errors**: Make sure your `.env.local` has the correct Supabase URL and keys
2. **Permission Denied**: Check that RLS policies are properly set up
3. **CORS Errors**: Ensure your website URL is added to allowed origins in Supabase settings

### Debug Mode:

Add console logging to track errors:
```javascript
// In lib/supabaseServices.ts
console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
```

## Production Considerations

1. **Authentication**: Implement proper Supabase Auth instead of the current demo authentication
2. **Error Handling**: Add more comprehensive error handling and user feedback
3. **Validation**: Add client and server-side validation for all data
4. **Performance**: Consider implementing pagination for large datasets
5. **Backup**: Set up regular database backups in Supabase