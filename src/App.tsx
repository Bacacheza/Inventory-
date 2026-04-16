import React, { useEffect, useState } from 'react';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  doc, 
  serverTimestamp, 
  query, 
  orderBy,
  setDoc,
  getDoc
} from 'firebase/firestore';
import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { 
  Key, 
  ShoppingCart, 
  Package, 
  Users, 
  LogOut, 
  Plus, 
  Search, 
  TrendingUp, 
  AlertCircle,
  ChevronRight,
  Shield,
  History
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auth, db } from './firebase';
import { AuthProvider, useAuth } from './AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { cn, formatMZN } from './lib/utils';

// --- Types ---
interface KeyItem {
  id: string;
  brand: string;
  model: string;
  type: 'blade' | 'smart_key' | 'remote' | 'transponder';
  reference: string;
  stock: number;
  price: number;
  imageUrl?: string;
}

interface Sale {
  id: string;
  itemId: string;
  itemName: string;
  quantity: number;
  totalAmount: number;
  sellerId: string;
  sellerName: string;
  timestamp: any;
}

// --- Components ---

function Login() {
  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists()) {
        await setDoc(userRef, {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          role: user.email === 'antonio.bacacheza@gmail.com' ? 'admin' : 'sales',
          createdAt: serverTimestamp()
        });
      }
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card p-12 rounded-[2rem] shadow-2xl max-w-md w-full text-center border border-border"
      >
        <div className="w-20 h-20 bg-accent rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-lg">
          <Key className="text-white w-10 h-10" />
        </div>
        <h1 className="text-4xl font-bold mb-4 tracking-tight text-text-primary">KeyMaster Pro</h1>
        <p className="text-text-secondary mb-10">Professional Warehouse & Sales Management for Mozambique</p>
        <button
          onClick={handleLogin}
          className="w-full bg-accent text-white py-4 rounded-2xl font-semibold flex items-center justify-center gap-3 hover:opacity-90 transition-all active:scale-95 shadow-lg"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-6 h-6" alt="Google" />
          Sign in with Google
        </button>
      </motion.div>
    </div>
  );
}

function Sidebar({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) {
  const { profile, isAdmin, isSales, isStockClerk } = useAuth();

  const menuItems = [
    { id: 'inventory', label: 'Inventory', icon: Package, show: true },
    { id: 'sales', label: 'Sales', icon: ShoppingCart, show: isAdmin || isSales },
    { id: 'users', label: 'Users', icon: Users, show: isAdmin },
    { id: 'audit', label: 'Audit Pool', icon: History, show: isAdmin },
  ];

  return (
    <div className="w-72 bg-black border-r border-border h-screen flex flex-col p-6 sticky top-0">
      <div className="flex items-center gap-3 mb-12 px-2">
        <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center">
          <Key className="text-white w-6 h-6" />
        </div>
        <span className="text-xl font-bold text-accent tracking-tighter">CHAVE-ME</span>
      </div>

      <nav className="flex-1 space-y-2">
        <span className="text-[10px] uppercase tracking-[0.1em] text-text-secondary font-bold px-4 mb-3 block">Inventory</span>
        {menuItems.filter(item => item.show && (item.id === 'inventory' || item.id === 'sales')).map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group mb-1",
              activeTab === item.id 
                ? "bg-card text-text-primary border border-border shadow-lg" 
                : "text-text-secondary hover:text-text-primary"
            )}
          >
            <item.icon className={cn("w-4 h-4", activeTab === item.id ? "text-accent" : "text-text-secondary group-hover:text-text-primary")} />
            <span className="font-medium text-sm">{item.label}</span>
          </button>
        ))}

        <div className="pt-4">
          <span className="text-[10px] uppercase tracking-[0.1em] text-text-secondary font-bold px-4 mb-3 block">Admin</span>
          {menuItems.filter(item => item.show && (item.id === 'users' || item.id === 'audit')).map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group mb-1",
                activeTab === item.id 
                  ? "bg-card text-text-primary border border-border shadow-lg" 
                  : "text-text-secondary hover:text-text-primary"
              )}
            >
              <item.icon className={cn("w-4 h-4", activeTab === item.id ? "text-accent" : "text-text-secondary group-hover:text-text-primary")} />
              <span className="font-medium text-sm">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      <div className="mt-auto pt-6 border-t border-border">
        <div className="flex items-center gap-3 mb-6 px-2">
          <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center text-sm font-bold text-white">
            {profile?.displayName?.[0] || '?'}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold truncate max-w-[140px] text-text-primary">{profile?.displayName}</span>
            <span className="text-[10px] uppercase tracking-wider text-accent font-bold">{profile?.role}</span>
          </div>
        </div>
        <button
          onClick={() => signOut(auth)}
          className="w-full flex items-center gap-4 px-4 py-3 text-red-500 hover:bg-red-500/10 rounded-xl transition-colors font-medium text-sm"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </div>
    </div>
  );
}

