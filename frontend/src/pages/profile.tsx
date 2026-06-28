import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@apollo/client';
import { ME } from '@/graphql/queries';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { generateInitials, formatDate } from '@/lib/utils';
import { useEffect } from 'react';
import { FiUser, FiMail, FiCalendar, FiSave, FiCamera } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { isAuthenticated, isLoading: authLoading, user, updateUser } = useAuth();
  const router = useRouter();
  const { data, loading } = useQuery(ME, { fetchPolicy: 'network-only' });
  const [displayName, setDisplayName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/api/auth/signin');
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    if (user) setDisplayName(user.displayName);
  }, [user]);

  if (authLoading || loading) return <LoadingSpinner text="Loading profile..." />;
  if (!isAuthenticated || !user) return null;

  const me = data?.me;

  const handleSave = async () => {
    if (!displayName.trim()) {
      toast.error('Display name cannot be empty');
      return;
    }
    setIsSaving(true);
    try {
      updateUser({ ...user, displayName: displayName.trim() });
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
        Profile
      </h1>

      <div className="mt-8 card">
        <div className="flex flex-col items-center sm:flex-row sm:items-start sm:gap-6">
          <div className="relative">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.displayName}
                className="h-24 w-24 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-wanderly-600 text-2xl font-bold text-white">
                {generateInitials(user.displayName)}
              </div>
            )}
            <button className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-gray-100 text-gray-600 shadow-sm hover:bg-gray-200 dark:border-gray-900 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700">
              <FiCamera className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 flex-1 text-center sm:mt-0 sm:text-left">
            <div className="space-y-4">
              <div>
                <label className="label">Display Name</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <FiMail className="h-4 w-4" />
                {user.email}
              </div>

              {me?.createdAt && (
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                  <FiCalendar className="h-4 w-4" />
                  Member since {formatDate(me.createdAt)}
                </div>
              )}

              <button
                onClick={handleSave}
                disabled={isSaving}
                className="btn-primary flex items-center gap-2"
              >
                <FiSave className="h-4 w-4" />
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 card">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Account</h2>
        <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          <p>Auth Provider: {me?.authProvider || 'local'}</p>
        </div>
      </div>
    </div>
  );
}
