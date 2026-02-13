import React from 'react';
import { 
  Shield, 
  Clock, 
  Zap, 
  Lock, 
  ArrowRight, 
  CheckCircle2,
  Users,
  Coins,
  FileCheck
} from 'lucide-react';
import { useStore } from '../store/useStore';

export const Landing: React.FC = () => {
  const { setPage, connectWallet, address } = useStore();

  const features = [
    {
      icon: Shield,
      title: 'Trust-Minimized',
      description: 'Smart contract holds funds until milestones are verified and approved.'
    },
    {
      icon: Clock,
      title: 'Auto-Release',
      description: 'Timeout protection ensures sellers get paid even if buyers go silent.'
    },
    {
      icon: Lock,
      title: 'Dispute Resolution',
      description: 'Built-in mediation system for fair conflict resolution.'
    },
    {
      icon: Zap,
      title: 'Native ANKR',
      description: 'Pay with native ANKR tokens - no wrapped tokens needed.'
    }
  ];

  const steps = [
    {
      number: '01',
      title: 'Create Deal',
      description: 'Define milestones, set timeout, and fund the escrow with ANKR.'
    },
    {
      number: '02',
      title: 'Deliver Work',
      description: 'Seller completes milestones and submits evidence on-chain.'
    },
    {
      number: '03',
      title: 'Approve & Pay',
      description: 'Buyer approves work, funds are released automatically.'
    }
  ];

  const stats = [
    { value: '100%', label: 'On-Chain', icon: FileCheck },
    { value: '0%', label: 'Platform Fee', icon: Coins },
    { value: '24/7', label: 'Available', icon: Clock },
    { value: 'P2P', label: 'Direct Deals', icon: Users }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 hexagon-bg" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] animate-pulse-slow" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-[120px] animate-pulse-slow" style={{ animationDelay: '2s' }} />
        
        {/* Floating Particles */}
        <div className="absolute top-20 left-10 w-2 h-2 bg-primary rounded-full animate-float" />
        <div className="absolute top-40 right-20 w-3 h-3 bg-secondary rounded-full animate-float" style={{ animationDelay: '1s' }} />
        <div className="absolute bottom-40 left-1/3 w-2 h-2 bg-accent rounded-full animate-float" style={{ animationDelay: '2s' }} />

        <div className="relative max-w-7xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-sm text-primary font-medium">Live on Neura Testnet</span>
          </div>

          {/* Main Heading */}
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold mb-6 leading-tight">
            <span className="text-white">Trustless</span>
            <br />
            <span className="gradient-text">Milestone Escrow</span>
          </h1>

          <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10">
            Secure your freelance and AI service agreements with smart contract-powered 
            milestone payments on Neura blockchain.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            {address ? (
              <button
                onClick={() => setPage('create')}
                className="btn-primary flex items-center gap-2 text-lg px-8 py-4"
              >
                <span>Create New Deal</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={connectWallet}
                className="btn-primary flex items-center gap-2 text-lg px-8 py-4"
              >
                <span>Connect Wallet</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={() => setPage('deals')}
              className="btn-secondary flex items-center gap-2 text-lg px-8 py-4"
            >
              <span>View My Deals</span>
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="card text-center"
              >
                <stat.icon className="w-6 h-6 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-sm text-gray-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Why Choose Neura Escrow?
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              Built for the decentralized future of work and AI services.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="card group hover:scale-[1.02] cursor-default"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-400 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-4 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent" />
        
        <div className="relative max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              How It Works
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              Simple, secure, and transparent milestone-based payments.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-12 left-full w-full h-0.5 bg-gradient-to-r from-primary/50 to-transparent -translate-x-1/2" />
                )}
                <div className="card text-center">
                  <div className="text-5xl font-bold gradient-text mb-4">{step.number}</div>
                  <h3 className="text-xl font-semibold text-white mb-3">{step.title}</h3>
                  <p className="text-gray-400">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="card gradient-border overflow-hidden">
            <div className="relative p-8 md:p-12">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[100px]" />
              
              <div className="relative flex flex-col md:flex-row items-center gap-8">
                <div className="flex-shrink-0">
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center animate-glow">
                    <Lock className="w-12 h-12 text-white" />
                  </div>
                </div>
                
                <div className="text-center md:text-left">
                  <h3 className="text-2xl font-bold text-white mb-4">
                    Enterprise-Grade Security
                  </h3>
                  <ul className="space-y-3">
                    {[
                      'Reentrancy protection on all payouts',
                      'Strict state machine transitions',
                      'Pause functionality for emergencies',
                      'Manual ownership controls'
                    ].map((item, index) => (
                      <li key={index} className="flex items-center gap-3 text-gray-300">
                        <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Ready to Start?
          </h2>
          <p className="text-gray-400 mb-8 max-w-xl mx-auto">
            Create your first trustless escrow deal on Neura testnet today.
          </p>
          {address ? (
            <button
              onClick={() => setPage('create')}
              className="btn-primary text-lg px-10 py-4"
            >
              Create Your First Deal
            </button>
          ) : (
            <button
              onClick={connectWallet}
              className="btn-primary text-lg px-10 py-4"
            >
              Connect Wallet to Start
            </button>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <span className="text-gray-400">Neura Milestone Escrow PRO</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-gray-500">
            <a 
              href="https://explorer.neura.network" 
              target="_blank" 
              rel="noopener noreferrer"
              className="hover:text-primary transition-colors"
            >
              Block Explorer
            </a>
            <span>Built on Neura Testnet</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
