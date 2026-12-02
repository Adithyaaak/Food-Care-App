
import { supabase } from './supabase.js';
console.log("FOOD CARE AUTH JS IS RUNNING");

// Get HTML elements
const signupSection = document.getElementById('signup-section');
const loginSection = document.getElementById('login-section');
const message = document.getElementById('message');

// Display success or error messages
function showMessage(text, isError = false) {
  message.textContent = text;
  message.style.color = isError ? '#B42318' : '#526B4D';
}

// Disable button while processing
function setLoading(button, loading, originalText) {
  button.disabled = loading;
  button.textContent = loading ? 'Please wait...' : originalText;
}

// Switch from signup to login
document.getElementById('show-login').addEventListener('click', () => {
  signupSection.classList.add('hidden');
  loginSection.classList.remove('hidden');
  showMessage('');
});

// Switch from login to signup
document.getElementById('show-signup').addEventListener('click', () => {
  loginSection.classList.add('hidden');
  signupSection.classList.remove('hidden');
  showMessage('');
});

// ===================================
// SIGN UP - CREATE A NEW ACCOUNT
// ===================================

document.getElementById('signup-form').addEventListener('submit', async (event) => {
  event.preventDefault();

  const button = document.getElementById('signup-button');

  const name = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('signup-email').value.trim();
  const password = document.getElementById('signup-password').value;

  if (!name) {
    showMessage('Please enter your name.', true);
    return;
  }

  setLoading(button, true, 'Create account');

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: name
        },
        emailRedirectTo: window.location.origin + '/index.html'
      }
    });

    if (error) {
      showMessage(error.message, true);
      return;
    }

    if (data.session) {
      showMessage('Account created successfully! Opening Food Care...');

      window.location.assign('/index.html');
    } else {
      showMessage(
        'Account created! Please check your email and confirm your address before logging in.'
      );
    }

  } catch (error) {
    showMessage('Something went wrong: ' + error.message, true);

  } finally {
    setLoading(button, false, 'Create account');
  }
});

// ===================================
// LOGIN - EXISTING USERS
// ===================================

document.getElementById('login-form').addEventListener('submit', async (event) => {
  event.preventDefault();

  const button = document.getElementById('login-button');

  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  setLoading(button, true, 'Log in');

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      showMessage(error.message, true);
      return;
    }

    if (data.session) {
      showMessage('Login successful! Opening Food Care...');

      window.location.assign('/index.html');
    }

  } catch (error) {
    showMessage('Something went wrong: ' + error.message, true);

  } finally {
    setLoading(button, false, 'Log in');
  }
});

// ===================================
// RESEND EMAIL CONFIRMATION
// ===================================

document.getElementById('resend-confirmation')
  .addEventListener('click', async () => {
    const button = document.getElementById('resend-confirmation');
    const email = document.getElementById('signup-email').value.trim();

    if (!email) {
      showMessage('Please enter your registered email address.', true);
      return;
    }

    setLoading(button, true, 'Resend confirmation email');

    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: {
          emailRedirectTo: window.location.origin + '/index.html'
        }
      });

      if (error) {
        showMessage(error.message, true);
        return;
      }

      showMessage('Confirmation email sent! Please check your inbox and Spam folder.');

    } catch (error) {
      showMessage('Something went wrong: ' + error.message, true);

    } finally {
      setLoading(button, false, 'Resend confirmation email');
    }
  });

