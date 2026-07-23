import React, { useState, useEffect, useContext, createContext, useMemo } from 'react';
import { 
  Menu, X, ChevronRight, ChevronLeft, LayoutDashboard, 
  FileText, Users, Settings, Plus, Search, Filter, 
  Bell, CheckCircle2, Clock, AlertCircle, Calendar, 
  BarChart3, UploadCloud, Download, MessageSquare, 
  MoreVertical, Check, ArrowRight, FolderKanban,
  Briefcase, Activity, ShieldCheck, Mail, Lock
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, LineChart, Line 
} from 'recharts';

// --- MOCK DATA ---
const MOCK_USERS = [
  { id: 'u1', name: 'Dr. Jane Smith', role: 'client', email: 'jane@medicalcollege.edu', avatar: 'JS' },
  { id: 'a1', name: 'Admin Team', role: 'admin', email: 'admin@agency.com', avatar: 'AT' },
  { id: 'w1', name: 'Alex Designer', role: 'worker', email: 'alex@agency.com', avatar: 'AD', workload: 2 },
  { id: 'w2', name: 'Sam Creative', role: 'worker', email: 'sam@agency.com', avatar: 'SC', workload: 5 },
  { id: 'w3', name: 'Jordan Visuals', role: 'worker', email: 'jordan@agency.com', avatar: 'JV', workload: 1 },
];

const INITIAL_REQUESTS = [
  {
    id: 'IT-2026-00142',
    title: 'Annual Symposium Poster',
    type: 'Poster',
    client: { name: 'Dr. Jane Smith', college: 'National Medical College', state: 'Delhi' },
    status: 'In Progress',
    priority: 'Urgent',
    deadline: '2026-08-05',
    createdAt: '2026-07-20T10:00:00Z',
    assignedTo: 'w1',
    progress: 60,
    history: [
      { status: 'Submitted', date: '2026-07-20T10:00:00Z', note: 'Request created' },
      { status: 'Under Review', date: '2026-07-21T09:00:00Z', note: 'Admin reviewing requirements' },
      { status: 'Accepted', date: '2026-07-22T14:00:00Z', note: 'Request accepted' },
      { status: 'Assigned', date: '2026-07-22T14:30:00Z', note: 'Assigned to Alex Designer' },
    ]
  },
  {
    id: 'IT-2026-00143',
    title: 'Welcome Banquet Invitation',
    type: 'Invitation',
    client: { name: 'Dr. Jane Smith', college: 'National Medical College', state: 'Delhi' },
    status: 'Waiting Client Feedback',
    priority: 'Normal',
    deadline: '2026-08-10',
    createdAt: '2026-07-21T11:00:00Z',
    assignedTo: 'w2',
    progress: 85,
    history: [
      { status: 'Submitted', date: '2026-07-21T11:00:00Z', note: 'Request created' },
      { status: 'Assigned', date: '2026-07-22T09:00:00Z', note: 'Assigned to Sam Creative' },
    ]
  },
  {
    id: 'IT-2026-00144',
    title: 'Medical Camp Banner',
    type: 'Banner',
    client: { name: 'Dr. Rahul Sharma', college: 'State Health Institute', state: 'Maharashtra' },
    status: 'Submitted',
    priority: 'Critical',
    deadline: '2026-07-28',
    createdAt: '2026-07-23T15:00:00Z',
    assignedTo: null,
    progress: 10,
    history: [
      { status: 'Submitted', date: '2026-07-23T15:00:00Z', note: 'Request created' }
    ]
  },
  {
    id: 'IT-2026-00145',
    title: 'Awareness Campaign Reels',
    type: 'Story Template',
    client: { name: 'Dr. Jane Smith', college: 'National Medical College', state: 'Delhi' },
    status: 'Completed',
    priority: 'Normal',
    deadline: '2026-07-15',
    createdAt: '2026-07-01T10:00:00Z',
    assignedTo: 'w3',
    progress: 100,
    history: [
      { status: 'Submitted', date: '2026-07-01T10:00:00Z', note: 'Request created' },
      { status: 'Completed', date: '2026-07-14T16:00:00Z', note: 'Final files delivered' }
    ]
  }
];

const STATUS_FLOW = [
  'Submitted', 'Under Review', 'Accepted', 'Assigned', 
  'Design Started', 'Internal Review', 'Waiting Client Feedback', 
  'Revision', 'Approved', 'Completed'
];

const DESIGN_TYPES = [
  'Poster', 'Instagram Pre-event Post', 'Instagram Post-event Post', 
  'Infographic', 'Banner', 'Certificate', 'Invitation', 'Standee', 
  'Presentation', 'Logo', 'Video Thumbnail', 'Story Template', 'Reel Cover', 'Other'
];

// --- CONTEXT ---
const AppContext = createContext();

