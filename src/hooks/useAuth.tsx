import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase, Profile } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ data?: { user: User | null; session: Session | null }; error?: any }>;
  signUp: (email: string, password: string, name: string) => Promise<{ user?: User | null; error?: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) console.error('Error getting session:', error);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id, session.user.email);
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session);
        setUser(session?.user ?? null);
        if (session?.user) {
          fetchProfile(session.user.id, session.user.email);
        } else {
          setProfile(null);
          setLoading(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId: string, userEmail?: string) => {
    try {
      console.log('Fetching profile for user:', userId);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          console.log('No profile found, creating one for user:', userId);
          const { error: createError } = await supabase.rpc('create_user_profile', {
            user_id: userId,
            user_name: user?.user_metadata?.name || 'User',
            user_email: userEmail || 'unknown@example.com',
          });

          if (createError) {
            console.error('Error creating profile:', createError);
            throw createError;
          }

          const { data: newProfile, error: fetchError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();

          if (fetchError) {
            console.error('Error fetching new profile:', fetchError);
            throw fetchError;
          }
          console.log('Profile created and fetched:', newProfile);
          setProfile(newProfile);
        } else {
          console.error('Profile fetch error:', error);
          throw error;
        }
      } else {
        console.log('Profile fetched:', data);
        setProfile(data);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    console.log('signIn response:', { data, error });
    return { data, error };
  };

  const signUp = async (email: string, password: string, name: string) => {
    try {
      console.log('Signing up with:', { email, name });
      const { data: { user }, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name: name.trim() || 'User' }, // Ensure name is trimmed and not empty
        },
      });

      if (error) {
        console.error('Sign-up error:', error);
        return { error };
      }

      if (user) {
        console.log('User signed up:', user.id);
        await new Promise(resolve => setTimeout(resolve, 1000));
        await fetchProfile(user.id, email);
      }
      return { user, error: null };
    } catch (error) {
      console.error('Unexpected sign-up error:', error);
      return { error };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      signIn,
      signUp,
      signOut,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}