'use client';

import { Search, User, Settings } from 'lucide-react';
import Link from 'next/link';

export function Header() {
    return (
        <header className="fixed top-0 left-0 right-0 h-16 glass z-50 flex items-center justify-between px-6">
            {/* Branding */}
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                </div>
                <span className="text-lg font-semibold tracking-tight text-white">PROLEARNPRO</span>
            </div>

            {/* Search Bar */}
            <div className="hidden md:flex items-center relative w-96">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-text-secondary" />
                </div>
                <input
                    type="text"
                    placeholder="Search skills..."
                    className="block w-full pl-10 pr-3 py-2 border border-surface-border rounded-lg leading-5 bg-surface/50 text-text-primary placeholder-text-secondary focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm transition-all"
                />
            </div>

            {/* User Actions */}
            <div className="flex items-center gap-4">
                <button className="p-2 text-text-secondary hover:text-white transition-colors rounded-full hover:bg-surface-border/50">
                    <Settings className="w-5 h-5" />
                </button>
                <button className="flex items-center gap-2 p-1 pr-3 rounded-full hover:bg-surface-border/50 transition-colors border border-transparent hover:border-surface-border">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center text-xs font-bold text-white">
                        AB
                    </div>
                    <span className="text-sm font-medium text-text-primary hidden sm:block">User</span>
                </button>
            </div>
        </header>
    );
}
