import { useAuth } from '../context/AuthContext.jsx';

export default function Home() {
  const { user, logout } = useAuth();

  return (
    <div style={{ maxWidth: 600, margin: '64px auto', padding: 24 }}>
      <h2>Welcome, {user?.name}</h2>
      <p>Email: {user?.email}</p>
      <button onClick={logout} style={{ marginTop: 16 }}>Logout</button>
    </div>
  );
}


