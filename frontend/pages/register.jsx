// ============================================================
// pages/register.jsx  –  Registration page with Google OAuth
// ============================================================
import { useState }  from 'react';
import { useRouter } from 'next/router';
import Head          from 'next/head';
import { authService } from '../services/authService';

export default function RegisterPage() {
  const router = useRouter();
  const [form,    setForm   ] = useState({ name:'', email:'', password:'', phone:'' });
  const [error,   setError  ] = useState('');
  const [loading, setLoading] = useState(false);

  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const submit = async () => {
    setError(''); setLoading(true);
    if (!form.name || !form.email || !form.password) { setError('Name, email and password are required.'); setLoading(false); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); setLoading(false); return; }
    try {
      await authService.register(form.name, form.email, form.password, form.phone);
      router.push('/dashboard');
    } catch (e) { setError(e.message); }
    setLoading(false);
  };

  const handleGoogle = () => {
    setError('');
    authService.loginWithGoogle();
  };

  const S = {
    root : { minHeight:'100vh', background:'#060e1d', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'DM Sans','Segoe UI',sans-serif", padding:20 },
    card : { width:'100%', maxWidth:420, background:'#0d1b2e', borderRadius:16, padding:36, border:'1px solid #1e2d45' },
    inp  : { width:'100%', padding:'10px 14px', background:'#091524', border:'1px solid #1e2d45', borderRadius:9, color:'#e2e8f0', fontSize:13, outline:'none', boxSizing:'border-box', fontFamily:'inherit', marginBottom:14 },
    lbl  : { display:'block', fontSize:11, color:'#4a6080', textTransform:'uppercase', letterSpacing:'.7px', marginBottom:5, fontWeight:600 },
    btn  : { width:'100%', padding:'12px', background:'linear-gradient(135deg,#00d4b4,#0891b2)', color:'#fff', border:'none', borderRadius:10, fontSize:14, fontWeight:700, cursor:'pointer', fontFamily:'inherit', marginTop:6 },
    googleBtn: {
      width:'100%', padding:'12px', background:'#fff', color:'#3c4043', border:'1px solid #dadce0',
      borderRadius:10, fontSize:14, fontWeight:600, cursor:'pointer', fontFamily:'inherit',
      display:'flex', alignItems:'center', justifyContent:'center', gap:10, marginBottom:6,
      transition:'background 0.2s, box-shadow 0.2s',
    },
    divider: {
      display:'flex', alignItems:'center', gap:12, margin:'18px 0',
    },
    dividerLine: {
      flex:1, height:1, background:'#1e2d45',
    },
    dividerText: {
      fontSize:11, color:'#4a6080', textTransform:'uppercase', letterSpacing:'.5px', fontWeight:600,
    },
  };

  return (
    <>
      <Head><title>Create Account – MoneyBrain AI</title></Head>
      <div style={S.root}>
        <div style={{position:'fixed',top:'15%',right:'20%',width:400,height:400,background:'radial-gradient(circle,#3b82f612,transparent 70%)',pointerEvents:'none'}}/>

        <div style={{...S.card,position:'relative',zIndex:1}}>
          <div style={{textAlign:'center',marginBottom:28}}>
            <div style={{fontSize:32,color:'#00d4b4'}}>◈</div>
            <div style={{fontSize:24,fontWeight:800,color:'#e2e8f0',letterSpacing:'-0.5px',marginTop:6}}>Create Account</div>
            <div style={{fontSize:13,color:'#4a6080',marginTop:4}}>Start your AI financial journey</div>
          </div>

          {/* Google Sign-Up Button */}
          <button
            onClick={handleGoogle}
            style={S.googleBtn}
            onMouseEnter={e => { e.currentTarget.style.background='#f8f9fa'; e.currentTarget.style.boxShadow='0 1px 3px rgba(0,0,0,0.15)'; }}
            onMouseLeave={e => { e.currentTarget.style.background='#fff'; e.currentTarget.style.boxShadow='none'; }}
          >
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            </svg>
            Sign up with Google
          </button>

          {/* Divider */}
          <div style={S.divider}>
            <div style={S.dividerLine}/>
            <span style={S.dividerText}>or</span>
            <div style={S.dividerLine}/>
          </div>

          {[{k:'name',l:'Full Name',t:'text',ph:'Arjun Sharma'},{k:'email',l:'Email Address',t:'email',ph:'arjun@example.com'},{k:'phone',l:'Phone (optional)',t:'tel',ph:'+91 98765 43210'},{k:'password',l:'Password',t:'password',ph:'Min 6 characters'}].map(fi=>(
            <div key={fi.k}>
              <label style={S.lbl}>{fi.l}</label>
              <input type={fi.t} value={form[fi.k]} onChange={f(fi.k)} placeholder={fi.ph} style={S.inp}/>
            </div>
          ))}

          {error && <div style={{padding:'10px 13px',background:'#ef444418',border:'1px solid #ef444433',borderRadius:8,fontSize:12,color:'#ef4444',marginBottom:12}}>{error}</div>}

          <button onClick={submit} disabled={loading} style={S.btn}>{loading?'Creating account…':'Create Account →'}</button>

          <p style={{textAlign:'center',marginTop:18,fontSize:12,color:'#4a6080'}}>
            Already have an account?{' '}
            <a href="/login" style={{color:'#00d4b4',textDecoration:'none',fontWeight:600}}>Sign in</a>
          </p>
        </div>
      </div>
    </>
  );
}
