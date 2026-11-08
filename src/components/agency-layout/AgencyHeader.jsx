"use client";
import React, { useState } from "react";
import { useRouter } from "next/router";
import { useSelector, useDispatch } from "react-redux";
import { 
  BiBriefcase, 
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

export default function AgencyHeader({ isMobile = false }) {
  const router = useRouter();
  const t = useTranslation();
  const { toggleSidebar } = useSidebar();
  const userData = useSelector((state) => state.User?.data);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <div className="mx-4 sm:mx-6 mt-3 mb-1 px-4 py-2.5 bg-white/90 backdrop-blur-md rounded-xl border border-[#DBDADE] shadow-[0_2px_8px_rgba(47,43,61,0.06)] flex items-center justify-between relative z-50">
      {/* Left: Hamburger Toggle */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg text-[#5D596C] hover:bg-[#7367F0]/[0.08] hover:text-[#7367F0] transition"
          aria-label="Toggle Sidebar"
        >
          <BiMenu className="w-5 h-5" />
        </button>
        <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#7367F0]/[0.1] text-[#7367F0] border border-[#7367F0]/[0.2]">
          <BiBriefcase className="w-3.5 h-3.5" />
          Agency Enterprise Portal
        </span>
      </div>

      {/* Right: Actions & Profile */}
      <div className="flex items-center gap-3">
        {/* Broadcast Deal CTA */}
        <CustomLink
          href="/post-property"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg vuexy-btn-primary font-medium text-xs transition"
        >
          <BiPlusCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Broadcast Co-Broking Deal</span>
          <span className="sm:hidden">Post Deal</span>
        </CustomLink>

        {/* Notifications */}
        <button 
          className="p-2 rounded-lg text-[#5D596C] hover:bg-[#7367F0]/[0.08] hover:text-[#7367F0] relative transition"
          aria-label="Notifications"
        >
          <BiBell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#EA5455]"></span>
        </button>

        {/* User Badge */}
        <div className="relative">
          <button 
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2.5 p-1 sm:px-2.5 sm:py-1 rounded-lg border border-transparent hover:border-[#DBDADE] hover:bg-slate-50 transition"
          >
            <Avatar className="w-8 h-8 rounded-lg border border-[#DBDADE]">
              <AvatarImage src={userData?.profile} alt={userData?.name} />
              <AvatarFallback className="bg-[#7367F0]/[0.1] text-[#7367F0] text-xs font-bold">
                {userData?.name?.slice(0, 2)?.toUpperCase() || "AG"}
              </AvatarFallback>
            </Avatar>
            <div className="hidden md:block text-left">
              <div className="text-xs font-bold text-[#2F2B3D] leading-tight">
                {userData?.name || "Prime Gujarat Brokers"}
              </div>
              <div className="text-[10px] text-[#7367F0] font-semibold flex items-center gap-1">
                <BiCheckCircle className="w-3 h-3 text-[#28C76F]" />
                Agency Fleet Desk
              </div>
            </div>
            <BiChevronDown className="w-3.5 h-3.5 text-[#8E8A99] hidden sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-[0_4px_16px_rgba(47,43,61,0.12)] border border-[#DBDADE] py-2 z-[9999] text-xs">
              <div className="px-4 py-2 border-b border-[#DBDADE]">
                <p className="font-semibold text-[#2F2B3D] truncate">{userData?.name || "Agency Admin"}</p>
                <p className="text-[11px] text-[#8E8A99] truncate">{userData?.email || "agency@brokerage.com"}</p>
              </div>
              <CustomLink href="/agency/profile" className="block px-4 py-2 hover:bg-[#7367F0]/[0.08] hover:text-[#7367F0] text-[#444050] transition-colors">
                Brokerage Profile
              </CustomLink>
              <CustomLink href="/agency/agents" className="block px-4 py-2 hover:bg-[#7367F0]/[0.08] hover:text-[#7367F0] text-[#444050] transition-colors">
                Fleet Roster (8 Agents)
              </CustomLink>
              <div className="border-t border-[#DBDADE] my-1"></div>
              <CustomLink href="/" className="block px-4 py-2 hover:bg-red-50 text-[#EA5455] font-medium transition-colors">
                Switch to Buyer Mode
              </CustomLink>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

