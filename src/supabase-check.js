
import { supabase } from './supabase.js';

async function testSupabaseConnection() {
  const { data, error } = await supabase
    .from('profiles')
    .select('id')
    .limit(1);

  if (error) {
    console.error('Supabase connection test failed:', error.message);
    return;
  }

  console.log('Food Care connected to Supabase successfully!');
  console.log('Profiles returned:', data);
}

testSupabaseConnection();