const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null); // null means logged out
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [currentRoute, setCurrentRoute] = useState('landing'); // landing, auth, dashboard, new-request, request-detail
  const [selectedRequestId, setSelectedRequestId] = useState(null);

  const login = (email, role) => {
    const user = MOCK_USERS.find(u => u.email === email && u.role === role) || MOCK_USERS.find(u => u.role === role);
    setCurrentUser(user);
    setCurrentRoute('dashboard');
  };

  const logout = () => {
    setCurrentUser(null);
    setCurrentRoute('landing');
  };

  const navigate = (route, params = {}) => {
    if (params.id) setSelectedRequestId(params.id);
    setCurrentRoute(route);
  };

  const addRequest = (newRequestData) => {
    const newId = `IT-2026-${String(requests.length + 1000).padStart(4, '0')}`;
    const request = {
      id: newId,
      ...newRequestData,
      status: 'Submitted',
      createdAt: new Date().toISOString(),
      progress: 10,
      history: [{ status: 'Submitted', date: new Date().toISOString(), note: 'Request submitted successfully' }]
    };
    setRequests([request, ...requests]);
    return newId;
  };

  const updateRequestStatus = (id, newStatus, note = '') => {
    setRequests(requests.map(req => {
      if (req.id === id) {
        return {
          ...req,
          status: newStatus,
          history: [...req.history, { status: newStatus, date: new Date().toISOString(), note }]
        };
      }
      return req;
    }));
  };

  const assignRequest = (reqId, workerId) => {
    setRequests(requests.map(req => {
      if (req.id === reqId) {
        return {
          ...req,
          assignedTo: workerId,
          status: 'Assigned',
          history: [...req.history, { status: 'Assigned', date: new Date().toISOString(), note: `Assigned to worker ${workerId}` }]
        };
      }
      return req;
    }));
  };

  return (
    <AppContext.Provider value={{ 
      currentUser, login, logout, currentRoute, navigate, 
      requests, selectedRequestId, addRequest, updateRequestStatus, assignRequest,
      workers: MOCK_USERS.filter(u => u.role === 'worker')
    }}>
      {children}
    </AppContext.Provider>
  );
};

// --- UI COMPONENTS ---
const classNames = (...classes) => classes.filter(Boolean).join(' ');

const Button = ({ children, variant = 'primary', size = 'md', className = '', ...props }) => {
  const baseStyle = "inline-flex items-center justify-center font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2";
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 shadow-sm",
    secondary: "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 focus:ring-slate-500",
    danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500",
    ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
  };
  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base",
  };
  return (
    <button className={classNames(baseStyle, variants[variant], sizes[size], className)} {...props}>
      {children}
    </button>
  );
};

const Card = ({ children, className = '' }) => (
  <div className={classNames("bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden", className)}>
    {children}
  </div>
);

const Badge = ({ children, variant = 'default', className = '' }) => {
  const variants = {
    default: "bg-slate-100 text-slate-800",
    success: "bg-green-100 text-green-800",
    warning: "bg-yellow-100 text-yellow-800",
    danger: "bg-red-100 text-red-800",
    info: "bg-blue-100 text-blue-800",
  };
  return (
    <span className={classNames("px-2.5 py-0.5 rounded-full text-xs font-medium", variants[variant], className)}>
      {children}
    </span>
  );
};

const Input = ({ label, error, className = '', ...props }) => (
  <div className={classNames("flex flex-col space-y-1.5", className)}>
    {label && <label className="text-sm font-medium text-slate-700">{label}</label>}
    <input 
      className={classNames(
        "flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow",
        error ? "border-red-500 focus:ring-red-500" : ""
      )}
      {...props} 
    />
    {error && <span className="text-xs text-red-500">{error}</span>}
  </div>
);

const Select = ({ label, options, value, onChange, className = '', ...props }) => (
  <div className={classNames("flex flex-col space-y-1.5", className)}>
    {label && <label className="text-sm font-medium text-slate-700">{label}</label>}
    <select
      value={value}
      onChange={onChange}
      className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      {...props}
    >
      <option value="" disabled>Select an option</option>
      {options.map((opt, i) => (
        <option key={i} value={typeof opt === 'object' ? opt.value : opt}>
          {typeof opt === 'object' ? opt.label : opt}
        </option>
      ))}
    </select>
  </div>
);

const StatusBadge = ({ status }) => {
  let variant = 'default';
  if (['Submitted', 'Under Review'].includes(status)) variant = 'default';
  if (['Accepted', 'Assigned', 'Design Started', 'Internal Review'].includes(status)) variant = 'info';
  if (['Waiting Client Feedback', 'Revision'].includes(status)) variant = 'warning';
  if (['Approved', 'Completed'].includes(status)) variant = 'success';
  if (['Rejected', 'Cancelled'].includes(status)) variant = 'danger';

  return <Badge variant={variant}>{status}</Badge>;
};

