import React from 'react';

export function PresenceIndicator() {
  return (
    <span className="flex h-3 w-3">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-wanderly-400 opacity-75" />
      <span className="relative inline-flex h-3 w-3 rounded-full bg-wanderly-500" />
    </span>
  );
}
