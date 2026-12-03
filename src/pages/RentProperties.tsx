import React from 'react';
import { BrowseProperties } from './BrowseProperties';
import { useLanguage } from '../context/LanguageContext';

export const RentProperties: React.FC = () => {
  const { t } = useLanguage();
  return (
    <BrowseProperties
      presetIntent="rent"
      pageTitle={t.browse.rentTitle}
      pageSubtitle={t.browse.rentSubtitle}
    />
  );
};
