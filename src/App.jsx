import React, { useState, useEffect, useMemo } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { TrendingUp, Package, Users, DollarSign, Search, Filter, Download, ChevronDown, ChevronUp, Calendar } from 'lucide-react';

const Dashboard = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    year: 'all',
    quarter: 'all',
    productLine: 'all',
    status: 'all'
  });
  const [expandedRow, setExpandedRow] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'ORDERDATE', direction: 'desc' });
  const [timeView, setTimeView] = useState('month');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await fetch('https://arys-garage.onrender.com/sales');
      const result = await response.json();
      setData(result);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const filteredData = useMemo(() => {
    return data.filter(item => {
      const matchesSearch = !searchTerm || 
        Object.values(item).some(val => 
          String(val).toLowerCase().includes(searchTerm.toLowerCase())
        );
      const matchesYear = filters.year === 'all' || item.YEAR_ID === filters.year;
      const matchesQuarter = filters.quarter === 'all' || item.QTR_ID === filters.quarter;
      const matchesProduct = filters.productLine === 'all' || item.PRODUCTLINE === filters.productLine;
      const matchesStatus = filters.status === 'all' || item.STATUS === filters.status;
      
      return matchesSearch && matchesYear && matchesQuarter && matchesProduct && matchesStatus;
    });
  }, [data, searchTerm, filters]);

  const sortedData = useMemo(() => {
    const sorted = [...filteredData];
    if (sortConfig.key) {
      sorted.sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return sorted;
  }, [filteredData, sortConfig]);

  const metrics = useMemo(() => {
    const totalRevenue = filteredData.reduce((sum, item) => sum + item.SALES, 0);
    const orderCount = filteredData.length;
    const uniqueCustomers = new Set(filteredData.map(item => item.CUSTOMERNAME)).size;
    const avgOrder = orderCount > 0 ? totalRevenue / orderCount : 0;
    
    return { totalRevenue, orderCount, uniqueCustomers, avgOrder };
  }, [filteredData]);

  const revenueByTime = useMemo(() => {
    const grouped = {};
    filteredData.forEach(item => {
      const key = timeView === 'month' 
        ? `${item.YEAR}-${String(item.MONTH).padStart(2, '0')}`
        : `${item.YEAR} Q${item.QUARTER}`;
      grouped[key] = (grouped[key] || 0) + item.SALES;
    });
    return Object.entries(grouped)
      .map(([key, value]) => ({ time: key, revenue: value }))
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [filteredData, timeView]);

  const topProducts = useMemo(() => {
    const grouped = {};
    filteredData.forEach(item => {
      grouped[item.PRODUCTLINE] = (grouped[item.PRODUCTLINE] || 0) + item.SALES;
    });
    return Object.entries(grouped)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [filteredData]);

  const salesByStatus = useMemo(() => {
    const grouped = {};
    filteredData.forEach(item => {
      grouped[item.STATUS] = (grouped[item.STATUS] || 0) + item.SALES;
    });
    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [filteredData]);

  const uniqueValues = useMemo(() => ({
    years: ['all', ...new Set(data.map(item => item.YEAR_ID))].sort(),
    quarters: ['all', '1', '2', '3', '4'],
    productLines: ['all', ...new Set(data.map(item => item.PRODUCTLINE))].sort(),
    statuses: ['all', ...new Set(data.map(item => item.STATUS))].sort()
  }), [data]);

  const COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#ec4899'];

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const exportCSV = () => {
    const headers = Object.keys(filteredData[0] || {});
    const csv = [
      headers.join(','),
      ...filteredData.map(row => headers.map(h => row[h]).join(','))
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sales-data.csv';
    a.click();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-blue-400 text-lg font-medium">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-lg border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  ARYS GARAGE
                </h1>
                <p className="text-xs text-slate-400">Analytics Dashboard</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search orders..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
              
              <button
                onClick={exportCSV}
                className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300"
              >
                <Download className="w-4 h-4" />
                <span className="text-sm font-medium">Export</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Filters */}
        <div className="bg-slate-800/30 backdrop-blur-lg border border-slate-700 rounded-xl p-4">
          <div className="flex items-center space-x-2 mb-3">
            <Filter className="w-4 h-4 text-blue-400" />
            <span className="text-sm font-medium text-slate-300">Filters</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Object.entries(filters).map(([key, value]) => (
              <select
                key={key}
                value={value}
                onChange={(e) => setFilters(prev => ({ ...prev, [key]: e.target.value }))}
                className="px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                {uniqueValues[key === 'productLine' ? 'productLines' : key === 'status' ? 'statuses' : key + 's'].map(opt => (
                  <option key={opt} value={opt}>
                    {key.charAt(0).toUpperCase() + key.slice(1)}: {opt === 'all' ? 'All' : opt}
                  </option>
                ))}
              </select>
            ))}
          </div>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: DollarSign, label: 'Total Revenue', value: `$${metrics.totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, color: 'from-blue-500 to-blue-600' },
            { icon: Package, label: 'Total Orders', value: metrics.orderCount.toLocaleString(), color: 'from-purple-500 to-purple-600' },
            { icon: Users, label: 'Unique Customers', value: metrics.uniqueCustomers.toLocaleString(), color: 'from-green-500 to-green-600' },
            { icon: TrendingUp, label: 'Avg Order Value', value: `$${metrics.avgOrder.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, color: 'from-orange-500 to-orange-600' }
          ].map((metric, idx) => (
            <div key={idx} className="bg-slate-800/40 backdrop-blur-lg border border-slate-700 rounded-xl p-6 hover:transform hover:scale-105 transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 bg-gradient-to-br ${metric.color} rounded-lg flex items-center justify-center`}>
                  <metric.icon className="w-6 h-6" />
                </div>
              </div>
              <p className="text-slate-400 text-sm mb-1">{metric.label}</p>
              <p className="text-3xl font-bold">{metric.value}</p>
            </div>
          ))}
        </div>

        {/* Revenue Chart */}
        <div className="bg-slate-800/40 backdrop-blur-lg border border-slate-700 rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-blue-400" />
              <span>Revenue Trend</span>
            </h2>
            <div className="flex space-x-2">
              {['month', 'quarter'].map(view => (
                <button
                  key={view}
                  onClick={() => setTimeView(view)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    timeView === view
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {view.charAt(0).toUpperCase() + view.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={revenueByTime}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} />
              <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                labelStyle={{ color: '#e2e8f0' }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fillOpacity={1} fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Products */}
          <div className="bg-slate-800/40 backdrop-blur-lg border border-slate-700 rounded-xl p-6">
            <h2 className="text-xl font-bold mb-6 flex items-center space-x-2">
              <Package className="w-5 h-5 text-purple-400" />
              <span>Top Product Lines</span>
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topProducts} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis type="number" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} width={100} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#e2e8f0' }}
                />
                <Bar dataKey="value" fill="#8b5cf6" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Sales by Status */}
          <div className="bg-slate-800/40 backdrop-blur-lg border border-slate-700 rounded-xl p-6">
            <h2 className="text-xl font-bold mb-6 flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-green-400" />
              <span>Sales by Status</span>
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={salesByStatus}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {salesByStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#e2e8f0' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-slate-800/40 backdrop-blur-lg border border-slate-700 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-slate-700">
            <h2 className="text-xl font-bold flex items-center space-x-2">
              <Package className="w-5 h-5 text-blue-400" />
              <span>Detailed Orders</span>
              <span className="text-sm font-normal text-slate-400">({sortedData.length} records)</span>
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-700/50 sticky top-0">
                <tr>
                  {['Order #', 'Customer', 'Product', 'Quantity', 'Price', 'Sales', 'Status', 'Date'].map((header, idx) => {
                    const keys = ['ORDERNUMBER', 'CUSTOMERNAME', 'PRODUCTLINE', 'QUANTITYORDERED', 'PRICEEACH', 'SALES', 'STATUS', 'ORDERDATE'];
                    return (
                      <th
                        key={idx}
                        onClick={() => handleSort(keys[idx])}
                        className="px-6 py-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider cursor-pointer hover:bg-slate-700 transition-colors"
                      >
                        <div className="flex items-center space-x-1">
                          <span>{header}</span>
                          {sortConfig.key === keys[idx] && (
                            sortConfig.direction === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                          )}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {sortedData.slice(0, 50).map((row, idx) => (
                  <React.Fragment key={idx}>
                    <tr
                      onClick={() => setExpandedRow(expandedRow === idx ? null : idx)}
                      className="hover:bg-slate-700/30 cursor-pointer transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-400">{row.ORDERNUMBER}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{row.CUSTOMERNAME}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{row.PRODUCTLINE}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{row.QUANTITYORDERED}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">${row.PRICEEACH}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-400">${row.SALES.toLocaleString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                          row.STATUS === 'Shipped' ? 'bg-green-500/20 text-green-400' :
                          row.STATUS === 'Cancelled' ? 'bg-red-500/20 text-red-400' :
                          'bg-yellow-500/20 text-yellow-400'
                        }`}>
                          {row.STATUS}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{new Date(row.ORDERDATE).toLocaleDateString()}</td>
                    </tr>
                    {expandedRow === idx && (
                      <tr className="bg-slate-700/20">
                        <td colSpan="8" className="px-6 py-4">
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div><span className="text-slate-400">Product Code:</span> <span className="font-medium">{row.PRODUCTCODE}</span></div>
                            <div><span className="text-slate-400">MSRP:</span> <span className="font-medium">${row.MSRP}</span></div>
                            <div><span className="text-slate-400">Phone:</span> <span className="font-medium">{row.PHONE}</span></div>
                            <div><span className="text-slate-400">City:</span> <span className="font-medium">{row.CITY}, {row.STATE}</span></div>
                            <div><span className="text-slate-400">Address:</span> <span className="font-medium">{row.ADDRESSLINE1}</span></div>
                            <div><span className="text-slate-400">Country:</span> <span className="font-medium">{row.COUNTRY}</span></div>
                            <div><span className="text-slate-400">Contact:</span> <span className="font-medium">{row.CONTACTFIRSTNAME} {row.CONTACTLASTNAME}</span></div>
                            <div><span className="text-slate-400">Deal Size:</span> <span className="font-medium">{row.DEALSIZE}</span></div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
