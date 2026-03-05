'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { useRouter } from 'next/navigation';

import { adminLogin } from '../../../lib/api/admin';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@mome.local');
  const [password, setPassword] = useState('replace-me');
  const [error, setError] = useState('');

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      const result = await adminLogin(email, password);
      window.localStorage.setItem('mome_admin_token', result.token);
      router.push('/admin/events');
    } catch {
      setError('Login failed');
    }
  }

  return (
    <main className="container stack">
      <h1>Admin Login</h1>
      <form className="card stack" onSubmit={onSubmit}>
        <label>
          Email
          <input className="input" onChange={(e) => setEmail(e.target.value)} value={email} />
        </label>
        <label>
          Password
          <input className="input" onChange={(e) => setPassword(e.target.value)} type="password" value={password} />
        </label>
        <button className="button" type="submit">
          Sign In
        </button>
        {error ? <p className="muted">{error}</p> : null}
      </form>
    </main>
  );
}
