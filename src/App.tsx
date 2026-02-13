import React from 'react';
import { useStore } from './store/useStore';
import { Header } from './components/Header';
import { Landing } from './components/Landing';
import { CreateDeal } from './components/CreateDeal';
import { DealsList } from './components/DealsList';
import { DealDetail } from './components/DealDetail';
import { MediatorPanel } from './components/MediatorPanel';
import { Toast } from './components/Toast';

function App() {
  const { currentPage } = useStore();

  const renderPage = () => {
    switch (currentPage) {
      case 'landing':
        return <Landing />;
      case 'create':
        return <CreateDeal />;
      case 'deals':
        return <DealsList />;
      case 'deal':
        return <DealDetail />;
      case 'mediator':
        return <MediatorPanel />;
      default:
        return <Landing />;
    }
  };

  return (
    <div className="min-h-screen bg-background text-white">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[150px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-secondary/10 rounded-full blur-[150px]" />
        <div className="absolute inset-0 hexagon-bg opacity-50" />
      </div>

      {/* Content */}
      <div className="relative z-10">
        <Header />
        {renderPage()}
        <Toast />
      </div>
    </div>
  );
}

export default App;
