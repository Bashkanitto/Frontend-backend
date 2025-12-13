import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { dataService } from '@/lib/data-service';

export async function POST(req: Request) {
  const { email, password, username } = await req.json();

  try {
    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { username } },
    });

    if (signUpError) {
      let errorMessage = signUpError.message;

      // Provide more helpful error messages for common issues
      if (errorMessage.includes('Email address') && errorMessage.includes('invalid')) {
        errorMessage = `Email "${email}" is not valid. Please use a real email address.`;
      } else if (errorMessage.includes('User already registered')) {
        errorMessage = 'This email is already registered. Try logging in instead.';
      } else if (errorMessage.includes('Password should be at least')) {
        errorMessage = 'Password must be at least 6 characters long.';
      }

      return NextResponse.json({ success: false, error: errorMessage });
    }

    // Логиним сразу после signup
    const { data: signInData, error: signInError } =
      await supabase.auth.signInWithPassword({ email, password });

    if (signInError) {
      let errorMessage = signInError.message;

      if (errorMessage.includes('Invalid login credentials')) {
        errorMessage = 'Account created but login failed. Please try logging in manually.';
      }

      return NextResponse.json({ success: false, error: errorMessage });
    }

  const user = signInData.user;

    // Create user record in database if it doesn't exist
    try {
      const existingUser = await dataService.getUserById(user.id);

      if (!existingUser) {
        await dataService.createUser({
          id: user.id,
          username: user.user_metadata?.username || username,
          email: user.email!,
          created_at: user.created_at,
        });
      }
    } catch (dbError) {
      console.error('Error creating user record:', dbError);
      // Continue with authentication even if user record creation fails
    }

    // Формируем структуру для void-auth-storage cookie
    const authStorage = {
      state: {
        user: {
          id: user.id,
          username: user.user_metadata?.username || username,
          email: user.email,
          createdAt: user.created_at,
        },
        isAuthenticated: true,
      },
      version: 0,
    };

    const res = NextResponse.json({ success: true, user: signInData.user });

    // Устанавливаем Supabase токены
    res.cookies.set('sb-access-token', signInData.session?.access_token || '', {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
    });

    res.cookies.set('sb-refresh-token', signInData.session?.refresh_token || '', {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30,
    });

    // Устанавливаем void-auth-storage cookie
    res.cookies.set('void-auth-storage', JSON.stringify(authStorage), {
      path: '/',
      httpOnly: false, // Должно быть доступно на клиенте
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30,
    });

    return res;
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json({
      success: false,
      error: 'An unexpected error occurred. Please try again.'
    });
  }
}
