"use client";
import React, { useState } from "react";
import { useRouter } from "next/router";
import { useSelector, useDispatch } from "react-redux";
import { 
  BiBuildingHouse, 
  BiBell, 
  BiChevronDown, 
  BiPlusCircle, 
  BiCheckCircle, 
  BiMenu 
} from "react-icons/bi";
import { useSidebar } from "@/components/ui/sidebar";
import CustomLink from "../context/CustomLink";
import { useTranslation } from "../context/TranslationContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function BuilderHeader({ isMobile = false }) {
  const router = useRouter();
  const t = useTranslation();
  const { toggleSidebar } = useSidebar();
  const userData = useSelector((state) => state.User?.data);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <div className="mx-4 sm:mx-6 mt-3 mb-1 px-4 py-2.5 bg-card/90 backdrop-blur-md rounded-2xl border border-border shadow-card flex items-center justify-between relative z-50">
      {/* Left: Hamburger Toggle */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-xl text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Toggle Sidebar"
        >
          <BiMenu className="w-5 h-5" />
        </button>
        <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25">
          <BiBuildingHouse className="w-3.5 h-3.5" />
          Builder Developer Portal
        </span>
      </div>

      {/* Right: Actions & Profile */}
      <div className="flex items-center gap-3">
        {/* Add Project CTA */}
        <CustomLink
          href="/developer/projects/create"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl vuexy-btn-primary font-medium text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <BiPlusCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Add New Project</span>
          <span className="sm:hidden">Add</span>
        </CustomLink>

        {/* Notifications */}
        <button 
          className="p-2 rounded-xl text-muted-foreground hover:bg-primary/10 hover:text-primary relative transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Notifications"
        >
          <BiBell className="w-4 h-4" />
          <span className="absolute top-1.5 end-1.5 w-2 h-2 rounded-full bg-destructive"></span>
        </button>

        {/* User Badge */}
        <div className="relative">
          <button 
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2.5 p-1 sm:px-2.5 sm:py-1 rounded-xl border border-transparent hover:border-border hover:bg-muted/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Avatar className="w-8 h-8 rounded-xl border border-border">
              <AvatarImage src={userData?.profile} alt={userData?.name} />
              <AvatarFallback className="bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold">
                {userData?.name?.slice(0, 2)?.toUpperCase() || "BD"}
              </AvatarFallback>
            </Avatar>
            <div className="hidden md:block text-start">
              <div className="text-xs font-bold text-foreground leading-tight">
                {userData?.name || "Developer Account"}
              </div>
              <div className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-1">
                <BiCheckCircle className="w-3 h-3 text-emerald-500" />
                Builder Panel
              </div>
            </div>
            <BiChevronDown className="w-3.5 h-3.5 text-muted-foreground hidden sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute end-0 mt-2 w-52 bg-card rounded-2xl shadow-soft-lg border border-border py-2 z-[9999] text-xs">
              <div className="px-4 py-2 border-b border-border">
                <p className="font-semibold text-foreground truncate">{userData?.name || "Developer Admin"}</p>
                {userData?.email && (
                  <p className="text-[11px] text-muted-foreground truncate">{userData.email}</p>
                )}
              </div>
              <CustomLink href="/builder/profile" className="block px-4 py-2 hover:bg-primary/10 hover:text-primary text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Developer Profile
              </CustomLink>
              <CustomLink href="/builder/kyc" className="block px-4 py-2 hover:bg-primary/10 hover:text-primary text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                RERA KYC Vault
              </CustomLink>
              <div className="border-t border-border my-1"></div>
              <CustomLink href="/" className="block px-4 py-2 hover:bg-destructive/10 text-destructive font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Switch to Buyer Mode
              </CustomLink>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