const PriorityBadge = ({ priority }) => {
  const colors = {
    Normal: 'bg-slate-100 text-slate-600',
    Urgent: 'bg-orange-100 text-orange-700',
    Critical: 'bg-red-100 text-red-700'
  };
  return (
    <span className={classNames("flex items-center space-x-1 px-2 py-1 rounded-md text-xs font-semibold", colors[priority] || colors.Normal)}>
      {priority === 'Critical' && <AlertCircle className="w-3 h-3" />}
      <span>{priority}</span>
    </span>
  );
};


// --- LAYOUTS ---
const DashboardLayout = ({ children, title }) => {
  const { currentUser, logout, navigate } = useContext(AppContext);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = currentUser?.role === 'admin' ? [
    { name: 'Dashboard', icon: LayoutDashboard, route: 'dashboard' },
    { name: 'Requests', icon: FolderKanban, route: 'dashboard' },
    { name: 'Team', icon: Users, route: 'dashboard' },
    { name: 'Analytics', icon: BarChart3, route: 'dashboard' },
  ] : currentUser?.role === 'client' ? [
    { name: 'My Dashboard', icon: LayoutDashboard, route: 'dashboard' },
    { name: 'New Request', icon: Plus, route: 'new-request' },
    { name: 'Settings', icon: Settings, route: 'dashboard' },
  ] : [
    { name: 'My Tasks', icon: Briefcase, route: 'dashboard' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={classNames(
        "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:flex lg:flex-col",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-slate-200">
          <div className="flex items-center space-x-2 font-bold text-lg tracking-tight text-slate-900 cursor-pointer" onClick={() => navigate('dashboard')}>
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <ShieldCheck className="text-white w-5 h-5" />
            </div>
            <span>Request Hub</span>
          </div>
          <button className="lg:hidden text-slate-500 hover:text-slate-700" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {navigation.map((item) => (
            <button
              key={item.name}
              onClick={() => { navigate(item.route); setSidebarOpen(false); }}
              className="flex items-center w-full px-3 py-2 text-sm font-medium rounded-md text-slate-700 hover:bg-slate-100 hover:text-blue-600 transition-colors"
            >
              <item.icon className="w-5 h-5 mr-3 text-slate-400 group-hover:text-blue-600" />
              {item.name}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200">
          <div className="flex items-center mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center mr-3">
              {currentUser?.avatar}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-slate-900 truncate">{currentUser?.name}</p>
              <p className="text-xs text-slate-500 capitalize">{currentUser?.role}</p>
            </div>
          </div>
          <Button variant="ghost" className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50" onClick={logout}>
            Log out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-200">
          <div className="flex items-center">
            <button className="lg:hidden text-slate-500 hover:text-slate-700 mr-4" onClick={() => setSidebarOpen(true)}>
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
          </div>
          <div className="flex items-center space-x-4">
            <button className="text-slate-400 hover:text-slate-600 relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};


// --- VIEWS ---

const LandingView = () => {
  const { navigate } = useContext(AppContext);
  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      <header className="flex justify-between items-center py-6 px-8 max-w-7xl mx-auto w-full">
        <div className="flex items-center space-x-2 font-bold text-xl tracking-tight text-slate-900">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
            <ShieldCheck className="text-white w-5 h-5" />
          </div>
          <span>IT Request Hub</span>
        </div>
        <nav className="hidden md:flex space-x-8 text-sm font-medium text-slate-600">
          <a href="#" className="hover:text-blue-600 transition-colors">Features</a>
          <a href="#" className="hover:text-blue-600 transition-colors">How it works</a>
          <a href="#" className="hover:text-blue-600 transition-colors">Security</a>
        </nav>
        <div className="flex space-x-4">
          <Button variant="ghost" onClick={() => navigate('auth', { role: 'admin' })}>Agency Login</Button>
          <Button variant="primary" onClick={() => navigate('auth', { role: 'client' })}>Client Portal</Button>
        </div>
      </header>

      <main className="flex-grow flex flex-col items-center justify-center text-center px-4 py-20 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-50 via-white to-white">
        <div className="max-w-4xl space-y-8">
          <Badge variant="info" className="mb-4 text-blue-700 bg-blue-100/50 border border-blue-200">National Platform v2.0</Badge>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
            Centralized Platform for <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-sky-500">Official Creative Requests</span>
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            A production-ready environment for medical colleges, state chapters, and committees to submit, manage, and track design requests seamlessly.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4 pt-8">
            <Button size="lg" onClick={() => navigate('auth', { role: 'client' })} className="w-full sm:w-auto shadow-lg shadow-blue-500/20">
              Submit a Request <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
            <Button size="lg" variant="secondary" onClick={() => navigate('auth', { role: 'admin' })} className="w-full sm:w-auto bg-white">
              Agency Dashboard
            </Button>
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto mt-32 px-4">
          {[
            { title: 'Real-time Tracking', desc: 'Monitor request status from submission to completion instantly.', icon: Activity },
            { title: 'Secure & Compliant', desc: 'Enterprise-grade security designed for official organizational work.', icon: Lock },
            { title: 'Streamlined Workflow', desc: 'Automated assignments and unified communication channels.', icon: FolderKanban },
          ].map((f, i) => (
            <div key={i} className="text-left p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-6">
                <f.icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">{f.title}</h3>
              <p className="text-slate-600 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

const AuthView = () => {
  const { login, navigate } = useContext(AppContext);
  // Default to client, simulate real auth by just choosing a role for this demo
  const [role, setRole] = useState('client');

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center mb-6 cursor-pointer" onClick={() => navigate('landing')}>
          <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
            <ShieldCheck className="text-white w-7 h-7" />
          </div>
        </div>
        <h2 className="mt-2 text-center text-3xl font-extrabold text-slate-900 tracking-tight">
          Sign in to your account
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Or <button onClick={() => navigate('landing')} className="font-medium text-blue-600 hover:text-blue-500">return to home</button>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <Card className="py-8 px-4 sm:px-10 border-0 sm:border sm:border-slate-200 shadow-xl shadow-slate-200/50">
          <div className="space-y-6">
            <Select 
              label="Select Role (Simulation)" 
              value={role} 
              onChange={e => setRole(e.target.value)}
              options={[
                { value: 'client', label: 'Client / Committee Member' },
                { value: 'admin', label: 'Agency Administrator' },
                { value: 'worker', label: 'Creative Designer' }
              ]}
            />
            <Input label="Email address" defaultValue={`demo@${role}.com`} type="email" />
            <Input label="Password" defaultValue="password123" type="password" />
            
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input id="remember-me" name="remember-me" type="checkbox" className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-900">Remember me</label>
              </div>
              <div className="text-sm">
                <a href="#" className="font-medium text-blue-600 hover:text-blue-500">Forgot password?</a>
              </div>
            </div>

            <Button className="w-full" size="lg" onClick={() => login(`demo@${role}.com`, role)}>
              Sign in securely
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};


// --- CLIENT VIEWS ---

const ClientDashboard = () => {
  const { currentUser, requests, navigate } = useContext(AppContext);
  const myRequests = requests.filter(r => r.client.name === currentUser.name);

  const stats = [
    { name: 'Total Requests', value: myRequests.length, icon: FileText, color: 'text-blue-600', bg: 'bg-blue-100' },
    { name: 'In Progress', value: myRequests.filter(r => r.status === 'In Progress' || r.status === 'Assigned').length, icon: Activity, color: 'text-amber-600', bg: 'bg-amber-100' },
    { name: 'Needs Review', value: myRequests.filter(r => r.status === 'Waiting Client Feedback').length, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-100' },
    { name: 'Completed', value: myRequests.filter(r => r.status === 'Completed').length, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-100' },
  ];

  return (
    <DashboardLayout title="Client Dashboard">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <Card key={stat.name} className="p-6 flex items-center space-x-4">
            <div className={classNames("p-3 rounded-xl", stat.bg, stat.color)}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">{stat.name}</p>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-slate-900">Recent Requests</h2>
        <Button onClick={() => navigate('new-request')} className="shadow-sm">
          <Plus className="w-4 h-4 mr-2" /> New Request
        </Button>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 font-semibold">Request ID / Title</th>
              <th className="px-6 py-4 font-semibold">Type</th>
              <th className="px-6 py-4 font-semibold">Status</th>
              <th className="px-6 py-4 font-semibold">Deadline</th>
              <th className="px-6 py-4 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {myRequests.map((req) => (
              <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-medium text-slate-900">{req.title}</div>
                  <div className="text-slate-500 text-xs mt-1">{req.id}</div>
                </td>
                <td className="px-6 py-4 text-slate-600">{req.type}</td>
                <td className="px-6 py-4"><StatusBadge status={req.status} /></td>
                <td className="px-6 py-4 text-slate-600">{new Date(req.deadline).toLocaleDateString()}</td>
                <td className="px-6 py-4 text-right">
                  <Button variant="ghost" size="sm" onClick={() => navigate('request-detail', { id: req.id })}>
                    View Details
                  </Button>
                </td>
              </tr>
            ))}
            {myRequests.length === 0 && (
              <tr>
                <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                  <FolderKanban className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                  <p>No requests found. Create a new one to get started.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </DashboardLayout>
  );
};

const NewRequestForm = () => {
  const { navigate, addRequest, currentUser } = useContext(AppContext);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    title: '', type: '', deadline: '', priority: 'Normal', description: '', qty: 1
  });

  const updateForm = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  const handleSubmit = () => {
    const newId = addRequest({
      ...formData,
      client: { name: currentUser.name, college: 'National Medical College', state: 'Default State' }
    });
    navigate('request-detail', { id: newId });
  };

  return (
    <DashboardLayout title="Create New Request">
      <div className="max-w-3xl mx-auto">
        {/* Stepper */}
        <div className="mb-8">
          <div className="flex items-center justify-between relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-200 z-0"></div>
            <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-blue-600 z-0 transition-all duration-300" style={{ width: `${((step - 1) / 2) * 100}%` }}></div>
            
            {['Organization Info', 'Design Details', 'Review'].map((label, i) => (
              <div key={i} className="relative z-10 flex flex-col items-center">
                <div className={classNames(
                  "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-colors",
                  step > i + 1 ? "bg-blue-600 border-blue-600 text-white" : 
                  step === i + 1 ? "bg-white border-blue-600 text-blue-600" : "bg-white border-slate-300 text-slate-400"
                )}>
                  {step > i + 1 ? <Check className="w-5 h-5" /> : i + 1}
                </div>
                <span className="mt-2 text-xs font-medium text-slate-600 hidden sm:block">{label}</span>
              </div>
            ))}
          </div>
        </div>

        <Card className="p-6 md:p-8">
          {step === 1 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Event Information</h3>
              <Input label="Event Name / Project Title" placeholder="e.g. Annual Tech Symposium 2026" value={formData.title} onChange={e => updateForm('title', e.target.value)} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Select label="Design Type" options={DESIGN_TYPES} value={formData.type} onChange={e => updateForm('type', e.target.value)} />
                <Input label="Number of Designs Required" type="number" min="1" value={formData.qty} onChange={e => updateForm('qty', e.target.value)} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input label="Deadline" type="date" value={formData.deadline} onChange={e => updateForm('deadline', e.target.value)} />
                <Select label="Priority" options={['Normal', 'Urgent', 'Critical']} value={formData.priority} onChange={e => updateForm('priority', e.target.value)} />
              </div>
              <div className="pt-4 flex justify-end">
                <Button onClick={() => setStep(2)} disabled={!formData.title || !formData.type || !formData.deadline}>Next Step <ChevronRight className="w-4 h-4 ml-2" /></Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Detailed Brief</h3>
              <div className="flex flex-col space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Detailed Description & Copy</label>
                <textarea 
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[150px]"
                  placeholder="Provide all text content, specific color preferences, and brand guidelines here..."
                  value={formData.description}
                  onChange={e => updateForm('description', e.target.value)}
                />
              </div>
              
              <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer">
                <UploadCloud className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                <p className="text-sm font-medium text-slate-900">Click to upload reference files</p>
                <p className="text-xs text-slate-500 mt-1">PNG, JPG, PDF, ZIP up to 50MB</p>
              </div>
              
              <Input label="Or paste a Google Drive Link" placeholder="https://drive.google.com/..." />

              <div className="pt-4 flex justify-between">
                <Button variant="secondary" onClick={() => setStep(1)}><ChevronLeft className="w-4 h-4 mr-2" /> Back</Button>
                <Button onClick={() => setStep(3)}>Review Request <ChevronRight className="w-4 h-4 ml-2" /></Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Review & Submit</h3>
              <div className="bg-slate-50 rounded-lg p-6 space-y-4 text-sm">
                <div className="grid grid-cols-3 gap-4 border-b border-slate-200 pb-4">
                  <div className="text-slate-500">Project Title</div>
                  <div className="col-span-2 font-medium text-slate-900">{formData.title}</div>
                </div>
                <div className="grid grid-cols-3 gap-4 border-b border-slate-200 pb-4">
                  <div className="text-slate-500">Type & Quantity</div>
                  <div className="col-span-2 font-medium text-slate-900">{formData.type} ({formData.qty})</div>
                </div>
                <div className="grid grid-cols-3 gap-4 border-b border-slate-200 pb-4">
                  <div className="text-slate-500">Deadline & Priority</div>
                  <div className="col-span-2 font-medium text-slate-900 flex items-center space-x-3">
                    <span>{formData.deadline}</span>
                    <PriorityBadge priority={formData.priority} />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-slate-500">Description</div>
                  <div className="col-span-2 text-slate-700 whitespace-pre-wrap">{formData.description || 'No description provided.'}</div>
                </div>
              </div>

              <div className="flex items-start mt-4">
                <input type="checkbox" id="agreement" className="mt-1 h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500" />
                <label htmlFor="agreement" className="ml-2 text-sm text-slate-600 leading-relaxed">
                  I confirm that all provided details are accurate. I understand that significant changes after design commencement may delay the delivery.
                </label>
              </div>

              <div className="pt-4 flex justify-between">
                <Button variant="secondary" onClick={() => setStep(2)}><ChevronLeft className="w-4 h-4 mr-2" /> Edit Details</Button>
                <Button onClick={handleSubmit} className="bg-green-600 hover:bg-green-700 shadow-md shadow-green-600/20">Submit Request Now</Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
};


// --- ADMIN VIEWS ---

const AdminDashboard = () => {
  const { requests, navigate, workers } = useContext(AppContext);

  const stats = [
    { name: 'Total Requests', value: requests.length, icon: FileText, color: 'text-blue-600' },
    { name: 'Pending Review', value: requests.filter(r => r.status === 'Submitted' || r.status === 'Under Review').length, icon: AlertCircle, color: 'text-orange-600' },
    { name: 'In Progress', value: requests.filter(r => ['Assigned', 'Design Started', 'Internal Review'].includes(r.status)).length, icon: Activity, color: 'text-indigo-600' },
    { name: 'Completed', value: requests.filter(r => r.status === 'Completed').length, icon: CheckCircle2, color: 'text-green-600' },
  ];

  // Mock data for charts
  const monthlyData = [
    { name: 'Jan', requests: 40 }, { name: 'Feb', requests: 30 }, { name: 'Mar', requests: 55 },
    { name: 'Apr', requests: 45 }, { name: 'May', requests: 70 }, { name: 'Jun', requests: 65 },
    { name: 'Jul', requests: 85 },
  ];

  return (
    <DashboardLayout title="Agency Overview">
      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat) => (
          <Card key={stat.name} className="p-5 flex flex-col justify-between h-32 hover:border-blue-200 transition-colors">
            <div className="flex justify-between items-start">
              <p className="text-sm font-medium text-slate-500">{stat.name}</p>
              <stat.icon className={classNames("w-5 h-5", stat.color)} />
            </div>
            <p className="text-3xl font-extrabold text-slate-900">{stat.value}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Chart */}
        <Card className="p-6 lg:col-span-2 flex flex-col">
          <h3 className="text-base font-bold text-slate-900 mb-6">Request Volume (YTD)</h3>
          <div className="flex-1 min-h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                <RechartsTooltip cursor={{ fill: '#F1F5F9' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="requests" fill="#2563EB" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Worker Load */}
        <Card className="p-6 flex flex-col">
          <h3 className="text-base font-bold text-slate-900 mb-4">Team Workload</h3>
          <div className="space-y-4 flex-1 overflow-y-auto pr-2">
            {workers.map(w => (
              <div key={w.id} className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-xs">
                    {w.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{w.name}</p>
                    <p className="text-xs text-slate-500">{w.workload} active tasks</p>
                  </div>
                </div>
                <div className={classNames(
                  "w-2 h-2 rounded-full",
                  w.workload > 3 ? "bg-red-500" : w.workload > 1 ? "bg-yellow-500" : "bg-green-500"
                )} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Requests Table */}
      <Card className="flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-white">
          <h3 className="text-base font-bold text-slate-900">All Active Requests</h3>
          <div className="flex space-x-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="text" placeholder="Search ID, title..." className="pl-9 pr-4 py-1.5 text-sm border border-slate-300 rounded-md focus:ring-blue-500 focus:border-blue-500 w-64" />
            </div>
            <Button variant="secondary" size="sm"><Filter className="w-4 h-4 mr-2" /> Filter</Button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 font-semibold">Request</th>
                <th className="px-6 py-3 font-semibold">Client</th>
                <th className="px-6 py-3 font-semibold">Status & Priority</th>
                <th className="px-6 py-3 font-semibold">Assigned</th>
                <th className="px-6 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50 transition-colors group cursor-pointer" onClick={() => navigate('request-detail', { id: req.id })}>
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-900">{req.title}</div>
                    <div className="text-slate-500 text-xs mt-0.5">{req.id} • {req.type}</div>
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    <div className="font-medium text-slate-800">{req.client.name}</div>
                    <div className="text-xs truncate max-w-[150px]">{req.client.college}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col items-start space-y-1.5">
                      <StatusBadge status={req.status} />
                      <PriorityBadge priority={req.priority} />
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {req.assignedTo ? (
                       <div className="flex items-center text-slate-700">
                         <div className="w-6 h-6 rounded-full bg-slate-200 text-xs flex items-center justify-center mr-2">
                            {workers.find(w => w.id === req.assignedTo)?.avatar || 'W'}
                         </div>
                         {workers.find(w => w.id === req.assignedTo)?.name.split(' ')[0]}
                       </div>
                    ) : (
                      <span className="text-slate-400 italic text-xs">Unassigned</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-blue-600 hover:text-blue-800 font-medium text-sm group-hover:underline">Manage</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </DashboardLayout>
  );
};


// --- REQUEST DETAIL VIEW ---

const RequestDetailView = () => {
  const { selectedRequestId, requests, navigate, currentUser, updateRequestStatus, assignRequest, workers } = useContext(AppContext);
  const request = requests.find(r => r.id === selectedRequestId);
  
  const [comment, setComment] = useState('');
  const [selectedWorker, setSelectedWorker] = useState('');

  if (!request) return <DashboardLayout title="Error"><div className="p-8 text-center text-red-500">Request not found.</div></DashboardLayout>;

  const isAdmin = currentUser?.role === 'admin';
  const isWorker = currentUser?.role === 'worker';
  const isClient = currentUser?.role === 'client';

  const assignedWorker = workers.find(w => w.id === request.assignedTo);

  return (
    <DashboardLayout title={
      <div className="flex items-center space-x-3">
        <button onClick={() => navigate('dashboard')} className="text-slate-400 hover:text-slate-900 mr-2"><ChevronLeft className="w-5 h-5"/></button>
        <span className="text-slate-500">{request.id}</span>
        <span className="text-slate-300">/</span>
        <span>{request.title}</span>
      </div>
    }>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main Content Area */}
        <div className="xl:col-span-2 space-y-6">
          {/* Header Info */}
          <Card className="p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{request.title}</h2>
                  <StatusBadge status={request.status} />
                </div>
                <p className="text-slate-600 flex items-center space-x-2">
                  <span className="font-medium text-slate-800">{request.type}</span>
                  <span>•</span>
                  <span>Requested on {new Date(request.createdAt).toLocaleDateString()}</span>
                </p>
              </div>
              
              {/* Admin Actions */}
              {isAdmin && request.status === 'Submitted' && (
                <div className="flex space-x-2">
                  <Button variant="danger" onClick={() => updateRequestStatus(request.id, 'Rejected')}>Reject</Button>
                  <Button variant="primary" onClick={() => updateRequestStatus(request.id, 'Under Review')}>Start Review</Button>
                </div>
              )}
              {isAdmin && request.status === 'Under Review' && (
                <Button variant="primary" onClick={() => updateRequestStatus(request.id, 'Accepted')}>Accept Request</Button>
              )}
            </div>
            
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-6 border-t border-slate-100 pt-6">
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Priority</p>
                <PriorityBadge priority={request.priority} />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Deadline</p>
                <p className="text-sm font-semibold text-slate-900">{new Date(request.deadline).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Client</p>
                <p className="text-sm font-semibold text-slate-900">{request.client.name}</p>
                <p className="text-xs text-slate-500 truncate">{request.client.college}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Assigned To</p>
                {isAdmin ? (
                  <div className="flex space-x-2">
                    <Select 
                      className="w-full"
                      value={selectedWorker || request.assignedTo || ''}
                      onChange={e => {
                        setSelectedWorker(e.target.value);
                        assignRequest(request.id, e.target.value);
                      }}
                      options={workers.map(w => ({ value: w.id, label: w.name }))}
                    />
                  </div>
                ) : (
                  <p className="text-sm font-semibold text-slate-900">{assignedWorker ? assignedWorker.name : 'Unassigned'}</p>
                )}
              </div>
            </div>
          </Card>

          {/* Detailed Brief */}
          <Card className="p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center"><FileText className="w-5 h-5 mr-2 text-slate-400"/> Design Brief</h3>
            <div className="bg-slate-50 p-4 rounded-lg text-sm text-slate-700 whitespace-pre-wrap font-mono">
              {request.description || "No specific details provided. Please check reference files."}
            </div>
            
            <h4 className="text-sm font-bold text-slate-900 mt-6 mb-3">Reference Files</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[1,2].map(i => (
                <div key={i} className="border border-slate-200 rounded-md p-3 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors">
                  <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded flex items-center justify-center mb-2">
                    <FileText className="w-4 h-4" />
                  </div>
                  <span className="text-xs text-slate-600 font-medium truncate w-full text-center">Ref_image_0{i}.jpg</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Action Area based on role */}
          {((isWorker && request.assignedTo === currentUser.id) || isAdmin) && (
            <Card className="p-6 border-blue-200 shadow-sm shadow-blue-100">
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center"><Settings className="w-5 h-5 mr-2 text-blue-500"/> Workspace Actions</h3>
              
              <div className="space-y-4">
                <div className="flex items-center space-x-4 mb-4">
                  <span className="text-sm font-medium text-slate-700 w-24">Update Status:</span>
                  <Select 
                    className="flex-1"
                    value={request.status} 
                    onChange={e => updateRequestStatus(request.id, e.target.value)}
                    options={STATUS_FLOW}
                  />
                </div>
                
                <div className="flex items-center space-x-4 border-t border-slate-100 pt-4">
                  <span className="text-sm font-medium text-slate-700 w-24">Upload Files:</span>
                  <Button variant="secondary" className="flex-1 border-dashed bg-slate-50 hover:bg-slate-100 py-6">
                    <UploadCloud className="w-5 h-5 mr-2 text-slate-500" /> Drop files here or click to upload Deliverables
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {/* Comments/Activity */}
          <Card className="p-6">
             <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center"><MessageSquare className="w-5 h-5 mr-2 text-slate-400"/> Discussion & Activity</h3>
             <div className="space-y-6 mb-6 max-h-96 overflow-y-auto pr-2">
                {request.history.map((h, i) => (
                  <div key={i} className="flex space-x-3">
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                        {h.status === 'Submitted' ? <FileText className="w-4 h-4"/> : 
                         h.status.includes('Review') ? <AlertCircle className="w-4 h-4"/> :
                         h.status === 'Completed' ? <CheckCircle2 className="w-4 h-4 text-green-500"/> : <Activity className="w-4 h-4"/>}
                      </div>
                      {i < request.history.length - 1 && <div className="w-px h-full bg-slate-200 mt-2"></div>}
                    </div>
                    <div className="flex-1 pb-4">
                      <p className="text-sm text-slate-800 font-medium">{h.note}</p>
                      <p className="text-xs text-slate-500 mt-0.5">Status changed to <span className="font-semibold">{h.status}</span> • {new Date(h.date).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
             </div>
             
             <div className="flex items-start space-x-3 border-t border-slate-100 pt-4">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex-shrink-0 flex items-center justify-center text-blue-700 font-bold text-xs">{currentUser?.avatar}</div>
                <div className="flex-1 relative">
                  <textarea 
                    rows="3" 
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Add a comment or update..."
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                  />
                  <div className="absolute bottom-2 right-2 flex space-x-2">
                    <Button size="sm" variant="ghost" className="h-8 px-2"><UploadCloud className="w-4 h-4"/></Button>
                    <Button size="sm" className="h-8 px-3" onClick={() => {
                      if(comment) {
                         updateRequestStatus(request.id, request.status, comment);
                         setComment('');
                      }
                    }}>Send</Button>
                  </div>
                </div>
             </div>
          </Card>
        </div>

        {/* Sidebar Tracking */}
        <div className="space-y-6">
          <Card className="p-6 sticky top-6">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Progress Tracker</h3>
            <div className="relative">
              <div className="absolute left-3.5 top-2 bottom-2 w-0.5 bg-slate-100"></div>
              <ul className="space-y-6 relative">
                {STATUS_FLOW.map((status, index) => {
                  const currentIdx = STATUS_FLOW.indexOf(request.status);
                  const isCompleted = index < currentIdx;
                  const isCurrent = index === currentIdx;
                  const isPending = index > currentIdx;

                  return (
                    <li key={status} className="flex items-start group">
                      <div className={classNames(
                        "w-7 h-7 rounded-full flex items-center justify-center shrink-0 border-2 z-10 bg-white relative transition-colors",
                        isCompleted ? "border-green-500 bg-green-50 text-green-600" :
                        isCurrent ? "border-blue-600 bg-blue-50 text-blue-600 shadow-sm shadow-blue-200" :
                        "border-slate-200 text-slate-300"
                      )}>
                        {isCompleted ? <Check className="w-4 h-4" /> : <div className={classNames("w-2 h-2 rounded-full", isCurrent ? "bg-blue-600" : "bg-transparent")} />}
                      </div>
                      <div className="ml-4 mt-1.5 flex-1">
                        <p className={classNames(
                          "text-sm font-medium transition-colors",
                          isCompleted ? "text-slate-700" : isCurrent ? "text-blue-700 font-bold" : "text-slate-400"
                        )}>{status}</p>
                        {isCurrent && (
                          <div className="mt-2 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                            <div className="bg-blue-600 h-1.5 rounded-full w-2/3 animate-pulse"></div>
                          </div>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
            
            {request.status === 'Completed' && (
              <div className="mt-8 p-4 bg-green-50 border border-green-100 rounded-lg text-center animate-in fade-in">
                <CheckCircle2 className="w-8 h-8 text-green-500 mx-auto mb-2" />
                <h4 className="font-bold text-green-900 mb-1">Work Completed!</h4>
                <p className="text-xs text-green-700 mb-3">All final deliverables are ready.</p>
                <Button className="w-full bg-green-600 hover:bg-green-700"><Download className="w-4 h-4 mr-2"/> Download Files</Button>
              </div>
            )}
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};


// --- APP ROOT ---

const AppRouter = () => {
  const { currentRoute, currentUser } = useContext(AppContext);

  // Simple router
  if (currentRoute === 'landing') return <LandingView />;
  if (currentRoute === 'auth') return <AuthView />;
  
  // Protected routes below
  if (!currentUser) return <AuthView />; // Fallback

  if (currentRoute === 'dashboard') {
    if (currentUser.role === 'admin') return <AdminDashboard />;
    if (currentUser.role === 'client') return <ClientDashboard />;
    if (currentUser.role === 'worker') return <AdminDashboard />; // Reusing admin dashboard structure for worker for brevity, ideally would be separate
  }

  if (currentRoute === 'new-request' && currentUser.role === 'client') return <NewRequestForm />;
  if (currentRoute === 'request-detail') return <RequestDetailView />;

  return <LandingView />; // Catch-all
};

export default function App() {
  return (
    <AppProvider>
      <div className="text-slate-900 selection:bg-blue-200 antialiased">
        <AppRouter />
      </div>
    </AppProvider>
  );
}