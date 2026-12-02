
import { supabase } from './supabase.js';

async function protectDashboard() {
  const { data, error } = await supabase.auth.getSession();

  if (error || !data.session) {
    window.location.replace('/auth.html');
    return;
  }

  const user = data.session.user;

  console.log('Food Care authenticated successfully!');
  console.log('User email:', user.email);

  // Get the user's profile from Supabase
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError) {
    console.error('Could not load profile:', profileError.message);
    return;
  }

  console.log('Food Care profile:', profile);

  // Save the user's display name for dashboard integration
  window.foodCareUser = {
    id: user.id,
    email: user.email,
    name: profile?.display_name || user.user_metadata?.display_name || 'Food Care User'
  };
}

protectDashboard();

// Redirect only after an actual sign-out event
supabase.auth.onAuthStateChange((event) => {
  if (event === 'SIGNED_OUT') {
    window.location.replace('/auth.html');
  }
});
