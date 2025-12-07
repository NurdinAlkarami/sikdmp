import React, { useState, useEffect, createContext, useContext } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import MemberList from './components/MemberList';
import Savings from './components/Savings';
import { Page } from './types';
import Header from './components/Header';
import Structure from './components/Structure';
import PlaceholderPage from './components/PlaceholderPage';
import Footer from './components/Footer';
import Login from './components/Login';
import Settings from './components/Settings';
import { useMockData } from './hooks/useMockData';
import Accounting from './components/Accounting';
import Reports from './components/Reports';
import BusinessUnits from './components/BusinessUnits';
import Loans from './components/Loans';

// --- Context Setup for Centralized State Management ---
type DataContextType = ReturnType<typeof useMockData>;
const DataContext = createContext<DataContextType | null>(null);
export const useData = () => {
    const context = useContext(DataContext);
    if (!context) {
        throw new Error('useData must be used within a DataProvider');
    }
    return context;
};

// FIX: Created and exported a dedicated DataProvider component to manage the data context.
export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const data = useMockData();
  return (
    <DataContext.Provider value={data}>
      {children}
    </DataContext.Provider>
  );
};
// --- End Context Setup ---


const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };
  
  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
  };
  
  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentPage('dashboard'); // Reset to default page on logout
  };


  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard setCurrentPage={setCurrentPage} />;
      case 'members':
        return <MemberList />;
      case 'savings':
        return <Savings />;
      case 'structure':
        return <Structure />;
      case 'settings':
        return <Settings />;
       case 'loans':
        return <Loans />;
      case 'accounting':
        return <Accounting />;
      case 'reports':
        return <Reports />;
      case 'businessUnits':
        return <BusinessUnits />;
      default:
        return <Dashboard setCurrentPage={setCurrentPage} />;
    }
  };
  
  return (
    <>
      { !isLoggedIn ? (
        <Login onLoginSuccess={handleLoginSuccess} />
      ) : (
        <div className="flex h-screen font-sans bg-secondary-light dark:bg-secondary-dark text-text-light dark:text-text-dark">
          <Sidebar 
            currentPage={currentPage} 
            setCurrentPage={setCurrentPage}
            isOpen={isSidebarOpen}
            setIsOpen={setSidebarOpen} 
          />
          <div className="flex-1 flex flex-col overflow-hidden">
            <Header 
              currentPage={currentPage} 
              theme={theme} 
              toggleTheme={toggleTheme} 
              onMenuClick={() => setSidebarOpen(true)}
              onLogout={handleLogout}
            />
            <main className="flex-1 flex flex-col overflow-x-hidden overflow-y-auto bg-secondary-light dark:bg-secondary-dark p-4 sm:p-6">
              <div className="flex-grow">
                {renderPage()}
              </div>
              <Footer />
            </main>
          </div>
        </div>
      )}
    </>
  );
};

export default App;