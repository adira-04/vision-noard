import React, { useState, useEffect } from 'react';
import { Calendar, Target, BookOpen, Briefcase, DollarSign, CheckCircle2, Circle, Plus, Trash2, Edit2, Save, Bell, FileText, Link, Image, Video, X, Clock, TrendingUp, Cloud, CloudOff } from 'lucide-react';

export default function PlacementVisionTracker() {
  const [activeTab, setActiveTab] = useState('vision');
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [lastSynced, setLastSynced] = useState(null);
  
  const [goals, setGoals] = useState([
    { id: 1, category: 'placement', text: 'Get placed in a top company', progress: 0 },
    { id: 2, category: 'learning', text: 'Master DSA fundamentals', progress: 30 },
    { id: 3, category: 'income', text: 'Start earning side income', progress: 10 }
  ]);
  
  const [dailyTasks, setDailyTasks] = useState([
    { id: 1, text: 'Solve 2 DSA problems', done: false, date: new Date().toISOString().split('T')[0] },
    { id: 2, text: 'Apply to 3 companies', done: false, date: new Date().toISOString().split('T')[0] },
    { id: 3, text: 'Work on college project (30 min)', done: false, date: new Date().toISOString().split('T')[0] },
    { id: 4, text: 'Learn something new in ML', done: false, date: new Date().toISOString().split('T')[0] }
  ]);

  const [applications, setApplications] = useState([
    { id: 1, company: 'Sample Company', type: 'On-Campus', deadline: '2025-01-15', status: 'Applied', notes: '', reminder: true }
  ]);

  const [resources, setResources] = useState([
    { id: 1, name: 'DSA Notes.pdf', type: 'pdf', url: '', deadline: '2025-12-20', notes: 'Complete by month end' }
  ]);

  const [dailyNotes, setDailyNotes] = useState({
    today: '',
    tomorrow: '',
    reflection: ''
  });

  const [showResourceModal, setShowResourceModal] = useState(false);
  const [newResource, setNewResource] = useState({ name: '', type: 'pdf', url: '', deadline: '', notes: '' });
  const [newTask, setNewTask] = useState('');
  const [newApp, setNewApp] = useState({ company: '', type: 'On-Campus', deadline: '', status: 'To Apply', notes: '', reminder: true });
  const [editingApp, setEditingApp] = useState(null);
  const [todayDate] = useState(new Date().toISOString().split('T')[0]);

  // Load data from cloud storage on mount
  useEffect(() => {
    loadFromCloud();
  }, []);

  // Auto-save to cloud whenever data changes
  useEffect(() => {
    if (!loading) {
      saveToCloud();
    }
  }, [goals, dailyTasks, applications, resources, dailyNotes]);

  const loadFromCloud = async () => {
    try {
      setSyncing(true);
      
      // Load all data from cloud storage
      const goalsData = await window.storage.get('placement-goals');
      const tasksData = await window.storage.get('placement-tasks');
      const appsData = await window.storage.get('placement-apps');
      const resourcesData = await window.storage.get('placement-resources');
      const notesData = await window.storage.get('placement-notes');
      
      if (goalsData?.value) setGoals(JSON.parse(goalsData.value));
      if (tasksData?.value) setDailyTasks(JSON.parse(tasksData.value));
      if (appsData?.value) setApplications(JSON.parse(appsData.value));
      if (resourcesData?.value) setResources(JSON.parse(resourcesData.value));
      if (notesData?.value) setDailyNotes(JSON.parse(notesData.value));
      
      setLastSynced(new Date());
      setLoading(false);
    } catch (error) {
      console.log('First time load - using default data');
      setLoading(false);
    } finally {
      setSyncing(false);
    }
  };

  const saveToCloud = async () => {
    try {
      setSyncing(true);
      
      // Save all data to cloud storage
      await window.storage.set('placement-goals', JSON.stringify(goals));
      await window.storage.set('placement-tasks', JSON.stringify(dailyTasks));
      await window.storage.set('placement-apps', JSON.stringify(applications));
      await window.storage.set('placement-resources', JSON.stringify(resources));
      await window.storage.set('placement-notes', JSON.stringify(dailyNotes));
      
      setLastSynced(new Date());
    } catch (error) {
      console.error('Error saving to cloud:', error);
    } finally {
      setSyncing(false);
    }
  };

  const updateGoalProgress = (id, progress) => {
    setGoals(goals.map(g => g.id === id ? { ...g, progress } : g));
  };

  const addDailyTask = () => {
    if (newTask.trim()) {
      setDailyTasks([...dailyTasks, { id: Date.now(), text: newTask, done: false, date: todayDate }]);
      setNewTask('');
    }
  };

  const toggleTask = (id) => {
    setDailyTasks(dailyTasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const deleteTask = (id) => {
    setDailyTasks(dailyTasks.filter(t => t.id !== id));
  };

  const addApplication = () => {
    if (newApp.company.trim() && newApp.deadline) {
      setApplications([...applications, { ...newApp, id: Date.now() }]);
      setNewApp({ company: '', type: 'On-Campus', deadline: '', status: 'To Apply', notes: '', reminder: true });
    }
  };

  const updateApplication = (id, field, value) => {
    setApplications(applications.map(a => a.id === id ? { ...a, [field]: value } : a));
  };

  const deleteApplication = (id) => {
    setApplications(applications.filter(a => a.id !== id));
  };

  const addResource = () => {
    if (newResource.name.trim()) {
      setResources([...resources, { ...newResource, id: Date.now() }]);
      setNewResource({ name: '', type: 'pdf', url: '', deadline: '', notes: '' });
      setShowResourceModal(false);
    }
  };

  const deleteResource = (id) => {
    setResources(resources.filter(r => r.id !== id));
  };

  const isDeadlineSoon = (deadline) => {
    const days = Math.ceil((new Date(deadline) - new Date(todayDate)) / (1000 * 60 * 60 * 24));
    return days <= 3 && days >= 0;
  };

  const isOverdue = (deadline) => {
    return new Date(deadline) < new Date(todayDate);
  };

  const completedToday = dailyTasks.filter(t => t.done && t.date === todayDate).length;
  const totalToday = dailyTasks.filter(t => t.date === todayDate).length;

  const getResourceIcon = (type) => {
    switch(type) {
      case 'pdf': return <FileText className="w-5 h-5" />;
      case 'video': return <Video className="w-5 h-5" />;
      case 'image': return <Image className="w-5 h-5" />;
      case 'link': return <Link className="w-5 h-5" />;
      default: return <FileText className="w-5 h-5" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 flex items-center justify-center">
        <div className="text-center">
          <Cloud className="w-16 h-16 mx-auto mb-4 text-indigo-600 animate-pulse" />
          <p className="text-xl font-semibold text-gray-700">Loading your data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                Your Success Dashboard 🚀
              </h1>
              <p className="text-gray-600">Track placements, learning, and achieve financial independence</p>
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Calendar className="w-4 h-4" />
                {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
              <div className="flex items-center gap-2 text-xs">
                {syncing ? (
                  <>
                    <Cloud className="w-4 h-4 text-indigo-600 animate-pulse" />
                    <span className="text-indigo-600">Syncing...</span>
                  </>
                ) : (
                  <>
                    <Cloud className="w-4 h-4 text-green-600" />
                    <span className="text-green-600">
                      Synced {lastSynced ? new Date(lastSynced).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'now'}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
          
          {/* Cloud Storage Info Banner */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <Cloud className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-green-900 mb-1">✅ Cloud Sync Enabled!</p>
                <p className="text-green-700">Your data automatically syncs across all your devices. Open this same page on your phone or laptop to access your data anywhere!</p>
              </div>
            </div>
          </div>
          
          {/* Progress Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 p-4 rounded-xl text-white">
              <div className="font-semibold text-sm mb-1">Today's Tasks</div>
              <div className="text-2xl md:text-3xl font-bold">{completedToday}/{totalToday}</div>
              <div className="text-xs opacity-90 mt-1">Keep going! 💪</div>
            </div>
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-4 rounded-xl text-white">
              <div className="font-semibold text-sm mb-1">Applications</div>
              <div className="text-2xl md:text-3xl font-bold">{applications.length}</div>
              <div className="text-xs opacity-90 mt-1">Active tracking</div>
            </div>
            <div className="bg-gradient-to-br from-pink-500 to-pink-600 p-4 rounded-xl text-white">
              <div className="font-semibold text-sm mb-1">Urgent</div>
              <div className="text-2xl md:text-3xl font-bold">
                {applications.filter(a => isDeadlineSoon(a.deadline)).length}
              </div>
              <div className="text-xs opacity-90 mt-1">Deadlines soon</div>
            </div>
            <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-4 rounded-xl text-white">
              <div className="font-semibold text-sm mb-1">Resources</div>
              <div className="text-2xl md:text-3xl font-bold">{resources.length}</div>
              <div className="text-xs opacity-90 mt-1">Files & links</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {[
            { id: 'vision', label: 'Vision', icon: Target },
            { id: 'daily', label: 'Daily', icon: CheckCircle2 },
            { id: 'applications', label: 'Applications', icon: Briefcase },
            { id: 'notes', label: 'Notes', icon: FileText },
            { id: 'resources', label: 'Resources', icon: BookOpen }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 rounded-xl font-semibold transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg scale-105'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              <tab.icon className="w-4 h-4 md:w-5 md:h-5" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Vision Board Tab */}
        {activeTab === 'vision' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Your Big Picture Goals</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {goals.map(goal => (
                  <div key={goal.id} className="relative">
                    <div className={`p-6 rounded-xl border-2 ${
                      goal.category === 'placement' ? 'border-indigo-200 bg-indigo-50' :
                      goal.category === 'learning' ? 'border-purple-200 bg-purple-50' : 
                      'border-pink-200 bg-pink-50'
                    }`}>
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${
                        goal.category === 'placement' ? 'bg-indigo-100' :
                        goal.category === 'learning' ? 'bg-purple-100' : 'bg-pink-100'
                      }`}>
                        {goal.category === 'placement' ? <Briefcase className="text-indigo-600" /> :
                         goal.category === 'learning' ? <BookOpen className="text-purple-600" /> :
                         <DollarSign className="text-pink-600" />}
                      </div>
                      <h3 className="text-xl font-bold text-gray-800 mb-4">{goal.text}</h3>
                      <div className="mb-2">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600">Progress</span>
                          <span className="font-bold text-gray-800">{goal.progress}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={goal.progress}
                          onChange={(e) => updateGoalProgress(goal.id, e.target.value)}
                          className="w-full h-2 rounded-lg appearance-none cursor-pointer"
                          style={{
                            background: `linear-gradient(to right, ${
                              goal.category === 'placement' ? '#4f46e5' :
                              goal.category === 'learning' ? '#9333ea' : '#ec4899'
                            } ${goal.progress}%, #e5e7eb ${goal.progress}%)`
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Motivational Section */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl shadow-xl p-8 text-white text-center">
              <TrendingUp className="w-12 h-12 mx-auto mb-4" />
              <h3 className="text-2xl font-bold mb-2">You're Making Progress!</h3>
              <p className="text-indigo-100">Every small step counts. Stay consistent, stay focused, and success will follow. 🌟</p>
            </div>
          </div>
        )}

        {/* Daily Tasks Tab */}
        {activeTab === 'daily' && (
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Today's Focus</h2>
            
            {/* Add Task */}
            <div className="flex gap-2 mb-6">
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addDailyTask()}
                placeholder="Add a task for today..."
                className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-400 text-sm md:text-base"
              />
              <button
                onClick={addDailyTask}
                className="px-4 md:px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            {/* Task List */}
            <div className="space-y-3">
              {dailyTasks.filter(t => t.date === todayDate).map(task => (
                <div
                  key={task.id}
                  className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                    task.done ? 'bg-green-50 border-green-300' : 'bg-gray-50 border-gray-200 hover:border-indigo-300'
                  }`}
                >
                  <button
                    onClick={() => toggleTask(task.id)}
                    className={`flex-shrink-0 ${task.done ? 'text-green-600' : 'text-gray-400 hover:text-indigo-600'}`}
                  >
                    {task.done ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                  </button>
                  <span className={`flex-1 text-sm md:text-base ${task.done ? 'line-through text-gray-500' : 'text-gray-800 font-medium'}`}>
                    {task.text}
                  </span>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="text-red-500 hover:text-red-700 transition-colors"
                  >
                    <Trash2 className="w-4 h-4 md:w-5 md:h-5" />
                  </button>
                </div>
              ))}
              {dailyTasks.filter(t => t.date === todayDate).length === 0 && (
                <div className="text-center py-12 text-gray-400">
                  <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No tasks for today. Add some to get started!</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Applications Tab */}
        {activeTab === 'applications' && (
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Application Tracker</h2>
            
            {/* Add Application Form */}
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-xl mb-6 border-2 border-indigo-100">
              <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
                <input
                  type="text"
                  placeholder="Company Name"
                  value={newApp.company}
                  onChange={(e) => setNewApp({ ...newApp, company: e.target.value })}
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-400 text-sm"
                />
                <select
                  value={newApp.type}
                  onChange={(e) => setNewApp({ ...newApp, type: e.target.value })}
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-400 text-sm"
                >
                  <option>On-Campus</option>
                  <option>Off-Campus</option>
                  <option>Internship</option>
                </select>
                <input
                  type="date"
                  value={newApp.deadline}
                  onChange={(e) => setNewApp({ ...newApp, deadline: e.target.value })}
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-400 text-sm"
                />
                <select
                  value={newApp.status}
                  onChange={(e) => setNewApp({ ...newApp, status: e.target.value })}
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-400 text-sm"
                >
                  <option>To Apply</option>
                  <option>Applied</option>
                  <option>OA Pending</option>
                  <option>Interview</option>
                  <option>Rejected</option>
                  <option>Offer</option>
                </select>
                <label className="flex items-center gap-2 px-4 py-2 border-2 border-gray-200 rounded-lg bg-white">
                  <input
                    type="checkbox"
                    checked={newApp.reminder}
                    onChange={(e) => setNewApp({ ...newApp, reminder: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <Bell className="w-4 h-4 text-gray-600" />
                  <span className="text-sm hidden md:inline">Remind</span>
                </label>
                <button
                  onClick={addApplication}
                  className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
                >
                  <Plus className="w-5 h-5 mx-auto" />
                </button>
              </div>
            </div>

            {/* Applications List */}
            <div className="space-y-3">
              {applications.sort((a, b) => new Date(a.deadline) - new Date(b.deadline)).map(app => (
                <div
                  key={app.id}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    isOverdue(app.deadline) ? 'bg-red-50 border-red-300' :
                    isDeadlineSoon(app.deadline) ? 'bg-yellow-50 border-yellow-300' :
                    'bg-gray-50 border-gray-200'
                  }`}
                >
                  {editingApp === app.id ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <input
                          type="text"
                          value={app.company}
                          onChange={(e) => updateApplication(app.id, 'company', e.target.value)}
                          className="px-3 py-2 border-2 rounded-lg text-sm"
                        />
                        <select
                          value={app.type}
                          onChange={(e) => updateApplication(app.id, 'type', e.target.value)}
                          className="px-3 py-2 border-2 rounded-lg text-sm"
                        >
                          <option>On-Campus</option>
                          <option>Off-Campus</option>
                          <option>Internship</option>
                        </select>
                        <input
                          type="date"
                          value={app.deadline}
                          onChange={(e) => updateApplication(app.id, 'deadline', e.target.value)}
                          className="px-3 py-2 border-2 rounded-lg text-sm"
                        />
                        <select
                          value={app.status}
                          onChange={(e) => updateApplication(app.id, 'status', e.target.value)}
                          className="px-3 py-2 border-2 rounded-lg text-sm"
                        >
                          <option>To Apply</option>
                          <option>Applied</option>
                          <option>OA Pending</option>
                          <option>Interview</option>
                          <option>Rejected</option>
                          <option>Offer</option>
                        </select>
                      </div>
                      <textarea
                        value={app.notes}
                        onChange={(e) => updateApplication(app.id, 'notes', e.target.value)}
                        placeholder="Add notes..."
                        className="w-full px-3 py-2 border-2 rounded-lg text-sm resize-none"
                        rows="2"
                      />
                      <div className="flex gap-2">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={app.reminder}
                            onChange={(e) => updateApplication(app.id, 'reminder', e.target.checked)}
                            className="w-4 h-4"
                          />
                          <span className="text-sm">Enable reminder</span>
                        </label>
                        <button
                          onClick={() => setEditingApp(null)}
                          className="ml-auto px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700"
                        >
                          <Save className="w-4 h-4 inline mr-1" /> Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col md:flex-row md:items-center gap-3">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <h3 className="text-lg font-bold text-gray-800">{app.company}</h3>
                          <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-semibold">
                            {app.type}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            app.status === 'Offer' ? 'bg-green-100 text-green-700' :
                            app.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                            app.status === 'Interview' ? 'bg-purple-100 text-purple-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {app.status}
                          </span>
                          {app.reminder && <Bell className="w-4 h-4 text-indigo-600" />}
                        </div>
                        <div className="text-sm text-gray-600 mb-1">
                          <Calendar className="w-4 h-4 inline mr-1" />
                          Deadline: {new Date(app.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          {isDeadlineSoon(app.deadline) && !isOverdue(app.deadline) && (
                            <span className="ml-2 text-yellow-600 font-semibold">⚠️ Soon!</span>
                          )}
                          {isOverdue(app.deadline) && (
                            <span className="ml-2 text-red-600 font-semibold">🚨 Overdue!</span>
                          )}
                        </div>
                        {app.notes && (
                          <div className="text-sm text-gray-500 italic mt-1 line-clamp-2">
                            {app.notes}
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setEditingApp(app.id)}
                          className="px-3 py-2 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteApplication(app.id)}
                          className="px-3 py-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Notes Tab */}
        {activeTab === 'notes' && (
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Daily Reflections</h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  📝 What I did today
                </label>
                <textarea
                  value={dailyNotes.today}
                  onChange={(e) => setDailyNotes({ ...dailyNotes, today: e.target.value })}
                  placeholder="List your accomplishments, tasks completed, problems solved..."
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-400 resize-none"
                  rows="4"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  🎯 What I'll do tomorrow
                </label>
                <textarea
                  value={dailyNotes.tomorrow}
                  onChange={(e) => setDailyNotes({ ...dailyNotes, tomorrow: e.target.value })}
                  placeholder="Plan your tasks, set priorities, prepare for interviews..."
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-400 resize-none"
                  rows="4"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  💭 Thoughts & Learnings
                </label>
                <textarea
                  value={dailyNotes.reflection}
                  onChange={(e) => setDailyNotes({ ...dailyNotes, reflection: e.target.value })}
                  placeholder="What did you learn? Any challenges? How are you feeling?"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-400 resize-none"
                  rows="4"
                />
              </div>

              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-xl border-2 border-indigo-100">
                <p className="text-sm text-gray-700">
                  <strong>💡 Tip:</strong> Daily reflection helps track progress and identify patterns. Review this weekly to see how far you've come!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Resources Tab */}
        {activeTab === 'resources' && (
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Resources & Files</h2>
              <button
                onClick={() => setShowResourceModal(true)}
                className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Add Resource
              </button>
            </div>

            {/* Resources Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {resources.map(resource => (
                <div key={resource.id} className="p-4 border-2 border-gray-200 rounded-xl hover:border-indigo-300 transition-all">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${
                      resource.type === 'pdf' ? 'bg-red-100 text-red-600' :
                      resource.type === 'video' ? 'bg-purple-100 text-purple-600' :
                      resource.type === 'image' ? 'bg-green-100 text-green-600' :
                      'bg-blue-100 text-blue-600'
                    }`}>
                      {getResourceIcon(resource.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-800 truncate">{resource.name}</h3>
                      {resource.url && (
                        <a href={resource.url} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-600 hover:underline truncate block">
                          {resource.url}
                        </a>
                      )}
                      {resource.deadline && (
                        <p className={`text-xs mt-1 ${isOverdue(resource.deadline) ? 'text-red-600 font-semibold' : 'text-gray-500'}`}>
                          Due: {new Date(resource.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </p>
                      )}
                      {resource.notes && (
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{resource.notes}</p>
                      )}
                    </div>
                    <button
                      onClick={() => deleteResource(resource.id)}
                      className="text-red-500 hover:text-red-700 flex-shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {resources.length === 0 && (
              <div className="text-center py-12 text-gray-400">
                <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No resources yet. Add PDFs, videos, or links to track!</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Resource Modal */}
      {showResourceModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800">Add New Resource</h3>
              <button onClick={() => setShowResourceModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  value={newResource.name}
                  onChange={(e) => setNewResource({ ...newResource, name: e.target.value })}
                  placeholder="e.g., DSA Notes, ML Tutorial"
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-400"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Type</label>
                <select
                  value={newResource.type}
                  onChange={(e) => setNewResource({ ...newResource, type: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-400"
                >
                  <option value="pdf">PDF</option>
                  <option value="video">Video</option>
                  <option value="image">Image</option>
                  <option value="link">Link</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">URL (Optional)</label>
                <input
                  type="url"
                  value={newResource.url}
                  onChange={(e) => setNewResource({ ...newResource, url: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-400"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Deadline (Optional)</label>
                <input
                  type="date"
                  value={newResource.deadline}
                  onChange={(e) => setNewResource({ ...newResource, deadline: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-400"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Notes (Optional)</label>
                <textarea
                  value={newResource.notes}
                  onChange={(e) => setNewResource({ ...newResource, notes: e.target.value })}
                  placeholder="Add any notes or reminders..."
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-400 resize-none"
                  rows="3"
                />
              </div>

              <button
                onClick={addResource}
                className="w-full px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
              >
                Add Resource
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}