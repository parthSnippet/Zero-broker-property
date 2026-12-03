import React from 'react';
import { BrowseProperties } from './BrowseProperties';
import { useLanguage } from '../context/LanguageContext';

export const RoomsAndPG: React.FC<{ intent?: 'room' | 'pg' }> = ({ intent = 'pg' }) => {
  const { t } = useLanguage();

  if (intent === 'room') {
    return (
      <BrowseProperties
        presetIntent="room"
        pageTitle={t.browse.roomTitle}
        pageSubtitle={t.browse.roomSubtitle}
      />
    );
  }

  return (
    <BrowseProperties
      presetIntent="pg"
      pageTitle={t.browse.pgTitle}
      pageSubtitle={t.browse.pgSubtitle}
    />
  );
};
