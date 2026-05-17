import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import type { User as SupabaseAuthUser } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import {
  normalizePhoneE164,
  getPhoneLookupVariants,
  getAuthPhoneCandidates,
} from '@/lib/phone';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'admin' | 'bdm';
  avatar?: string;
  designation?: string;
  location?: string;
  profileCompleted: boolean;
}

export interface ProfileSetupData {
  name: string;
  email: string;
  designation?: string;
  location?: string;
}

interface DbUserRow {
  id: string;
  name: string | null;
  email: string | null;
  phone: string;
  role: string;
  avatar_url?: string | null;
  designation?: string | null;
  location?: string | null;
  profile_completed?: boolean | null;
  status?: string;
}

const isPlaceholderEmail = (email: string | null | undefined) =>
  !email || email.endsWith('@temp.com');

const isPlaceholderName = (name: string | null | undefined) =>
  !name || name.trim() === '' || name.trim() === 'New User';

export const userNeedsProfileSetup = (row: DbUserRow): boolean => {
  if (row.profile_completed === true) return false;
  if (row.profile_completed === false) return true;
  return isPlaceholderName(row.name) || isPlaceholderEmail(row.email);
};

const mapDbUser = (row: DbUserRow): User => ({
  id: row.id,
  name: row.name?.trim() || '',
  email: row.email?.trim() || '',
  phone: row.phone,
  role: row.role === 'admin' ? 'admin' : 'bdm',
  avatar: row.avatar_url ?? undefined,
  designation: row.designation ?? undefined,
  location: row.location ?? undefined,
  profileCompleted: !userNeedsProfileSetup(row),
});

