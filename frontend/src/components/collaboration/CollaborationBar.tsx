import React from 'react';
import { PresenceIndicator } from './PresenceIndicator';
import { generateInitials } from '@/lib/utils';

interface Collaborator {
  userId: string;
  displayName: string;
  avatar?: string;
  isEditing?: boolean;
}

interface CollaborationBarProps {
  collaborators: Collaborator[];
}

export function CollaborationBar({ collaborators }: CollaborationBarProps) {
  if (collaborators.length === 0) return null;

  return (
    <div className="mt-3 flex items-center gap-2">
      <div className="flex -space-x-2">
        {collaborators.slice(0, 5).map((collaborator) => (
          <div key={collaborator.userId} className="relative">
            {collaborator.avatar ? (
              <img
                src={collaborator.avatar}
                alt={collaborator.displayName}
                className="h-8 w-8 rounded-full border-2 border-white object-cover dark:border-gray-900"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-wanderly-600 text-[10px] font-bold text-white dark:border-gray-900">
                {generateInitials(collaborator.displayName)}
              </div>
            )}
            {collaborator.isEditing && (
              <div className="absolute -bottom-0.5 -right-0.5">
                <PresenceIndicator />
              </div>
            )}
          </div>
        ))}
        {collaborators.length > 5 && (
          <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-gray-100 text-[10px] font-medium text-gray-500 dark:border-gray-900 dark:bg-gray-800 dark:text-gray-400">
            +{collaborators.length - 5}
          </div>
        )}
      </div>
      <span className="text-xs text-gray-400 dark:text-gray-500">
        {collaborators.length} {collaborators.length === 1 ? 'person' : 'people'} viewing
      </span>
    </div>
  );
}
