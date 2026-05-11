import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, LogOut, Home as HomeIcon, Heart, PlusCircle, LayoutDashboard, Search, Menu, X, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Kost } from "@/src/types";

export default function Navbar({ 
  user, 
  onLogout, 
  searchQuery, 
  onSearchChange 
}: { 
  user: any; 
  onLogout: () => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
}) {
  const navigate = useNavigate();
  const [results, setResults] = useState<Kost[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (searchQuery.length > 1) {
      fetch(`/api/kosts`)
        .then(res => res.json())
        .then(data => {
          const filtered = data.filter((k: Kost) => 
            k.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            k.location.toLowerCase().includes(searchQuery.toLowerCase())
          ).slice(0, 5);
          setResults(filtered);
          setIsDropdownOpen(true);
        });
    } else {
      setResults([]);
      setIsDropdownOpen(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleResultClick = (id: string) => {
    setIsDropdownOpen(false);
    onSearchChange("");
    navigate(`/kost/${id}`);
  };

  return (
    <nav className="glass-header w-full px-4 md:px-12 py-4 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-2">
        <Link to="/" className="flex items-center gap-2 group" onClick={() => onSearchChange("")}>
          <div className="relative w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden bg-gradient-to-br from-rose-500 via-purple-500 to-indigo-500 shadow-lg shadow-purple-500/30 group-hover:shadow-purple-500/50 transition-all duration-300">
            <div className="absolute inset-0 bg-white/20 backdrop-blur-sm shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)]"></div>
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-white relative z-10 drop-shadow-md">
              <path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M9 22V12H15V22" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="text-2xl font-black tracking-tighter bg-gradient-to-r from-rose-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent hidden sm:block group-hover:opacity-80 transition-opacity">
            STAYSPACE
          </span>
        </Link>
      </div>

      <div ref={dropdownRef} className="relative flex-1 max-w-sm mx-4">
        <div className="flex items-center bg-white border rounded-full px-4 py-1.5 gap-2 shadow-sm focus-within:shadow-md transition-all group focus-within:ring-2 focus-within:ring-indigo-500/20">
          <Search className="w-4 h-4 text-gray-400 group-focus-within:text-indigo-600" />
          <input
            type="text"
            placeholder="Cari kost, lokasi..."
            className="bg-transparent border-none outline-none text-sm w-full py-1 placeholder:text-gray-400"
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value);
            }}
            onFocus={() => searchQuery.length > 1 && setIsDropdownOpen(true)}
          />
          {searchQuery && (
            <button 
              onClick={() => onSearchChange("")}
              className="text-gray-400 hover:text-gray-600 p-1"
            >
              <X className="w-3.5 h-3.5" /> 
            </button>
          )}
        </div>

        {isDropdownOpen && results.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-200">
            <div className="p-2">
              <p className="px-3 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-50 mb-1">Hasil Pencarian</p>
              {results.map((kost) => (
                <button
                  key={kost.id}
                  onClick={() => handleResultClick(kost.id)}
                  className="w-full flex items-center gap-3 p-2 hover:bg-gray-50 transition-colors rounded-xl text-left group"
                >
                  <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                    <img src={kost.images[0]} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-bold text-gray-900 truncate group-hover:text-indigo-600">{kost.name}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-gray-400 truncate">{kost.location}</span>
                      <span className="text-[10px] text-indigo-600 font-bold">•</span>
                      <div className="flex items-center gap-0.5">
                        <Star className="w-2.5 h-2.5 fill-indigo-600 text-indigo-600" />
                        <span className="text-[10px] font-bold text-indigo-600">{kost.rating}</span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
              <div className="p-2 mt-1 border-t border-gray-50">
                <Button 
                  variant="ghost" 
                  className="w-full text-xs text-indigo-600 font-bold justify-between h-8 px-2 hover:bg-indigo-50"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    navigate("/");
                  }}
                >
                  Lihat Semua Hasil
                  <Search className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </div>
        ) }
      </div>

      <div className="flex items-center gap-4">
        <Link to="/" className="hidden md:flex text-sm font-medium hover:text-indigo-600 transition-colors">
          Buka Kost
        </Link>

        {user ? (
          <div className="flex items-center gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button type="button" className="flex items-center gap-3 border p-1 rounded-full pl-3 search-pill bg-white cursor-pointer hover:shadow-md transition-shadow outline-none">
                    <Menu className="w-4 h-4 text-gray-600" />
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} />
                      <AvatarFallback>{user.name[0]}</AvatarFallback>
                    </Avatar>
                  </button>
                }
              />
              <DropdownMenuContent className="w-56" align="end">
                <div className="flex flex-col space-y-1 p-2">
                  <p className="text-sm font-medium leading-none">{user.name}</p>
                  <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                </div>
                <DropdownMenuItem onClick={() => navigate("/profile")}>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profil</span>
                </DropdownMenuItem>
                {user.role === "owner" && (
                  <>
                    <DropdownMenuItem onClick={() => navigate("/dashboard")}>
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      <span>Dashboard</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate("/add-kost")}>
                      <PlusCircle className="mr-2 h-4 w-4" />
                      <span>Upload Kost</span>
                    </DropdownMenuItem>
                  </>
                )}
                {user.role === "user" && (
                  <DropdownMenuItem onClick={() => navigate("/favorites")}>
                    <Heart className="mr-2 h-4 w-4" />
                    <span>Favorit</span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem className="text-red-500" onClick={onLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Keluar</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : (
          <div className="flex items-center gap-3 border p-1 rounded-full pl-3 search-pill bg-white cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/login")}>
            <Menu className="w-4 h-4 text-gray-600" />
            <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center text-white">
              <User className="w-4 h-4" />
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
