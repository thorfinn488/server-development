import React, { useEffect } from 'react';
import axios from 'axios';

const SocialAuth = ({ onSuccess, onPrefill }) => {
  useEffect(() => {
    // Load Google script
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);
    return () => { document.body.removeChild(script); };
  }, []);

  const handleGoogle = async (credential) => {
    try {
      const { data } = await axios.post('/api/auth/google', { idToken: credential });
      if (data.requiresRegistration) {
        onPrefill?.(data.profile);
      } else {
        onSuccess?.(data);
      }
    } catch (e) {
      console.error('Google sign-in failed', e);
    }
  };

  useEffect(() => {
    // Initialize button once script loads
    const interval = setInterval(() => {
      if (window.google && window.google.accounts && window.google.accounts.id) {
        window.google.accounts.id.initialize({
          client_id: process.env.REACT_APP_GOOGLE_CLIENT_ID,
          callback: (response) => handleGoogle(response.credential)
        });
        const el = document.getElementById('googleSignInDiv');
        if (el) {
          window.google.accounts.id.renderButton(el, { theme: 'outline', size: 'large', width: 320 });
          clearInterval(interval);
        }
      }
    }, 200);
    return () => clearInterval(interval);
  }, []);

  // Facebook placeholder: production should integrate FB SDK similarly
  const handleFacebook = () => {
    alert('Facebook login wiring is placeholder. Configure FB SDK/app ID to enable.');
  };

  return (
    <div className="social-buttons">
      <div id="googleSignInDiv" className="w-full"></div>
      <button type="button" onClick={handleFacebook} className="social-btn"><span className="social-icon">f</span> Continue with Facebook</button>
    </div>
  );
};

export default SocialAuth;


