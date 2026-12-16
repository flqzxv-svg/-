import React from 'react';
import { Text as NativeText } from 'react-native';
import { translate, useAppLanguage } from '../i18n/LanguageContext';

export default function AppText({ children, ...props }) {
  const { language } = useAppLanguage();
  const localized = typeof children === 'string' ? translate(children, language) : children;
  return <NativeText {...props}>{localized}</NativeText>;
}
