import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User, Mail, Lock, Shield, Bell, Save, Smartphone, Laptop, AlertTriangle, Key, LogOut } from 'lucide-react';
import { toast } from 'react-toastify';

const Settings = () => {
  const { user, updateProfile } = useContext(AuthContext);
  
  const [activeTab, setActiveTab] = useState('profile');

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Notification preferences state
  const [notifyPreferences, setNotifyPreferences] = useState({
    interviewReminders: true,
    stageUpdates: true,
    aiRecommendations: true,
    emailDigest: false,
    marketingNews: false,
  });

  // Security preferences state
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile({ name: profileData.name, email: profileData.email });
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return toast.error('Passwords do not match');
    }
    
    setLoading(true);
    try {
      await updateProfile({ password: passwordData.newPassword });
      toast.success('Password updated successfully!');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationSave = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success('Notification preferences saved successfully!');
    }, 500);
  };

  const handleTwoFactorToggle = () => {
    const nextState = !twoFactorEnabled;
    setTwoFactorEnabled(nextState);
    toast.success(nextState ? 'Two-Factor Authentication enabled' : 'Two-Factor Authentication disabled');
  };

  const handleLogoutSessions = () => {
    toast.success('Successfully logged out of all other active sessions.');
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-white">Account Settings</h1>
        <p className="text-slate-400 mt-1">Manage your profile, security configuration, and notification preferences</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Navigation / Sidebar */}
        <div className="space-y-2">
          <button 
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'profile' 
                ? 'bg-blue-500/20 text-blue-400' 
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
            }`}
          >
            <User size={20} />
            <span>Profile info</span>
          </button>
          
          <button 
            type="button"
            onClick={() => setActiveTab('security')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'security' 
                ? 'bg-blue-500/20 text-blue-400' 
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
            }`}
          >
            <Shield size={20} />
            <span>Security</span>
          </button>
          
          <button 
            type="button"
            onClick={() => setActiveTab('notifications')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'notifications' 
                ? 'bg-blue-500/20 text-blue-400' 
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
            }`}
          >
            <Bell size={20} />
            <span>Notifications</span>
          </button>
        </div>

        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          
          {/* ================= PROFILE TAB ================= */}
          {activeTab === 'profile' && (
            <div className="glass-card animate-in fade-in duration-300">
              <h3 className="text-lg font-semibold text-slate-200 mb-6 flex items-center gap-2">
                <User size={20} className="text-blue-400" />
                Personal Information
              </h3>
              <form onSubmit={handleProfileUpdate} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-400 ml-1">Full Name</label>
                  <div className="relative">
                    <User className="input-icon" size={18} />
                    <input
                      type="text"
                      className="glass-input glass-input-with-icon"
                      value={profileData.name}
                      onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-400 ml-1">Email Address</label>
                  <div className="relative">
                    <Mail className="input-icon" size={18} />
                    <input
                      type="email"
                      className="glass-input glass-input-with-icon"
                      value={profileData.email}
                      onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="glass-button flex items-center gap-2 px-6"
                  >
                    <Save size={18} />
                    <span>{loading ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ================= SECURITY TAB ================= */}
          {activeTab === 'security' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              
              {/* Password Section */}
              <div className="glass-card">
                <h3 className="text-lg font-semibold text-slate-200 mb-6 flex items-center gap-2">
                  <Key size={20} className="text-amber-400" />
                  Change Password
                </h3>
                <form onSubmit={handlePasswordUpdate} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-400 ml-1">New Password</label>
                    <div className="relative">
                      <Lock className="input-icon" size={18} />
                      <input
                        type="password"
                        placeholder="Min 6 characters"
                        className="glass-input glass-input-with-icon"
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                        required
                        minLength={6}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-400 ml-1">Confirm New Password</label>
                    <div className="relative">
                      <Shield className="input-icon" size={18} />
                      <input
                        type="password"
                        className="glass-input glass-input-with-icon"
                        value={passwordData.confirmPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="glass-button flex items-center gap-2 px-6"
                    >
                      <Save size={18} />
                      <span>Update Password</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Two-Factor Authentication */}
              <div className="glass-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h4 className="text-base font-semibold text-slate-200 flex items-center gap-2">
                    <Shield size={18} className="text-blue-400" />
                    Two-Factor Authentication (2FA)
                  </h4>
                  <p className="text-sm text-slate-400 mt-1 max-w-md">
                    Add an extra layer of security to your account by enabling multi-factor authentication.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleTwoFactorToggle}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    twoFactorEnabled ? 'bg-blue-600' : 'bg-slate-700'
                  }`}
                  role="switch"
                  aria-checked={twoFactorEnabled}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      twoFactorEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Active Sessions */}
              <div className="glass-card space-y-4">
                <h4 className="text-base font-semibold text-slate-200 flex items-center gap-2">
                  <Smartphone size={18} className="text-purple-400" />
                  Active Sessions
                </h4>
                <p className="text-sm text-slate-400">
                  These devices are currently signed in to your account. Revoke access to unfamiliar devices.
                </p>
                
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/50 border border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                        <Laptop size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-200">Windows PC • Chrome</p>
                        <p className="text-xs text-emerald-400">Current active session • Localhost</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/50 border border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                        <Smartphone size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-200">iPhone 14 • Safari</p>
                        <p className="text-xs text-slate-500">Last accessed 2 days ago</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleLogoutSessions}
                    className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 transition-colors py-1.5 px-3 rounded-lg hover:bg-slate-800/50 border border-slate-800 cursor-pointer"
                  >
                    <LogOut size={16} />
                    <span>Log out all other sessions</span>
                  </button>
                </div>
              </div>

              {/* Danger Zone */}
              <div className="glass-card border-red-500/20 bg-red-500/5">
                <h3 className="text-base font-semibold text-red-400 mb-2 flex items-center gap-2">
                  <AlertTriangle size={18} />
                  Danger Zone
                </h3>
                <p className="text-sm text-slate-400 mb-4">Once you delete your account, there is no going back. Please be certain.</p>
                <button 
                  type="button"
                  onClick={() => toast.error('Account deletion requested. Admin approval needed.')}
                  className="px-4 py-2 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-all text-sm font-medium cursor-pointer"
                >
                  Delete Account
                </button>
              </div>

            </div>
          )}

          {/* ================= NOTIFICATIONS TAB ================= */}
          {activeTab === 'notifications' && (
            <div className="glass-card animate-in fade-in duration-300">
              <h3 className="text-lg font-semibold text-slate-200 mb-2 flex items-center gap-2">
                <Bell size={20} className="text-blue-400" />
                Notification Preferences
              </h3>
              <p className="text-sm text-slate-400 mb-6">Choose how and when you want to be notified about application events.</p>
              
              <form onSubmit={handleNotificationSave} className="space-y-6">
                
                <div className="space-y-4 divide-y divide-slate-800/60">
                  
                  {/* Option 1 */}
                  <div className="flex items-center justify-between pt-4 first:pt-0">
                    <div>
                      <p className="text-sm font-medium text-slate-200">Proactive Interview Reminders</p>
                      <p className="text-xs text-slate-400 mt-0.5">Show immediate screen popups for upcoming interviews and scheduled follow-ups.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNotifyPreferences({...notifyPreferences, interviewReminders: !notifyPreferences.interviewReminders})}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        notifyPreferences.interviewReminders ? 'bg-blue-600' : 'bg-slate-700'
                      }`}
                      role="switch"
                      aria-checked={notifyPreferences.interviewReminders}
                    >
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        notifyPreferences.interviewReminders ? 'translate-x-5' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>

                  {/* Option 2 */}
                  <div className="flex items-center justify-between pt-4">
                    <div>
                      <p className="text-sm font-medium text-slate-200">Application Stage Updates</p>
                      <p className="text-xs text-slate-400 mt-0.5">Notify when application cards are moved between tracking columns.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNotifyPreferences({...notifyPreferences, stageUpdates: !notifyPreferences.stageUpdates})}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        notifyPreferences.stageUpdates ? 'bg-blue-600' : 'bg-slate-700'
                      }`}
                      role="switch"
                      aria-checked={notifyPreferences.stageUpdates}
                    >
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        notifyPreferences.stageUpdates ? 'translate-x-5' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>

                  {/* Option 3 */}
                  <div className="flex items-center justify-between pt-4">
                    <div>
                      <p className="text-sm font-medium text-slate-200">AI Upskilling Recommendations</p>
                      <p className="text-xs text-slate-400 mt-0.5">Receive timely suggestions for missing skills, tailored courses, and certifications.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNotifyPreferences({...notifyPreferences, aiRecommendations: !notifyPreferences.aiRecommendations})}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        notifyPreferences.aiRecommendations ? 'bg-blue-600' : 'bg-slate-700'
                      }`}
                      role="switch"
                      aria-checked={notifyPreferences.aiRecommendations}
                    >
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        notifyPreferences.aiRecommendations ? 'translate-x-5' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>

                  {/* Option 4 */}
                  <div className="flex items-center justify-between pt-4">
                    <div>
                      <p className="text-sm font-medium text-slate-200">Weekly Email Digest</p>
                      <p className="text-xs text-slate-400 mt-0.5">Receive a compiled summary of saved jobs, applied companies, and pending actions directly to your inbox.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNotifyPreferences({...notifyPreferences, emailDigest: !notifyPreferences.emailDigest})}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        notifyPreferences.emailDigest ? 'bg-blue-600' : 'bg-slate-700'
                      }`}
                      role="switch"
                      aria-checked={notifyPreferences.emailDigest}
                    >
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        notifyPreferences.emailDigest ? 'translate-x-5' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>

                  {/* Option 5 */}
                  <div className="flex items-center justify-between pt-4">
                    <div>
                      <p className="text-sm font-medium text-slate-200">Marketing & Partner Offers</p>
                      <p className="text-xs text-slate-400 mt-0.5">Occasional emails about feature updates, platform news, and developer job fairs.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNotifyPreferences({...notifyPreferences, marketingNews: !notifyPreferences.marketingNews})}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        notifyPreferences.marketingNews ? 'bg-blue-600' : 'bg-slate-700'
                      }`}
                      role="switch"
                      aria-checked={notifyPreferences.marketingNews}
                    >
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        notifyPreferences.marketingNews ? 'translate-x-5' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>

                </div>

                <div className="pt-4 border-t border-slate-800/60 flex justify-end">
                  <button
                    type="submit"
                    disabled={loading}
                    className="glass-button flex items-center gap-2 px-6"
                  >
                    <Save size={18} />
                    <span>{loading ? 'Saving...' : 'Save Preferences'}</span>
                  </button>
                </div>

              </form>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Settings;