function InventoryView() {
  const [items, setItems] = useState<KeyItem[]>([]);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const { isAdmin, isStockClerk, profile } = useAuth();

  useEffect(() => {
    const q = query(collection(db, 'inventory'), orderBy('brand'));
    return onSnapshot(q, (snapshot) => {
      setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as KeyItem)));
    });
  }, []);

  const filteredItems = items.filter(item => 
    item.brand.toLowerCase().includes(search.toLowerCase()) || 
    item.model.toLowerCase().includes(search.toLowerCase()) ||
    item.reference.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddKey = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newItem = {
      brand: formData.get('brand') as string,
      model: formData.get('model') as string,
      type: formData.get('type') as any,
      reference: formData.get('reference') as string,
      stock: Number(formData.get('stock')),
      price: Number(formData.get('price')),
      createdAt: serverTimestamp()
    };

    try {
      await addDoc(collection(db, 'inventory'), newItem);
      await addDoc(collection(db, 'audit_logs'), {
        userId: auth.currentUser?.uid,
        action: 'ADD_INVENTORY',
        details: `Added ${newItem.brand} ${newItem.model}`,
        timestamp: serverTimestamp()
      });
      setShowAddModal(false);
    } catch (error) {
      console.error("Add error:", error);
    }
  };

  const handleSell = async (item: KeyItem) => {
    if (item.stock <= 0) return;
    
    try {
      await addDoc(collection(db, 'sales'), {
        itemId: item.id,
        itemName: `${item.brand} ${item.model}`,
        quantity: 1,
        totalAmount: item.price,
        sellerId: auth.currentUser?.uid,
        sellerName: profile?.displayName || 'Unknown',
        timestamp: serverTimestamp()
      });

      await updateDoc(doc(db, 'inventory', item.id), {
        stock: item.stock - 1
      });

      await addDoc(collection(db, 'audit_logs'), {
        userId: auth.currentUser?.uid,
        action: 'SALE',
        details: `Sold 1x ${item.brand} ${item.model}`,
        timestamp: serverTimestamp()
      });
    } catch (error) {
      console.error("Sale error:", error);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-end mb-12">
        <div>
          <h1 className="text-4xl font-bold mb-2 text-text-primary">Catalogue</h1>
          <p className="text-text-secondary">Manage your car key inventory and stock levels.</p>
        </div>
        {(isAdmin || isStockClerk) && (
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-accent text-white px-6 py-3 rounded-xl flex items-center gap-2 hover:opacity-90 transition-all shadow-lg"
          >
            <Plus className="w-5 h-5" />
            Add New Key
          </button>
        )}
      </div>

      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary w-5 h-5" />
        <input 
          type="text"
          placeholder="Search by brand, model or reference..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-4 bg-card border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 text-text-primary shadow-sm transition-all"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {filteredItems.map((item) => (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              key={item.id}
              className="bg-card p-6 rounded-2xl border border-border shadow-sm hover:shadow-xl transition-all group"
            >
              <div className="flex justify-between items-start mb-4">
                <div className={cn(
                  "px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-bg text-text-secondary border border-border"
                )}>
                  {item.type.replace('_', ' ')}
                </div>
                <div className={cn(
                  "flex items-center gap-1 text-sm font-medium",
                  item.stock < 5 ? "text-red-500" : "text-mzn"
                )}>
                  <Package className="w-4 h-4" />
                  {item.stock} in stock
                </div>
              </div>

              <h3 className="text-xl font-bold mb-1 text-text-primary">{item.brand}</h3>
              <p className="text-text-secondary text-sm mb-4">{item.model}</p>
              
              <div className="bg-bg p-4 rounded-xl mb-6 border border-border">
                <div className="text-[10px] uppercase text-text-secondary font-bold mb-1">Reference</div>
                <div className="font-mono text-sm font-medium text-text-primary">{item.reference || 'N/A'}</div>
              </div>

              <div className="flex items-center justify-between">
                <div className="text-2xl font-bold text-mzn">{formatMZN(item.price)}</div>
                <button 
                  onClick={() => handleSell(item)}
                  disabled={item.stock <= 0}
                  className={cn(
                    "px-6 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2",
                    item.stock > 0 
                      ? "bg-accent text-white hover:opacity-90 active:scale-95" 
                      : "bg-border text-text-secondary cursor-not-allowed"
                  )}
                >
                  <ShoppingCart className="w-4 h-4" />
                  Sell
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card rounded-[2.5rem] p-10 max-w-xl w-full shadow-2xl border border-border"
          >
            <h2 className="text-3xl font-bold mb-8 text-text-primary">Add New Inventory Item</h2>
            <form onSubmit={handleAddKey} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-text-secondary ml-1">Brand</label>
                  <input name="brand" required className="w-full px-4 py-3 bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 text-text-primary" placeholder="e.g. Toyota" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-text-secondary ml-1">Model</label>
                  <input name="model" required className="w-full px-4 py-3 bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 text-text-primary" placeholder="e.g. Hilux 2022" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-text-secondary ml-1">Type</label>
                  <select name="type" required className="w-full px-4 py-3 bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 text-text-primary">
                    <option value="blade">Blank Blade</option>
                    <option value="smart_key">Smart Key</option>
                    <option value="remote">Remote</option>
                    <option value="transponder">Transponder</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-text-secondary ml-1">Reference</label>
                  <input name="reference" required className="w-full px-4 py-3 bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 text-text-primary" placeholder="e.g. TOY43" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-text-secondary ml-1">Stock</label>
                  <input name="stock" type="number" required className="w-full px-4 py-3 bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 text-text-primary" placeholder="0" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-text-secondary ml-1">Price (MZN)</label>
                  <input name="price" type="number" required className="w-full px-4 py-3 bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 text-text-primary" placeholder="0.00" />
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-6 py-4 rounded-xl font-bold text-text-secondary hover:text-text-primary transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-accent text-white px-6 py-4 rounded-xl font-bold hover:opacity-90 transition-all shadow-lg"
                >
                  Save Item
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function SalesView() {
  const [sales, setSales] = useState<Sale[]>([]);
  const { isAdmin } = useAuth();

  useEffect(() => {
    const q = query(collection(db, 'sales'), orderBy('timestamp', 'desc'));
    return onSnapshot(q, (snapshot) => {
      setSales(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sale)));
    });
  }, []);

  const totalRevenue = sales.reduce((acc, sale) => acc + sale.totalAmount, 0);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-12">
        <h1 className="text-4xl font-bold mb-2 text-text-primary">Sales History</h1>
        <p className="text-text-secondary">Track all transactions and revenue performance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-card p-8 rounded-[2rem] border border-border shadow-sm">
          <div className="w-12 h-12 bg-accent/10 text-accent rounded-2xl flex items-center justify-center mb-4">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-1">Total Revenue</div>
          <div className="text-3xl font-bold text-mzn">{formatMZN(totalRevenue)}</div>
        </div>
        <div className="bg-card p-8 rounded-[2rem] border border-border shadow-sm">
          <div className="w-12 h-12 bg-accent/10 text-accent rounded-2xl flex items-center justify-center mb-4">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <div className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-1">Total Sales</div>
          <div className="text-3xl font-bold text-text-primary">{sales.length}</div>
        </div>
        <div className="bg-card p-8 rounded-[2rem] border border-border shadow-sm">
          <div className="w-12 h-12 bg-accent/10 text-accent rounded-2xl flex items-center justify-center mb-4">
            <Package className="w-6 h-6" />
          </div>
          <div className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-1">Avg. Sale</div>
          <div className="text-3xl font-bold text-text-primary">{formatMZN(sales.length ? totalRevenue / sales.length : 0)}</div>
        </div>
      </div>

      <div className="bg-card rounded-[2rem] border border-border shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-bg border-b border-border">
              <th className="px-8 py-4 text-[10px] uppercase tracking-wider font-bold text-text-secondary">Date</th>
              <th className="px-8 py-4 text-[10px] uppercase tracking-wider font-bold text-text-secondary">Item</th>
              <th className="px-8 py-4 text-[10px] uppercase tracking-wider font-bold text-text-secondary">Seller</th>
              <th className="px-8 py-4 text-[10px] uppercase tracking-wider font-bold text-text-secondary text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {sales.map((sale) => (
              <tr key={sale.id} className="hover:bg-bg/50 transition-colors">
                <td className="px-8 py-6 text-sm text-text-secondary">
                  {sale.timestamp?.toDate().toLocaleDateString()}
                </td>
                <td className="px-8 py-6">
                  <div className="font-bold text-text-primary">{sale.itemName}</div>
                  <div className="text-xs text-text-secondary">1 unit</div>
                </td>
                <td className="px-8 py-6">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-accent flex items-center justify-center text-[10px] font-bold text-white">
                      {sale.sellerName[0]}
                    </div>
                    <span className="text-sm font-medium text-text-primary">{sale.sellerName}</span>
                  </div>
                </td>
                <td className="px-8 py-6 text-right font-bold text-mzn">
                  {formatMZN(sale.totalAmount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function UsersView() {
  const [users, setUsers] = useState<any[]>([]);
  const { isAdmin } = useAuth();

  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('role'));
    return onSnapshot(q, (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
  }, []);

  const updateRole = async (userId: string, newRole: string) => {
    try {
      await updateDoc(doc(db, 'users', userId), { role: newRole });
      await addDoc(collection(db, 'audit_logs'), {
        userId: auth.currentUser?.uid,
        action: 'UPDATE_USER_ROLE',
        details: `Updated user ${userId} to ${newRole}`,
        timestamp: serverTimestamp()
      });
    } catch (error) {
      console.error("Update role error:", error);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-12">
        <h1 className="text-4xl font-bold mb-2 text-text-primary">Team Management</h1>
        <p className="text-text-secondary">Manage user roles and system permissions.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map((user) => (
          <div key={user.id} className="bg-card p-8 rounded-[2rem] border border-border shadow-sm">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-2xl bg-accent flex items-center justify-center text-xl font-bold text-white">
                {user.displayName?.[0]}
              </div>
              <div>
                <h3 className="font-bold text-lg text-text-primary">{user.displayName}</h3>
                <p className="text-sm text-text-secondary">{user.email}</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="text-[10px] uppercase text-text-secondary font-bold tracking-widest">System Role</div>
              <select 
                value={user.role}
                onChange={(e) => updateRole(user.id, e.target.value)}
                disabled={user.email === 'antonio.bacacheza@gmail.com'}
                className="w-full px-4 py-3 bg-bg border border-border rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-accent/20 text-text-primary"
              >
                <option value="admin">Administrator</option>
                <option value="sales">Sales Associate</option>
                <option value="stock_clerk">Stock Clerk</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AuditView() {
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'audit_logs'), orderBy('timestamp', 'desc'));
    return onSnapshot(q, (snapshot) => {
      setLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-12">
        <h1 className="text-4xl font-bold mb-2 text-text-primary">Audit Pool</h1>
        <p className="text-text-secondary">Security trail of all critical system actions.</p>
      </div>

      <div className="space-y-4">
        {logs.map((log) => (
          <div key={log.id} className="bg-card p-6 rounded-2xl border border-border shadow-sm flex items-center gap-6">
            <div className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
              log.action === 'SALE' ? "bg-mzn/10 text-mzn" :
              log.action === 'ADD_INVENTORY' ? "bg-accent/10 text-accent" :
              "bg-bg text-text-secondary"
            )}>
              <Shield className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-sm uppercase tracking-wider text-text-primary">{log.action}</span>
                <span className="text-border">•</span>
                <span className="text-xs text-text-secondary">{log.timestamp?.toDate().toLocaleString()}</span>
              </div>
              <p className="text-text-secondary">{log.details}</p>
            </div>
            <div className="text-xs font-mono text-text-secondary bg-bg px-3 py-1 rounded-full border border-border">
              UID: {log.userId?.slice(0, 8)}...
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Dashboard() {
  const [activeTab, setActiveTab] = useState('inventory');
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-bg text-text-primary">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'inventory' && <InventoryView />}
            {activeTab === 'sales' && <SalesView />}
            {activeTab === 'users' && <UsersView />}
            {activeTab === 'audit' && <AuditView />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Login />;
  return <Dashboard />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  );
}

