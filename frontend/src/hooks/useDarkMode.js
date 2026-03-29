import { useEffect } from 'react';
import { useSelector } from 'react-redux';

export const useDarkMode = () => {
  const darkMode = useSelector((state) => state.ui.darkMode);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);
};
