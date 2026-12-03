import React from 'react';
import { BrowseProperties } from './BrowseProperties';
import { useLanguage } from '../context/LanguageContext';

export const BuyProperties: React.FC = () => {
  const { t } = useLanguage();
  return (
    <BrowseProperties
      presetIntent="buy"
      pageTitle={t.browse.buyTitle}
      pageSubtitle={t.browse.buySubtitle}
    />
  );
};