interface AuthContextType {
  user: User | null;
  login: (phone: string, password: string) => Promise<{ needsSetup: boolean }>;
  signUp: (phone: string, password: string) => Promise<{ needsSetup: boolean }>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitializing: boolean;
  /** @deprecated use needsProfileSetup — kept for compatibility */
  isFirstTimeBDM: boolean;
  needsProfileSetup: boolean;
  completeProfileSetup: (data: ProfileSetupData) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

const AUTH_TIMEOUT_MS = 8_000;

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => {
      setTimeout(() => reject(new Error(`${label} timed out after ${ms / 1000}s`)), ms);
    }),
  ]);
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);

  const findCrmUserByPhone = async (phone: string): Promise<DbUserRow | null> => {
    const variants = getPhoneLookupVariants(phone);
    if (variants.length === 0) return null;

    const { data, error } = await withTimeout(
      supabase.from('users').select('*').in('phone', variants).limit(1),
      AUTH_TIMEOUT_MS,
      'Loading profile'
    );

    if (error) {
      if (error.code === '42P17') {
        throw new Error(
          'Database policy error. Run supabase-phone-password-auth.sql in the Supabase SQL Editor.'
        );
      }
      throw error;
    }

    const row = data?.[0] as DbUserRow | undefined;
    return row ?? null;
  };

  const linkCrmUser = async (
    row: DbUserRow,
    authUser: SupabaseAuthUser,
    canonicalPhone: string
  ): Promise<{ appUser: User; needsSetup: boolean }> => {
    const updates: Record<string, string> = {};
    if (row.phone !== canonicalPhone) updates.phone = canonicalPhone;
    if (!row.auth_user_id && authUser.id) updates.auth_user_id = authUser.id;

    if (Object.keys(updates).length > 0) {
      const { data: updated, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', row.id)
        .select()
        .single();
      if (!error && updated) {
        return {
          appUser: mapDbUser(updated as DbUserRow),
          needsSetup: userNeedsProfileSetup(updated as DbUserRow),
        };
      }
    }

    return {
      appUser: mapDbUser(row),
      needsSetup: userNeedsProfileSetup(row),
    };
  };

  const ensureCrmUser = async (
    authUser: SupabaseAuthUser
  ): Promise<{ appUser: User; needsSetup: boolean }> => {
    const phone = authUser.phone;
    if (!phone) {
      throw new Error('Phone number missing from auth session.');
    }

    const canonicalPhone = normalizePhoneE164(phone) || phone;
    let existing = await findCrmUserByPhone(phone);

    if (existing) {
      return linkCrmUser(existing, authUser, canonicalPhone);
    }

    const { data: created, error: insertError } = await supabase
      .from('users')
      .insert({
        phone: canonicalPhone,
        auth_user_id: authUser.id,
        role: 'bdm',
        status: 'active',
        profile_completed: false,
      })
      .select()
      .single();

    if (insertError?.code === '23505') {
      existing = await findCrmUserByPhone(phone);
      if (existing) {
        return linkCrmUser(existing, authUser, canonicalPhone);
      }
    }

    if (insertError) {
      throw insertError;
    }

    const appUser = mapDbUser(created as DbUserRow);
    return { appUser, needsSetup: true };
  };

  const signInWithPhoneVariants = async (phone: string, password: string) => {
    const candidates = getAuthPhoneCandidates(phone);
    let lastError: { message: string } | null = null;

    for (const candidate of candidates) {
      const { data, error } = await supabase.auth.signInWithPassword({
        phone: candidate,
        password,
      });
      if (!error && data.user) {
        return data;
      }
      if (error) lastError = error;
    }

    throw new Error(
      lastError?.message?.toLowerCase().includes('invalid')
        ? 'Invalid phone number or password.'
        : lastError?.message || 'Sign in failed.'
    );
  };

  const hydrateFromSession = async (authUser: SupabaseAuthUser | null) => {
    if (!authUser?.phone) {
      setUser(null);
      setNeedsSetup(false);
      return;
    }

    try {
      const { appUser, needsSetup: setupRequired } = await ensureCrmUser(authUser);
      setUser(appUser);
      setNeedsSetup(setupRequired);
    } catch (err) {
      console.error('Failed to load CRM profile:', err);
      setUser(null);
      setNeedsSetup(false);
    }
  };

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const {
          data: { session },
        } = await withTimeout(supabase.auth.getSession(), AUTH_TIMEOUT_MS, 'Auth check');

        if (!mounted) return;

        const authUser = session?.user ?? null;

        if (authUser?.phone) {
          // Load CRM profile in background — do not block the login screen
          hydrateFromSession(authUser).catch((err) => {
            console.error('Profile load failed:', err);
            setUser(null);
            setNeedsSetup(false);
          });
        } else {
          if (authUser) {
            // Stale email/other session from old auth — clear it
            await supabase.auth.signOut();
          }
          setUser(null);
          setNeedsSetup(false);
        }
      } catch (err) {
        console.warn('Auth initialization:', err);
        if (mounted) {
          setUser(null);
          setNeedsSetup(false);
        }
      } finally {
        if (mounted) setIsInitializing(false);
      }
    };

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted || event === 'INITIAL_SESSION') return;

      const authUser = session?.user ?? null;
      if (authUser?.phone) {
        hydrateFromSession(authUser).catch(console.error);
      } else {
        setUser(null);
        setNeedsSetup(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const authenticate = async (
    phone: string,
    password: string,
    mode: 'login' | 'signup'
  ): Promise<{ needsSetup: boolean }> => {
    const normalizedPhone = normalizePhoneE164(phone);
    if (!normalizedPhone) {
      throw new Error('Enter a valid phone number (10 digits for India).');
    }
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }

    setIsLoading(true);
    try {
      let authUser: SupabaseAuthUser | null = null;

      if (mode === 'login') {
        const loginData = await signInWithPhoneVariants(phone, password);
        authUser = loginData.user;
      } else {
        const { data: signUpData, error } = await supabase.auth.signUp({
          phone: normalizedPhone,
          password,
        });
        if (error) {
          const msg = error.message.toLowerCase();
          if (msg.includes('already') || msg.includes('registered')) {
            throw new Error('This phone is already registered. Use Sign in instead.');
          }
          throw new Error(error.message);
        }
        if (!signUpData.user) {
          throw new Error('Sign up failed. Please try again.');
        }
        if (!signUpData.session) {
          throw new Error(
            'Account created. Turn off phone confirmation in Supabase (Auth → Phone), or verify SMS, then sign in.'
          );
        }
        authUser = signUpData.user;
      }

      if (!authUser) {
        throw new Error('Authentication failed. Please try again.');
      }

      const { appUser, needsSetup: setupRequired } = await ensureCrmUser(authUser);
      setUser(appUser);
      setNeedsSetup(setupRequired);
      return { needsSetup: setupRequired };
    } finally {
      setIsLoading(false);
    }
  };

  const login = (phone: string, password: string) =>
    authenticate(phone, password, 'login');

  const signUp = (phone: string, password: string) =>
    authenticate(phone, password, 'signup');

  const completeProfileSetup = async (data: ProfileSetupData): Promise<boolean> => {
    if (!user) return false;

    const name = data.name.trim();
    const email = data.email.trim().toLowerCase();

    if (!name) throw new Error('Name is required.');
    if (!email || !email.includes('@')) throw new Error('Enter a valid email address.');

    setIsLoading(true);
    try {
      const { data: updated, error } = await supabase
        .from('users')
        .update({
          name,
          email,
          designation: data.designation?.trim() || null,
          location: data.location?.trim() || null,
          profile_completed: true,
        })
        .eq('id', user.id)
        .select()
        .single();

      if (error) throw error;

      const appUser = mapDbUser(updated as DbUserRow);
      setUser(appUser);
      setNeedsSetup(false);
      return true;
    } catch (err) {
      console.error('Profile setup error:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setNeedsSetup(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        signUp,
        logout,
        isAuthenticated: !!user,
        isLoading,
        isInitializing,
        isFirstTimeBDM: needsSetup,
        needsProfileSetup: needsSetup,
        completeProfileSetup,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
